/**
 * Student & Officer Portal Component
 * Easy, Gamified UI for Students & Class Officers with Fixed AI Counselor Messages
 */

import { dbEngine } from '../../services/supabaseClient.js';
import { askGeminiCounselor } from '../../services/geminiClient.js';
import { showToast } from '../../utils/notifications.js';

export async function renderStudentPortal(containerEl) {
    const materials = await dbEngine.getMaterials();
    const quizzes = await dbEngine.getQuizzes();
    const chats = await dbEngine.getCounselingChats();

    containerEl.innerHTML = `
        <div class="space-y-8 animate-fadeIn">
            <!-- HERO WELCOME BANNER -->
            <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-600 p-8 text-white shadow-xl">
                <div class="relative z-10 max-w-2xl">
                    <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold uppercase tracking-wider mb-4">
                        ✨ Cổng Học Sinh 10A1 - Kết Nối & Sáng Tạo
                    </span>
                    <h2 class="text-3xl md:text-4xl font-extrabold tracking-tight">
                        Chào mừng em đến với Góc Lớp Học 4.0! 🚀
                    </h2>
                    <p class="mt-2 text-emerald-100 text-sm md:text-base leading-relaxed">
                        Nơi em nộp báo cáo thi đua, học bài thông minh, chơi trò chơi trí tuệ và tâm sự 24/7 cùng Trợ Lý AI.
                    </p>
                </div>
                <div class="absolute right-4 bottom-0 opacity-20 md:opacity-40 text-9xl select-none pointer-events-none">
                    🎓
                </div>
            </div>

            <!-- MAIN GRID LAYOUT -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <!-- LEFT COLUMN (2 COLS): COUNSELING CHAT & SUBMIT REPORT -->
                <div class="lg:col-span-2 space-y-8">
                    
                    <!-- 1. CHAT TƯ VẤN TÂM LÝ GEMINI AI -->
                    <div class="bg-white/80 dark:bg-slate-800/80 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-sm flex flex-col h-[480px]">
                        <div class="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-700/80">
                            <div class="flex items-center gap-3">
                                <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-2xl shadow-md">
                                    🐻
                                </div>
                                <div>
                                    <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
                                        Gấu Trợ Lý AI - Tư Vấn Tâm Lý & Học Tập
                                    </h3>
                                    <p class="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Online 24/7 - Lắng nghe & Bảo mật 100%
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- CHAT MESSAGES BOX -->
                        <div id="chat-messages" class="flex-1 overflow-y-auto p-4 space-y-4 my-2 scrollbar-thin">
                            ${chats.map(c => {
                                const messageContent = c.message_text || c.message || '';
                                return `
                                    <div class="flex ${c.sender === 'student' ? 'justify-end' : 'justify-start'} items-end gap-2">
                                        ${c.sender === 'ai' ? '<span class="text-2xl">🐻</span>' : ''}
                                        <div class="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                            c.sender === 'student'
                                                ? 'bg-indigo-600 text-white rounded-br-none'
                                                : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/50'
                                        }">
                                            ${messageContent}
                                            <div class="text-[10px] mt-1 text-right ${c.sender === 'student' ? 'text-indigo-200' : 'text-slate-400'}">${c.time || ''}</div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>

                        <!-- CHAT INPUT FORM -->
                        <form id="form-ai-chat" class="flex items-center gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/80">
                            <input id="input-chat-msg" type="text" placeholder="Em muốn tâm sự hoặc hỏi Gấu điều gì nào? (Ví dụ: Em lo lắng bài thi sắp tới...)" 
                                   class="flex-1 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" required />
                            <button id="btn-send-chat" type="submit" class="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center gap-2 shadow-md transition-all">
                                <span>Gửi</span>
                                <span>🚀</span>
                            </button>
                        </form>
                    </div>

                    <!-- 2. BAN CÁN SỰ NỘP BÁO CÁO TUẦN -->
                    <div class="bg-white/80 dark:bg-slate-800/80 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-sm">
                        <div class="flex items-center justify-between mb-6">
                            <div>
                                <h3 class="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                    <span>📝</span> Nộp Báo Cáo Tuần (Dành Cho Ban Cán Sự)
                                </h3>
                                <p class="text-xs text-slate-500">Cán sự Lớp trưởng, Lớp phó, Cán sự học tập & Vệ sinh cập nhật tình hình lớp</p>
                            </div>
                        </div>

                        <form id="form-submit-report" class="space-y-4">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tên Cán Sự & Chức vụ</label>
                                    <input id="rep-officer" type="text" value="Trần Minh Quân (Lớp trưởng)" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" required />
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Loại Báo Cáo</label>
                                    <select id="rep-type" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white">
                                        <option value="general">Báo cáo Tổng hợp Nề nếp</option>
                                        <option value="study">Báo cáo Thi đua Học tập & Hoa điểm 10</option>
                                        <option value="cleaning">Báo cáo Trực nhật Vệ sinh</option>
                                    </select>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Số lượt Vi phạm (nếu có)</label>
                                    <input id="rep-violations" type="number" value="0" min="0" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" />
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nội dung Tuyên dương / Khen thưởng</label>
                                    <input id="rep-commendation" type="text" placeholder="Tuyên dương Tổ 1 trực nhật sạch sẽ..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white" />
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Chi tiết Báo cáo gửi GVCN</label>
                                <textarea id="rep-details" rows="3" placeholder="Ghi chú chi tiết công việc tuần qua..." class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"></textarea>
                            </div>

                            <button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2">
                                <span>Gửi Báo Cáo Cho Thầy Chủ Nhiệm</span>
                                <span>✨</span>
                            </button>
                        </form>
                    </div>

                </div>

                <!-- RIGHT COLUMN (1 COL): INTERACTIVE GAME & MATERIALS -->
                <div class="space-y-8">
                    
                    <!-- 3. TRÒ CHƠI HỌC TẬP TƯƠNG TÁC (GAME ZONE) -->
                    <div class="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-600/10 rounded-3xl border border-amber-500/20 p-6 shadow-sm">
                        <div class="flex items-center gap-3 mb-4">
                            <span class="text-3xl">🎯</span>
                            <div>
                                <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg">
                                    Chinh Phục Tri Thức
                                </h3>
                                <p class="text-xs text-amber-600 font-medium">Trả lời đúng nhận +15 điểm thi đua!</p>
                            </div>
                        </div>

                        <div id="quiz-card-container" class="bg-white/90 dark:bg-slate-800/90 rounded-2xl p-5 border border-amber-200 dark:border-slate-700 space-y-4">
                            <div class="text-xs font-bold text-amber-600 uppercase tracking-wider">Câu hỏi đố vui tuần này:</div>
                            <div class="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug">
                                Chiến thắng Điện Biên Phủ lừng lẫy năm châu, chấn động địa cầu diễn ra vào năm nào?
                            </div>

                            <div class="grid grid-cols-2 gap-2" id="quiz-options">
                                <button data-ans="0" class="btn-quiz-opt p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-amber-50 dark:hover:bg-slate-700 text-left transition-all">A. 1945</button>
                                <button data-ans="1" class="btn-quiz-opt p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-amber-50 dark:hover:bg-slate-700 text-left transition-all">B. 1954</button>
                                <button data-ans="2" class="btn-quiz-opt p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-amber-50 dark:hover:bg-slate-700 text-left transition-all">C. 1968</button>
                                <button data-ans="3" class="btn-quiz-opt p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-amber-50 dark:hover:bg-slate-700 text-left transition-all">D. 1975</button>
                            </div>
                        </div>
                    </div>

                    <!-- 4. KHO TÀI LIỆU HỌC TẬP -->
                    <div class="bg-white/80 dark:bg-slate-800/80 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-sm">
                        <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2 mb-4">
                            <span>📚</span> Kho Học Liệu Lớp 10A1
                        </h3>

                        <div class="space-y-3">
                            ${materials.map(m => `
                                <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between hover:border-indigo-400 transition-all">
                                    <div class="flex items-center gap-3">
                                        <span class="text-2xl">📄</span>
                                        <div>
                                            <div class="font-semibold text-xs text-slate-800 dark:text-slate-200">${m.title}</div>
                                            <div class="text-[11px] text-slate-400">${m.subject} • ${m.file_size || 'PDF'}</div>
                                        </div>
                                    </div>
                                    <a href="${m.file_url}" target="_blank" class="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 transition-all">
                                        Tải về
                                    </a>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    `;

    // Scroll chat box to bottom
    const chatBox = containerEl.querySelector('#chat-messages');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

    // Bind Chat Form Event
    const chatForm = containerEl.querySelector('#form-ai-chat');
    const chatInput = containerEl.querySelector('#input-chat-msg');
    const sendBtn = containerEl.querySelector('#btn-send-chat');

    chatForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userMsg = chatInput.value.trim();
        if (!userMsg) return;

        if (sendBtn) sendBtn.disabled = true;

        // 1. Save & Render Student Message
        await dbEngine.addCounselingMessage('student', userMsg);
        chatInput.value = '';
        await renderStudentPortal(containerEl);

        // 2. Query Gemini AI Counselor
        const aiReply = await askGeminiCounselor(userMsg);
        await dbEngine.addCounselingMessage('ai', aiReply);

        // 3. Re-render updated chat history
        await renderStudentPortal(containerEl);
    });

    // Bind Report Form Event
    const reportForm = containerEl.querySelector('#form-submit-report');
    reportForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const officer = containerEl.querySelector('#rep-officer').value;
        const type = containerEl.querySelector('#rep-type').value;
        const violations = parseInt(containerEl.querySelector('#rep-violations').value || '0', 10);
        const commendation = containerEl.querySelector('#rep-commendation').value;
        const details = containerEl.querySelector('#rep-details').value;

        await dbEngine.addWeeklyReport({
            week_number: 24,
            officer_name: officer,
            report_type: type,
            total_violations: violations,
            commendations: commendation,
            details: details
        });

        showToast('Báo cáo đã được gửi thành công đến Thầy Chủ Nhiệm! 🌟', 'success');
        reportForm.reset();
    });

    // Bind Quiz Answer Event
    containerEl.querySelectorAll('.btn-quiz-opt').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const ans = e.currentTarget.getAttribute('data-ans');
            if (ans === '1') {
                showToast('🎉 CHÍNH XÁC! Bạn nhận được +15 Điểm thi đua cho lớp!', 'success');
                e.currentTarget.classList.add('bg-emerald-500', 'text-white');
            } else {
                showToast('Hơi tiếc một chút! Đáp án đúng là 1954 em nhé. Cố lên ở câu sau!', 'warning');
            }
        });
    });
}
