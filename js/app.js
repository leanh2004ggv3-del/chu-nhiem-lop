/**
 * Main Application Orchestrator & State Controller
 * Classroom App 4.0 - Lớp 10A1
 */

import { authService } from './features/auth/authService.js';
import { renderLoginModal } from './features/auth/loginModal.js';
import { renderTeacherDashboard } from './features/teacher/teacherDashboard.js';
import { renderStudentPortal } from './features/student/studentPortal.js';
import { renderMaterialsManager } from './features/materials/materialsManager.js';
import { renderAdminCenter } from './features/admin/adminCenter.js';
import { showToast } from './utils/notifications.js';

class AppController {
    constructor() {
        this.mainContainer = null;
        this.activeTab = 'dashboard';
    }

    init() {
        this.mainContainer = document.getElementById('app-main-content');
        this.bindGlobalNavigation();
        this.bindUserAuthControls();
        
        // Listen to Auth State Changes
        authService.subscribe(user => {
            this.updateHeaderUserProfile(user);
            if (!user) {
                renderLoginModal(true); // Mandatory full-screen Login/Register Gate if logged out
            } else {
                this.handleRoleChange(user.role);
            }
        });

        // Strict Auth Gate Check on Load
        if (!authService.isLoggedIn()) {
            renderLoginModal(true); // Must log in or register first
        } else {
            this.updateHeaderUserProfile(authService.getUser());
            this.renderActiveView();
        }
    }

    bindGlobalNavigation() {
        document.querySelectorAll('.nav-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Must be logged in first
                if (!authService.isLoggedIn()) {
                    showToast('🔒 Vui lòng Đăng nhập hoặc Đăng ký trước khi dùng web!', 'warning');
                    renderLoginModal(true);
                    return;
                }

                const targetTab = e.currentTarget.getAttribute('data-tab');
                
                // AuthGuard: Check Admin Role Protection
                if (targetTab === 'admin' && !authService.isAdmin()) {
                    showToast('🔒 Yêu cầu đăng nhập tài khoản Giáo viên Chủ nhiệm / Admin!', 'warning');
                    renderLoginModal(false);
                    return;
                }

                this.switchTab(targetTab);
            });
        });
    }

    bindUserAuthControls() {
        const roleSelect = document.getElementById('role-selector');
        if (roleSelect) {
            roleSelect.value = authService.getRole() || 'student';
            roleSelect.addEventListener('change', (e) => {
                const newRole = e.target.value;
                if (newRole === 'teacher') authService.loginAsPreset('TEACHER');
                else if (newRole === 'officer') authService.loginAsPreset('OFFICER');
                else authService.loginAsPreset('STUDENT');
            });
        }
    }

    updateHeaderUserProfile(user) {
        const profileEl = document.getElementById('header-user-profile');
        if (!profileEl) return;

        if (user) {
            profileEl.innerHTML = `
                <div class="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 pr-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <span class="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-lg">${user.avatar || '👤'}</span>
                    <div class="text-left hidden sm:block">
                        <div class="text-xs font-bold text-slate-800 dark:text-slate-100 leading-none">${user.full_name}</div>
                        <div class="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold leading-tight">${user.role_name || user.role}</div>
                    </div>
                    <button id="btn-logout-header" class="ml-1 p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 text-xs font-bold transition-colors" title="Đăng xuất khỏi hệ thống">
                        🚪
                    </button>
                </div>
            `;

            profileEl.querySelector('#btn-logout-header')?.addEventListener('click', () => {
                authService.logout();
            });
        } else {
            profileEl.innerHTML = `
                <button id="btn-trigger-login-modal" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
                    <span>🔑 Đăng Nhập / Đăng Ký</span>
                </button>
            `;
            profileEl.querySelector('#btn-trigger-login-modal')?.addEventListener('click', () => renderLoginModal(true));
        }

        // Sync role selector dropdown
        const roleSelect = document.getElementById('role-selector');
        if (roleSelect && user) {
            roleSelect.value = user.role;
        }
    }

    switchTab(tabName) {
        this.activeTab = tabName;
        
        // Update active UI tab states
        document.querySelectorAll('.nav-tab-btn').forEach(btn => {
            const isTarget = btn.getAttribute('data-tab') === tabName;
            if (isTarget) {
                btn.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
                btn.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100');
            } else {
                btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
                btn.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100');
            }
        });

        this.renderActiveView();
    }

    handleRoleChange(role) {
        if (role === 'student' || role === 'officer') {
            if (this.activeTab === 'admin') {
                this.switchTab('student-portal');
            } else {
                this.renderActiveView();
            }
        } else {
            this.renderActiveView();
        }
    }

    renderActiveView() {
        if (!this.mainContainer) return;

        if (this.activeTab === 'dashboard') {
            renderTeacherDashboard(this.mainContainer);
        } else if (this.activeTab === 'admin') {
            renderAdminCenter(this.mainContainer);
        } else if (this.activeTab === 'student-portal') {
            renderStudentPortal(this.mainContainer);
        } else if (this.activeTab === 'materials') {
            renderMaterialsManager(this.mainContainer);
        } else if (this.activeTab === 'architecture') {
            this.renderArchitectureDiagramView();
        }
    }

    renderArchitectureDiagramView() {
        this.mainContainer.innerHTML = `
            <div class="space-y-6 animate-fadeIn">
                <div class="bg-white/80 dark:bg-slate-800/80 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                    <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span>🗺️</span> Sơ Đồ Kiến Trúc Hệ Thống 4 Tầng
                    </h2>
                    <p class="text-sm text-slate-500 mt-1">Mô tả luồng dữ liệu & tương tác giữa các tầng Frontend, Security Middleware, Backend API và Supabase Database</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    
                    <!-- LAYER 1 -->
                    <div class="p-5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-3">
                        <div class="font-bold text-indigo-700 dark:text-indigo-300 text-sm uppercase">1. Tầng Giao Diện (Frontend)</div>
                        <ul class="text-xs space-y-2 text-slate-600 dark:text-slate-300">
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🌐 Single Page Application (SPA)</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">👑 Super-Admin Management Center</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">👨‍🏫 Admin / Teacher Dashboard</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🎓 Student & Officer Portal</li>
                        </ul>
                    </div>

                    <!-- LAYER 2 -->
                    <div class="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-3">
                        <div class="font-bold text-amber-700 dark:text-amber-300 text-sm uppercase">2. Tầng Bảo Mật & Middleware</div>
                        <ul class="text-xs space-y-2 text-slate-600 dark:text-slate-300">
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🔒 Supabase AuthGuard & Mandatory Registration/Login Gate</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🔀 Role-Based Router</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🤖 LLM Gateway (Gemini API)</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🛡️ Row Level Security (RLS)</li>
                        </ul>
                    </div>

                    <!-- LAYER 3 -->
                    <div class="p-5 rounded-2xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 space-y-3">
                        <div class="font-bold text-teal-700 dark:text-teal-300 text-sm uppercase">3. Tầng Nghiệp Vụ (Backend API)</div>
                        <ul class="text-xs space-y-2 text-slate-600 dark:text-slate-300">
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">📋 Weekly Report Handler</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🎮 Materials & Game Manager</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🐻 AI Assistant & Counseling</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">⚙️ Auto-Evaluation Engine</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">📊 Word/Excel Exporter</li>
                        </ul>
                    </div>

                    <!-- LAYER 4 -->
                    <div class="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                        <div class="font-bold text-emerald-700 dark:text-emerald-300 text-sm uppercase">4. Tầng CSDL (Database)</div>
                        <ul class="text-xs space-y-2 text-slate-600 dark:text-slate-300">
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">📦 Supabase S3 Storage</li>
                            <li class="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">🗄️ Supabase PostgreSQL</li>
                        </ul>
                    </div>

                </div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new AppController();
    app.init();
});
