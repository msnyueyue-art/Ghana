// ==================== 报表中心JavaScript ====================

// 模拟电量数据
let powerData = {
    year: {
        labels: ['01月', '02月', '03月', '04月', '05月', '06月', '07月', '08月', '09月', '10月', '11月', '12月'],
        current: {
            generation: [98500, 115200, 89300, 42500, 56800, 95600, 186500, 198600, 165200, 68900, 62300, 96800],
            consumption: [135600, 89200, 65800, 38200, 52300, 82500, 195300, 205800, 142500, 47800, 58200, 115600]
        },
        previous: {
            generation: [85600, 102300, 78200, 38900, 48500, 88300, 175200, 188500, 152300, 62100, 55800, 89500],
            consumption: [125300, 82100, 61200, 35600, 48900, 76800, 182300, 195200, 135800, 44200, 52900, 106800]
        }
    }
};

// 模拟收益数据
let revenueData = {
    year: {
        labels: ['01月', '02月', '03月', '04月', '05月', '06月', '07月', '08月', '09月', '10月', '11月', '12月'],
        current: [12580, 14720, 11402, 5430, 7254, 12211, 23829, 25357, 21104, 8801, 7954, 12366],
        previous: [10935, 13054, 9986, 4967, 6193, 11275, 22382, 24065, 19444, 7928, 7125, 11428]
    }
};

// 当前筛选条件
let currentFilters = {
    power: {
        station: '',
        timeType: 'year',
        time: '2025'
    },
    revenue: {
        station: '',
        timeType: 'year',
        time: '2025'
    }
};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initSubmenuToggle();

    // 初始化电量统计
    renderPowerCharts();
    renderPowerTable();

    // 初始化收益统计
    renderRevenueCharts();
    renderRevenueTable();
});

// ==================== 事件监听器初始化 ====================
function initializeEventListeners() {
    // 侧边栏折叠
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // 退出登录
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            if (confirm('确定要退出登录吗?')) {
                window.location.href = 'index.html';
            }
        });
    }

    // 标签页切换
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // 电量统计查询
    const btnPowerQuery = document.getElementById('btnPowerQuery');
    if (btnPowerQuery) {
        btnPowerQuery.addEventListener('click', handlePowerQuery);
    }

    // 电量统计导出
    const btnPowerExport = document.getElementById('btnPowerExport');
    if (btnPowerExport) {
        btnPowerExport.addEventListener('click', () => {
            alert('电量数据导出功能开发中...');
        });
    }

    // 收益统计查询
    const btnRevenueQuery = document.getElementById('btnRevenueQuery');
    if (btnRevenueQuery) {
        btnRevenueQuery.addEventListener('click', handleRevenueQuery);
    }

    // 收益统计导出
    const btnRevenueExport = document.getElementById('btnRevenueExport');
    if (btnRevenueExport) {
        btnRevenueExport.addEventListener('click', () => {
            alert('收益数据导出功能开发中...');
        });
    }

    // 时间类型变化
    const powerTimeType = document.getElementById('powerTimeType');
    const revenueTimeType = document.getElementById('revenueTimeType');

    if (powerTimeType) {
        powerTimeType.addEventListener('change', function() {
            updateTimeInput('power', this.value);
        });
    }

    if (revenueTimeType) {
        revenueTimeType.addEventListener('change', function() {
            updateTimeInput('revenue', this.value);
        });
    }
}

// ==================== 子菜单切换 ====================
function initSubmenuToggle() {
    const submenuItems = document.querySelectorAll('.nav-item.has-submenu');
    submenuItems.forEach(item => {
        const link = item.querySelector('.nav-link');
        if (link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                item.classList.toggle('open');
            });
        }
    });
}

// ==================== 标签页切换 ====================
function switchTab(tabName) {
    // 更新按钮状态
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 更新内容显示
    const powerTab = document.getElementById('powerTab');
    const revenueTab = document.getElementById('revenueTab');

    if (tabName === 'power') {
        powerTab.classList.add('active');
        revenueTab.classList.remove('active');
    } else {
        powerTab.classList.remove('active');
        revenueTab.classList.add('active');
    }
}

// ==================== 更新时间输入框 ====================
function updateTimeInput(type, timeType) {
    const inputId = type === 'power' ? 'powerTimeInput' : 'revenueTimeInput';
    const input = document.getElementById(inputId);

    if (!input) return;

    const now = new Date();
    if (timeType === 'year') {
        input.value = now.getFullYear().toString();
    } else if (timeType === 'month') {
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        input.value = `${now.getFullYear()}-${month}`;
    } else if (timeType === 'day') {
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        input.value = `${now.getFullYear()}-${month}-${day}`;
    }
}

// ==================== 电量统计查询 ====================
function handlePowerQuery() {
    const station = document.getElementById('powerStationSelect').value;
    const timeType = document.getElementById('powerTimeType').value;
    const time = document.getElementById('powerTimeInput').value;

    currentFilters.power = { station, timeType, time };

    renderPowerCharts();
    renderPowerTable();
}

// ==================== 收益统计查询 ====================
function handleRevenueQuery() {
    const station = document.getElementById('revenueStationSelect').value;
    const timeType = document.getElementById('revenueTimeType').value;
    const time = document.getElementById('revenueTimeInput').value;

    currentFilters.revenue = { station, timeType, time };

    renderRevenueCharts();
    renderRevenueTable();
}

// ==================== 渲染电量图表 ====================
function renderPowerCharts() {
    const data = powerData.year;

    // 发电量/用电量图表
    renderPowerComparisonChart(data);

    // 用电同比分析图表
    renderPowerYoyChart(data);
}

// ==================== 渲染发电量/用电量对比图表 ====================
function renderPowerComparisonChart(data) {
    const canvas = document.getElementById('powerChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 图表配置
    const padding = { top: 30, right: 40, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 找出最大值
    const allValues = [
        ...data.current.generation,
        ...data.current.consumption,
        ...data.previous.generation,
        ...data.previous.consumption
    ];
    const maxValue = Math.max(...allValues);
    const yMax = Math.ceil(maxValue / 50000) * 50000;

    // 绘制Y轴网格线和标签
    const ySteps = 5;
    ctx.strokeStyle = '#f0f0f0';
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= ySteps; i++) {
        const y = padding.top + (chartHeight / ySteps) * i;
        const value = yMax - (yMax / ySteps) * i;

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 标签
        ctx.fillText((value / 1000).toFixed(0), padding.left - 10, y + 4);
    }

    // 绘制X轴
    ctx.strokeStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.stroke();

    // 绘制柱状图
    const barWidth = chartWidth / (data.labels.length * 4 + 1);
    const groupGap = barWidth;

    data.labels.forEach((label, index) => {
        const x = padding.left + groupGap + index * barWidth * 4;
        const baseY = padding.top + chartHeight;

        // 本期发电量 - 青色
        const h1 = (data.current.generation[index] / yMax) * chartHeight;
        ctx.fillStyle = '#17BECF';
        ctx.fillRect(x, baseY - h1, barWidth, h1);

        // 同期发电量 - 紫色
        const h2 = (data.previous.generation[index] / yMax) * chartHeight;
        ctx.fillStyle = '#B37FEB';
        ctx.fillRect(x + barWidth, baseY - h2, barWidth, h2);

        // X轴标签
        ctx.fillStyle = '#666';
        ctx.font = '11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + barWidth, baseY + 20);
    });

    // Y轴标签
    ctx.save();
    ctx.translate(15, padding.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('kWh', 0, 0);
    ctx.restore();
}

// ==================== 渲染用电同比分析图表 ====================
function renderPowerYoyChart(data) {
    const canvas = document.getElementById('powerCompareChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 计算同比增长率
    const yoyRates = data.current.consumption.map((current, index) => {
        const previous = data.previous.consumption[index];
        return previous > 0 ? ((current - previous) / previous * 100) : 0;
    });

    // 图表配置
    const padding = { top: 30, right: 40, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 找出最大值和最小值
    const maxRate = Math.max(...yoyRates, 0);
    const minRate = Math.min(...yoyRates, 0);
    const yMax = Math.ceil(maxRate / 10) * 10;
    const yMin = Math.floor(minRate / 10) * 10;
    const yRange = yMax - yMin;

    // 绘制Y轴网格线和标签
    const ySteps = 5;
    ctx.strokeStyle = '#f0f0f0';
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= ySteps; i++) {
        const y = padding.top + (chartHeight / ySteps) * i;
        const value = yMax - (yRange / ySteps) * i;

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 标签
        ctx.fillText(value.toFixed(1) + '%', padding.left - 10, y + 4);
    }

    // 绘制0线
    const zeroY = padding.top + ((yMax - 0) / yRange) * chartHeight;
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding.left, zeroY);
    ctx.lineTo(padding.left + chartWidth, zeroY);
    ctx.stroke();
    ctx.lineWidth = 1;

    // 绘制柱状图
    const barWidth = chartWidth / (data.labels.length * 1.5);
    const gap = barWidth * 0.5;

    data.labels.forEach((label, index) => {
        const x = padding.left + gap + index * (barWidth + gap);
        const rate = yoyRates[index];
        const barHeight = Math.abs(rate / yRange * chartHeight);

        if (rate >= 0) {
            // 正增长 - 绿色
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x, zeroY - barHeight, barWidth, barHeight);
        } else {
            // 负增长 - 红色
            ctx.fillStyle = '#F44336';
            ctx.fillRect(x, zeroY, barWidth, barHeight);
        }

        // X轴标签
        ctx.fillStyle = '#666';
        ctx.font = '11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + barWidth / 2, padding.top + chartHeight + 20);
    });

    // Y轴标签
    ctx.save();
    ctx.translate(15, padding.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('同比增长率(%)', 0, 0);
    ctx.restore();
}

// ==================== 渲染电量数据表格 ====================
function renderPowerTable() {
    const tbody = document.getElementById('powerTableBody');
    if (!tbody) return;

    const data = powerData.year;
    tbody.innerHTML = '';

    data.labels.forEach((label, index) => {
        const currentGen = data.current.generation[index];
        const previousGen = data.previous.generation[index];
        const genYoy = previousGen > 0 ? ((currentGen - previousGen) / previousGen * 100) : 0;

        const currentCon = data.current.consumption[index];
        const previousCon = data.previous.consumption[index];
        const conYoy = previousCon > 0 ? ((currentCon - previousCon) / previousCon * 100) : 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>2025-${label}</td>
            <td>${currentGen.toLocaleString()}</td>
            <td>${previousGen.toLocaleString()}</td>
            <td class="${genYoy >= 0 ? 'positive' : 'negative'}">${genYoy >= 0 ? '+' : ''}${genYoy.toFixed(2)}%</td>
            <td>${currentCon.toLocaleString()}</td>
            <td>${previousCon.toLocaleString()}</td>
            <td class="${conYoy >= 0 ? 'positive' : 'negative'}">${conYoy >= 0 ? '+' : ''}${conYoy.toFixed(2)}%</td>
        `;
        tbody.appendChild(tr);
    });
}

// ==================== 渲染收益图表 ====================
function renderRevenueCharts() {
    const data = revenueData.year;

    // 收益对比图表
    renderRevenueComparisonChart(data);

    // 收益同比分析图表
    renderRevenueYoyChart(data);
}

// ==================== 渲染收益对比图表 ====================
function renderRevenueComparisonChart(data) {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 图表配置
    const padding = { top: 30, right: 40, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 找出最大值
    const allValues = [...data.current, ...data.previous];
    const maxValue = Math.max(...allValues);
    const yMax = Math.ceil(maxValue / 5000) * 5000;

    // 绘制Y轴网格线和标签
    const ySteps = 5;
    ctx.strokeStyle = '#f0f0f0';
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= ySteps; i++) {
        const y = padding.top + (chartHeight / ySteps) * i;
        const value = yMax - (yMax / ySteps) * i;

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 标签
        ctx.fillText((value / 1000).toFixed(1) + 'k', padding.left - 10, y + 4);
    }

    // 绘制X轴
    ctx.strokeStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.stroke();

    // 绘制柱状图
    const barWidth = chartWidth / (data.labels.length * 3);
    const gap = barWidth * 0.5;

    data.labels.forEach((label, index) => {
        const x = padding.left + gap + index * barWidth * 3;
        const baseY = padding.top + chartHeight;

        // 本期收益 - 青色
        const h1 = (data.current[index] / yMax) * chartHeight;
        ctx.fillStyle = '#17BECF';
        ctx.fillRect(x, baseY - h1, barWidth, h1);

        // 同期收益 - 紫色
        const h2 = (data.previous[index] / yMax) * chartHeight;
        ctx.fillStyle = '#B37FEB';
        ctx.fillRect(x + barWidth, baseY - h2, barWidth, h2);

        // X轴标签
        ctx.fillStyle = '#666';
        ctx.font = '11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + barWidth, baseY + 20);
    });

    // Y轴标签
    ctx.save();
    ctx.translate(15, padding.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('¥', 0, 0);
    ctx.restore();
}

// ==================== 渲染收益同比分析图表 ====================
function renderRevenueYoyChart(data) {
    const canvas = document.getElementById('revenueCompareChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 计算同比增长率
    const yoyRates = data.current.map((current, index) => {
        const previous = data.previous[index];
        return previous > 0 ? ((current - previous) / previous * 100) : 0;
    });

    // 图表配置
    const padding = { top: 30, right: 40, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 找出最大值和最小值
    const maxRate = Math.max(...yoyRates, 0);
    const minRate = Math.min(...yoyRates, 0);
    const yMax = Math.ceil(maxRate / 10) * 10;
    const yMin = Math.floor(minRate / 10) * 10;
    const yRange = yMax - yMin;

    // 绘制Y轴网格线和标签
    const ySteps = 5;
    ctx.strokeStyle = '#f0f0f0';
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= ySteps; i++) {
        const y = padding.top + (chartHeight / ySteps) * i;
        const value = yMax - (yRange / ySteps) * i;

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 标签
        ctx.fillText(value.toFixed(1) + '%', padding.left - 10, y + 4);
    }

    // 绘制0线
    const zeroY = padding.top + ((yMax - 0) / yRange) * chartHeight;
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding.left, zeroY);
    ctx.lineTo(padding.left + chartWidth, zeroY);
    ctx.stroke();
    ctx.lineWidth = 1;

    // 绘制柱状图
    const barWidth = chartWidth / (data.labels.length * 1.5);
    const gap = barWidth * 0.5;

    data.labels.forEach((label, index) => {
        const x = padding.left + gap + index * (barWidth + gap);
        const rate = yoyRates[index];
        const barHeight = Math.abs(rate / yRange * chartHeight);

        if (rate >= 0) {
            // 正增长 - 绿色
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x, zeroY - barHeight, barWidth, barHeight);
        } else {
            // 负增长 - 红色
            ctx.fillStyle = '#F44336';
            ctx.fillRect(x, zeroY, barWidth, barHeight);
        }

        // X轴标签
        ctx.fillStyle = '#666';
        ctx.font = '11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + barWidth / 2, padding.top + chartHeight + 20);
    });

    // Y轴标签
    ctx.save();
    ctx.translate(15, padding.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('同比增长率(%)', 0, 0);
    ctx.restore();
}

// ==================== 渲染收益数据表格 ====================
function renderRevenueTable() {
    const tbody = document.getElementById('revenueTableBody');
    if (!tbody) return;

    const data = revenueData.year;
    tbody.innerHTML = '';

    data.labels.forEach((label, index) => {
        const current = data.current[index];
        const previous = data.previous[index];
        const yoy = previous > 0 ? ((current - previous) / previous * 100) : 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>2025-${label}</td>
            <td>¥${current.toLocaleString()}</td>
            <td>¥${previous.toLocaleString()}</td>
            <td class="${yoy >= 0 ? 'positive' : 'negative'}">${yoy >= 0 ? '+' : ''}${yoy.toFixed(2)}%</td>
        `;
        tbody.appendChild(tr);
    });
}
