/**
 * Configuration & Constant Definitions
 * Classroom Management App (Dự án Classroom App - 10A1)
 */

export const APP_CONFIG = {
    APP_NAME: 'Classroom App 4.0',
    CLASS_NAME: 'Lớp 10A1',
    SCHOOL_YEAR: '2025 - 2026',
    TEACHER_NAME: 'Thầy Dang Van Sach',
    TOTAL_STUDENTS: 40,
    
    // Live Supabase Credentials chính thức của Thầy/Cô
    SUPABASE_URL: 'https://fyjsfinxgfjcyuriijoe.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5anNmaW54Z2ZqY3l1cmlpam9lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0Mzk0NjIsImV4cCI6MjEwMjAxNTQ2Mn0.9KoZpBHOT8iGZLaxQ7SyzcXfnFtJlrUeKhb9YsiA7u8',

    // Gemini LLM API Key
    GEMINI_API_KEY: localStorage.getItem('gemini_api_key') || '',
    
    // Role definitions
    ROLES: {
        TEACHER: { id: 'teacher', name: 'Giáo viên Chủ nhiệm', icon: 'shield-check', color: 'indigo' },
        OFFICER: { id: 'officer', name: 'Ban Cán sự Lớp', icon: 'clipboard-list', color: 'teal' },
        STUDENT: { id: 'student', name: 'Học sinh', icon: 'sparkles', color: 'rose' }
    }
};

// Initial Mock Data Fallback
export const MOCK_DATA = {
    weeklyReports: [
        {
            id: 'rep-01',
            week_number: 24,
            officer_name: 'Trần Minh Quân (Lớp trưởng)',
            report_type: 'general',
            report_title: 'Báo cáo Tổng hợp Nề nếp Tuần 24',
            total_violations: 2,
            commendations: 'Tuyên dương Tổ 1 và Tổ 3 vệ sinh sạch sẽ, tham gia phong trào hoa điểm 10 tích cực.',
            details: '1 học sinh đi trễ 5 phút vào thứ Ba (Đã nhắc nhở). 1 học sinh quên đồng phục thể dục.',
            status: 'approved',
            created_at: '2026-08-10 17:30'
        },
        {
            id: 'rep-02',
            week_number: 24,
            officer_name: 'Lê Hoàng Anh (Cán sự Học tập)',
            report_type: 'study',
            report_title: 'Báo cáo Học tập & Điểm 10 Tuần 24',
            total_violations: 0,
            commendations: 'Tuần qua lớp đạt 18 điểm 10 môn Toán, Văn, Anh.',
            details: '100% học sinh chuẩn bị bài cũ đầy đủ trước khi đến lớp.',
            status: 'submitted',
            created_at: '2026-08-11 08:15'
        }
    ],

    materials: [
        {
            id: 'mat-01',
            title: 'Chuyên đề Ôn tập Học kỳ II - Môn Toán 10',
            subject: 'Toán học',
            category: 'lecture',
            file_url: 'https://example.com/on-tap-toan-10.pdf',
            file_size: '2.4 MB',
            uploaded_by: 'Thầy Dang Van Sach',
            created_at: '2026-08-05'
        },
        {
            id: 'mat-02',
            title: 'Bộ Đề thi Đánh giá Năng lực Môn Tiếng Anh',
            subject: 'Tiếng Anh',
            category: 'exam',
            file_url: 'https://example.com/de-thi-tieng-anh.pdf',
            file_size: '1.8 MB',
            uploaded_by: 'Thầy Dang Van Sach',
            created_at: '2026-08-08'
        }
    ],

    quizzes: [
        {
            id: 'quiz-01',
            title: 'Thử thách Tri thức Tuần 24 - Đố vui Lịch sử & Địa lý',
            subject: 'Khám phá',
            points_reward: 15,
            questions: [
                {
                    question: 'Chiến thắng Điện Biên Phủ diễn ra vào năm nào?',
                    options: ['1945', '1954', '1968', '1975'],
                    answer: 1
                },
                {
                    question: 'Ngọn núi nào cao nhất Việt Nam và được mệnh danh là Nóc nhà Đông Dương?',
                    options: ['Mẫu Sơn', 'Bà Nà', 'Fansipan', 'Tây Côn Lĩnh'],
                    answer: 2
                }
            ]
        }
    ],

    counselingHistory: [
        {
            id: 'chat-01',
            sender: 'student',
            message: 'Em chào Gấu Trợ lý AI! Tuần này em bị điểm 6 môn Vật Lý, em thấy hơi nản lòng...',
            time: '14:20'
        },
        {
            id: 'chat-02',
            sender: 'ai',
            message: 'Chào em nhé! Đừng quá buồn nha. Một điểm 6 không thể định nghĩa năng lực của em được đâu. Em có muốn cùng Gấu lập kế hoạch ôn lại phần Lý này không nào? 🌟',
            time: '14:21'
        }
    ]
};
