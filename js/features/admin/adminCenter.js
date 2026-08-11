/**
 * Admin Management Control Center (Khu vực Quản trị Admin Toàn diện)
 * Handles full CRUD, User Approvals & Configuration for all Website modules
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { APP_CONFIG } from '../../config.js';
import { showToast } from '../../utils/notifications.js';

export async function renderAdminCenter(containerEl) {
    const users = await dbEngine.getUsers();
    const reports = await dbEngine.getWeeklyReports();
    const materials = await dbEngine.getMaterials();
    const quizzes = await dbEngine.getQuizzes();
    const chats = await dbEngine.getCounselingChats();

    const pendingTeachers = users.filter(u => u.role === 'teacher' && u.status === 'pending_approval');

    containerEl.innerHTML = `
        <div class="space-y-8 animate-fadeIn">
            
            <!-- ADMIN HEADER BANNER -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 rounded-3xl text-white shadow-xl border border-slate-800">
                <div>
                    <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold uppercase tracking-wider mb-3">
                        ⚡ Trung Tâm Quản Trị Hệ Thống (Super-Admin Control Panel)
                    </span>
                    <h2 class="text-3xl font-extrabold tracking-tight">
                        Quản Lý Toàn Diện Website Classroom App 4.0
                    </h2>
                    <p class="text-slate-400 text-sm mt-1">
                        Lớp: ${APP_CONFIG.CLASS_NAME} • GVCN: ${APP_CONFIG.TEACHER_NAME} • CSDL: Supabase PostgreSQL
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    ${pendingTeachers.length > 0 ? `
                        <span class="px-3.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                            ⏳ ${pendingTeachers.length} Yêu cầu GVCN Chờ Phê Duyệt
                        </span>
                    ` : `
                        <span class="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Database Live Active
                        </span>
                    `}
                </div>
            </div>

            <!-- ADMIN SYSTEM STATS CARDS -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Tài khoản</div>
                    <div class="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">${users.length}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">Giáo viên & Học sinh</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Báo cáo tuần</div>
                    <div class="text-2xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">${reports.length}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">Ban cán sự đã nộp</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Học liệu</div>
                    <div class="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">${materials.length}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">Bài giảng & Đề thi</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Game trắc nghiệm</div>
                    <div class="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">${quizzes.length}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">Đố vui tương tác</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Lượt Chat AI</div>
                    <div class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${chats.length}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">Tư vấn tâm lý học đường</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div class="text-xs font-semibold text-slate-400">Xếp hạng Lớp</div>
                    <div class="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">TOP 1</div>
                    <div class="text-[10px] text-amber-500 font-semibold mt-0.5">98.5 / 100 Điểm</div>
                </div>
            </div>

            <!-- ADMIN MODULE NAVIGATION SUB-TABS -->
            <div class="bg-white/80 dark:bg-slate-800/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-x-auto flex items-center gap-2">
                <button data-admin-subtab="users" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold transition-all bg-indigo-600 text-white shadow-md flex items-center gap-1.5">
                    👥 Quản lý Tài khoản (${users.length})
                    ${pendingTeachers.length > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">${pendingTeachers.length}</span>` : ''}
                </button>
                <button data-admin-subtab="reports" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                    📋 Quản lý Báo cáo Tuần (${reports.length})
                </button>
                <button data-admin-subtab="materials" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                    📚 Kho Học liệu (${materials.length})
                </button>
                <button data-admin-subtab="quizzes" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                    🎯 Quản lý Game Trắc nghiệm (${quizzes.length})
                </button>
                <button data-admin-subtab="ai-logs" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                    🐻 Nhật ký Chat AI Tâm lý (${chats.length})
                </button>
                <button data-admin-subtab="system" class="admin-subtab-btn px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                    ⚙️ Cấu hình Hệ thống
                </button>
            </div>

            <!-- DYNAMIC SUBTAB CONTENT CONTAINER -->
            <div id="admin-subtab-content">
                <!-- Injected via JavaScript -->
            </div>

        </div>
    `;

    // Subtab Switching Handler
    const subtabContainer = containerEl.querySelector('#admin-subtab-content');

    const renderSubtabView = async (subtabName) => {
        if (subtabName === 'users') {
            renderAdminUsersTab(subtabContainer, users, containerEl);
        } else if (subtabName === 'reports') {
            renderAdminReportsTab(subtabContainer, reports, containerEl);
        } else if (subtabName === 'materials') {
            renderAdminMaterialsTab(subtabContainer, materials, containerEl);
        } else if (subtabName === 'quizzes') {
            renderAdminQuizzesTab(subtabContainer, quizzes, containerEl);
        } else if (subtabName === 'ai-logs') {
            renderAdminAiLogsTab(subtabContainer, chats);
        } else if (subtabName === 'system') {
            renderAdminSystemTab(subtabContainer);
        }
    };

    containerEl.querySelectorAll('.admin-subtab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.currentTarget.getAttribute('data-admin-subtab');
            containerEl.querySelectorAll('.admin-subtab-btn').forEach(b => {
                b.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
                b.classList.add('text-slate-600', 'dark:text-slate-300');
            });
            e.currentTarget.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
            e.currentTarget.classList.remove('text-slate-600', 'dark:text-slate-300');
            renderSubtabView(tab);
        });
    });

    // Default view
    renderSubtabView('users');
}

// ====================================================================
// SUBTAB 1: QUẢN LÝ TÀI KHOẢN & PHÂN QUYỀN VÀ XÁC DUYỆT GVCN
// ====================================================================
function renderAdminUsersTab(containerEl, users, rootContainer) {
    const pendingTeachers = users.filter(u => u.role === 'teacher' && u.status === 'pending_approval');

    containerEl.innerHTML = `
        <div class="space-y-6">
            
            <!-- PENDING TEACHERS APPROVAL CARD -->
            ${pendingTeachers.length > 0 ? `
                <div class="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-600/10 rounded-2xl border border-amber-500/30 p-6 shadow-sm space-y-4">
                    <div class="flex items-center gap-3">
                        <span class="text-2xl animate-bounce">⏳</span>
                        <div>
                            <h3 class="text-lg font-extrabold text-slate-900 dark:text-amber-300">
                                Danh Sách Yêu Cầu Đăng Ký GVCN/Admin Chờ Phê Duyệt (${pendingTeachers.length})
                            </h3>
                            <p class="text-xs text-amber-700 dark:text-amber-400">
                                Người dùng đăng ký vai trò GVCN cần được Admin hiện tại xác duyệt trước khi truy cập Admin Control Panel.
                            </p>
                        </div>
                    </div>

                    <div class="space-y-3">
                        ${pendingTeachers.map(pt => `
                            <div class="p-4 rounded-xl bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                                <div>
                                    <div class="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                                        <span>👨‍🏫 ${pt.full_name}</span>
                                        <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-bold">Chờ duyệt</span>
                                    </div>
                                    <div class="text-xs text-slate-500 mt-0.5">${pt.email} • Lớp ${pt.class_name || '10A1'}</div>
                                </div>
                                <div class="flex items-center gap-2">
                                    <button data-user-id="${pt.id}" class="btn-approve-teacher px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all">
                                        ✅ Phê Duyệt GVCN
                                    </button>
                                    <button data-user-id="${pt.id}" class="btn-reject-teacher px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-xs transition-all">
                                        ❌ Chuyển Học Sinh
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- ADD USER FORM -->
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                    <span>➕</span> Thêm Học Sinh / Thành Viên Mới
                </h3>

                <form id="form-admin-add-user" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Họ và Tên</label>
                        <input id="user-fullname" type="text" placeholder="Nguyễn Văn A..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email / Username</label>
                        <input id="user-email" type="text" placeholder="student_a hoặc nva@school.edu.vn..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Vai Trò (Role)</label>
                        <select id="user-role" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white">
                            <option value="student">🎓 Học sinh (Student)</option>
                            <option value="officer">📋 Ban Cán sự Lớp (Officer)</option>
                            <option value="teacher">👨‍🏫 Giáo viên Chủ nhiệm (Teacher/Admin)</option>
                        </select>
                    </div>
                    <div class="flex items-end">
                        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all">
                            Thêm Thành Viên
                        </button>
                    </div>
                </form>
            </div>

            <!-- USERS TABLE -->
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                <div class="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <h3 class="font-bold text-slate-800 dark:text-slate-100">Danh Sách Người Dùng Lớp 10A1</h3>
                    <span class="text-xs text-slate-400 font-medium">Tổng cộng: ${users.length} tài khoản</span>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead class="bg-slate-100 dark:bg-slate-900 text-xs uppercase font-semibold text-slate-500">
                            <tr>
                                <th class="p-4">Username</th>
                                <th class="p-4">Họ và Tên</th>
                                <th class="p-4">Email</th>
                                <th class="p-4">Lớp</th>
                                <th class="p-4">Vai Trò</th>
                                <th class="p-4">Trạng Thái</th>
                                <th class="p-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                            ${users.map(u => `
                                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td class="p-4 font-mono font-bold text-indigo-600 dark:text-indigo-400 text-xs">${u.username || u.id}</td>
                                    <td class="p-4 font-bold text-slate-800 dark:text-slate-100">${u.full_name}</td>
                                    <td class="p-4 text-xs text-slate-500">${u.email || u.username + '@school.edu.vn'}</td>
                                    <td class="p-4 text-xs font-semibold">${u.class_name || '10A1'}</td>
                                    <td class="p-4">
                                        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${
                                            u.role === 'teacher'
                                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                                                : u.role === 'officer'
                                                ? 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                        }">
                                            ${u.role === 'teacher' ? '👨‍🏫 GVCN' : u.role === 'officer' ? '📋 Ban Cán sự' : '🎓 Học sinh'}
                                        </span>
                                    </td>
                                    <td class="p-4">
                                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${u.status === 'pending_approval' ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'bg-emerald-100 text-emerald-700'}">
                                            ${u.status === 'pending_approval' ? '⏳ Chờ duyệt' : '✅ Đã duyệt'}
                                        </span>
                                    </td>
                                    <td class="p-4 text-right">
                                        <button data-user-id="${u.id}" class="btn-delete-user px-3 py-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-all">
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Approve Teacher Request Event
    containerEl.querySelectorAll('.btn-approve-teacher').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const uid = e.currentTarget.getAttribute('data-user-id');
            await dbEngine.updateUserRoleStatus(uid, 'teacher', 'approved');
            showToast('✅ Đã phê duyệt quyền Giáo viên Chủ nhiệm (Admin) thành công!', 'success');
            renderAdminCenter(rootContainer);
        });
    });

    // Reject Teacher Request Event
    containerEl.querySelectorAll('.btn-reject-teacher').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const uid = e.currentTarget.getAttribute('data-user-id');
            await dbEngine.updateUserRoleStatus(uid, 'student', 'approved');
            showToast('Đã chuyển tài khoản về quyền Học sinh!', 'info');
            renderAdminCenter(rootContainer);
        });
    });

    // Add User Event
    containerEl.querySelector('#form-admin-add-user')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const full_name = containerEl.querySelector('#user-fullname').value;
        const email = containerEl.querySelector('#user-email').value;
        const role = containerEl.querySelector('#user-role').value;

        await dbEngine.addUser({ username: email.split('@')[0], password: '123456', full_name, email, role, status: 'approved', class_name: '10A1' });
        showToast('Đã thêm người dùng mới thành công!', 'success');
        renderAdminCenter(rootContainer);
    });

    // Delete User Event
    containerEl.querySelectorAll('.btn-delete-user').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const uid = e.currentTarget.getAttribute('data-user-id');
            await dbEngine.deleteUser(uid);
            showToast('Đã xóa người dùng khỏi hệ thống!', 'info');
            renderAdminCenter(rootContainer);
        });
    });
}

// ====================================================================
// SUBTAB 2: QUẢN LÝ BÁO CÁO TUẦN (WEEKLY REPORTS ADMIN)
// ====================================================================
function renderAdminReportsTab(containerEl, reports, rootContainer) {
    containerEl.innerHTML = `
        <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div class="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <h3 class="font-bold text-slate-800 dark:text-slate-100">Quản Lý Toàn Bộ Báo Cáo Tuần Ban Cán Sự</h3>
                <span class="text-xs text-slate-400">Tổng cộng: ${reports.length} báo cáo</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                    <thead class="bg-slate-100 dark:bg-slate-900 text-xs uppercase font-semibold text-slate-500">
                        <tr>
                            <th class="p-4">Tuần / Ngày</th>
                            <th class="p-4">Cán sự nộp</th>
                            <th class="p-4">Loại báo cáo</th>
                            <th class="p-4 text-center">Số vi phạm</th>
                            <th class="p-4">Chi tiết / Tuyên dương</th>
                            <th class="p-4">Trạng thái</th>
                            <th class="p-4 text-right">Thao tác Admin</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                        ${reports.map(r => `
                            <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td class="p-4 font-bold text-slate-800 dark:text-slate-100">
                                    Tuần ${r.week_number}
                                    <div class="text-[11px] text-slate-400 font-normal">${r.created_at}</div>
                                </td>
                                <td class="p-4 font-semibold text-indigo-600 dark:text-indigo-400">${r.officer_name}</td>
                                <td class="p-4 text-xs font-medium">${r.report_title || r.report_type}</td>
                                <td class="p-4 text-center">
                                    <span class="px-2.5 py-1 rounded-full text-xs font-bold ${r.total_violations > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}">
                                        ${r.total_violations}
                                    </span>
                                </td>
                                <td class="p-4 text-xs max-w-xs truncate">${r.commendations || r.details || '—'}</td>
                                <td class="p-4">
                                    <span class="px-3 py-1 rounded-full text-xs font-semibold ${r.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'}">
                                        ${r.status === 'approved' ? '✅ Đã Duyệt' : '⏳ Chờ Duyệt'}
                                    </span>
                                </td>
                                <td class="p-4 text-right flex items-center justify-end gap-2">
                                    ${r.status !== 'approved' ? `
                                        <button data-rep-id="${r.id}" class="btn-admin-approve px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Duyệt</button>
                                    ` : ''}
                                    <button data-rep-id="${r.id}" class="btn-admin-del-rep px-3 py-1 rounded-lg text-rose-500 hover:bg-rose-50 text-xs font-bold">Xóa</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    containerEl.querySelectorAll('.btn-admin-approve').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-rep-id');
            await dbEngine.updateReportStatus(id, 'approved', 'Admin đã phê duyệt');
            showToast('Đã phê duyệt báo cáo!', 'success');
            renderAdminCenter(rootContainer);
        });
    });

    containerEl.querySelectorAll('.btn-admin-del-rep').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-rep-id');
            await dbEngine.deleteReport(id);
            showToast('Đã xóa báo cáo!', 'info');
            renderAdminCenter(rootContainer);
        });
    });
}

// ====================================================================
// SUBTAB 3: QUẢN LÝ HỌC LIỆU (MATERIALS ADMIN)
// ====================================================================
function renderAdminMaterialsTab(containerEl, materials, rootContainer) {
    containerEl.innerHTML = `
        <div class="space-y-6">
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Thêm Học Liệu Mới Cho Lớp</h3>
                <form id="form-admin-add-material" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên bài giảng / Đề thi</label>
                        <input id="admin-mat-title" type="text" placeholder="Đề ôn thi học kỳ II..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Môn học</label>
                        <input id="admin-mat-subject" type="text" placeholder="Toán, Văn, Lý, Hóa..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Link File / URL PDF</label>
                        <input id="admin-mat-url" type="url" value="https://example.com/tai-lieu-10a1.pdf" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div class="md:col-span-3 flex justify-end">
                        <button type="submit" class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md">Tải Lên Học Liệu</button>
                    </div>
                </form>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${materials.map(m => `
                    <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between shadow-sm">
                        <div>
                            <div class="font-bold text-slate-800 dark:text-slate-100 text-sm">${m.title}</div>
                            <div class="text-xs text-slate-400 mt-1">${m.subject} • Nộp bởi ${m.uploaded_by || 'GVCN'}</div>
                        </div>
                        <button data-mat-id="${m.id}" class="btn-admin-del-mat p-2 rounded-lg text-rose-500 hover:bg-rose-50 text-xs font-bold">Xóa</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    containerEl.querySelector('#form-admin-add-material')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = containerEl.querySelector('#admin-mat-title').value;
        const subject = containerEl.querySelector('#admin-mat-subject').value;
        const url = containerEl.querySelector('#admin-mat-url').value;

        await dbEngine.addMaterial({ title, subject, file_url: url, category: 'lecture', file_size: '2.0 MB' });
        showToast('Đã thêm học liệu thành công!', 'success');
        renderAdminCenter(rootContainer);
    });

    containerEl.querySelectorAll('.btn-admin-del-mat').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-mat-id');
            await dbEngine.deleteMaterial(id);
            showToast('Đã xóa học liệu!', 'info');
            renderAdminCenter(rootContainer);
        });
    });
}

// ====================================================================
// SUBTAB 4: QUẢN LÝ GAME TRẮC NGHIỆM (QUIZZES ADMIN)
// ====================================================================
function renderAdminQuizzesTab(containerEl, quizzes, rootContainer) {
    containerEl.innerHTML = `
        <div class="space-y-6">
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
                    <span>🎯</span> Tạo Câu Hỏi Game Trắc Nghiệm Thi Đua Mới
                </h3>

                <form id="form-admin-add-quiz" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên Thử thách Trắc nghiệm</label>
                            <input id="quiz-title" type="text" placeholder="Đố vui Kiến thức Sinh học Tuần 24..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Môn / Lĩnh vực</label>
                            <input id="quiz-subject" type="text" placeholder="Sinh học, Địa lý, Tiếng Anh..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nội dung Câu Hỏi</label>
                        <input id="quiz-question" type="text" placeholder="Thành phố nào là thủ đô của Việt Nam?" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>

                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <input id="quiz-opt-0" type="text" placeholder="Đáp án A" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white" required />
                        <input id="quiz-opt-1" type="text" placeholder="Đáp án B" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white" required />
                        <input id="quiz-opt-2" type="text" placeholder="Đáp án C" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white" required />
                        <input id="quiz-opt-3" type="text" placeholder="Đáp án D" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white" required />
                    </div>

                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <label class="text-xs font-semibold text-slate-600 dark:text-slate-300">Đáp án Đúng:</label>
                            <select id="quiz-correct-ans" class="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white font-bold">
                                <option value="0">A</option>
                                <option value="1">B</option>
                                <option value="2">C</option>
                                <option value="3">D</option>
                            </select>
                        </div>
                        <button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md">
                            Tạo Game Trắc Nghiệm
                        </button>
                    </div>
                </form>
            </div>

            <div class="space-y-3">
                ${quizzes.map(q => `
                    <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div>
                            <div class="font-bold text-slate-800 dark:text-slate-100 text-sm">${q.title}</div>
                            <div class="text-xs text-slate-400 mt-1">${q.subject} • Thưởng +${q.points_reward || 15} Điểm thi đua</div>
                        </div>
                        <button data-quiz-id="${q.id}" class="btn-admin-del-quiz p-2 rounded-lg text-rose-500 hover:bg-rose-50 text-xs font-bold">Xóa</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    containerEl.querySelector('#form-admin-add-quiz')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = containerEl.querySelector('#quiz-title').value;
        const subject = containerEl.querySelector('#quiz-subject').value;
        const question = containerEl.querySelector('#quiz-question').value;
        const opt0 = containerEl.querySelector('#quiz-opt-0').value;
        const opt1 = containerEl.querySelector('#quiz-opt-1').value;
        const opt2 = containerEl.querySelector('#quiz-opt-2').value;
        const opt3 = containerEl.querySelector('#quiz-opt-3').value;
        const correct = parseInt(containerEl.querySelector('#quiz-correct-ans').value, 10);

        await dbEngine.addQuiz({
            title,
            subject,
            points_reward: 15,
            questions: [{ question, options: [opt0, opt1, opt2, opt3], answer: correct }]
        });

        showToast('Đã tạo câu hỏi Game trắc nghiệm mới!', 'success');
        renderAdminCenter(rootContainer);
    });

    containerEl.querySelectorAll('.btn-admin-del-quiz').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-quiz-id');
            await dbEngine.deleteQuiz(id);
            showToast('Đã xóa câu hỏi!', 'info');
            renderAdminCenter(rootContainer);
        });
    });
}

// ====================================================================
// SUBTAB 5: NHẬT KÝ & TƯ VẤN AI TÂM LÝ (AI LOGS & ANALYTICS)
// ====================================================================
function renderAdminAiLogsTab(containerEl, chats) {
    containerEl.innerHTML = `
        <div class="space-y-6">
            <div class="p-6 rounded-2xl bg-gradient-to-r from-rose-500/10 via-amber-500/5 to-indigo-500/10 border border-rose-500/20">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
                    <span>🐻</span> Thống Kê & Phân Tích Cảm Xúc Học Sinh Qua AI Counselor
                </h3>
                <p class="text-xs text-slate-500 mt-1">Giám sát tổng quan xu hướng tâm lý học đường (Bảo mật thông tin cá nhân học sinh 100%)</p>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div class="p-4 rounded-xl bg-white dark:bg-slate-800 border border-emerald-500/20 text-center">
                        <div class="text-xs text-emerald-600 font-bold uppercase">Cảm Xúc Tích Cực</div>
                        <div class="text-2xl font-extrabold text-emerald-600 mt-1">75%</div>
                    </div>
                    <div class="p-4 rounded-xl bg-white dark:bg-slate-800 border border-amber-500/20 text-center">
                        <div class="text-xs text-amber-600 font-bold uppercase">Áp Lực Điểm Số / Thi Cử</div>
                        <div class="text-2xl font-extrabold text-amber-600 mt-1">18%</div>
                    </div>
                    <div class="p-4 rounded-xl bg-white dark:bg-slate-800 border border-indigo-500/20 text-center">
                        <div class="text-xs text-indigo-600 font-bold uppercase">Cần GVCN Lắng Nghe</div>
                        <div class="text-2xl font-extrabold text-indigo-600 mt-1">7%</div>
                    </div>
                </div>
            </div>

            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Nhật Ký Các Cuộc Đàm Thoại AI Tâm Lý</h3>
                <div class="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    ${chats.map(c => {
                        const msgContent = c.message_text || c.message || '';
                        return `
                            <div class="p-3.5 rounded-xl ${c.sender === 'student' ? 'bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}">
                                <div class="flex items-center justify-between text-xs font-bold mb-1">
                                    <span class="${c.sender === 'student' ? 'text-indigo-600 dark:text-indigo-400' : 'text-emerald-600 dark:text-emerald-400'}">
                                        ${c.sender === 'student' ? '🎓 Học sinh' : '🐻 Gấu Trợ Lý AI'}
                                    </span>
                                    <span class="text-slate-400 font-normal text-[10px]">${c.time || ''}</span>
                                </div>
                                <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">${msgContent}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

// ====================================================================
// SUBTAB 6: CẤU HÌNH HỆ THỐNG & API KEYS (SYSTEM CONFIG)
// ====================================================================
function renderAdminSystemTab(containerEl) {
    containerEl.innerHTML = `
        <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-6">
            <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
                <span>⚙️</span> Cấu Hình Thông Tin Lớp Học & CSDL Cloud
            </h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên Lớp Chủ Nhiệm</label>
                    <input type="text" value="${APP_CONFIG.CLASS_NAME}" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" readonly />
                </div>
                <div>
                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Giáo Viên Chủ Nhiệm</label>
                    <input type="text" value="${APP_CONFIG.TEACHER_NAME}" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" readonly />
                </div>
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Supabase Project URL</label>
                <input type="text" value="${APP_CONFIG.SUPABASE_URL}" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono dark:text-white" readonly />
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Supabase Anon Public Key</label>
                <textarea rows="2" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono dark:text-white" readonly>${APP_CONFIG.SUPABASE_ANON_KEY}</textarea>
            </div>

            <div class="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                <button id="btn-admin-reconfig-db" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md">
                    Cập Nhật API Keys Mới
                </button>
            </div>
        </div>
    `;

    containerEl.querySelector('#btn-admin-reconfig-db')?.addEventListener('click', () => {
        document.getElementById('btn-open-db-modal')?.click();
    });
}
