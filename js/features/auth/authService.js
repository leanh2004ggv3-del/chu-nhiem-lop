/**
 * Supabase AuthGuard & Registration Service
 * Controls Username & Password Registration / Login Gate with Supabase Synchronization
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { showToast } from '../../utils/notifications.js';

export const PRESET_ACCOUNTS = {
    TEACHER: {
        id: 'usr-teacher',
        username: 'teacher_admin',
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
        username: 'officer_quan',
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
        username: 'student_trang',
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
            return saved ? JSON.parse(saved) : null; // Mandatory Login Gate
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
        return this.currentUser && this.currentUser.role === 'teacher' && this.currentUser.status !== 'pending_approval';
    }

    isOfficer() {
        return this.currentUser && (this.currentUser.role === 'officer' || this.isAdmin());
    }

    // --- REGISTER NEW ACCOUNT WITH USERNAME & PASSWORD ---
    async registerWithUsername(username, fullName, password, role = 'student') {
        const cleanUsername = username.trim().toLowerCase();

        try {
            const createdUser = await dbEngine.registerUserWithUsername({
                username: cleanUsername,
                password: password,
                full_name: fullName,
                role: role,
                class_name: '10A1'
            });

            const userStatus = role === 'teacher' ? 'pending_approval' : 'approved';
            const sessionObj = {
                id: createdUser.id || 'usr-' + Date.now(),
                username: cleanUsername,
                full_name: fullName,
                email: createdUser.email || `${cleanUsername}@school.edu.vn`,
                role: role,
                status: userStatus,
                role_name: role === 'teacher' ? 'Giáo viên Chủ nhiệm (Chờ duyệt)' : (role === 'officer' ? 'Ban Cán sự Lớp' : 'Học sinh'),
                avatar: role === 'teacher' ? '👨‍🏫' : (role === 'officer' ? '📋' : '🎓'),
                class_name: '10A1'
            };

            this.saveSession(sessionObj);

            if (role === 'teacher') {
                showToast(`Đăng ký vai trò GVCN thành công! Tài khoản đang chờ Admin hiện tại phê duyệt.`, 'warning');
            } else {
                showToast(`Đăng ký thành công! Chào mừng ${fullName} (@${cleanUsername}) 🎉`, 'success');
            }

            return sessionObj;
        } catch (err) {
            showToast(`Lỗi đăng ký: ${err.message}`, 'error');
            throw err;
        }
    }

    // --- LOGIN WITH USERNAME & PASSWORD ---
    async loginWithUsername(username, password) {
        const cleanUsername = username.trim().toLowerCase();

        // 1. Check Preset Demo Accounts
        let matchedUser = Object.values(PRESET_ACCOUNTS).find(a => a.username.toLowerCase() === cleanUsername);

        if (!matchedUser) {
            // 2. Query Supabase Database
            const dbUser = await dbEngine.loginWithUsername(cleanUsername, password);
            if (dbUser) {
                matchedUser = {
                    id: dbUser.id,
                    username: dbUser.username,
                    full_name: dbUser.full_name,
                    email: dbUser.email,
                    role: dbUser.role,
                    status: dbUser.status || 'approved',
                    role_name: dbUser.role === 'teacher' ? (dbUser.status === 'pending_approval' ? 'GVCN (Chờ duyệt)' : 'Giáo viên Chủ nhiệm (Admin)') : (dbUser.role === 'officer' ? 'Ban Cán sự Lớp' : 'Học sinh'),
                    avatar: dbUser.role === 'teacher' ? '👨‍🏫' : (dbUser.role === 'officer' ? '📋' : '🎓'),
                    class_name: '10A1'
                };
            }
        }

        if (!matchedUser) {
            showToast('Tên đăng nhập (Username) hoặc Mật khẩu không chính xác!', 'error');
            return null;
        }

        this.saveSession(matchedUser);

        if (matchedUser.role === 'teacher' && matchedUser.status === 'pending_approval') {
            showToast(`Tài khoản GVCN của bạn đang chờ Admin phê duyệt. Bạn tạm truy cập với quyền xem.`, 'warning');
        } else {
            showToast(`Đăng nhập thành công! Chào mừng ${matchedUser.full_name} (@${matchedUser.username})`, 'success');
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
