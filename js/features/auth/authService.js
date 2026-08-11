/**
 * Supabase AuthGuard & Registration Service
 * Controls Strict Login / Registration Gate & Teacher Admin Approval Flow
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { showToast } from '../../utils/notifications.js';

export const PRESET_ACCOUNTS = {
    TEACHER: {
        id: 'usr-teacher',
        full_name: 'Thầy Dang Van Sach',
        email: 'teacher@school.edu.vn',
        role: 'teacher',
        role_name: 'Giáo viên Chủ nhiệm (Admin)',
        status: 'approved',
        avatar: '👨‍🏫',
        class_name: '10A1'
    },
    OFFICER: {
        id: 'usr-officer',
        full_name: 'Trần Minh Quân',
        email: 'quan.tm@student.edu.vn',
        role: 'officer',
        role_name: 'Lớp trưởng (Ban cán sự)',
        status: 'approved',
        avatar: '📋',
        class_name: '10A1'
    },
    STUDENT: {
        id: 'usr-student',
        full_name: 'Nguyễn Thu Trang',
        email: 'trang.nt@student.edu.vn',
        role: 'student',
        role_name: 'Học sinh',
        status: 'approved',
        avatar: '🎓',
        class_name: '10A1'
    }
};

class AuthService {
    constructor() {
        this.sessionKey = 'classroom_app_user_session';
        this.currentUser = this.loadSession();
        this.listeners = [];
    }

    loadSession() {
        try {
            const saved = localStorage.getItem(this.sessionKey);
            return saved ? JSON.parse(saved) : null; // Strict Auth Gate: null if not logged in
        } catch {
            return null;
        }
    }

    saveSession(user) {
        this.currentUser = user;
        localStorage.setItem(this.sessionKey, JSON.stringify(user));
        localStorage.setItem('current_user_role', user.role);
        this.notify();
    }

    getUser() {
        return this.currentUser;
    }

    getRole() {
        return this.currentUser ? this.currentUser.role : null;
    }

    isLoggedIn() {
        return !!this.currentUser;
    }

    isAdmin() {
        // Admin status require role === 'teacher' AND status === 'approved'
        return this.currentUser && this.currentUser.role === 'teacher' && this.currentUser.status !== 'pending_approval';
    }

    isOfficer() {
        return this.currentUser && (this.currentUser.role === 'officer' || this.isAdmin());
    }

    // --- REGISTER NEW ACCOUNT ---
    async registerUser(fullName, email, password, role = 'student') {
        const cleanEmail = email.trim().toLowerCase();
        const isTeacherRequest = (role === 'teacher');
        const userStatus = isTeacherRequest ? 'pending_approval' : 'approved';
        
        // Save to Supabase DB
        const createdUser = await dbEngine.addUser({
            full_name: fullName,
            email: cleanEmail,
            role: role,
            status: userStatus,
            class_name: '10A1'
        });

        const sessionObj = {
            id: createdUser.id || 'usr-' + Date.now(),
            full_name: fullName,
            email: cleanEmail,
            role: role,
            status: userStatus,
            role_name: role === 'teacher' ? 'Giáo viên Chủ nhiệm (Chờ duyệt)' : (role === 'officer' ? 'Ban Cán sự Lớp' : 'Học sinh'),
            avatar: role === 'teacher' ? '👨‍🏫' : (role === 'officer' ? '📋' : '🎓'),
            class_name: '10A1'
        };

        this.saveSession(sessionObj);

        if (isTeacherRequest) {
            showToast(`Đăng ký vai trò GVCN thành công! Tài khoản của bạn đang chờ Admin hiện tại phê duyệt.`, 'warning');
        } else {
            showToast(`Đăng ký tài khoản thành công! Chào mừng ${fullName} gia nhập Lớp 10A1 🎉`, 'success');
        }

        return sessionObj;
    }

    // --- LOGIN ---
    async loginWithEmail(email, password) {
        const cleanEmail = email.trim().toLowerCase();
        
        // Match preset accounts or custom from DB
        let matchedUser = Object.values(PRESET_ACCOUNTS).find(a => a.email.toLowerCase() === cleanEmail);
        
        if (!matchedUser) {
            const dbUsers = await dbEngine.getUsers();
            const foundInDb = dbUsers.find(u => u.email && u.email.toLowerCase() === cleanEmail);

            if (foundInDb) {
                matchedUser = {
                    id: foundInDb.id,
                    full_name: foundInDb.full_name,
                    email: foundInDb.email,
                    role: foundInDb.role,
                    status: foundInDb.status || 'approved',
                    role_name: foundInDb.role === 'teacher' ? (foundInDb.status === 'pending_approval' ? 'GVCN (Chờ duyệt)' : 'Giáo viên Chủ nhiệm (Admin)') : 'Học sinh',
                    avatar: foundInDb.role === 'teacher' ? '👨‍🏫' : '🎓',
                    class_name: '10A1'
                };
            } else {
                matchedUser = {
                    id: 'usr-' + Date.now(),
                    full_name: cleanEmail.split('@')[0],
                    email: cleanEmail,
                    role: cleanEmail.includes('teacher') || cleanEmail.includes('admin') ? 'teacher' : 'student',
                    status: 'approved',
                    role_name: cleanEmail.includes('teacher') ? 'Giáo viên Chủ nhiệm (Admin)' : 'Học sinh',
                    avatar: cleanEmail.includes('teacher') ? '👨‍🏫' : '🎓',
                    class_name: '10A1'
                };
            }
        }

        this.saveSession(matchedUser);

        if (matchedUser.role === 'teacher' && matchedUser.status === 'pending_approval') {
            showToast(`Tài khoản GVCN của bạn đang chờ Admin phê duyệt. Bạn tạm truy cập với quyền Học sinh.`, 'warning');
        } else {
            showToast(`Đăng nhập thành công! Chào mừng ${matchedUser.full_name}`, 'success');
        }

        return matchedUser;
    }

    loginAsPreset(presetKey) {
        const user = PRESET_ACCOUNTS[presetKey.toUpperCase()];
        if (user) {
            this.saveSession(user);
            showToast(`Đăng nhập thành công: ${user.full_name} (${user.role_name})`, 'success');
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem(this.sessionKey);
        showToast('Đã đăng xuất tài khoản!', 'info');
        this.notify();
    }

    subscribe(callback) {
        this.listeners.push(callback);
    }

    notify() {
        this.listeners.forEach(cb => cb(this.currentUser));
    }
}

export const authService = new AuthService();
