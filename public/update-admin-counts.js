// 用于更新管理员统计数量的脚本
const apiBaseUrl = 'http://139.196.52.89:3000';

// 更新管理员统计数量
async function updateAdminCounts() {
    try {
        // 从服务器获取最新的错误报告
        const reportsResponse = await fetch(apiBaseUrl + '/api/error-reports');
        if (reportsResponse.ok) {
            const reports = await reportsResponse.json();
            const reportCount = reports.filter(r => !r.reviewed).length;
            
            const reportCountElement = document.getElementById('report-count');
            if (reportCountElement) {
                reportCountElement.textContent = reportCount;
            }
        }
        
        // 从服务器获取最新的垃圾提交
        const submissionsResponse = await fetch(apiBaseUrl + '/api/submissions');
        if (submissionsResponse.ok) {
            const submissions = await submissionsResponse.json();
            const submissionCount = submissions.filter(s => !s.reviewed).length;
            
            const submissionCountElement = document.getElementById('submission-count');
            if (submissionCountElement) {
                submissionCountElement.textContent = submissionCount;
            }
        }
        
        console.log('管理员统计数量已更新');
    } catch (error) {
        console.error('更新管理员统计数量失败:', error);
    }
}

// 当页面加载时更新统计数量
document.addEventListener('DOMContentLoaded', function() {
    updateAdminCounts();
    
    // 每30秒自动更新一次
    setInterval(updateAdminCounts, 30000);
});

// 导出函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { updateAdminCounts };
}