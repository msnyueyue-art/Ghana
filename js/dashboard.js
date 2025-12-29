/**
 * EMS管理系统 - 仪表盘页面JavaScript
 * 实现仪表盘交互功能
 */

// ==================== DOM元素引用 ====================
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const menuToggle = document.getElementById('menuToggle');
const btnLogout = document.getElementById('btnLogout');
const userName = document.getElementById('userName');
const userRole = document.getElementById('userRole');
const topbarUserName = document.getElementById('topbarUserName');

// ==================== 工具函数 ====================

/**
 * 检查用户登录状态
 * @returns {boolean} 是否已登录
 */
function checkLoginStatus() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userInfo = sessionStorage.getItem('userInfo');

    if (isLoggedIn !== 'true' || !userInfo) {
        // 未登录，跳转到登录页
        redirectToLogin();
        return false;
    }

    return true;
}

/**
 * 获取用户信息
 * @returns {Object|null} 用户信息
 */
function getUserInfo() {
    const userInfoStr = sessionStorage.getItem('userInfo');
    if (userInfoStr) {
        try {
            return JSON.parse(userInfoStr);
        } catch (error) {
            console.error('解析用户信息失败:', error);
            return null;
        }
    }
    return null;
}

/**
 * 更新用户信息显示
 */
function updateUserDisplay() {
    const userInfo = getUserInfo();
    if (userInfo) {
        // 格式化用户名（首字母大写）
        const displayName = userInfo.name
            ? userInfo.name.charAt(0).toUpperCase() + userInfo.name.slice(1)
            : '用户';

        // 根据角色显示不同的标题
        const roleDisplay = userInfo.role === 'admin' ? '系统管理员' : '普通用户';

        // 更新界面显示
        if (userName) userName.textContent = displayName;
        if (userRole) userRole.textContent = roleDisplay;
        if (topbarUserName) topbarUserName.textContent = displayName;

        console.log('用户信息已加载:', userInfo);
    }
}

/**
 * 跳转到登录页
 */
function redirectToLogin() {
    // 清除会话信息
    sessionStorage.clear();

    // 平滑过渡动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 300);
}

/**
 * 退出登录
 */
function logout() {
    // 显示确认对话框
    const confirmed = confirm('确定要退出登录吗？');

    if (confirmed) {
        // 清除会话信息
        sessionStorage.clear();

        // 跳转到登录页
        redirectToLogin();
    }
}

/**
 * 切换侧边栏展开/折叠状态
 */
function toggleSidebar() {
    sidebar.classList.toggle('collapsed');

    // 保存状态到localStorage
    const isCollapsed = sidebar.classList.contains('collapsed');
    localStorage.setItem('sidebarCollapsed', isCollapsed ? 'true' : 'false');
}

/**
 * 移动端菜单切换
 */
function toggleMobileMenu() {
    sidebar.classList.toggle('mobile-open');
}

/**
 * 恢复侧边栏状态
 */
function restoreSidebarState() {
    const isCollapsed = localStorage.getItem('sidebarCollapsed');
    if (isCollapsed === 'true') {
        sidebar.classList.add('collapsed');
    }
}

/**
 * 更新当前时间显示
 */
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    // 可以在这里更新时间显示元素（如果需要）
    console.log('当前时间:', timeString);
}

/**
 * 格式化日期时间
 * @param {Date} date - 日期对象
 * @returns {string} 格式化后的日期时间字符串
 */
function formatDateTime(date) {
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * 显示通知提示
 * @param {string} message - 提示信息
 * @param {string} type - 提示类型 (success, warning, error, info)
 */
function showNotification(message, type = 'info') {
    // 简单的console提示（实际项目中可以用toast组件）
    const styles = {
        success: 'color: #00875a; font-weight: bold;',
        warning: 'color: #ff8b00; font-weight: bold;',
        error: 'color: #de350b; font-weight: bold;',
        info: 'color: #0065ff; font-weight: bold;'
    };

    console.log(`%c[${type.toUpperCase()}] ${message}`, styles[type] || styles.info);
}

// ==================== 菜单导航 ====================

/**
 * 处理菜单项点击
 */
function handleNavClick(event) {
    const navItem = event.currentTarget.closest('.nav-item');

    if (!navItem) return;

    // 移除所有active状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // 添加active状态到当前项
    navItem.classList.add('active');

    // 获取链接href（用于判断当前页面）
    const link = navItem.querySelector('.nav-link');
    const href = link.getAttribute('href');
    const menuName = link.querySelector('.nav-text').textContent;

    // 更新页面标题
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) {
        pageTitle.textContent = menuName;
    }

    // 移动端自动关闭菜单
    if (window.innerWidth < 992) {
        sidebar.classList.remove('mobile-open');
    }

    // 显示提示
    showNotification(`正在加载 ${menuName} 页面...`, 'info');

    console.log('导航到:', href, menuName);
}

/**
 * 初始化菜单导航
 */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // 如果是实际的HTML文件链接(不是#开头的锚点),允许默认跳转
            if (href && href.endsWith('.html')) {
                // 不阻止默认行为,让链接正常跳转
                return;
            }

            // 对于锚点链接(#开头),阻止默认行为并处理
            e.preventDefault();
            handleNavClick(e);
        });
    });
}

// ==================== 图表按钮交互 ====================

/**
 * 初始化图表按钮
 */
function initChartButtons() {
    const chartActions = document.querySelectorAll('.chart-actions');

    chartActions.forEach(actionGroup => {
        const buttons = actionGroup.querySelectorAll('.chart-btn');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                // 移除所有active状态
                buttons.forEach(btn => btn.classList.remove('active'));

                // 添加active到当前按钮
                button.classList.add('active');

                // 显示提示
                showNotification(`切换时间范围: ${button.textContent}`, 'success');
            });
        });
    });
}

// ==================== 综合趋势图交互 ====================

/**
 * 初始化综合趋势图控件
 */
function initComprehensiveTrendChart() {
    const stationSelect = document.getElementById('stationSelect');
    const periodButtons = document.querySelectorAll('.period-btn');
    const datePicker = document.getElementById('datePicker');
    const chart = document.getElementById('comprehensiveChart');
    const tooltip = document.getElementById('chartTooltip');

    // 站点选择
    if (stationSelect) {
        stationSelect.addEventListener('change', (e) => {
            const selectedStation = e.target.options[e.target.selectedIndex].text;
            showNotification(`切换站点: ${selectedStation}`, 'success');
            // 这里可以添加重新加载图表数据的逻辑
        });
    }

    // 时间周期按钮
    periodButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 移除所有active状态
            periodButtons.forEach(btn => btn.classList.remove('active'));

            // 添加active到当前按钮
            button.classList.add('active');

            const period = button.getAttribute('data-period');
            const periodNames = { 'day': '日', 'month': '月', 'year': '年', 'total': '总' };
            showNotification(`切换周期: ${periodNames[period]}`, 'success');

            // 这里可以添加重新加载图表数据的逻辑
        });
    });

    // 日期选择器
    if (datePicker) {
        datePicker.addEventListener('change', (e) => {
            showNotification(`选择日期: ${e.target.value}`, 'success');
            // 这里可以添加重新加载图表数据的逻辑
        });
    }

    // 图表悬停交互
    if (chart && tooltip) {
        initChartTooltip(chart, tooltip);
    }
}

/**
 * 初始化图表提示框交互
 */
function initChartTooltip(chart, tooltip) {
    const chartContainer = chart.closest('.comprehensive-chart-container');

    // 柱状图数据点 - 对应每个时间段
    const dataPoints = [
        { x: 76, time: '00:00', consumption: 10, generation: 5 },
        { x: 103, time: '00:30', consumption: 12, generation: 7 },
        { x: 130, time: '01:00', consumption: 15, generation: 10 },
        { x: 157, time: '01:30', consumption: 18, generation: 12 },
        { x: 184, time: '02:00', consumption: 20, generation: 15 },
        { x: 211, time: '02:30', consumption: 22, generation: 17 },
        { x: 238, time: '03:00', consumption: 25, generation: 20 },
        { x: 265, time: '03:30', consumption: 28, generation: 22 },
        { x: 292, time: '04:00', consumption: 32, generation: 25 },
        { x: 319, time: '04:30', consumption: 38, generation: 30 },
        { x: 346, time: '05:00', consumption: 50, generation: 40 },
        { x: 373, time: '05:30', consumption: 75, generation: 55 },
        { x: 400, time: '06:00', consumption: 100, generation: 70 },
        { x: 427, time: '06:30', consumption: 120, generation: 85 },
        { x: 454, time: '07:00', consumption: 135, generation: 100 },
        { x: 481, time: '07:30', consumption: 145, generation: 110 },
        { x: 508, time: '08:00', consumption: 150, generation: 120 },
        { x: 535, time: '08:30', consumption: 160, generation: 135 },
        { x: 562, time: '09:00', consumption: 175, generation: 150 },
        { x: 589, time: '09:30', consumption: 190, generation: 165 },
        { x: 616, time: '10:00', consumption: 200, generation: 170 },
        { x: 643, time: '10:30', consumption: 215, generation: 180 },
        { x: 670, time: '11:00', consumption: 235, generation: 200 },
        { x: 697, time: '11:30', consumption: 245, generation: 210 },
        { x: 724, time: '12:00', consumption: 250, generation: 220 },
        { x: 751, time: '12:30', consumption: 245, generation: 215 },
        { x: 778, time: '13:00', consumption: 235, generation: 205 },
        { x: 805, time: '13:30', consumption: 220, generation: 190 },
        { x: 832, time: '14:00', consumption: 190, generation: 160 },
        { x: 859, time: '14:30', consumption: 175, generation: 145 },
        { x: 886, time: '15:00', consumption: 155, generation: 125 },
        { x: 913, time: '15:30', consumption: 140, generation: 110 },
        { x: 940, time: '16:00', consumption: 130, generation: 100 },
        { x: 967, time: '16:30', consumption: 115, generation: 85 },
        { x: 994, time: '17:00', consumption: 95, generation: 70 },
        { x: 1021, time: '17:30', consumption: 75, generation: 55 },
        { x: 1048, time: '18:00', consumption: 60, generation: 40 },
        { x: 1075, time: '18:30', consumption: 48, generation: 32 },
        { x: 1102, time: '19:00', consumption: 38, generation: 25 },
        { x: 1129, time: '19:30', consumption: 30, generation: 20 },
        { x: 1156, time: '20:00', consumption: 20, generation: 10 },
        { x: 1183, time: '20:30', consumption: 18, generation: 8 },
        { x: 1210, time: '21:00', consumption: 15, generation: 6 },
        { x: 1237, time: '21:30', consumption: 12, generation: 5 },
        { x: 1264, time: '22:00', consumption: 10, generation: 4 },
        { x: 1291, time: '22:30', consumption: 8, generation: 3 },
        { x: 1318, time: '23:00', consumption: 6, generation: 2 },
        { x: 1345, time: '23:30', consumption: 5, generation: 2 }
    ];

    // 监听鼠标移动
    chart.addEventListener('mousemove', (e) => {
        const rect = chart.getBoundingClientRect();
        const svgX = (e.clientX - rect.left) / rect.width * 1400;

        // 查找最近的数据点（基于X坐标）
        let closestPoint = null;
        let minDistance = Infinity;

        dataPoints.forEach(point => {
            const distance = Math.abs(svgX - point.x);
            if (distance < minDistance && distance < 20) {
                minDistance = distance;
                closestPoint = point;
            }
        });

        if (closestPoint) {
            // 显示提示框
            tooltip.classList.add('visible');

            // 更新提示框内容
            tooltip.querySelector('.tooltip-time').textContent = closestPoint.time;
            const rows = tooltip.querySelectorAll('.tooltip-row');
            rows[0].querySelector('.tooltip-value').textContent = `${closestPoint.consumption} kWh`;
            rows[1].querySelector('.tooltip-value').textContent = `${closestPoint.generation} kWh`;

            // 定位提示框
            tooltip.style.left = `${e.clientX - chartContainer.getBoundingClientRect().left + 15}px`;
            tooltip.style.top = `${e.clientY - chartContainer.getBoundingClientRect().top - 80}px`;
        } else {
            // 隐藏提示框
            tooltip.classList.remove('visible');
        }
    });

    // 鼠标离开图表时隐藏提示框
    chart.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
    });

    chartContainer.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
    });
}

// ==================== 表格交互 ====================

/**
 * 初始化表格按钮
 */
function initTableButtons() {
    const actionButtons = document.querySelectorAll('.btn-action');

    actionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const row = e.target.closest('tr');
            const deviceName = row.cells[1].textContent;
            const actionType = button.textContent;

            showNotification(`${actionType}: ${deviceName}`, 'info');
            console.log('操作:', actionType, '设备:', deviceName);
        });
    });

    const viewAllBtn = document.querySelector('.btn-view-all');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            showNotification('加载全部告警记录...', 'info');
        });
    }
}

// ==================== 顶部栏按钮 ====================

/**
 * 初始化顶部栏按钮
 */
function initTopbarButtons() {
    const notificationBtn = document.getElementById('notificationBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const userDropdownBtn = document.getElementById('userDropdownBtn');

    if (notificationBtn) {
        notificationBtn.addEventListener('click', () => {
            showNotification('查看通知中心', 'info');
        });
    }

    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            showNotification('打开系统设置', 'info');
        });
    }

    if (userDropdownBtn) {
        userDropdownBtn.addEventListener('click', () => {
            showNotification('用户菜单（可扩展为下拉菜单）', 'info');
        });
    }
}

// ==================== 响应式处理 ====================

/**
 * 处理窗口大小变化
 */
function handleResize() {
    const width = window.innerWidth;

    // 移动端自动关闭侧边栏
    if (width < 992) {
        sidebar.classList.remove('mobile-open');
    }
}

// ==================== 事件监听 ====================

/**
 * 初始化事件监听
 */
function initEventListeners() {
    // 侧边栏切换按钮
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }

    // 移动端菜单按钮
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }

    // 退出登录按钮
    if (btnLogout) {
        btnLogout.addEventListener('click', logout);
    }

    // 窗口大小变化
    window.addEventListener('resize', handleResize);

    // 点击侧边栏外部关闭菜单（移动端）
    document.addEventListener('click', (e) => {
        if (window.innerWidth < 992) {
            const isClickInsideSidebar = sidebar.contains(e.target);
            const isMenuToggle = e.target.closest('#menuToggle');

            if (!isClickInsideSidebar && !isMenuToggle && sidebar.classList.contains('mobile-open')) {
                sidebar.classList.remove('mobile-open');
            }
        }
    });
}

// ==================== 数据模拟 ====================

/**
 * 模拟实时数据更新
 */
function simulateRealtimeUpdate() {
    // 每30秒更新一次数据（模拟）
    setInterval(() => {
        console.log('实时数据更新...');

        // 这里可以添加实际的数据更新逻辑
        // 例如：更新统计卡片、刷新图表、更新告警列表等

    }, 30000); // 30秒
}

/**
 * 模拟加载数据
 */
function loadDashboardData() {
    console.log('正在加载仪表盘数据...');

    // 模拟异步加载
    setTimeout(() => {
        showNotification('仪表盘数据加载完成', 'success');
        console.log('仪表盘数据加载完成');
    }, 500);
}

// ==================== 页面初始化 ====================

/**
 * 初始化仪表盘页面
 */
function initDashboard() {
    console.log('初始化EMS仪表盘...');

    // 检查登录状态
    if (!checkLoginStatus()) {
        return;
    }

    // 更新用户信息显示
    updateUserDisplay();

    // 恢复侧边栏状态
    restoreSidebarState();

    // 初始化各项功能
    initEventListeners();
    initNavigation();
    initChartButtons();
    initComprehensiveTrendChart();
    initTableButtons();
    initTopbarButtons();

    // 加载仪表盘数据
    loadDashboardData();

    // 启动实时数据更新（可选）
    // simulateRealtimeUpdate();

    // 每秒更新时间显示（可选）
    // setInterval(updateCurrentTime, 1000);

    console.log('%c✅ EMS仪表盘初始化完成', 'color: #00875a; font-size: 16px; font-weight: bold;');

    // 显示登录时间
    const loginTime = sessionStorage.getItem('loginTime');
    if (loginTime) {
        const loginDate = new Date(loginTime);
        console.log('登录时间:', formatDateTime(loginDate));
    }
}

// ==================== 页面加载 ====================

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initDashboard);

// 页面即将卸载时保存状态
window.addEventListener('beforeunload', () => {
    console.log('保存页面状态...');
});

// 导出函数供外部使用（如果需要）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        checkLoginStatus,
        getUserInfo,
        logout,
        showNotification,
        formatDateTime
    };
}
