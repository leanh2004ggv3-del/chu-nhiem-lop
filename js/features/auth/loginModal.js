/**
 * Login & Registration Gate UI Component
 * Provides Username & Password Forms for Login & Registration
 */

import { authService } from './authService.js';
import { showToast } from '../../utils/notifications.js';

export function renderLoginModal(isFullScreenGate = false, defaultTab = 'login') {
    let modal = document.getElementById('modal-login-auth');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'modal-login-auth';
    modal.className = `fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn ${isFullScreenGate ? 'pointer-events-auto' : ''}`;
    
    modal.innerHTML = `
        <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-700 shadow-2xl space-y-6 relative overflow-hidden">
            
            <!-- HEADER LOGO BANNER -->
            <div class="text-center space-y-2 relative">
                ${!isFullScreenGate ? `<button id="btn-close-login" class="absolute right-0 top-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-2xl font-bold">&times;</button>` : ''}
                
                <div class="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-teal-500 to-emerald-400 text-white flex items-center justify-center text-3xl mx-auto shadow-xl shadow-indigo-500/20">
                    🏫
                </div>
                <h3 class="font-extrabold text-slate-900 dark:text-white text-2xl tracking-tight">
                    Classroom App 10A1
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    ${isFullScreenGate ? '🔒 Vui lòng Đăng Nhập hoặc Đăng Ký Tài Khoản để tiếp tục' : 'Hệ thống Quản lý Lớp chủ nhiệm 4.0'}
                </p>
            </div>

            <!-- TAB SWITCHER: 1. ĐĂNG NHẬP | 2. ĐĂNG KÝ MỚI -->
            <div class="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold">
                <button id="btn-auth-tab-login" class="py-2.5 rounded-xl transition-all ${defaultTab === 'login' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800'}">
                    🔑 Đăng Nhập (Username)
                </button>
                <button id="btn-auth-tab-register" class="py-2.5 rounded-xl transition-all ${defaultTab === 'register' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800'}">
                    📝 Đăng Ký Tài Khoản Mới
                </button>
            </div>

            <!-- VIEW 1: FORM ĐĂNG NHẬP BẰNG USERNAME & MẬT KHẨU -->
            <div id="view-auth-login" class="space-y-5 ${defaultTab === 'login' ? '' : 'hidden'}">
                <!-- PRESET QUICK LOGIN CARDS -->
                <div class="space-y-2">
                    <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Đăng nhập nhanh 1-Click Demo:</div>
                    
                    <div class="grid grid-cols-3 gap-2.5">
                        <button data-preset="TEACHER" class="btn-preset-login p-3 rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/30 hover:border-indigo-500 hover:scale-[1.02] transition-all text-center group">
                            <div class="text-2xl mb-1 group-hover:scale-110 transition-transform">👨‍🏫</div>
                            <div class="font-bold text-[11px] text-indigo-900 dark:text-indigo-200">GVCN / Admin</div>
                            <div class="text-[9px] text-indigo-500 truncate mt-0.5 font-mono">teacher_admin</div>
                        </button>

                        <button data-preset="OFFICER" class="btn-preset-login p-3 rounded-2xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/60 dark:bg-teal-950/30 hover:border-teal-500 hover:scale-[1.02] transition-all text-center group">
                            <div class="text-2xl mb-1 group-hover:scale-110 transition-transform">📋</div>
                            <div class="font-bold text-[11px] text-teal-900 dark:text-teal-200">Ban Cán Sự</div>
                            <div class="text-[9px] text-teal-500 truncate mt-0.5 font-mono">officer_quan</div>
                        </button>

                        <button data-preset="STUDENT" class="btn-preset-login p-3 rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/30 hover:border-rose-500 hover:scale-[1.02] transition-all text-center group">
                            <div class="text-2xl mb-1 group-hover:scale-110 transition-transform">🎓</div>
                            <div class="font-bold text-[11px] text-rose-900 dark:text-rose-200">Học Sinh</div>
                            <div class="text-[9px] text-rose-500 truncate mt-0.5 font-mono">student_trang</div>
                        </button>
                    </div>
                </div>

                <div class="relative flex items-center justify-center my-2">
                    <div class="border-t border-slate-200 dark:border-slate-700 w-full"></div>
                    <span class="bg-white dark:bg-slate-800 px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">Hoặc nhập Username & Mật khẩu</span>
                    <div class="border-t border-slate-200 dark:border-slate-700 w-full"></div>
                </div>

                <form id="form-login-account" class="space-y-3">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên đăng nhập (Username)</label>
                        <input id="login-username" type="text" placeholder="Ví dụ: teacher_admin, student_quan..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Mật khẩu</label>
                        <input id="login-password" type="password" value="123456" placeholder="Nhập mật khẩu..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>

                    <button type="submit" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2">
                        <span>Đăng Nhập Ngay</span>
                        <span>🚀</span>
                    </button>
                </form>
            </div>

            <!-- VIEW 2: FORM ĐĂNG KÝ TÀI KHOẢN MỚI BẰNG USERNAME & MẬT KHẨU -->
            <div id="view-auth-register" class="space-y-4 ${defaultTab === 'register' ? '' : 'hidden'}">
                <form id="form-register-account" class="space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên đăng nhập (Username)</label>
                            <input id="reg-username" type="text" placeholder="Ví dụ: student_nam..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Họ và Tên Đầy Đủ</label>
                            <input id="reg-fullname" type="text" placeholder="Nguyễn Văn A..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tạo Mật Khẩu</label>
                        <input id="reg-password" type="password" placeholder="Nhập mật khẩu..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Vai Trò Trong Lớp</label>
                        <select id="reg-role" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white">
                            <option value="student">🎓 Học sinh (Student)</option>
                            <option value="officer">📋 Ban Cán sự Lớp (Officer)</option>
                            <option value="teacher">👨‍🏫 Giáo viên Chủ nhiệm (Admin)</option>
                        </select>
                    </div>

                    <button type="submit" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2">
                        <span>Hoàn Tất Đăng Ký & Lưu Vào Supabase</span>
                        <span>✨</span>
                    </button>
                </form>
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    // Tab Switch Bindings
    const btnTabLogin = modal.querySelector('#btn-auth-tab-login');
    const btnTabRegister = modal.querySelector('#btn-auth-tab-register');
    const viewLogin = modal.querySelector('#view-auth-login');
    const viewRegister = modal.querySelector('#view-auth-register');

    btnTabLogin?.addEventListener('click', () => {
        btnTabLogin.className = 'py-2.5 rounded-xl transition-all bg-indigo-600 text-white shadow-md';
        btnTabRegister.className = 'py-2.5 rounded-xl transition-all text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800';
        viewLogin.classList.remove('hidden');
        viewRegister.classList.add('hidden');
    });

    btnTabRegister?.addEventListener('click', () => {
        btnTabRegister.className = 'py-2.5 rounded-xl transition-all bg-emerald-600 text-white shadow-md';
        btnTabLogin.className = 'py-2.5 rounded-xl transition-all text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800';
        viewRegister.classList.remove('hidden');
        viewLogin.classList.add('hidden');
    });

    // Close Modal Event (if optional)
    modal.querySelector('#btn-close-login')?.addEventListener('click', () => modal.remove());

    // Preset Login Event
    modal.querySelectorAll('.btn-preset-login').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const preset = e.currentTarget.getAttribute('data-preset');
            authService.loginAsPreset(preset);
            modal.remove();
        });
    });

    // Custom Username Login Form Event
    modal.querySelector('#form-login-account')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = modal.querySelector('#login-username').value;
        const pass = modal.querySelector('#login-password').value;
        const user = await authService.loginWithUsername(username, pass);
        if (user) modal.remove();
    });

    // Custom Username Registration Form Event
    modal.querySelector('#form-register-account')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = modal.querySelector('#reg-username').value;
        const fullName = modal.querySelector('#reg-fullname').value;
        const pass = modal.querySelector('#reg-password').value;
        const role = modal.querySelector('#reg-role').value;

        try {
            await authService.registerWithUsername(username, fullName, pass, role);
            modal.remove();
        } catch (err) {
            // Toast displayed inside service
        }
    });
}
