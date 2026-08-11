-- ====================================================================
-- HỆ THỐNG QUẢN LÝ LỚP CHỦ NHIỆM (CLASSROOM APP 4.0 - LỚP 10A1)
-- CƠ SỞ DỮ LIỆU SUPABASE POSTGRESQL - BẢNG USERS TÍCH HỢP USERNAME & PASSWORD
-- Copy toàn bộ nội dung này dán vào Supabase SQL Editor -> Bấm RUN
-- ====================================================================

-- 1. BẢNG NGUỜI DÙNG USERS (TÍCH HỢP USERNAME & PASSWORD)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'officer', 'student')),
    status VARCHAR(20) DEFAULT 'approved' CHECK (status IN ('approved', 'pending_approval')),
    class_name VARCHAR(50) DEFAULT '10A1',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- NẾU BẢNG USERS ĐÃ TỒN TẠI, BỔ SUNG CỘT USERNAME VÀ PASSWORD_HASH
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'approved';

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
-- CHÈN DỮ LIỆU MẪU BAN ĐẦU CÓ USERNAME & PASSWORD
-- Mật khẩu mặc định: 123456
-- ====================================================================

INSERT INTO public.users (username, password_hash, full_name, email, role, status, class_name)
VALUES 
('teacher_admin', '123456', 'Thầy Dang Van Sach', 'teacher@school.edu.vn', 'teacher', 'approved', '10A1'),
('officer_quan', '123456', 'Trần Minh Quân', 'quan.tm@student.edu.vn', 'officer', 'approved', '10A1'),
('student_trang', '123456', 'Nguyễn Thu Trang', 'trang.nt@student.edu.vn', 'student', 'approved', '10A1')
ON CONFLICT (username) DO NOTHING;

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

-- ====================================================================
-- CHÍNH SÁCH BẢO MẬT ROW LEVEL SECURITY (RLS)
-- ====================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counseling_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select on users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Allow public insert on users" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on users" ON public.users FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON public.weekly_reports FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.weekly_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON public.weekly_reports FOR UPDATE USING (true);

CREATE POLICY "Enable read access for materials" ON public.materials FOR SELECT USING (true);
CREATE POLICY "Enable insert access for materials" ON public.materials FOR INSERT WITH CHECK (true);
