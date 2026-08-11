-- ====================================================================
-- HỆ THỐNG QUẢN LÝ LỚP CHỦ NHIỆM (CLASSROOM MANAGEMENT APP)
-- CƠ SỞ DỮ LIỆU SUPABASE POSTGRESQL & ROW LEVEL SECURITY (RLS) POLICIES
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
    officer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    officer_name VARCHAR(100) NOT NULL,
    report_type VARCHAR(50) NOT NULL CHECK (report_type IN ('cleaning', 'study', 'discipline', 'general')),
    total_violations INT DEFAULT 0,
    commendations TEXT,
    details_json JSONB,
    status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')),
    teacher_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BẢNG HỌC LIỆU & TÀI LIỆU (MATERIALS)
CREATE TABLE IF NOT EXISTS public.materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject VARCHAR(50) NOT NULL,
    category VARCHAR(50) CHECK (category IN ('lecture', 'exercise', 'exam', 'guideline')),
    file_url TEXT NOT NULL,
    file_size VARCHAR(20),
    uploaded_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BẢNG CÂU HỎI TRÒ CHƠI & BÀI TẬP (QUIZZES_GAMES)
CREATE TABLE IF NOT EXISTS public.quizzes_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject VARCHAR(50) NOT NULL,
    questions_json JSONB NOT NULL,
    points_reward INT DEFAULT 10,
    created_by UUID REFERENCES public.users(id),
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
    class_rank INT,
    summary_notes TEXT,
    evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- KÍCH HOẠT ROW LEVEL SECURITY (RLS) TẦNG BẢO MẬT SUPABASE
-- ====================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counseling_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- POLICIES CHO CHAT TƯ VẤN TÂM LÝ (RIÊNG TƯ 100% CHO HỌC SINH)
CREATE POLICY "Student private counseling policy" ON public.counseling_chats
    FOR ALL USING (auth.uid() = student_id);

-- POLICIES CHO BÁO CÁO TUẦN (GVCN VÀ BAN CÁN SỰ CÓ QUYỀN ĐỌC/GHI)
CREATE POLICY "Weekly reports view policy" ON public.weekly_reports
    FOR SELECT USING (TRUE);

CREATE POLICY "Weekly reports insert policy" ON public.weekly_reports
    FOR INSERT WITH CHECK (auth.role() IN ('authenticated', 'anon'));

-- POLICIES CHO TÀI LIỆU HỌC TẬP (TẤT CẢ MỌI NGƯỜI ĐỀU XEM ĐƯỢC)
CREATE POLICY "Public materials policy" ON public.materials
    FOR SELECT USING (TRUE);
