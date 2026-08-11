/**
 * Auto-Evaluation Engine Module (Cronjob tự động tổng hợp điểm thi đua)
 */

import { dbEngine } from '../../services/supabaseClient.js';

export async function runAutoEvaluationEngine(weekNumber = 24) {
    const reports = await dbEngine.getWeeklyReports();
    let baseScore = 100.0;
    
    reports.forEach(r => {
        if (r.week_number === weekNumber) {
            baseScore -= (r.total_violations || 0) * 1.5;
        }
    });

    if (baseScore > 100) baseScore = 100;
    if (baseScore < 0) baseScore = 0;

    return {
        weekNumber,
        score: baseScore,
        rank: baseScore >= 95 ? 1 : (baseScore >= 90 ? 2 : 3),
        evaluatedAt: new Date().toISOString()
    };
}
