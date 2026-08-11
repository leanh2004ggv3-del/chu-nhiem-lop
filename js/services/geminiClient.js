/**
 * LLM Gateway (Gemini API Integration for AI Student Counselor)
 * Handles empathetic, encouraging AI psychological & academic counseling
 */

import { APP_CONFIG } from '../config.js';

export async function askGeminiCounselor(studentQuery, apiKey = '') {
    const activeKey = apiKey || APP_CONFIG.GEMINI_API_KEY || localStorage.getItem('gemini_api_key');

    const systemPrompt = `Bạn là "Gấu Trợ Lý AI" - một chuyên gia tư vấn tâm lý học đường và hỗ trợ học tập siêu thân thiện, ấm áp, thấu hiểu dành cho học sinh lớp 10A1. 
    Nhiệm vụ của bạn:
    1. Lắng nghe tâm tư của học sinh (áp lực học tập, điểm số, tình bạn, định hướng).
    2. Đưa ra lời khuyên chân thành, mang tính động viên, tích cực và dễ hiểu.
    3. Ngôn ngữ xưng hô: Gọi xưng "Gấu" và gọi học sinh là "em" hoặc "bạn".
    4. Giữ câu trả lời ngắn gọn (dưới 150 từ), có biểu tượng icon 🌟, 🐻, 📚, 💪 sinh động.`;

    if (activeKey) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        { role: 'user', parts: [{ text: `${systemPrompt}\n\nLời nhắn từ học sinh: "${studentQuery}"` }] }
                    ]
                })
            });

            if (response.ok) {
                const data = await response.json();
                const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (aiText) return aiText;
            }
        } catch (err) {
            console.warn('Gemini API Fetch failed, falling back to local Counselor Engine:', err);
        }
    }

    // Fallback Empathetic AI Counselor Responses if API key not provided
    return generateFallbackCounselorResponse(studentQuery);
}

function generateFallbackCounselorResponse(query) {
    const q = query.toLowerCase();
    
    if (q.includes('buồn') || q.includes('điểm kém') || q.includes('điểm 6') || q.includes('điểm 5')) {
        return `Gấu rất hiểu cảm giác của em lúc này! 🐻 Đừng để một điểm số làm em nản lòng nhé. Điểm số chỉ phản ánh một bài thi chứ không quyết định tương lai của em. Lần sau mình cùng xem lại lỗi sai để làm tốt hơn nha. Em đã nỗ lực nhiều rồi, cố lên em! 💪✨`;
    }
    if (q.includes('áp lực') || q.includes('mệt') || q.includes('căng thẳng')) {
        return `Nghe em chia sẻ, Gấu thương em lắm! 🌟 Học tập là một hành trình dài, em nhớ nghỉ ngơi 15 phút, hít thở thật sâu hoặc nghe một bản nhạc nhẹ nhé. Em đang làm rất tốt rồi, cứ thong thả tiến từng bước một em nha! 🍃🎧`;
    }
    if (q.includes('tập trung') || q.includes('ôn thi') || q.includes('bí quyết')) {
        return `Gấu bật mí cho em phương pháp Pomodoro cực hiệu quả nhé! 📚 Học tập trung 25 phút rồi nghỉ 5 phút. Tắt hết thông báo mạng xã hội trong lúc học. Em sẽ ngạc nhiên vì tốc độ hoàn thành bài tập của mình đó! Chúc em học tốt nha 🚀`;
    }

    return `Cảm ơn em đã chia sẻ với Gấu nhé! 🐻 Gấu luôn ở đây để lắng nghe và đồng hành cùng em trong mọi niềm vui hay lo âu ở trường lớp. Cùng cố gắng vì một tuần học thật rực rỡ nào! 🌈🎉`;
}
