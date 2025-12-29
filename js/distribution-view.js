// ==================== 配电视图JavaScript ====================

// 模拟设备数据
const deviceData = {
    weather: {
        irradiance: 599,      // W/m2
        windSpeed: 2.7,       // m/s
        temperature: 0,       // °C
        humidity: 0           // %
    },
    inverter1: {
        voltageA: 239.2,
        currentA: 11.9,
        voltageB: 237.6,
        currentB: 12,
        voltageC: 237.7,
        currentC: 12,
        busVoltage: 578.3,
        busCurrent: 5.8,
        activePower: 8.69,
        powerFactor: 0.97,
        frequency: 50.02,
        status: 'online'
    },
    inverter2: {
        voltageA: 239.8,
        currentA: 11.5,
        voltageB: 236.7,
        currentB: 11.4,
        voltageC: 236.9,
        currentC: 11.5,
        busVoltage: 620.6,
        busCurrent: 6.7,
        activePower: 8.31,
        powerFactor: 0.97,
        frequency: 50.05,
        status: 'online'
    },
    strings: [
        { id: 1, totalPower: 11.5, status: 'online' },
        { id: 2, totalPower: 11.5, status: 'online' },
        { id: 3, totalPower: 12, status: 'online' },
        { id: 4, totalPower: 12, status: 'online' }
    ]
};

// 数据更新间隔 (毫秒)
const UPDATE_INTERVAL = 3000;
let updateTimer = null;

// ==================== 初始化 ====================
// 注意: 当在独立页面时才自动初始化,在设备管理页面嵌入时由device-management.js手动调用
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否在独立的配电视图页面(通过检查页面title或特定元素)
    const isStandalonePage = document.title.includes('配电视图') &&
                            !document.getElementById('tableViewSection');

    if (isStandalonePage) {
        initDistributionEventListeners();
        initDistributionNavigation();
        initDistributionSubmenuToggle();

        // 初始化数据显示
        updateAllData();

        // 启动定时更新
        startDataUpdate();
    }
});

// ==================== 事件监听器初始化 ====================
function initDistributionEventListeners() {
    // 侧边栏折叠
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // 移动端菜单切换
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }

    // 返回按钮
    const btnBack = document.getElementById('btnBack');
    if (btnBack) {
        btnBack.addEventListener('click', () => {
            // 返回设备管理页面
            window.history.back();
        });
    }

    // 退出登录
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            if (confirm('确定要退出登录吗?')) {
                // 停止数据更新
                stopDataUpdate();
                window.location.href = 'index.html';
            }
        });
    }
}

// ==================== 菜单导航初始化 ====================
function initDistributionNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');

        // 如果是实际的HTML文件链接,不做任何处理,允许默认跳转
        if (href && href.endsWith('.html')) {
            return;
        }
    });
}

// ==================== 子菜单切换 ====================
function initDistributionSubmenuToggle() {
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

// ==================== 更新所有数据 ====================
function updateAllData() {
    updateWeatherData();
    updateInverter1Data();
    updateInverter2Data();
    updateStringData();
    updateTotalPower();
}

// ==================== 格式化数字显示 ====================
function formatNumber(value) {
    // 如果是整数,显示整数;如果有小数,保留1位小数
    if (Number.isInteger(value)) {
        return value.toString();
    }
    return value.toFixed(1);
}

// ==================== 更新气象数据 ====================
function updateWeatherData() {
    const irradianceEl = document.getElementById('irradiance');
    const windSpeedEl = document.getElementById('windSpeed');
    const temperatureEl = document.getElementById('temperature');
    const humidityEl = document.getElementById('humidity');

    if (irradianceEl) {
        irradianceEl.textContent = `${formatNumber(deviceData.weather.irradiance)}W/m2`;
        irradianceEl.classList.add('updating');
        setTimeout(() => irradianceEl.classList.remove('updating'), 600);
    }

    if (windSpeedEl) {
        windSpeedEl.textContent = `${formatNumber(deviceData.weather.windSpeed)}m/s`;
        windSpeedEl.classList.add('updating');
        setTimeout(() => windSpeedEl.classList.remove('updating'), 600);
    }

    if (temperatureEl) {
        temperatureEl.textContent = `${formatNumber(deviceData.weather.temperature)}°C`;
        temperatureEl.classList.add('updating');
        setTimeout(() => temperatureEl.classList.remove('updating'), 600);
    }

    if (humidityEl) {
        humidityEl.textContent = `${formatNumber(deviceData.weather.humidity)}%`;
        humidityEl.classList.add('updating');
        setTimeout(() => humidityEl.classList.remove('updating'), 600);
    }
}

// ==================== 更新逆变器1数据 ====================
function updateInverter1Data() {
    const inv = deviceData.inverter1;

    // 更新三相电压
    updateElementText('inv1VoltageA', `${formatNumber(inv.voltageA)}V`);
    updateElementText('inv1VoltageB', `${formatNumber(inv.voltageB)}V`);
    updateElementText('inv1VoltageC', `${formatNumber(inv.voltageC)}V`);

    // 更新三相电流
    updateElementText('inv1CurrentA', `${formatNumber(inv.currentA)}A`);
    updateElementText('inv1CurrentB', `${formatNumber(inv.currentB)}A`);
    updateElementText('inv1CurrentC', `${formatNumber(inv.currentC)}A`);

    // 更新总线数据
    updateElementText('inv1BusVoltage', `${formatNumber(inv.busVoltage)}V`);
    updateElementText('inv1BusCurrent', `${formatNumber(inv.busCurrent)}A`);

    // 更新功率数据
    updateElementText('inv1ActivePower', `${formatNumber(inv.activePower)}kW`);
    updateElementText('inv1PowerFactor', inv.powerFactor ? formatNumber(inv.powerFactor) : '--');
    updateElementText('inv1Frequency', `${formatNumber(inv.frequency)}Hz`);

    // 更新逆变器状态
    updateInverterStatus('inverter1', inv.status);
}

// ==================== 更新逆变器2数据 ====================
function updateInverter2Data() {
    const inv = deviceData.inverter2;

    // 更新三相电压
    updateElementText('inv2VoltageA', `${formatNumber(inv.voltageA)}V`);
    updateElementText('inv2VoltageB', `${formatNumber(inv.voltageB)}V`);
    updateElementText('inv2VoltageC', `${formatNumber(inv.voltageC)}V`);

    // 更新三相电流
    updateElementText('inv2CurrentA', `${formatNumber(inv.currentA)}A`);
    updateElementText('inv2CurrentB', `${formatNumber(inv.currentB)}A`);
    updateElementText('inv2CurrentC', `${formatNumber(inv.currentC)}A`);

    // 更新总线数据
    updateElementText('inv2BusVoltage', `${formatNumber(inv.busVoltage)}V`);
    updateElementText('inv2BusCurrent', `${formatNumber(inv.busCurrent)}A`);

    // 更新功率数据
    updateElementText('inv2ActivePower', `${formatNumber(inv.activePower)}kW`);
    updateElementText('inv2PowerFactor', inv.powerFactor ? formatNumber(inv.powerFactor) : '--');
    updateElementText('inv2Frequency', `${formatNumber(inv.frequency)}Hz`);

    // 更新逆变器状态
    updateInverterStatus('inverter2', inv.status);
}

// ==================== 更新组串数据 ====================
function updateStringData() {
    deviceData.strings.forEach((string, index) => {
        const stringPowerEl = document.getElementById(`string${index + 1}TotalPower`);
        if (stringPowerEl) {
            stringPowerEl.textContent = `发电功率${formatNumber(string.totalPower)}kWp`;
            stringPowerEl.classList.add('updating');
            setTimeout(() => stringPowerEl.classList.remove('updating'), 600);
        }

        // 更新组串状态
        const stringGroup = document.getElementById(`stringGroup${index + 1}`);
        if (stringGroup) {
            if (string.status === 'offline') {
                stringGroup.classList.add('offline');
            } else {
                stringGroup.classList.remove('offline');
            }
        }
    });
}

// ==================== 更新总功率 ====================
function updateTotalPower() {
    // 左侧总功率 (组串1 + 组串2)
    const leftTotal = deviceData.strings[0].totalPower + deviceData.strings[1].totalPower;
    updateElementText('leftTotalPower', `${formatNumber(leftTotal)}kWp`);

    // 右侧总功率 (组串3 + 组串4)
    const rightTotal = deviceData.strings[2].totalPower + deviceData.strings[3].totalPower;
    updateElementText('rightTotalPower', `${formatNumber(rightTotal)}kWp`);

    // 电网并网功率
    const gridPower = deviceData.inverter1.activePower + deviceData.inverter2.activePower;
    const gridPowerEl = document.getElementById('gridPower');
    if (gridPowerEl) {
        // 这里可以显示并网功率,当前只是显示标签
        gridPowerEl.textContent = `低压并网柜`;
    }
}

// ==================== 更新文本元素 (带动画) ====================
function updateElementText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
        element.classList.add('updating');
        setTimeout(() => element.classList.remove('updating'), 600);
    }
}

// ==================== 更新逆变器状态 ====================
function updateInverterStatus(inverterId, status) {
    const inverter = document.getElementById(inverterId);
    if (!inverter) return;

    const inverterBg = inverter.querySelector('.inverter-bg');
    if (!inverterBg) return;

    if (status === 'offline') {
        inverter.classList.add('offline');
        inverterBg.classList.remove('warning');
    } else if (status === 'warning') {
        inverter.classList.remove('offline');
        inverterBg.classList.add('warning');
    } else {
        inverter.classList.remove('offline');
        inverterBg.classList.remove('warning');
    }
}

// ==================== 模拟数据变化 ====================
function simulateDataChange() {
    // 模拟气象数据微小变化
    deviceData.weather.irradiance += (Math.random() - 0.5) * 10;
    deviceData.weather.irradiance = Math.max(0, Math.min(1000, deviceData.weather.irradiance));
    deviceData.weather.irradiance = Math.round(deviceData.weather.irradiance);

    deviceData.weather.windSpeed += (Math.random() - 0.5) * 0.2;
    deviceData.weather.windSpeed = Math.max(0, deviceData.weather.windSpeed);
    deviceData.weather.windSpeed = parseFloat(deviceData.weather.windSpeed.toFixed(1));

    // 模拟逆变器数据微小变化
    deviceData.inverter1.voltageA += (Math.random() - 0.5) * 2;
    deviceData.inverter1.voltageA = parseFloat(deviceData.inverter1.voltageA.toFixed(1));

    deviceData.inverter1.currentA += (Math.random() - 0.5) * 0.5;
    deviceData.inverter1.currentA = Math.max(0, deviceData.inverter1.currentA);
    deviceData.inverter1.currentA = parseFloat(deviceData.inverter1.currentA.toFixed(1));

    deviceData.inverter1.activePower = parseFloat(
        ((deviceData.inverter1.voltageA * deviceData.inverter1.currentA +
          deviceData.inverter1.voltageB * deviceData.inverter1.currentB) / 1000).toFixed(2)
    );

    deviceData.inverter2.voltageA += (Math.random() - 0.5) * 2;
    deviceData.inverter2.voltageA = parseFloat(deviceData.inverter2.voltageA.toFixed(1));

    deviceData.inverter2.currentA += (Math.random() - 0.5) * 0.5;
    deviceData.inverter2.currentA = Math.max(0, deviceData.inverter2.currentA);
    deviceData.inverter2.currentA = parseFloat(deviceData.inverter2.currentA.toFixed(1));

    deviceData.inverter2.activePower = parseFloat(
        ((deviceData.inverter2.voltageA * deviceData.inverter2.currentA +
          deviceData.inverter2.voltageB * deviceData.inverter2.currentB) / 1000).toFixed(2)
    );

    // 模拟组串功率变化
    deviceData.strings.forEach(string => {
        if (string.status === 'online') {
            string.totalPower += (Math.random() - 0.5) * 0.5;
            string.totalPower = Math.max(0, string.totalPower);
            string.totalPower = parseFloat(string.totalPower.toFixed(1));
        }
    });
}

// ==================== 启动数据更新 ====================
function startDataUpdate() {
    if (updateTimer) {
        clearInterval(updateTimer);
    }

    updateTimer = setInterval(() => {
        simulateDataChange();
        updateAllData();
    }, UPDATE_INTERVAL);
}

// ==================== 停止数据更新 ====================
function stopDataUpdate() {
    if (updateTimer) {
        clearInterval(updateTimer);
        updateTimer = null;
    }
}

// ==================== 页面卸载时清理 ====================
window.addEventListener('beforeunload', () => {
    stopDataUpdate();
});

// ==================== 从URL参数加载站点信息 ====================
function loadStationFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const stationId = urlParams.get('stationId');
    const stationName = urlParams.get('stationName');

    if (stationName) {
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = `${decodeURIComponent(stationName)} - 配电监测图`;
        }
    }

    // 根据站点ID加载不同的数据
    if (stationId) {
        loadStationData(stationId);
    }
}

// ==================== 加载站点数据 ====================
function loadStationData(stationId) {
    // 这里可以根据stationId从服务器获取真实数据
    // 目前使用模拟数据
    console.log('加载站点数据:', stationId);

    // 可以在这里发起AJAX请求获取站点的实时数据
    // fetch(`/api/stations/${stationId}/distribution-data`)
    //     .then(response => response.json())
    //     .then(data => {
    //         Object.assign(deviceData, data);
    //         updateAllData();
    //     });
}

// ==================== 导出数据 ====================
function exportData() {
    const data = {
        timestamp: new Date().toISOString(),
        weather: deviceData.weather,
        inverter1: deviceData.inverter1,
        inverter2: deviceData.inverter2,
        strings: deviceData.strings
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `distribution_data_${Date.now()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// ==================== 打印配电图 ====================
function printDistribution() {
    window.print();
}

// 页面加载完成后执行
loadStationFromUrl();
