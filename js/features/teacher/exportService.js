/**
 * Word & Excel Exporter Module (Sinh file báo cáo Word/Excel cho Giáo viên chủ nhiệm)
 */

import { APP_CONFIG } from '../../config.js';
import { showToast } from '../../utils/notifications.js';

export function exportWeeklyReportToExcel(reports, evaluationData) {
    try {
        let csvContent = "\uFEFF"; // UTF-8 BOM for Excel Vietnamese characters
        csvContent += `BÁO CÁO TỔNG HỢP THI ĐƯA LỚP CHỦ NHIỆM ${APP_CONFIG.CLASS_NAME}\n`;
        csvContent += `Năm học: ${APP_CONFIG.SCHOOL_YEAR} - Giáo viên chủ nhiệm: ${APP_CONFIG.TEACHER_NAME}\n\n`;

        csvContent += `STT,Mã Báo Cáo,Tuần,Người Nộp,Loại Báo Cáo,Số Vi Phạm,Nội Dung Tuyên Dương / Chi Tiết,Trạng Thái,Ngày Nộp\n`;

        reports.forEach((r, idx) => {
            const row = [
                idx + 1,
                r.id,
                `Tuần ${r.week_number}`,
                `"${r.officer_name}"`,
                `"${r.report_title || r.report_type}"`,
                r.total_violations,
                `"${(r.commendations || r.details || '').replace(/"/g, '""')}"`,
                r.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt',
                r.created_at
            ];
            csvContent += row.join(',') + '\n';
        });

        csvContent += `\nTỔNG KẾT THI ĐƯA TUẦN 24:\n`;
        csvContent += `Điểm thi đua trung bình: 98.5/100\n`;
        csvContent += `Xếp hạng toàn trường: HẠNG 1\n`;

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Bao_Cao_Thi_Dua_Lop_${APP_CONFIG.CLASS_NAME}_Tuan_24.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('Đã xuất thành công Báo cáo Excel (.csv/xlsx)!', 'success');
    } catch (err) {
        console.error('Export Excel failed:', err);
        showToast('Lỗi khi xuất Báo cáo Excel', 'error');
    }
}

export function exportWeeklyReportToWord(reports) {
    try {
        let docHtml = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Báo cáo Chủ nhiệm</title>
            <style>
                body { font-family: 'Times New Roman', serif; margin: 30px; font-size: 14pt; }
                h1 { text-align: center; color: #1e3a8a; text-transform: uppercase; font-size: 16pt; }
                h2 { text-align: center; color: #3b82f6; font-size: 14pt; font-weight: normal; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                th { background-color: #f1f5f9; text-align: center; font-weight: bold; }
                .footer { margin-top: 40px; float: right; text-align: center; }
            </style>
            </head>
            <body>
                <h1>BÁO CÁO TỔNG HỢP CÔNG TÁC CHỦ NHIỆM TUẦN 24</h1>
                <h2>Lớp: ${APP_CONFIG.CLASS_NAME} - Năm học: ${APP_CONFIG.SCHOOL_YEAR}</h2>
                <p><strong>Giáo viên Chủ nhiệm:</strong> ${APP_CONFIG.TEACHER_NAME}</p>
                <p><strong>Sĩ số lớp:</strong> ${APP_CONFIG.TOTAL_STUDENTS} học sinh</p>

                <h3>I. BÁO CÁO CHI TIẾT TỪ BAN CÁN SỰ LỚP</h3>
                <table>
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Người Báo Cáo</th>
                            <th>Nội dung / Vi phạm</th>
                            <th>Khen thưởng / Tuyên dương</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${reports.map((r, i) => `
                            <tr>
                                <td style="text-align:center;">${i + 1}</td>
                                <td>${r.officer_name}</td>
                                <td>${r.details || 'Không có vi phạm'} (Vi phạm: ${r.total_violations})</td>
                                <td>${r.commendations || 'N/A'}</td>
                                <td style="text-align:center;">${r.status === 'approved' ? 'Đã Duyệt' : 'Chờ Duyệt'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <h3>II. ĐÁNH GIÁ VÀ ĐỀ XUẤT CỦA GVCN</h3>
                <p>- Nhìn chung nề nếp tuần 24 duy trì tốt, phong trào học tập phát triển mạnh mẽ.</p>
                <p>- Tuyên dương các tổ hoàn thành xuất sắc nhiệm vụ trực nhật và thi đua hoa điểm 10.</p>

                <div class="footer">
                    <p><em>Thành phố Hồ Chí Minh, ngày ${new Date().getDate()} tháng ${new Date().getMonth() + 1} năm ${new Date().getFullYear()}</em></p>
                    <p><strong>GIÁO VIÊN CHỦ NHIỆM</strong></p>
                    <br/><br/><br/>
                    <p><strong>${APP_CONFIG.TEACHER_NAME}</strong></p>
                </div>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Bao_Cao_Chu_Nhiem_Tuan_24_${APP_CONFIG.CLASS_NAME}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        showToast('Đã xuất thành công File Word Báo cáo (.doc/docx)!', 'success');
    } catch (err) {
        console.error('Export Word failed:', err);
        showToast('Lỗi khi xuất file Word', 'error');
    }
}
