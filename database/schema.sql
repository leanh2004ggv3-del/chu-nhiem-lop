-- ====================================================================
-- HỆ THỐNG QUẢN LÝ LỚP CHỦ NHIỆM (CLASSROOM APP 4.0 - LỚP 10A1)
-- MÃ KHỞI TẠO CƠ SỞ DỮ LIỆU SUPABASE POSTGRESQL & ROW LEVEL SECURITY (RLS)
-- Copy toàn bộ nội dung này và dán vào Supabase SQL Editor -> Bấm RUN
-- ====================================================================

-- 1. BẢNG NGUỜI DÙNG (USERS)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'officer', 'student')),
    class_name VARCHAR(50) DEFAULT '10A1',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. BẢNG BÁO CÁO TUẦN BAN CÁN SỰ (WEEKLY_REPORTS)
CREATE TABLE IF NOT EXISTS public.weekly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 52),
    officer_name VARCHAR(100) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    report_title VARCHAR(200),
    total_violations INT DEFAULT 0,
    commendations TEXT,
    details TEXT,
    status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')),
    teacher_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BẢNG HỌC LIỆU & TÀI LIỆU (MATERIALS)
CREATE TABLE IF NOT EXISTS public.materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject VARCHAR(50) NOT NULL,
    category VARCHAR(50) DEFAULT 'lecture',
    file_url TEXT NOT NULL,
    file_size VARCHAR(20) DEFAULT '1.5 MB',
    uploaded_by VARCHAR(100) DEFAULT 'Thầy Dang Van Sach',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BẢNG CÂU HỎI TRÒ CHƠI & BÀI TẬP (QUIZZES_GAMES)
CREATE TABLE IF NOT EXISTS public.quizzes_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject VARCHAR(50) NOT NULL,
    questions_json JSONB NOT NULL,
    points_reward INT DEFAULT 15,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BẢNG TƯ VẤN TÂM LÝ AI (COUNSELING_CHATS)
CREATE TABLE IF NOT EXISTS public.counseling_chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    message_text TEXT NOT NULL,
    sender VARCHAR(20) NOT NULL CHECK (sender IN ('student', 'ai')),
    sentiment VARCHAR(20) DEFAULT 'neutral',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. BẢNG TỔNG HỢP ĐÁNH GIÁ THI ĐƯA (EVALUATIONS)
CREATE TABLE IF NOT EXISTS public.evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    week_number INT NOT NULL,
    class_score DECIMAL(5,2) NOT NULL DEFAULT 100.0,
    class_rank INT DEFAULT 1,
    summary_notes TEXT,
    evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- CHÈN DỮ LIỆU MẪU BAN ĐẦU (SAMPLE DATA INSERTION)
-- ====================================================================

INSERT INTO public.weekly_reports (week_number, officer_name, report_type, report_title, total_violations, commendations, details, status)
VALUES 
(24, 'Trần Minh Quân (Lớp trưởng)', 'general', 'Báo cáo Tổng hợp Nề nếp Tuần 24', 2, 'Tuyên dương Tổ 1 và Tổ 3 vệ sinh sạch sẽ, tham gia phong trào hoa điểm 10 tích cực.', '1 học sinh đi trễ 5 phút vào thứ Ba. 1 học sinh quên đồng phục thể dục.', 'approved'),
(24, 'Lê Hoàng Anh (Cán sự Học tập)', 'study', 'Báo cáo Học tập & Điểm 10 Tuần 24', 0, 'Tuần qua lớp đạt 18 điểm 10 môn Toán, Văn, Anh.', '100% học sinh chuẩn bị bài cũ đầy đủ trước khi đến lớp.', 'submitted')
ON CONFLICT DO NOTHING;

INSERT INTO public.materials (title, subject, category, file_url, file_size, uploaded_by)
VALUES 
('Chuyên đề Ôn tập Học kỳ II - Môn Toán 10', 'Toán học', 'lecture', 'https://example.com/on-tap-toan-10.pdf', '2.4 MB', 'Thầy Dang Van Sach'),
('Bộ Đề thi Đánh giá Năng lực Môn Tiếng Anh', 'Tiếng Anh', 'exam', 'https://example.com/de-thi-tieng-anh.pdf', '1.8 MB', 'Thầy Dang Van Sach')
ON CONFLICT DO NOTHING;

INSERT INTO public.counseling_chats (message_text, sender)
VALUES 
('Em chào Gấu Trợ lý AI! Tuần này em bị điểm 6 môn Vật Lý, em thấy hơi nản lòng...', 'student'),
('Chào em nhé! Đừng quá buồn nha. Một điểm 6 không thể định nghĩa năng lực của em được đâu. Em có muốn cùng Gấu lập kế hoạch ôn lại phần Lý này không nào? 🌟', 'ai')
ON CONFLICT DO NOTHING;

-- ====================================================================
-- KÍCH HOẠT ROW LEVEL SECURITY (RLS) & PHÂN QUYỀN TRUY CẬP SUPABASE
-- ====================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counseling_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- CHO PHÉP TRUY VẤN & THÊM MỚI DỮ LIỆU ĐỐI VỚI CÁC TÁC VỤ WEB
CREATE POLICY "Enable read access for all users" ON public.weekly_reports FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.weekly_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON public.weekly_reports FOR UPDATE USING (true);

CREATE POLICY "Enable read access for materials" ON public.materials FOR SELECT USING (true);
CREATE POLICY "Enable insert access for materials" ON public.materials FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable delete access for materials" ON public.materials FOR DELETE USING (true);

CREATE POLICY "Enable read access for counseling" ON public.counseling_chats FOR SELECT USING (true);
CREATE POLICY "Enable insert access for counseling" ON public.counseling_chats FOR INSERT WITH CHECK (true);
