// ==================== 设备详情JavaScript ====================

// 模拟设备数据
const deviceDetailData = {
    basic: {
        name: '逆变器-01',
        manufacturer: '阳光电源',
        model: 'SG33CX',
        ratedPower: 33,
        status: 'online',
        state: 'running'
    },
    weather: {
        irradiance: 313,
        windSpeed: 2.3,
        temperature: 0,
        humidity: 0
    },
    dcSide: {
        pv1: {
            voltage: 0,
            current: 0,
            power: 0
        },
        pv2: {
            voltage: 697,
            current: 3.2,
            power: 2.23
        }
    },
    acSide: {
        totalActivePower: 2.07,
        powerFactor: 0.97,
        frequency: 49.9,
        phases: {
            a: { voltage: 228.8, current: 3.5 },
            b: { voltage: 229.6, current: 3.5 },
            c: { voltage: 227.2, current: 3.5 }
        }
    }
};

// 数据更新间隔
const UPDATE_INTERVAL = 3000;
let updateTimer = null;
let charts = {};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initSubmenuToggle();
    loadDeviceFromUrl();
    updateAllDeviceData();
    initCharts();
    startDataUpdate();
});

// ==================== 事件监听器初始化 ====================
function initializeEventListeners() {
    // 侧边栏折叠
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // 返回按钮
    const btnBack = document.getElementById('btnBack');
    if (btnBack) {
        btnBack.addEventListener('click', () => {
            window.history.back();
        });
    }

    // 退出登录
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            if (confirm('确定要退出登录吗?')) {
                stopDataUpdate();
                window.location.href = 'index.html';
            }
        });
    }

    // 数据标签切换
    const dataTabs = document.querySelectorAll('.data-tab');
    dataTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            switchDataTab(targetTab);
        });
    });

    // 时间维度按钮
    const timeBtns = document.querySelectorAll('.time-btn');
    timeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const dimension = this.getAttribute('data-dimension');
            const chartType = this.getAttribute('data-chart');
            handleTimeDimensionChange(dimension, chartType, this);
        });
    });

    // 日期选择器
    const benefitDateInput = document.getElementById('benefitDateInput');
    if (benefitDateInput) {
        benefitDateInput.addEventListener('change', function() {
            updateDateDisplay('benefit', this.value);
        });
    }

    const powerDateInput = document.getElementById('powerDateInput');
    if (powerDateInput) {
        powerDateInput.addEventListener('change', function() {
            updateDateDisplay('power', this.value);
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

// ==================== 从URL加载设备信息 ====================
function loadDeviceFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const deviceId = urlParams.get('id');
    const deviceName = urlParams.get('name');

    if (deviceName) {
        const deviceNameEl = document.getElementById('deviceName');
        if (deviceNameEl) {
            deviceNameEl.textContent = decodeURIComponent(deviceName);
        }
        deviceDetailData.basic.name = decodeURIComponent(deviceName);
    }

    if (deviceId) {
        // 这里可以根据deviceId加载真实设备数据
        console.log('加载设备ID:', deviceId);
    }
}

// ==================== 数据标签切换 ====================
function switchDataTab(tabName) {
    // 更新标签按钮状态
    const dataTabs = document.querySelectorAll('.data-tab');
    dataTabs.forEach(tab => {
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // 更新内容区域
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        if (content.id === tabName + 'Content') {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    // 如果切换到历史数据标签,刷新图表
    if (tabName === 'history' && charts.benefitChart && charts.powerConversionChart) {
        setTimeout(() => {
            charts.benefitChart.resize();
            charts.powerConversionChart.resize();
        }, 100);
    }
}

// ==================== 更新所有设备数据 ====================
function updateAllDeviceData() {
    updateWeatherData();
    updateDcSideData();
    updateAcSideData();
    updateDeviceStatus();
}

// ==================== 更新气象数据 ====================
function updateWeatherData() {
    updateElement('irradiance', `${deviceDetailData.weather.irradiance}W/m2`);
    updateElement('windSpeed', `${deviceDetailData.weather.windSpeed}m/s`);
    updateElement('temperature', `${deviceDetailData.weather.temperature}°C`);
    updateElement('humidity', `${deviceDetailData.weather.humidity}%`);
}

// ==================== 更新DC侧数据 ====================
function updateDcSideData() {
    const { pv1, pv2 } = deviceDetailData.dcSide;

    // PV1
    updateElement('pv1Voltage', `${pv1.voltage}V`);
    updateElement('pv1Current', `${pv1.current}A`);
    updateElement('pv1VoltageValue', `${pv1.voltage} V`);
    updateElement('pv1CurrentValue', `${pv1.current} A`);
    updateElement('pv1PowerValue', `${pv1.power.toFixed(2)} kW`);

    // PV2
    updateElement('pv2Voltage', `${pv2.voltage}V`);
    updateElement('pv2Current', `${pv2.current}A`);
    updateElement('pv2VoltageValue', `${pv2.voltage} V`);
    updateElement('pv2CurrentValue', `${pv2.current} A`);
    updateElement('pv2PowerValue', `${pv2.power.toFixed(2)} kW`);
}

// ==================== 更新AC侧数据 ====================
function updateAcSideData() {
    const { totalActivePower, powerFactor, frequency, phases } = deviceDetailData.acSide;

    // 总参数
    updateElement('activePower', `${totalActivePower.toFixed(2)}kW`);
    updateElement('powerFactor', powerFactor.toFixed(2));
    updateElement('frequency', `${frequency.toFixed(1)}Hz`);
    updateElement('totalActivePower', `${totalActivePower.toFixed(2)} kW`);
    updateElement('powerFactorValue', powerFactor.toFixed(2));
    updateElement('frequencyValue', `${frequency.toFixed(1)} Hz`);

    // A相
    updateElement('voltageA', `${phases.a.voltage}V`);
    updateElement('currentA', `${phases.a.current}A`);
    updateElement('voltageAValue', `${phases.a.voltage} V`);
    updateElement('currentAValue', `${phases.a.current} A`);

    // B相
    updateElement('voltageB', `${phases.b.voltage}V`);
    updateElement('currentB', `${phases.b.current}A`);
    updateElement('voltageBValue', `${phases.b.voltage} V`);
    updateElement('currentBValue', `${phases.b.current} A`);

    // C相
    updateElement('voltageC', `${phases.c.voltage}V`);
    updateElement('currentC', `${phases.c.current}A`);
    updateElement('voltageCValue', `${phases.c.voltage} V`);
    updateElement('currentCValue', `${phases.c.current} A`);
}

// ==================== 更新设备状态 ====================
function updateDeviceStatus() {
    const { status, state } = deviceDetailData.basic;

    const statusDot = document.getElementById('deviceStatusDot');
    const statusText = document.getElementById('deviceStatusText');
    const deviceState = document.getElementById('deviceState');

    if (statusDot) {
        statusDot.className = `status-dot ${status}`;
    }

    if (statusText) {
        statusText.className = `status-text ${status}`;
        statusText.textContent = status === 'online' ? '在线' : '离线';
    }

    if (deviceState) {
        deviceState.className = `device-state ${state}`;
        const stateMap = {
            running: '运行中',
            standby: '待机',
            alarm: '异常'
        };
        deviceState.textContent = stateMap[state] || '未知';
    }
}

// ==================== 更新元素文本 ====================
function updateElement(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    }
}

// ==================== 模拟数据变化 ====================
function simulateDataChange() {
    // 气象数据变化
    deviceDetailData.weather.irradiance += (Math.random() - 0.5) * 20;
    deviceDetailData.weather.irradiance = Math.max(0, Math.min(1000, deviceDetailData.weather.irradiance));
    deviceDetailData.weather.irradiance = Math.round(deviceDetailData.weather.irradiance);

    deviceDetailData.weather.windSpeed += (Math.random() - 0.5) * 0.3;
    deviceDetailData.weather.windSpeed = Math.max(0, deviceDetailData.weather.windSpeed);
    deviceDetailData.weather.windSpeed = parseFloat(deviceDetailData.weather.windSpeed.toFixed(1));

    // DC侧数据变化 (PV2)
    deviceDetailData.dcSide.pv2.voltage += (Math.random() - 0.5) * 10;
    deviceDetailData.dcSide.pv2.voltage = Math.max(0, deviceDetailData.dcSide.pv2.voltage);
    deviceDetailData.dcSide.pv2.voltage = Math.round(deviceDetailData.dcSide.pv2.voltage);

    deviceDetailData.dcSide.pv2.current += (Math.random() - 0.5) * 0.3;
    deviceDetailData.dcSide.pv2.current = Math.max(0, deviceDetailData.dcSide.pv2.current);
    deviceDetailData.dcSide.pv2.current = parseFloat(deviceDetailData.dcSide.pv2.current.toFixed(1));

    deviceDetailData.dcSide.pv2.power = parseFloat(
        (deviceDetailData.dcSide.pv2.voltage * deviceDetailData.dcSide.pv2.current / 1000).toFixed(2)
    );

    // AC侧数据变化
    deviceDetailData.acSide.totalActivePower = deviceDetailData.dcSide.pv2.power * 0.95;

    deviceDetailData.acSide.phases.a.voltage += (Math.random() - 0.5) * 2;
    deviceDetailData.acSide.phases.a.voltage = parseFloat(deviceDetailData.acSide.phases.a.voltage.toFixed(1));

    deviceDetailData.acSide.phases.b.voltage += (Math.random() - 0.5) * 2;
    deviceDetailData.acSide.phases.b.voltage = parseFloat(deviceDetailData.acSide.phases.b.voltage.toFixed(1));

    deviceDetailData.acSide.phases.c.voltage += (Math.random() - 0.5) * 2;
    deviceDetailData.acSide.phases.c.voltage = parseFloat(deviceDetailData.acSide.phases.c.voltage.toFixed(1));

    deviceDetailData.acSide.frequency += (Math.random() - 0.5) * 0.1;
    deviceDetailData.acSide.frequency = Math.max(49, Math.min(51, deviceDetailData.acSide.frequency));
    deviceDetailData.acSide.frequency = parseFloat(deviceDetailData.acSide.frequency.toFixed(1));
}

// ==================== 启动数据更新 ====================
function startDataUpdate() {
    if (updateTimer) {
        clearInterval(updateTimer);
    }

    updateTimer = setInterval(() => {
        simulateDataChange();
        updateAllDeviceData();
    }, UPDATE_INTERVAL);
}

// ==================== 停止数据更新 ====================
function stopDataUpdate() {
    if (updateTimer) {
        clearInterval(updateTimer);
        updateTimer = null;
    }
}

// ==================== 初始化图表 ====================
function initCharts() {
    initBenefitChart();
    initPowerConversionChart();
}

// ==================== 初始化收益图表 ====================
function initBenefitChart() {
    const canvas = document.getElementById('benefitChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // 模拟数据 - 按日维度
    const hours = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
    const powerConsumption = [65, 59, 80, 55, 40, 60, 85, 95, 88, 78, 70, 68];
    const powerGeneration = [0, 0, 0, 15, 40, 70, 95, 95, 70, 40, 5, 0];
    const revenue = powerGeneration.map(p => p * 0.5);

    drawBenefitChart(ctx, {
        labels: hours,
        datasets: {
            revenue: revenue,
            powerConsumption: powerConsumption,
            powerGeneration: powerGeneration
        }
    });

    charts.benefitChart = {
        resize: () => {},
        redraw: (dimension) => {
            // 根据不同维度重绘图表
            let newLabels, newRevenue, newConsumption, newGeneration;

            if (dimension === 'day') {
                newLabels = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
                newConsumption = [65, 59, 80, 55, 40, 60, 85, 95, 88, 78, 70, 68];
                newGeneration = [0, 0, 0, 15, 40, 70, 95, 95, 70, 40, 5, 0];
            } else if (dimension === 'month') {
                newLabels = ['1日', '5日', '10日', '15日', '20日', '25日', '30日'];
                newConsumption = [1850, 2100, 2300, 2200, 1950, 2150, 2050];
                newGeneration = [1200, 1400, 1600, 1550, 1350, 1500, 1450];
            } else if (dimension === 'year') {
                newLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
                newConsumption = [52000, 48000, 55000, 58000, 61000, 65000, 68000, 67000, 62000, 58000, 54000, 51000];
                newGeneration = [35000, 38000, 42000, 45000, 48000, 52000, 54000, 53000, 48000, 42000, 38000, 36000];
            } else { // total
                newLabels = ['2020', '2021', '2022', '2023', '2024', '2025'];
                newConsumption = [650000, 680000, 720000, 750000, 780000, 810000];
                newGeneration = [420000, 450000, 480000, 510000, 540000, 570000];
            }

            newRevenue = newGeneration.map(p => p * 0.5);

            drawBenefitChart(ctx, {
                labels: newLabels,
                datasets: {
                    revenue: newRevenue,
                    powerConsumption: newConsumption,
                    powerGeneration: newGeneration
                }
            });
        }
    };
}

// ==================== 初始化功率转换图表 ====================
function initPowerConversionChart() {
    const canvas = document.getElementById('powerConversionChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // 模拟PCS功率转换数据 - 按日维度
    const hours = ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00',
                   '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
    const acOutput = [0, 0, 0, 0, 0, 10, 25, 45, 70, 95, 110, 125, 135, 140, 130, 115, 95, 75, 55, 30, 10, 0, 0, 0];
    const dcInput = acOutput.map(v => v * 1.05);

    drawPowerConversionChart(ctx, {
        labels: hours,
        datasets: {
            acOutput: acOutput,
            dcInput: dcInput
        }
    }, canvas);

    charts.powerConversionChart = {
        resize: () => {},
        redraw: (dimension) => {
            let newLabels, newAcOutput, newDcInput;

            if (dimension === 'day') {
                newLabels = ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00',
                            '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
                newAcOutput = [0, 0, 0, 0, 0, 10, 25, 45, 70, 95, 110, 125, 135, 140, 130, 115, 95, 75, 55, 30, 10, 0, 0, 0];
            } else if (dimension === 'month') {
                newLabels = ['1日', '3日', '5日', '7日', '9日', '11日', '13日', '15日', '17日', '19日', '21日', '23日', '25日', '27日', '29日'];
                newAcOutput = [1200, 1350, 1500, 1450, 1600, 1550, 1650, 1700, 1680, 1620, 1580, 1630, 1650, 1600, 1550];
            } else if (dimension === 'year') {
                newLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
                newAcOutput = [35000, 38000, 42000, 45000, 48000, 52000, 54000, 53000, 48000, 42000, 38000, 36000];
            } else { // total
                newLabels = ['2020', '2021', '2022', '2023', '2024', '2025'];
                newAcOutput = [420000, 450000, 480000, 510000, 540000, 570000];
            }

            newDcInput = newAcOutput.map(v => v * 1.05);

            drawPowerConversionChart(ctx, {
                labels: newLabels,
                datasets: {
                    acOutput: newAcOutput,
                    dcInput: newDcInput
                }
            }, canvas);
        }
    };
}

// ==================== 绘制收益趋势图(双Y轴组合图) ====================
function drawBenefitChart(ctx, config) {
    const { labels, datasets } = config;
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 30, right: 70, bottom: 50, left: 70 };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 计算最大值
    const maxPower = Math.max(...datasets.powerConsumption, ...datasets.powerGeneration);
    const maxRevenue = Math.max(...datasets.revenue);

    const powerScale = chartHeight / (maxPower * 1.1);
    const revenueScale = chartHeight / (maxRevenue * 1.1);

    // 绘制网格线和左Y轴标签(电量)
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        const value = Math.round(maxPower * 1.1 * (1 - i / 5));

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 左Y轴标签
        ctx.fillText(value + 'kWh', padding.left - 8, y + 4);
    }

    // 绘制右Y轴标签(收益)
    ctx.textAlign = 'left';
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        const value = Math.round(maxRevenue * 1.1 * (1 - i / 5));
        ctx.fillText(value + '¥', padding.left + chartWidth + 8, y + 4);
    }

    // 绘制X轴标签
    ctx.textAlign = 'center';
    ctx.font = '11px Arial';
    const xStep = chartWidth / (labels.length - 1);
    labels.forEach((label, i) => {
        const x = padding.left + xStep * i;
        ctx.fillText(label, x, height - padding.bottom + 25);
    });

    // 绘制柱状图(收益)
    const barWidth = (chartWidth / labels.length) * 0.6;
    ctx.fillStyle = '#FF5252';
    datasets.revenue.forEach((value, i) => {
        const x = padding.left + xStep * i - barWidth / 2;
        const barHeight = value * revenueScale;
        const y = padding.top + chartHeight - barHeight;
        ctx.fillRect(x, y, barWidth, barHeight);
    });

    // 绘制折线图(用电量 - 蓝色)
    ctx.strokeStyle = '#42A5F5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    datasets.powerConsumption.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * powerScale);
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // 数据点(用电量)
    ctx.fillStyle = '#42A5F5';
    datasets.powerConsumption.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * powerScale);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });

    // 绘制折线图(发电量 - 黄色)
    ctx.strokeStyle = '#FFC107';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    datasets.powerGeneration.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * powerScale);
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // 数据点(发电量)
    ctx.fillStyle = '#FFC107';
    datasets.powerGeneration.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * powerScale);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });

    // 添加鼠标悬浮交互
    addBenefitChartTooltip(canvas, { labels, datasets, padding, xStep, powerScale, revenueScale, chartHeight });
}

// ==================== 绘制PCS功率转换图(折线图+tooltip) ====================
function drawPowerConversionChart(ctx, config, canvas) {
    const { labels, datasets } = config;
    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 30, right: 50, bottom: 50, left: 70 };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 计算最大值
    const maxValue = Math.max(...datasets.acOutput, ...datasets.dcInput);
    const yScale = chartHeight / (maxValue * 1.1);

    // 绘制网格线和Y轴标签
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        const value = Math.round(maxValue * 1.1 * (1 - i / 5));

        // 网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // Y轴标签
        ctx.fillText(value + ' kW', padding.left - 8, y + 4);
    }

    // 绘制X轴标签
    ctx.textAlign = 'center';
    ctx.font = '11px Arial';
    const xStep = chartWidth / (labels.length - 1);
    labels.forEach((label, i) => {
        const x = padding.left + xStep * i;
        ctx.fillText(label, x, height - padding.bottom + 25);
    });

    // 绘制折线图(AC功率输出 - 蓝色)
    ctx.strokeStyle = '#42A5F5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    datasets.acOutput.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * yScale);
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // 数据点(AC功率输出)
    ctx.fillStyle = '#42A5F5';
    datasets.acOutput.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * yScale);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });

    // 绘制折线图(DC功率输入 - 红色)
    ctx.strokeStyle = '#FF5252';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    datasets.dcInput.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * yScale);
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // 数据点(DC功率输入)
    ctx.fillStyle = '#FF5252';
    datasets.dcInput.forEach((value, i) => {
        const x = padding.left + xStep * i;
        const y = padding.top + chartHeight - (value * yScale);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    });

    // 添加鼠标悬浮交互
    addChartTooltip(canvas, { labels, datasets, padding, xStep, yScale, chartHeight });
}

// ==================== 添加收益趋势图tooltip ====================
function addBenefitChartTooltip(canvas, chartData) {
    let tooltip = canvas.parentElement.querySelector('.chart-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'chart-tooltip';
        canvas.parentElement.appendChild(tooltip);
    }

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const { labels, datasets, padding, xStep } = chartData;

        // 找到最近的数据点
        let closestIndex = -1;
        let minDistance = Infinity;

        for (let i = 0; i < labels.length; i++) {
            const dataX = padding.left + xStep * i;
            const distance = Math.abs(x - dataX);

            if (distance < minDistance && distance < 40) {
                minDistance = distance;
                closestIndex = i;
            }
        }

        if (closestIndex !== -1) {
            const revenueValue = datasets.revenue[closestIndex];
            const consumptionValue = datasets.powerConsumption[closestIndex];
            const generationValue = datasets.powerGeneration[closestIndex];

            tooltip.innerHTML = `
                <div class="tooltip-title">时间: ${labels[closestIndex]}</div>
                <div class="tooltip-value" style="color: #FF5252;">收益: ${revenueValue.toFixed(2)} ¥</div>
                <div class="tooltip-value" style="color: #42A5F5;">用电量: ${consumptionValue.toFixed(2)} kWh</div>
                <div class="tooltip-value" style="color: #FFC107;">发电量: ${generationValue.toFixed(2)} kWh</div>
            `;
            tooltip.style.left = (e.clientX - rect.left + 15) + 'px';
            tooltip.style.top = (e.clientY - rect.top - 20) + 'px';
            tooltip.classList.add('visible');
        } else {
            tooltip.classList.remove('visible');
        }
    });

    canvas.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
    });
}

// ==================== 添加功率转换图tooltip ====================
function addChartTooltip(canvas, chartData) {
    let tooltip = canvas.parentElement.querySelector('.chart-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'chart-tooltip';
        canvas.parentElement.appendChild(tooltip);
    }

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const { labels, datasets, padding, xStep, yScale, chartHeight } = chartData;

        // 找到最近的数据点
        let closestIndex = -1;
        let minDistance = Infinity;

        for (let i = 0; i < labels.length; i++) {
            const dataX = padding.left + xStep * i;
            const distance = Math.abs(x - dataX);

            if (distance < minDistance && distance < 30) {
                minDistance = distance;
                closestIndex = i;
            }
        }

        if (closestIndex !== -1) {
            const acValue = datasets.acOutput[closestIndex];
            tooltip.innerHTML = `
                <div class="tooltip-title">时间: ${labels[closestIndex]}</div>
                <div class="tooltip-value">AC 功率输出: ${acValue.toFixed(2)}</div>
            `;
            tooltip.style.left = (e.clientX - rect.left + 15) + 'px';
            tooltip.style.top = (e.clientY - rect.top - 20) + 'px';
            tooltip.classList.add('visible');
        } else {
            tooltip.classList.remove('visible');
        }
    });

    canvas.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
    });
}

// ==================== 处理时间维度切换 ====================
function handleTimeDimensionChange(dimension, chartType, button) {
    // 更新按钮状态
    const parentButtons = button.parentElement.querySelectorAll('.time-btn');
    parentButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // 重绘对应图表
    if (chartType === 'benefit' && charts.benefitChart) {
        charts.benefitChart.redraw(dimension);
    } else if (chartType === 'power' && charts.powerConversionChart) {
        charts.powerConversionChart.redraw(dimension);
    }
}

// ==================== 更新日期显示 ====================
function updateDateDisplay(chartType, dateValue) {
    // 转换日期格式 YYYY-MM-DD -> YYYY/MM/DD
    const formattedDate = dateValue.replace(/-/g, '/');

    if (chartType === 'benefit') {
        const benefitDateText = document.getElementById('benefitDateText');
        if (benefitDateText) {
            benefitDateText.textContent = formattedDate;
        }
    } else if (chartType === 'power') {
        const powerDateText = document.getElementById('powerDateText');
        if (powerDateText) {
            powerDateText.textContent = formattedDate;
        }
    }

    // 这里可以添加根据新日期重新加载数据的逻辑
    console.log(`${chartType} chart date changed to: ${formattedDate}`);
}

// ==================== 页面卸载时清理 ====================
window.addEventListener('beforeunload', () => {
    stopDataUpdate();
});
