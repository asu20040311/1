// 用于更新垃圾数据的脚本
const apiBaseUrl = 'http://139.196.52.89:3000';

// 接受新垃圾提交并添加到搜索数据
async function acceptSubmission(submissionId) {
    try {
        // 先获取提交详情
        const submissionResponse = await fetch(`${apiBaseUrl}/api/submissions/${submissionId}`);
        if (!submissionResponse.ok) throw new Error('Failed to fetch submission');
        const submission = await submissionResponse.json();
        
        // 发送更新请求
        const response = await fetch(`${apiBaseUrl}/api/submissions/${submissionId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reviewed: true, accepted: true })
        });
        
        if (!response.ok) throw new Error('Failed to update submission');
        
        // 模拟将新垃圾添加到搜索数据中
        console.log('接受的垃圾提交:', submission);
        console.log('新垃圾已添加到系统');
        
        return true;
    } catch (error) {
        console.error('接受新垃圾提交失败:', error);
        return false;
    }
}

// 测试函数
async function testAcceptSubmission() {
    // 这里需要替换为实际的submissionId
    const submissionId = '69adb3989130935ca8a51365';
    const result = await acceptSubmission(submissionId);
    console.log('操作结果:', result);
}

// 导出函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { acceptSubmission, testAcceptSubmission };
}