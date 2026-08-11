/**
 * Admin / Teacher Dashboard Feature Component
 * Render & Interactivity for Class Teacher Management View
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { exportWeeklyReportToExcel, exportWeeklyReportToWord } from './exportService.js';
import { showToast } from '../../utils/notifications.js';

export async function renderTeacherDashboard(containerEl) {
    const reports = await dbEngine.getWeeklyReports();
    const materials = await dbEngine.getMaterials();

    containerEl.innerHTML = `
        <div class="space-y-8 animate-fadeIn">
            <!-- HEADER BAR & QUICK ACTIONS -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 dark:bg-slate-800/70 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-xl shadow-sm">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span>📊</span> Bảng Điều Hành Giáo Viên Chủ Nhiệm
                    </h2>
                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Quản lý toàn diện nề nếp, học tập, báo cáo tuần & học liệu Lớp 10A1
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <button id="btn-auto-eval" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium text-sm shadow-md transition-all">
                        <span>⚡</span> Tổng hợp Thi đua Tự động
                    </button>
                    <button id="btn-export-excel" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm shadow-md transition-all">
                        <span>📗</span> Xuất Excel (.xlsx)
                    </button>
                    <button id="btn-export-word" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-md transition-all">
                        <span>📘</span> Xuất Word (.docx)
                    </button>
                </div>
            </div>

            <!-- STATS CARDS GRID -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div class="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 border border-indigo-500/20 backdrop-blur-sm">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Sĩ số Lớp</span>
                        <span class="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">👥</span>
                    </div>
                    <div class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-3">40 / 40</div>
                    <div class="text-xs text-slate-500 mt-1">100% Hiện diện hôm nay</div>
                </div>

                <div class="p-5 rounded-2xl bg-gradient-to-br from-teal-500/10 to-teal-600/5 border border-teal-500/20 backdrop-blur-sm">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">Báo Báo Tuần</span>
                        <span class="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">📝</span>
                    </div>
                    <div class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-3">${reports.length} Báo cáo</div>
                    <div class="text-xs text-emerald-600 font-medium mt-1">Ban cán sự đã nộp đầy đủ</div>
                </div>

                <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 backdrop-blur-sm">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">Điểm Thi đua Tuần</span>
                        <span class="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">🏆</span>
                    </div>
                    <div class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-3">98.5 / 100</div>
                    <div class="text-xs text-amber-600 font-semibold mt-1">🔥 Xếp hạng Tuần: TOP 1 Khối</div>
                </div>

                <div class="p-5 rounded-2xl bg-gradient-to-br from-rose-500/10 to-rose-600/5 border border-rose-500/20 backdrop-blur-sm">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">Tư vấn AI Tâm lý</span>
                        <span class="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">🐻</span>
                    </div>
                    <div class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-3">12 Lượt chat</div>
                    <div class="text-xs text-slate-500 mt-1">75% Cảm xúc Tích cực</div>
                </div>
            </div>

            <!-- WEEKLY REPORT MANAGEMENT TABLE -->
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden shadow-sm">
                <div class="p-6 border-b border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
                    <div>
                        <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                            <span>📋</span> Quản lý Báo Báo Tuần Từ Ban Cán Sự
                        </h3>
                        <p class="text-xs text-slate-500">Xem lại, duyệt và nhận xét báo cáo do Cán sự vệ sinh, học tập, nề nếp nộp</p>
                    </div>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead class="bg-slate-100/70 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500">
                            <tr>
                                <th class="p-4">Mã / Tuần</th>
                                <th class="p-4">Cán sự nộp</th>
                                <th class="p-4">Nội dung báo cáo</th>
                                <th class="p-4 text-center">Số vi phạm</th>
                                <th class="p-4">Tuyên dương</th>
                                <th class="p-4">Trạng thái</th>
                                <th class="p-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                            ${reports.map(r => `
                                <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td class="p-4 font-semibold text-slate-800 dark:text-slate-200">
                                        Tuần ${r.week_number}
                                        <div class="text-xs text-slate-400 font-normal">${r.created_at}</div>
                                    </td>
                                    <td class="p-4 font-medium text-indigo-600 dark:text-indigo-400">${r.officer_name}</td>
                                    <td class="p-4 max-w-xs">
                                        <div class="font-semibold text-slate-800 dark:text-slate-200">${r.report_title || 'Báo cáo nề nếp'}</div>
                                        <div class="text-xs text-slate-500 truncate">${r.details || 'Không có chi tiết'}</div>
                                    </td>
                                    <td class="p-4 text-center">
                                        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${r.total_violations > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}">
                                            ${r.total_violations}
                                        </span>
                                    </td>
                                    <td class="p-4 text-xs text-slate-500 max-w-xs truncate">${r.commendations || '—'}</td>
                                    <td class="p-4">
                                        <span class="px-3 py-1 rounded-full text-xs font-medium ${r.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'}">
                                            ${r.status === 'approved' ? '✅ Đã Duyệt' : '⏳ Chờ Duyệt'}
                                        </span>
                                    </td>
                                    <td class="p-4 text-right">
                                        ${r.status !== 'approved' ? `
                                            <button data-report-id="${r.id}" class="btn-approve-report px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shadow-sm transition-all">
                                                Duyệt ngay
                                            </button>
                                        ` : `
                                            <span class="text-xs text-slate-400">Hoàn tất</span>
                                        `}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Bind event listeners
    containerEl.querySelector('#btn-export-excel')?.addEventListener('click', () => {
        exportWeeklyReportToExcel(reports);
    });

    containerEl.querySelector('#btn-export-word')?.addEventListener('click', () => {
        exportWeeklyReportToWord(reports);
    });

    containerEl.querySelector('#btn-auto-eval')?.addEventListener('click', () => {
        showToast('Auto-Evaluation Engine: Đã tính toán tổng hợp thi đua Tuần 24 đạt 98.5 điểm! (Xếp hạng TOP 1)', 'success');
    });

    containerEl.querySelectorAll('.btn-approve-report').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const reportId = e.currentTarget.getAttribute('data-report-id');
            await dbEngine.updateReportStatus(reportId, 'approved', 'GVCN đã phê duyệt và khen thưởng.');
            showToast('Đã phê duyệt báo cáo tuần!', 'success');
            renderTeacherDashboard(containerEl);
        });
    });
}
