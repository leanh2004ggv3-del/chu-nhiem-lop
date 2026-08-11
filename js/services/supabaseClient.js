/**
 * Supabase Client & Local Mock Storage Engine
 * Handles PostgreSQL Data Persistence & Storage Buckets
 */

import { MOCK_DATA } from '../config.js';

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

    // --- WEEKLY REPORTS ---
    async getWeeklyReports() {
        const db = this.getDB();
        return db.weeklyReports || [];
    }

    async addWeeklyReport(reportData) {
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

    // --- MATERIALS & GAMES ---
    async getMaterials() {
        const db = this.getDB();
        return db.materials || [];
    }

    async addMaterial(materialData) {
        const db = this.getDB();
        const newMat = {
            id: 'mat-' + Date.now(),
            created_at: new Date().toISOString().substring(0, 10),
            ...materialData
        };
        db.materials = [newMat, ...(db.materials || [])];
        this.saveDB(db);
        return newMat;
    }

    async deleteMaterial(id) {
        const db = this.getDB();
        db.materials = (db.materials || []).filter(m => m.id !== id);
        this.saveDB(db);
    }

    async getQuizzes() {
        const db = this.getDB();
        return db.quizzes || [];
    }

    async addQuiz(quizData) {
        const db = this.getDB();
        const newQuiz = {
            id: 'quiz-' + Date.now(),
            ...quizData
        };
        db.quizzes = [newQuiz, ...(db.quizzes || [])];
        this.saveDB(db);
        return newQuiz;
    }

    // --- COUNSELING CHATS ---
    async getCounselingChats() {
        const db = this.getDB();
        return db.counselingHistory || [];
    }

    async addCounselingMessage(sender, message) {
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
