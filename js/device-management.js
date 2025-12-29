// ==================== 设备管理JavaScript ====================

// 全局变量
let devices = [
    {
        id: 1,
        number: 'INV001',
        name: '逆变器-01',
        realTimePower: 125.5,
        station: '光伏电站A',
        stationId: 1,
        status: 'online',
        runningStatus: 'running'
    },
    {
        id: 2,
        number: 'INV002',
        name: '逆变器-02',
        realTimePower: 89.3,
        station: '光伏电站A',
        stationId: 1,
        status: 'online',
        runningStatus: 'error'
    },
    {
        id: 3,
        number: 'INV003',
        name: '逆变器-03',
        realTimePower: 112.4,
        station: '光伏电站A',
        stationId: 1,
        status: 'online',
        runningStatus: 'running'
    },
    {
        id: 4,
        number: 'INV004',
        name: '逆变器-04',
        realTimePower: 78.2,
        station: '光伏电站B',
        stationId: 2,
        status: 'online',
        runningStatus: 'running'
    },
    {
        id: 5,
        number: 'INV005',
        name: '逆变器-05',
        realTimePower: 0,
        station: '光伏电站B',
        stationId: 2,
        status: 'offline',
        runningStatus: 'error'
    },
    {
        id: 6,
        number: 'INV006',
        name: '逆变器-06',
        realTimePower: 45.6,
        station: '光伏电站C',
        stationId: 3,
        status: 'online',
        runningStatus: 'running'
    }
];

let currentEditingDeviceId = null;
let currentFilters = {
    station: '',
    search: '',
    status: ''
};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initSubmenuToggle();
    initNavigation();

    // 检查URL参数,如果有stationId则自动选中并筛选
    const urlParams = new URLSearchParams(window.location.search);
    const stationId = urlParams.get('stationId');

    if (stationId) {
        // 设置站点下拉框的值
        const stationSelect = document.getElementById('stationSelect');
        if (stationSelect) {
            stationSelect.value = stationId;
            currentFilters.station = stationId;
        }
    }

    // 渲染表格(应用筛选)
    applyFilters();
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

    // 站点选择
    const stationSelect = document.getElementById('stationSelect');
    if (stationSelect) {
        stationSelect.addEventListener('change', handleStationChange);
    }

    // 视图切换按钮
    const btnTableView = document.getElementById('btnTableView');
    const btnDistributionView = document.getElementById('btnDistributionView');
    if (btnTableView) {
        btnTableView.addEventListener('click', () => switchView('table'));
    }
    if (btnDistributionView) {
        btnDistributionView.addEventListener('click', () => switchView('distribution'));
    }

    // 搜索功能
    const searchInput = document.getElementById('deviceSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
    }

    // 状态筛选
    const statusSelect = document.getElementById('statusSelect');
    if (statusSelect) {
        statusSelect.addEventListener('change', handleStatusChange);
    }

    // 查询和重置按钮
    const btnQuery = document.getElementById('btnQuery');
    const btnReset = document.getElementById('btnReset');
    if (btnQuery) {
        btnQuery.addEventListener('click', handleQuery);
    }
    if (btnReset) {
        btnReset.addEventListener('click', handleReset);
    }

    // 添加设备按钮
    const btnAddDevice = document.getElementById('btnAddDevice');
    if (btnAddDevice) {
        btnAddDevice.addEventListener('click', openAddDeviceModal);
    }

    // 弹框关闭按钮
    const modalClose = document.getElementById('modalClose');
    const btnCancel = document.getElementById('btnCancel');
    const modalOverlay = document.getElementById('deviceModal');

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

    // 表单提交
    const deviceForm = document.getElementById('deviceForm');
    if (deviceForm) {
        deviceForm.addEventListener('submit', handleFormSubmit);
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

// ==================== 站点选择处理 ====================
function handleStationChange(e) {
    currentFilters.station = e.target.value;
    applyFilters();
}

// ==================== 搜索输入处理 ====================
function handleSearchInput(e) {
    currentFilters.search = e.target.value.toLowerCase().trim();
}

// ==================== 状态筛选处理 ====================
function handleStatusChange(e) {
    currentFilters.status = e.target.value;
}

// ==================== 查询处理 ====================
function handleQuery() {
    applyFilters();
}

// ==================== 重置处理 ====================
function handleReset() {
    // 重置所有筛选条件
    currentFilters = {
        station: '',
        search: '',
        status: ''
    };

    // 重置表单元素
    const stationSelect = document.getElementById('stationSelect');
    const searchInput = document.getElementById('deviceSearchInput');
    const statusSelect = document.getElementById('statusSelect');

    if (stationSelect) stationSelect.value = '';
    if (searchInput) searchInput.value = '';
    if (statusSelect) statusSelect.value = '';

    // 重新渲染表格
    renderDeviceTable(devices);
}

// ==================== 应用筛选 ====================
function applyFilters() {
    let filteredDevices = devices;

    // 按站点筛选
    if (currentFilters.station) {
        filteredDevices = filteredDevices.filter(device =>
            device.stationId == currentFilters.station
        );
    }

    // 按搜索关键词筛选
    if (currentFilters.search) {
        filteredDevices = filteredDevices.filter(device =>
            device.number.toLowerCase().includes(currentFilters.search) ||
            device.model.toLowerCase().includes(currentFilters.search)
        );
    }

    // 按状态筛选
    if (currentFilters.status) {
        filteredDevices = filteredDevices.filter(device =>
            device.status === currentFilters.status
        );
    }

    renderDeviceTable(filteredDevices);
}

// ==================== 视图切换 ====================
function switchView(viewType) {
    console.log('switchView called with:', viewType);

    const btnTableView = document.getElementById('btnTableView');
    const btnDistributionView = document.getElementById('btnDistributionView');
    const tableViewSection = document.getElementById('tableViewSection');
    const distributionViewSection = document.getElementById('distributionViewSection');
    const filterSection = document.querySelector('.filter-section');
    const actionSection = document.querySelector('.action-section');

    console.log('Elements found:', {
        btnTableView: !!btnTableView,
        btnDistributionView: !!btnDistributionView,
        tableViewSection: !!tableViewSection,
        distributionViewSection: !!distributionViewSection,
        filterSection: !!filterSection,
        actionSection: !!actionSection
    });

    if (viewType === 'table') {
        // 切换到表格视图
        btnTableView.classList.add('active');
        btnDistributionView.classList.remove('active');

        // 显示表格相关元素
        if (tableViewSection) tableViewSection.style.display = 'block';
        if (filterSection) filterSection.style.display = 'flex';
        if (actionSection) actionSection.style.display = 'block';

        // 隐藏配电视图
        if (distributionViewSection) distributionViewSection.style.display = 'none';

        // 停止配电视图数据更新
        if (typeof stopDataUpdate === 'function') {
            stopDataUpdate();
        }

    } else if (viewType === 'distribution') {
        // 切换到配电视图
        btnTableView.classList.remove('active');
        btnDistributionView.classList.add('active');

        // 隐藏表格相关元素
        if (tableViewSection) tableViewSection.style.display = 'none';
        if (filterSection) filterSection.style.display = 'none';
        if (actionSection) actionSection.style.display = 'none';

        // 显示配电视图
        if (distributionViewSection) distributionViewSection.style.display = 'block';

        // 启动配电视图数据更新
        if (typeof updateAllData === 'function') {
            updateAllData();
        }
        if (typeof startDataUpdate === 'function') {
            startDataUpdate();
        }
    }
}

// ==================== 渲染设备表格 ====================
function renderDeviceTable(devicesToRender = devices) {
    const tbody = document.getElementById('deviceTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    devicesToRender.forEach(device => {
        const row = createDeviceRow(device);
        tbody.appendChild(row);
    });
}

// ==================== 创建设备行 ====================
function createDeviceRow(device) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-device-id', device.id);

    // 格式化功率显示(正数)
    const powerDisplay = `${device.realTimePower.toFixed(1)} kW`;

    // 状态显示
    const statusClass = device.status === 'online' ? 'online' : 'offline';
    const statusText = device.status === 'online' ? '在线' : '离线';

    // 运行状态显示
    const runningStatusClass = device.runningStatus === 'running' ? 'running' : 'error';
    const runningStatusText = device.runningStatus === 'running' ? '运行中' : '运行异常';

    tr.innerHTML = `
        <td class="device-number">${device.number}</td>
        <td class="device-model">${device.name}</td>
        <td class="device-power">${powerDisplay}</td>
        <td>${device.station}</td>
        <td>
            <span class="status-badge ${statusClass}">
                <span class="status-indicator"></span>
                ${statusText}
            </span>
        </td>
        <td>
            <span class="status-badge ${runningStatusClass}">
                ${runningStatusText}
            </span>
        </td>
        <td>
            <div class="action-buttons">
                <button class="btn-goto" title="查看详情" onclick="gotoDeviceDetail(${device.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                </button>
                <button class="btn-edit" title="编辑" onclick="editDevice(${device.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="btn-delete" title="删除" onclick="deleteDevice(${device.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </td>
    `;

    return tr;
}

// ==================== 打开添加设备弹框 ====================
function openAddDeviceModal() {
    currentEditingDeviceId = null;

    // 设置标题
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = '添加设备';
    }

    // 重置表单
    const form = document.getElementById('deviceForm');
    if (form) {
        form.reset();
    }

    // 显示弹框
    const modal = document.getElementById('deviceModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// ==================== 编辑设备 ====================
function editDevice(deviceId) {
    currentEditingDeviceId = deviceId;
    const device = devices.find(d => d.id === deviceId);

    if (!device) return;

    // 设置标题
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = '编辑设备';
    }

    // 填充表单数据
    document.getElementById('deviceNumber').value = device.number;
    document.getElementById('deviceName').value = device.name;
    document.getElementById('deviceStation').value = device.stationId;

    // 显示弹框
    const modal = document.getElementById('deviceModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// ==================== 删除设备 ====================
function deleteDevice(deviceId) {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    if (confirm(`确定要删除设备"${device.number}"吗?此操作不可恢复!`)) {
        devices = devices.filter(d => d.id !== deviceId);
        applyFilters();

        // 显示成功消息
        alert('设备删除成功!');
    }
}

// ==================== 查看设备详情 ====================
function gotoDeviceDetail(deviceId) {
    // 获取设备信息
    const device = devices.find(d => d.id === deviceId);
    if (!device) {
        alert('设备信息未找到');
        return;
    }

    // 跳转到设备详情页,传递设备ID和名称
    window.location.href = `device-detail.html?id=${deviceId}&name=${encodeURIComponent(device.name)}`;
}

// ==================== 表单提交处理 ====================
function handleFormSubmit(e) {
    e.preventDefault();

    // 获取表单数据
    const deviceNumber = document.getElementById('deviceNumber').value.trim();
    const deviceName = document.getElementById('deviceName').value.trim();
    const stationId = parseInt(document.getElementById('deviceStation').value);

    // 获取站点名称
    const stationSelect = document.getElementById('deviceStation');
    const stationName = stationSelect.options[stationSelect.selectedIndex].text;

    if (currentEditingDeviceId) {
        // 编辑模式
        const deviceIndex = devices.findIndex(d => d.id === currentEditingDeviceId);
        if (deviceIndex !== -1) {
            devices[deviceIndex] = {
                ...devices[deviceIndex],
                number: deviceNumber,
                name: deviceName,
                stationId: stationId,
                station: stationName
            };
            alert('设备信息更新成功!');
        }
    } else {
        // 添加模式
        const newDevice = {
            id: Date.now(), // 使用时间戳作为ID
            number: deviceNumber,
            name: deviceName,
            realTimePower: 0,
            stationId: stationId,
            station: stationName,
            status: 'offline'
        };

        devices.push(newDevice);
        alert('设备添加成功!');
    }

    // 刷新表格
    applyFilters();

    // 关闭弹框
    closeModal();
}

// ==================== 关闭弹框 ====================
function closeModal() {
    const modal = document.getElementById('deviceModal');
    if (modal) {
        modal.classList.remove('active');
    }

    // 重置表单
    const form = document.getElementById('deviceForm');
    if (form) {
        form.reset();
    }

    currentEditingDeviceId = null;
}
