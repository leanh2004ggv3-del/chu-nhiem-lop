/**
 * Login Modal & Authentication UI Component
 * Provides interactive modal for logging in as Admin, Officer, or Student
 */

import { authService, PRESET_ACCOUNTS } from './authService.js';
import { showToast } from '../../utils/notifications.js';

export function renderLoginModal() {
    let modal = document.getElementById('modal-login-auth');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'modal-login-auth';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 animate-fadeIn';
    
    modal.innerHTML = `
        <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-700 shadow-2xl space-y-6 relative overflow-hidden">
            
            <!-- HEADER -->
            <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl shadow-lg">
                        🔑
                    </div>
                    <div>
                        <h3 class="font-extrabold text-slate-900 dark:text-white text-xl">
                            Đăng Nhập Hệ Thống
                        </h3>
                        <p class="text-xs text-slate-500">Chọn tài khoản hoặc nhập Email/Mật khẩu để bắt đầu</p>
                    </div>
                </div>
                <button id="btn-close-login" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-2xl font-bold">&times;</button>
            </div>

            <!-- PRESET QUICK LOGIN CARDS (1-CLICK) -->
            <div class="space-y-3">
                <div class="text-xs font-bold text-slate-400 uppercase tracking-wider">Đăng nhập nhanh 1-Click (Demo):</div>
                
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <!-- TEACHER / ADMIN -->
                    <button data-preset="TEACHER" class="btn-preset-login p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/30 hover:border-indigo-500 hover:scale-[1.02] transition-all text-left group">
                        <div class="text-3xl mb-1 group-hover:scale-110 transition-transform">👨‍🏫</div>
                        <div class="font-bold text-xs text-indigo-900 dark:text-indigo-200">Giáo Viên Chủ Nhiệm</div>
                        <div class="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">Admin Lớp 10A1</div>
                    </button>

                    <!-- OFFICER -->
                    <button data-preset="OFFICER" class="btn-preset-login p-4 rounded-2xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/60 dark:bg-teal-950/30 hover:border-teal-500 hover:scale-[1.02] transition-all text-left group">
                        <div class="text-3xl mb-1 group-hover:scale-110 transition-transform">📋</div>
                        <div class="font-bold text-xs text-teal-900 dark:text-teal-200">Ban Cán Sự Lớp</div>
                        <div class="text-[10px] text-teal-600 dark:text-teal-400 font-medium mt-0.5">Lớp trưởng / Cán sự</div>
                    </button>

                    <!-- STUDENT -->
                    <button data-preset="STUDENT" class="btn-preset-login p-4 rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/30 hover:border-rose-500 hover:scale-[1.02] transition-all text-left group">
                        <div class="text-3xl mb-1 group-hover:scale-110 transition-transform">🎓</div>
                        <div class="font-bold text-xs text-rose-900 dark:text-rose-200">Học Sinh</div>
                        <div class="text-[10px] text-rose-600 dark:text-rose-400 font-medium mt-0.5">Thành viên 10A1</div>
                    </button>
                </div>
            </div>

            <div class="relative flex items-center justify-center my-2">
                <div class="border-t border-slate-200 dark:border-slate-700 w-full"></div>
                <span class="bg-white dark:bg-slate-800 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">Hoặc nhập Email & Pass</span>
                <div class="border-t border-slate-200 dark:border-slate-700 w-full"></div>
            </div>

            <!-- FORM LOGIN -->
            <form id="form-custom-login" class="space-y-4">
                <div>
                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email / Tài khoản</label>
                    <input id="login-email" type="email" placeholder="teacher@school.edu.vn hoặc trang.nt@student.edu.vn" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                </div>
                <div>
                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Mật khẩu / Mã PIN</label>
                    <input id="login-password" type="password" value="123456" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                </div>

                <button type="submit" class="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2">
                    <span>Đăng Nhập Ngay</span>
                    <span>🚀</span>
                </button>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Event Bindings
    modal.querySelector('#btn-close-login')?.addEventListener('click', () => modal.remove());

    modal.querySelectorAll('.btn-preset-login').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const preset = e.currentTarget.getAttribute('data-preset');
            authService.loginAsPreset(preset);
            modal.remove();
        });
    });

    modal.querySelector('#form-custom-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = modal.querySelector('#login-email').value;
        const pass = modal.querySelector('#login-password').value;
        await authService.loginWithEmail(email, pass);
        modal.remove();
    });
}
