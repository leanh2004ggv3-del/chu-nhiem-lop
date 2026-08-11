/**
 * Supabase Client & Realtime Data Engine
 * Integrates directly with Supabase PostgreSQL Database & Storage
 * ESM Import via CDN + Local Engine Fallback
 */

import { APP_CONFIG, MOCK_DATA } from '../config.js';

let supabaseClient = null;

// Initialize Official Supabase JS SDK Client if credentials exist
export function initSupabaseClient(url = '', key = '') {
    const supabaseUrl = url || APP_CONFIG.SUPABASE_URL;
    const supabaseKey = key || APP_CONFIG.SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey && supabaseUrl.includes('supabase.co')) {
        try {
            if (window.supabase) {
                supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
                console.log('✅ Supabase PostgreSQL Client Connected Successfully!');
            }
        } catch (err) {
            console.warn('⚠️ Supabase JS SDK connection failed, using local engine:', err);
        }
    }
    return supabaseClient;
}

class SupabaseDataEngine {
    constructor() {
        this.storageKey = 'classroom_app_db_v1';
        this.initStorage();
    }

    initStorage() {
        const existing = localStorage.getItem(this.storageKey);
        if (!existing) {
            localStorage.setItem(this.storageKey, JSON.stringify(MOCK_DATA));
        }
    }

    getDB() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey)) || MOCK_DATA;
        } catch {
            return MOCK_DATA;
        }
    }

    saveDB(db) {
        localStorage.setItem(this.storageKey, JSON.stringify(db));
    }

    getClient() {
        if (!supabaseClient) {
            initSupabaseClient();
        }
        return supabaseClient;
    }

    // --- USERS / ACCOUNTS CRUD & APPROVAL ---
    async getUsers() {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('users').select('*').order('created_at', { ascending: false });
                if (!error && data && data.length > 0) return data;
            } catch (err) { console.warn('Supabase getUsers fallback:', err); }
        }
        const db = this.getDB();
        return db.users || [
            { id: 'usr-01', full_name: 'Thầy Dang Van Sach', email: 'teacher@school.edu.vn', role: 'teacher', status: 'approved', class_name: '10A1' },
            { id: 'usr-02', full_name: 'Trần Minh Quân', email: 'quan.tm@student.edu.vn', role: 'officer', status: 'approved', class_name: '10A1' },
            { id: 'usr-03', full_name: 'Lê Hoàng Anh', email: 'anh.lh@student.edu.vn', role: 'officer', status: 'approved', class_name: '10A1' },
            { id: 'usr-04', full_name: 'Nguyễn Thu Trang', email: 'trang.nt@student.edu.vn', role: 'student', status: 'approved', class_name: '10A1' },
            { id: 'usr-05', full_name: 'Phạm Đức Anh', email: 'anh.pd@student.edu.vn', role: 'student', status: 'approved', class_name: '10A1' }
        ];
    }

    async addUser(userData) {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('users').insert([{
                    full_name: userData.full_name,
                    email: userData.email,
                    role: userData.role || 'student',
                    status: userData.status || (userData.role === 'teacher' ? 'pending_approval' : 'approved'),
                    class_name: userData.class_name || '10A1'
                }]).select();
                if (!error && data && data.length > 0) return data[0];
            } catch (err) { console.warn('Supabase addUser fallback:', err); }
        }
        const db = this.getDB();
        const newUser = { id: 'usr-' + Date.now(), created_at: new Date().toISOString(), ...userData };
        db.users = [newUser, ...(db.users || [])];
        this.saveDB(db);
        return newUser;
    }

    async updateUserRoleStatus(userId, newRole, newStatus) {
        const client = this.getClient();
        if (client && !userId.startsWith('usr-')) {
            try {
                const { data, error } = await client.from('users').update({ role: newRole, status: newStatus }).eq('id', userId).select();
                if (!error && data) return data[0];
            } catch (err) { console.warn('Supabase updateUserRoleStatus fallback:', err); }
        }
        const db = this.getDB();
        const index = db.users.findIndex(u => u.id === userId);
        if (index !== -1) {
            db.users[index].role = newRole;
            db.users[index].status = newStatus;
            this.saveDB(db);
            return db.users[index];
        }
        return null;
    }

    async deleteUser(id) {
        const client = this.getClient();
        if (client && !id.startsWith('usr-')) {
            try { await client.from('users').delete().eq('id', id); } catch (err) {}
        }
        const db = this.getDB();
        db.users = (db.users || []).filter(u => u.id !== id);
        this.saveDB(db);
    }

    // --- WEEKLY REPORTS ---
    async getWeeklyReports() {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('weekly_reports').select('*').order('created_at', { ascending: false });
                if (!error && data && data.length > 0) return data;
            } catch (err) { console.warn('Supabase query fallback to local:', err); }
        }
        const db = this.getDB();
        return db.weeklyReports || [];
    }

    async addWeeklyReport(reportData) {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('weekly_reports').insert([{
                    week_number: reportData.week_number || 24,
                    officer_name: reportData.officer_name,
                    report_type: reportData.report_type,
                    report_title: reportData.report_title || reportData.report_type,
                    total_violations: reportData.total_violations || 0,
                    commendations: reportData.commendations || '',
                    details: reportData.details || '',
                    status: 'submitted'
                }]).select();
                if (!error && data && data.length > 0) return data[0];
            } catch (err) { console.warn('Supabase insert fallback:', err); }
        }
        const db = this.getDB();
        const newReport = {
            id: 'rep-' + Date.now(),
            status: 'submitted',
            created_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
            ...reportData
        };
        db.weeklyReports = [newReport, ...(db.weeklyReports || [])];
        this.saveDB(db);
        return newReport;
    }

    async updateReportStatus(reportId, newStatus, teacherNotes = '') {
        const client = this.getClient();
        if (client && !reportId.startsWith('rep-')) {
            try {
                const { data, error } = await client.from('weekly_reports').update({ status: newStatus, teacher_notes: teacherNotes }).eq('id', reportId).select();
                if (!error && data) return data[0];
            } catch (err) { console.warn('Supabase update fallback:', err); }
        }
        const db = this.getDB();
        const index = db.weeklyReports.findIndex(r => r.id === reportId);
        if (index !== -1) {
            db.weeklyReports[index].status = newStatus;
            db.weeklyReports[index].teacher_notes = teacherNotes;
            this.saveDB(db);
            return db.weeklyReports[index];
        }
        return null;
    }

    async deleteReport(id) {
        const client = this.getClient();
        if (client && !id.startsWith('rep-')) {
            try { await client.from('weekly_reports').delete().eq('id', id); } catch (err) {}
        }
        const db = this.getDB();
        db.weeklyReports = (db.weeklyReports || []).filter(r => r.id !== id);
        this.saveDB(db);
    }

    // --- MATERIALS ---
    async getMaterials() {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('materials').select('*').order('created_at', { ascending: false });
                if (!error && data && data.length > 0) return data;
            } catch (err) { console.warn('Supabase materials fetch fallback:', err); }
        }
        const db = this.getDB();
        return db.materials || [];
    }

    async addMaterial(materialData) {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('materials').insert([{
                    title: materialData.title,
                    subject: materialData.subject,
                    category: materialData.category || 'lecture',
                    file_url: materialData.file_url,
                    file_size: materialData.file_size || '1.5 MB'
                }]).select();
                if (!error && data && data.length > 0) return data[0];
            } catch (err) { console.warn('Supabase add material fallback:', err); }
        }
        const db = this.getDB();
        const newMat = { id: 'mat-' + Date.now(), created_at: new Date().toISOString().substring(0, 10), ...materialData };
        db.materials = [newMat, ...(db.materials || [])];
        this.saveDB(db);
        return newMat;
    }

    async deleteMaterial(id) {
        const client = this.getClient();
        if (client && !id.startsWith('mat-')) {
            try { await client.from('materials').delete().eq('id', id); } catch (err) {}
        }
        const db = this.getDB();
        db.materials = (db.materials || []).filter(m => m.id !== id);
        this.saveDB(db);
    }

    // --- QUIZZES & GAMES ---
    async getQuizzes() {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('quizzes_games').select('*').order('created_at', { ascending: false });
                if (!error && data && data.length > 0) return data;
            } catch (err) {}
        }
        const db = this.getDB();
        return db.quizzes || [];
    }

    async addQuiz(quizData) {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('quizzes_games').insert([{
                    title: quizData.title,
                    subject: quizData.subject,
                    questions_json: quizData.questions || [],
                    points_reward: quizData.points_reward || 15
                }]).select();
                if (!error && data && data.length > 0) return data[0];
            } catch (err) {}
        }
        const db = this.getDB();
        const newQuiz = { id: 'quiz-' + Date.now(), created_at: new Date().toISOString(), ...quizData };
        db.quizzes = [newQuiz, ...(db.quizzes || [])];
        this.saveDB(db);
        return newQuiz;
    }

    async deleteQuiz(id) {
        const client = this.getClient();
        if (client && !id.startsWith('quiz-')) {
            try { await client.from('quizzes_games').delete().eq('id', id); } catch (err) {}
        }
        const db = this.getDB();
        db.quizzes = (db.quizzes || []).filter(q => q.id !== id);
        this.saveDB(db);
    }

    // --- COUNSELING CHATS ---
    async getCounselingChats() {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('counseling_chats').select('*').order('created_at', { ascending: true });
                if (!error && data && data.length > 0) return data;
            } catch (err) { console.warn('Supabase counseling chats fetch fallback:', err); }
        }
        const db = this.getDB();
        return db.counselingHistory || [];
    }

    async addCounselingMessage(sender, message) {
        const client = this.getClient();
        if (client) {
            try {
                const { data, error } = await client.from('counseling_chats').insert([{ sender: sender, message_text: message }]).select();
                if (!error && data && data.length > 0) return data[0];
            } catch (err) { console.warn('Supabase add chat fallback:', err); }
        }
        const db = this.getDB();
        const newMsg = {
            id: 'chat-' + Date.now(),
            sender,
            message,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        db.counselingHistory = [...(db.counselingHistory || []), newMsg];
        this.saveDB(db);
        return newMsg;
    }
}

export const dbEngine = new SupabaseDataEngine();
