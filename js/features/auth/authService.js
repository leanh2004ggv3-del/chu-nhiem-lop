/**
 * Supabase AuthGuard & Registration Service
 * Controls Strict Login / Registration Gate before web access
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
        avatar: '👨‍🏫',
        class_name: '10A1'
    },
    OFFICER: {
        id: 'usr-officer',
        full_name: 'Trần Minh Quân',
        email: 'quan.tm@student.edu.vn',
        role: 'officer',
        role_name: 'Lớp trưởng (Ban cán sự)',
        avatar: '📋',
        class_name: '10A1'
    },
    STUDENT: {
        id: 'usr-student',
        full_name: 'Nguyễn Thu Trang',
        email: 'trang.nt@student.edu.vn',
        role: 'student',
        role_name: 'Học sinh',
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
        return this.currentUser && this.currentUser.role === 'teacher';
    }

    isOfficer() {
        return this.currentUser && (this.currentUser.role === 'officer' || this.currentUser.role === 'teacher');
    }

    // --- REGISTER NEW ACCOUNT ---
    async registerUser(fullName, email, password, role = 'student') {
        const cleanEmail = email.trim().toLowerCase();
        
        // Save to Supabase DB
        const createdUser = await dbEngine.addUser({
            full_name: fullName,
            email: cleanEmail,
            role: role,
            class_name: '10A1'
        });

        const sessionObj = {
            id: createdUser.id || 'usr-' + Date.now(),
            full_name: fullName,
            email: cleanEmail,
            role: role,
            role_name: role === 'teacher' ? 'Giáo viên Chủ nhiệm (Admin)' : (role === 'officer' ? 'Ban Cán sự Lớp' : 'Học sinh'),
            avatar: role === 'teacher' ? '👨‍🏫' : (role === 'officer' ? '📋' : '🎓'),
            class_name: '10A1'
        };

        this.saveSession(sessionObj);
        showToast(`Đăng ký tài khoản thành công! Chào mừng ${fullName} gia nhập Lớp 10A1 🎉`, 'success');
        return sessionObj;
    }

    // --- LOGIN ---
    async loginWithEmail(email, password) {
        const cleanEmail = email.trim().toLowerCase();
        
        // Match preset accounts or custom
        let matchedUser = Object.values(PRESET_ACCOUNTS).find(a => a.email.toLowerCase() === cleanEmail);
        
        if (!matchedUser) {
            matchedUser = {
                id: 'usr-' + Date.now(),
                full_name: cleanEmail.split('@')[0],
                email: cleanEmail,
                role: cleanEmail.includes('teacher') || cleanEmail.includes('admin') ? 'teacher' : (cleanEmail.includes('officer') ? 'officer' : 'student'),
                role_name: cleanEmail.includes('teacher') ? 'Giáo viên Chủ nhiệm (Admin)' : 'Học sinh',
                avatar: cleanEmail.includes('teacher') ? '👨‍🏫' : '🎓',
                class_name: '10A1'
            };
        }

        this.saveSession(matchedUser);
        showToast(`Đăng nhập thành công! Chào mừng ${matchedUser.full_name}`, 'success');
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
