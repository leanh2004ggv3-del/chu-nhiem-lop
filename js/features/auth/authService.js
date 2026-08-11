/**
 * Supabase AuthGuard & Role-Based Router Module
 * Controls User Roles (Teacher / Officer / Student) and view switching
 */

import { APP_CONFIG } from '../../config.js';
import { showToast } from '../../utils/notifications.js';

class AuthService {
    constructor() {
        this.currentRole = localStorage.getItem('current_user_role') || 'teacher';
        this.listeners = [];
    }

    getRole() {
        return this.currentRole;
    }

    setRole(roleId) {
        if (!APP_CONFIG.ROLES[roleId.toUpperCase()]) return;
        this.currentRole = roleId;
        localStorage.setItem('current_user_role', roleId);
        showToast(`Đã chuyển sang vai trò: ${APP_CONFIG.ROLES[roleId.toUpperCase()].name}`, 'info');
        this.notify();
    }

    subscribe(callback) {
        this.listeners.push(callback);
    }

    notify() {
        this.listeners.forEach(cb => cb(this.currentRole));
    }
}

export const authService = new AuthService();
