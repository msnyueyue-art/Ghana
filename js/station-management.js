// ==================== 站点管理JavaScript ====================

// 全局变量
let stations = [
    {
        id: 1,
        name: '光伏电站A',
        capacity: 300,
        inverterCount: 6,
        realTimePower: 245.6,
        dailyGeneration: 1250.5,
        totalGeneration: 458920,
        electricityPrice: 0.65,
        gatewayNumber: 'WG001',
        gatewayStatus: 'online',
        devices: [
            { number: 'INV-001', type: 'inverter' },
            { number: 'INV-002', type: 'inverter' },
            { number: 'INV-003', type: 'inverter' },
            { number: 'INV-004', type: 'inverter' },
            { number: 'INV-005', type: 'inverter' },
            { number: 'INV-006', type: 'inverter' }
        ]
    },
    {
        id: 2,
        name: '光伏电站B',
        capacity: 200,
        inverterCount: 4,
        realTimePower: 156.2,
        dailyGeneration: 850.3,
        totalGeneration: 305678,
        electricityPrice: 0.60,
        gatewayNumber: 'WG002',
        gatewayStatus: 'offline',
        devices: [
            { number: 'INV-007', type: 'inverter' },
            { number: 'INV-008', type: 'inverter' },
            { number: 'INV-009', type: 'inverter' },
            { number: 'INV-010', type: 'inverter' }
        ]
    }
];

let currentEditingStationId = null;

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    renderStationTable();
    initSubmenuToggle();
    initNavigation();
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

    // 移动端菜单切换
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }

    // 添加站点按钮
    const btnAddStation = document.getElementById('btnAddStation');
    if (btnAddStation) {
        btnAddStation.addEventListener('click', openAddStationModal);
    }

    // 搜索功能
    const searchInput = document.getElementById('stationSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }

    // 弹框关闭按钮
    const modalClose = document.getElementById('modalClose');
    const btnCancel = document.getElementById('btnCancel');
    const modalOverlay = document.getElementById('stationModal');

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    if (btnCancel) {
        btnCancel.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    // 添加设备按钮
    const btnAddDevice = document.getElementById('btnAddDevice');
    if (btnAddDevice) {
        btnAddDevice.addEventListener('click', addDeviceItem);
    }

    // 表单提交
    const stationForm = document.getElementById('stationForm');
    if (stationForm) {
        stationForm.addEventListener('submit', handleFormSubmit);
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
}

// ==================== 菜单导航初始化 ====================
function initNavigation() {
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

// ==================== 渲染站点表格 ====================
function renderStationTable(stationsToRender = stations) {
    const tbody = document.getElementById('stationTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    stationsToRender.forEach(station => {
        const row = createStationRow(station);
        tbody.appendChild(row);
    });
}

// ==================== 创建站点行 ====================
function createStationRow(station) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-station-id', station.id);

    // 生成网关通讯状态HTML
    const statusClass = station.gatewayStatus === 'online' ? 'status-online' : 'status-offline';
    const statusText = station.gatewayStatus === 'online' ? '在线' : '离线';

    tr.innerHTML = `
        <td class="station-name">${station.name}</td>
        <td>${station.capacity} kW</td>
        <td>${station.inverterCount}</td>
        <td class="real-time-power">${station.realTimePower.toFixed(1)} kW</td>
        <td>${station.dailyGeneration.toFixed(1)} kW·h</td>
        <td>${station.totalGeneration.toLocaleString()} kW·h</td>
        <td>${station.gatewayNumber || 'N/A'}</td>
        <td>
            <span class="status-badge ${statusClass}">${statusText}</span>
        </td>
        <td>
            <div class="action-buttons">
                <button class="btn-goto" title="查看详情" onclick="gotoStationDetail(${station.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                </button>
                <button class="btn-edit" title="编辑" onclick="editStation(${station.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="btn-delete" title="删除" onclick="deleteStation(${station.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </td>
    `;

    return tr;
}

// ==================== 搜索功能 ====================
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();

    if (searchTerm === '') {
        renderStationTable(stations);
        return;
    }

    const filteredStations = stations.filter(station =>
        station.name.toLowerCase().includes(searchTerm)
    );

    renderStationTable(filteredStations);
}

// ==================== 打开添加站点弹框 ====================
function openAddStationModal() {
    currentEditingStationId = null;

    // 设置标题
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = '添加站点';
    }

    // 重置表单
    const form = document.getElementById('stationForm');
    if (form) {
        form.reset();
    }

    // 重置设备列表为一个空设备项
    const devicesList = document.getElementById('devicesList');
    if (devicesList) {
        devicesList.innerHTML = '';
        addDeviceItem();
    }

    // 显示弹框
    const modal = document.getElementById('stationModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// ==================== 编辑站点 ====================
function editStation(stationId) {
    currentEditingStationId = stationId;
    const station = stations.find(s => s.id === stationId);

    if (!station) return;

    // 设置标题
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = '编辑站点';
    }

    // 填充表单数据
    document.getElementById('stationName').value = station.name;
    document.getElementById('installedCapacity').value = station.capacity;

    // 填充设备列表
    const devicesList = document.getElementById('devicesList');
    if (devicesList) {
        devicesList.innerHTML = '';
        station.devices.forEach(device => {
            addDeviceItem(device);
        });
    }

    // 显示弹框
    const modal = document.getElementById('stationModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// ==================== 删除站点 ====================
function deleteStation(stationId) {
    const station = stations.find(s => s.id === stationId);
    if (!station) return;

    if (confirm(`确定要删除站点"${station.name}"吗？此操作不可恢复！`)) {
        stations = stations.filter(s => s.id !== stationId);
        renderStationTable();

        // 显示成功消息
        alert('站点删除成功！');
    }
}

// ==================== 查看站点详情 ====================
function gotoStationDetail(stationId) {
    // 跳转到设备管理页面,并传递站点ID参数
    window.location.href = `device-management.html?stationId=${stationId}`;
}

// ==================== 添加设备项 ====================
function addDeviceItem(deviceData = null) {
    const devicesList = document.getElementById('devicesList');
    if (!devicesList) return;

    const deviceItem = document.createElement('div');
    deviceItem.className = 'device-item';

    deviceItem.innerHTML = `
        <div class="device-item-content">
            <div class="form-group">
                <label class="form-label">设备编号 <span class="required">*</span></label>
                <input type="text" class="form-input device-number" placeholder="请输入设备编号" value="${deviceData ? deviceData.number : ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">设备类型 <span class="required">*</span></label>
                <select class="form-select device-type" required>
                    <option value="">请选择设备类型</option>
                    <option value="inverter" ${deviceData && deviceData.type === 'inverter' ? 'selected' : ''}>逆变器</option>
                    <option value="gateway" ${deviceData && deviceData.type === 'gateway' ? 'selected' : ''}>网关控制器</option>
                </select>
            </div>
        </div>
        <button type="button" class="btn-remove-device" title="删除设备">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        </button>
    `;

    // 添加删除事件
    const removeBtn = deviceItem.querySelector('.btn-remove-device');
    if (removeBtn) {
        removeBtn.addEventListener('click', function() {
            // 至少保留一个设备
            if (devicesList.children.length > 1) {
                deviceItem.remove();
            } else {
                alert('至少需要保留一个设备！');
            }
        });
    }

    devicesList.appendChild(deviceItem);
}

// ==================== 表单提交处理 ====================
function handleFormSubmit(e) {
    e.preventDefault();

    // 获取表单数据
    const stationName = document.getElementById('stationName').value.trim();
    const installedCapacity = parseFloat(document.getElementById('installedCapacity').value);

    // 获取设备列表
    const deviceItems = document.querySelectorAll('.device-item');
    const devices = [];

    let hasEmptyDevice = false;
    deviceItems.forEach(item => {
        const number = item.querySelector('.device-number').value.trim();
        const type = item.querySelector('.device-type').value;

        if (!number || !type) {
            hasEmptyDevice = true;
            return;
        }

        devices.push({ number, type });
    });

    if (hasEmptyDevice) {
        alert('请填写完整的设备信息！');
        return;
    }

    if (devices.length === 0) {
        alert('至少需要添加一个设备！');
        return;
    }

    // 计算逆变器数量
    const inverterCount = devices.filter(d => d.type === 'inverter').length;

    if (currentEditingStationId) {
        // 编辑模式
        const stationIndex = stations.findIndex(s => s.id === currentEditingStationId);
        if (stationIndex !== -1) {
            stations[stationIndex] = {
                ...stations[stationIndex],
                name: stationName,
                capacity: installedCapacity,
                inverterCount: inverterCount,
                devices: devices
            };
            alert('站点信息更新成功！');
        }
    } else {
        // 添加模式 - 自动生成网关编号
        const newGatewayNumber = `WG${String(stations.length + 1).padStart(3, '0')}`;

        const newStation = {
            id: Date.now(), // 使用时间戳作为ID
            name: stationName,
            capacity: installedCapacity,
            inverterCount: inverterCount,
            realTimePower: 0,
            dailyGeneration: 0,
            totalGeneration: 0,
            gatewayNumber: newGatewayNumber,
            gatewayStatus: 'online', // 新建站点默认在线
            devices: devices
        };

        stations.push(newStation);
        alert('站点添加成功！');
    }

    // 刷新表格
    renderStationTable();

    // 关闭弹框
    closeModal();
}

// ==================== 关闭弹框 ====================
function closeModal() {
    const modal = document.getElementById('stationModal');
    if (modal) {
        modal.classList.remove('active');
    }

    // 重置表单
    const form = document.getElementById('stationForm');
    if (form) {
        form.reset();
    }

    currentEditingStationId = null;
}
