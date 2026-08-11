/**
 * Materials & Game Manager Component
 * Enables CRUD for class learning resources and interactive quiz games
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { showToast } from '../../utils/notifications.js';

export async function renderMaterialsManager(containerEl) {
    const materials = await dbEngine.getMaterials();

    containerEl.innerHTML = `
        <div class="space-y-8 animate-fadeIn">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 dark:bg-slate-800/70 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-xl shadow-sm">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span>📚</span> Quản Lý Học Liệu & Trò Chơi Trắc Nghiệm
                    </h2>
                    <p class="text-sm text-slate-500">Tải lên bài giảng, đề thi và thiết kế câu hỏi trắc nghiệm tương tác cho lớp</p>
                </div>
            </div>

            <!-- UPLOAD MATERIAL FORM -->
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-sm">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
                    <span>➕</span> Thêm Tài Liệu Học Tập Mới
                </h3>

                <form id="form-add-material" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên tài liệu / Bài giảng</label>
                        <input id="mat-title" type="text" placeholder="Đề ôn tập giữa học kỳ 2 Môn Hóa..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Môn học</label>
                        <input id="mat-subject" type="text" placeholder="Hóa học, Toán, Văn..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Link File / Đường dẫn PDF</label>
                        <input id="mat-url" type="url" value="https://example.com/tai-lieu-hoc-tap.pdf" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                    </div>

                    <div class="md:col-span-3 flex justify-end">
                        <button type="submit" class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-md transition-all">
                            Tải Lên Kho Học Liệu
                        </button>
                    </div>
                </form>
            </div>

            <!-- MATERIALS LIST -->
            <div class="bg-white/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-sm">
                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Danh Sách Học Liệu Hiện Có</h3>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${materials.map(m => `
                        <div class="p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                            <div>
                                <div class="font-bold text-sm text-slate-800 dark:text-slate-100">${m.title}</div>
                                <div class="text-xs text-slate-500 mt-1">${m.subject} • Nộp bởi ${m.uploaded_by || 'GVCN'}</div>
                            </div>
                            <button data-mat-id="${m.id}" class="btn-delete-mat p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs transition-all">
                                Xóa
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    // Bind Add Event
    containerEl.querySelector('#form-add-material')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = containerEl.querySelector('#mat-title').value;
        const subject = containerEl.querySelector('#mat-subject').value;
        const url = containerEl.querySelector('#mat-url').value;

        await dbEngine.addMaterial({ title, subject, file_url: url, category: 'lecture', file_size: '1.5 MB' });
        showToast('Đã thêm học liệu mới thành công!', 'success');
        renderMaterialsManager(containerEl);
    });

    // Bind Delete Event
    containerEl.querySelectorAll('.btn-delete-mat').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-mat-id');
            await dbEngine.deleteMaterial(id);
            showToast('Đã xóa học liệu!', 'info');
            renderMaterialsManager(containerEl);
        });
    });
}
