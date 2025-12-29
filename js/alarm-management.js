// ==================== 报警管理JavaScript ====================

// 模拟报警数据
let alarms = [
    {
        id: 'ALM001',
        type: 'DC电压异常',
        description: '直流侧电压过高',
        level: '严重',
        deviceName: '逆变器-01',
        deviceId: 'INV001',
        status: '已解决',
        time: '2025-10-28 15:45:23',
        currentValue: '850V',
        threshold: '800V'
    },
    {
        id: 'ALM002',
        type: '温度告警',
        description: '逆变器温度超过阈值',
        level: '重要',
        deviceName: '逆变器-02',
        deviceId: 'INV002',
        status: '未解决',
        time: '2025-10-28 14:30:15',
        currentValue: '68°C',
        threshold: '65°C'
    },
    {
        id: 'ALM003',
        type: '通讯故障',
        description: '逆变器通讯中断',
        level: '严重',
        deviceName: '逆变器-03',
        deviceId: 'INV003',
        status: '已解决',
        time: '2025-10-28 12:15:42',
        currentValue: '离线',
        threshold: '在线'
    },
    {
        id: 'ALM004',
        type: '电网异常',
        description: '电网频率偏差',
        level: '一般',
        deviceName: '逆变器-04',
        deviceId: 'INV004',
        status: '已解决',
        time: '2025-10-28 10:22:18',
        currentValue: '50.5Hz',
        threshold: '50±0.2Hz'
    },
    {
        id: 'ALM005',
        type: 'AC电流异常',
        description: '交流输出电流过大',
        level: '重要',
        deviceName: '逆变器-05',
        deviceId: 'INV005',
        status: '未解决',
        time: '2025-10-28 09:05:37',
        currentValue: '52A',
        threshold: '50A'
    },
    {
        id: 'ALM006',
        type: 'MPPT异常',
        description: 'MPPT跟踪效率低',
        level: '一般',
        deviceName: '逆变器-06',
        deviceId: 'INV006',
        status: '未解决',
        time: '2025-10-27 18:50:11',
        currentValue: '92%',
        threshold: '≥98%'
    },
    {
        id: 'ALM007',
        type: 'PV电压异常',
        description: '光伏组串电压过低',
        level: '严重',
        deviceName: '逆变器-01',
        deviceId: 'INV001',
        status: '已解决',
        time: '2025-10-27 16:35:28',
        currentValue: '450V',
        threshold: '≥550V'
    },
    {
        id: 'ALM008',
        type: '功率限制',
        description: '逆变器功率受限',
        level: '重要',
        deviceName: '逆变器-02',
        deviceId: 'INV002',
        status: '未解决',
        time: '2025-10-27 14:20:05',
        currentValue: '25kW',
        threshold: '33kW'
    },
    {
        id: 'ALM009',
        type: '绝缘阻抗',
        description: '绝缘阻抗偏低',
        level: '严重',
        deviceName: '逆变器-03',
        deviceId: 'INV003',
        status: '未解决',
        time: '2025-10-27 11:30:12',
        currentValue: '0.8MΩ',
        threshold: '≥1MΩ'
    },
    {
        id: 'ALM010',
        type: '防孤岛保护',
        description: '防孤岛保护动作',
        level: '严重',
        deviceName: '逆变器-04',
        deviceId: 'INV004',
        status: '已解决',
        time: '2025-10-27 09:15:33',
        currentValue: '触发',
        threshold: '正常'
    },
    {
        id: 'ALM011',
        type: '散热风扇',
        description: '散热风扇故障',
        level: '重要',
        deviceName: '逆变器-05',
        deviceId: 'INV005',
        status: '未解决',
        time: '2025-10-26 16:45:20',
        currentValue: '停止',
        threshold: '运行'
    },
    {
        id: 'ALM012',
        type: '直流分量',
        description: 'AC侧直流分量过大',
        level: '一般',
        deviceName: '逆变器-06',
        deviceId: 'INV006',
        status: '已解决',
        time: '2025-10-26 14:22:55',
        currentValue: '1.2%',
        threshold: '<1%'
    }
];

let currentFilters = {
    level: '',
    status: '',
    device: '',
    startDate: '',
    endDate: ''
};

// 分页配置
let pagination = {
    currentPage: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0
};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initSubmenuToggle();
    renderAlarmTable();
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

    // 退出登录
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            if (confirm('确定要退出登录吗?')) {
                window.location.href = 'index.html';
            }
        });
    }

    // 查询和重置
    const btnQuery = document.getElementById('btnQuery');
    const btnReset = document.getElementById('btnReset');
    if (btnQuery) {
        btnQuery.addEventListener('click', handleQuery);
    }
    if (btnReset) {
        btnReset.addEventListener('click', handleReset);
    }

    // 批量解决
    const btnBatchResolve = document.getElementById('btnBatchResolve');
    if (btnBatchResolve) {
        btnBatchResolve.addEventListener('click', handleBatchResolve);
    }

    // 导出
    const btnExport = document.getElementById('btnExport');
    if (btnExport) {
        btnExport.addEventListener('click', handleExport);
    }

    // 全选复选框
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.addEventListener('change', handleSelectAll);
    }

    // 弹窗关闭
    const modalClose = document.getElementById('modalClose');
    const btnCancel = document.getElementById('btnCancel');
    const modal = document.getElementById('alarmDetailModal');

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    if (btnCancel) {
        btnCancel.addEventListener('click', closeModal);
    }
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // 分页按钮
    const btnFirstPage = document.getElementById('btnFirstPage');
    const btnPrevPage = document.getElementById('btnPrevPage');
    const btnNextPage = document.getElementById('btnNextPage');
    const btnLastPage = document.getElementById('btnLastPage');

    if (btnFirstPage) {
        btnFirstPage.addEventListener('click', () => goToPage(1));
    }
    if (btnPrevPage) {
        btnPrevPage.addEventListener('click', () => goToPage(pagination.currentPage - 1));
    }
    if (btnNextPage) {
        btnNextPage.addEventListener('click', () => goToPage(pagination.currentPage + 1));
    }
    if (btnLastPage) {
        btnLastPage.addEventListener('click', () => goToPage(pagination.totalPages));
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

// ==================== 渲染报警表格 ====================
function renderAlarmTable(alarmsToRender = alarms) {
    const tbody = document.getElementById('alarmTableBody');
    const alarmCount = document.getElementById('alarmCount');

    if (!tbody) return;

    tbody.innerHTML = '';

    // 更新分页总记录数
    pagination.totalRecords = alarmsToRender.length;
    pagination.totalPages = Math.ceil(pagination.totalRecords / pagination.pageSize);

    // 确保当前页不超过总页数
    if (pagination.currentPage > pagination.totalPages && pagination.totalPages > 0) {
        pagination.currentPage = pagination.totalPages;
    }
    if (pagination.currentPage < 1) {
        pagination.currentPage = 1;
    }

    // 计算当前页数据的起始和结束索引
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = Math.min(startIndex + pagination.pageSize, alarmsToRender.length);

    // 只渲染当前页的数据
    const currentPageAlarms = alarmsToRender.slice(startIndex, endIndex);

    currentPageAlarms.forEach(alarm => {
        const row = createAlarmRow(alarm);
        tbody.appendChild(row);
    });

    if (alarmCount) {
        alarmCount.textContent = alarmsToRender.length;
    }

    // 更新分页控件
    updatePaginationUI();
}

// ==================== 创建报警行 ====================
function createAlarmRow(alarm) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-alarm-id', alarm.id);

    // 级别样式
    const levelClass = alarm.level === '严重' ? 'critical' :
                      alarm.level === '重要' ? 'important' : 'normal';

    // 状态样式
    const statusClass = alarm.status === '已解决' ? 'resolved' : 'unresolved';
    const statusIndicator = alarm.status === '已解决' ? 'resolved' : 'unresolved';

    tr.innerHTML = `
        <td><input type="checkbox" class="alarm-checkbox"></td>
        <td>${alarm.type}</td>
        <td>${alarm.description}</td>
        <td>
            <span class="level-badge ${levelClass}">${alarm.level}</span>
        </td>
        <td>
            <a href="#" class="device-link" onclick="gotoDeviceDetail('${alarm.deviceId}'); return false;">
                ${alarm.deviceName}
            </a>
        </td>
        <td>${alarm.deviceId}</td>
        <td>
            <span class="status-badge ${statusClass}">
                <span class="status-indicator ${statusIndicator}"></span>
                ${alarm.status}
            </span>
        </td>
        <td>${alarm.time}</td>
        <td>
            <div class="action-buttons">
                <button class="btn-icon btn-view" title="查看详情" onclick="viewAlarmDetail('${alarm.id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
                ${alarm.status === '未解决' ? `
                <button class="btn-icon btn-confirm" title="确认解决" onclick="confirmResolve('${alarm.id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                </button>
                ` : ''}
            </div>
        </td>
    `;

    return tr;
}

// ==================== 查询处理 ====================
function handleQuery() {
    const levelSelect = document.getElementById('levelSelect');
    const statusSelect = document.getElementById('statusSelect');
    const deviceInput = document.getElementById('deviceInput');
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');

    currentFilters.level = levelSelect ? levelSelect.value : '';
    currentFilters.status = statusSelect ? statusSelect.value : '';
    currentFilters.device = deviceInput ? deviceInput.value.trim() : '';
    currentFilters.startDate = startDate ? startDate.value : '';
    currentFilters.endDate = endDate ? endDate.value : '';

    applyFilters();
}

// ==================== 重置处理 ====================
function handleReset() {
    currentFilters = {
        level: '',
        status: '',
        device: '',
        startDate: '',
        endDate: ''
    };

    const levelSelect = document.getElementById('levelSelect');
    const statusSelect = document.getElementById('statusSelect');
    const deviceInput = document.getElementById('deviceInput');
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');

    if (levelSelect) levelSelect.value = '';
    if (statusSelect) statusSelect.value = '';
    if (deviceInput) deviceInput.value = '';
    if (startDate) startDate.value = '';
    if (endDate) endDate.value = '';

    renderAlarmTable(alarms);
}

// ==================== 应用筛选 ====================
function applyFilters() {
    // 筛选后重置到第一页
    pagination.currentPage = 1;

    // 获取筛选后的数据并渲染
    const filteredAlarms = getFilteredAlarms();
    renderAlarmTable(filteredAlarms);
}

// ==================== 批量解决 ====================
function handleBatchResolve() {
    const checkboxes = document.querySelectorAll('.alarm-checkbox:checked');

    if (checkboxes.length === 0) {
        alert('请先选择要解决的告警!');
        return;
    }

    if (confirm(`确定要解决选中的 ${checkboxes.length} 条告警吗?`)) {
        checkboxes.forEach(checkbox => {
            const row = checkbox.closest('tr');
            const alarmId = row.getAttribute('data-alarm-id');
            const alarm = alarms.find(a => a.id === alarmId);

            if (alarm && alarm.status === '未解决') {
                alarm.status = '已解决';
            }
        });

        alert('批量解决成功!');
        applyFilters();

        // 取消全选
        const selectAll = document.getElementById('selectAll');
        if (selectAll) {
            selectAll.checked = false;
        }
    }
}

// ==================== 导出功能 ====================
function handleExport() {
    alert('导出功能开发中...');
}

// ==================== 全选处理 ====================
function handleSelectAll(e) {
    const checkboxes = document.querySelectorAll('.alarm-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = e.target.checked;
    });
}

// ==================== 查看告警详情 ====================
function viewAlarmDetail(alarmId) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (!alarm) return;

    // 填充详情数据
    document.getElementById('detailAlarmId').textContent = alarm.id;
    document.getElementById('detailAlarmTime').textContent = alarm.time;
    document.getElementById('detailDeviceName').textContent = alarm.deviceName;
    document.getElementById('detailDeviceId').textContent = alarm.deviceId;
    document.getElementById('detailAlarmType').textContent = alarm.type;
    document.getElementById('detailAlarmDesc').textContent = alarm.description;
    document.getElementById('detailCurrentValue').textContent = alarm.currentValue;
    document.getElementById('detailThreshold').textContent = alarm.threshold;

    // 设置级别样式
    const levelBadge = document.getElementById('detailAlarmLevel');
    const levelClass = alarm.level === '严重' ? 'critical' :
                      alarm.level === '重要' ? 'important' : 'normal';
    levelBadge.className = 'detail-value level-badge ' + levelClass;
    levelBadge.textContent = alarm.level;

    // 设置状态样式
    const statusBadge = document.getElementById('detailAlarmStatus');
    const statusClass = alarm.status === '已解决' ? 'resolved' : 'unresolved';
    const statusIndicator = alarm.status === '已解决' ? 'resolved' : 'unresolved';
    statusBadge.className = 'detail-value status-badge ' + statusClass;
    statusBadge.innerHTML = `
        <span class="status-indicator ${statusIndicator}"></span>
        ${alarm.status}
    `;

    // 显示弹窗
    const modal = document.getElementById('alarmDetailModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// ==================== 确认解决 ====================
function confirmResolve(alarmId) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (!alarm) return;

    if (confirm(`确定要将告警"${alarm.description}"标记为已解决吗?`)) {
        alarm.status = '已解决';
        applyFilters();
        alert('告警已解决!');
    }
}

// ==================== 跳转设备详情 ====================
function gotoDeviceDetail(deviceId) {
    // 这里可以根据实际需求跳转到设备详情页
    console.log('跳转到设备详情:', deviceId);
    // window.location.href = `device-detail.html?id=${deviceId}`;
}

// ==================== 关闭弹窗 ====================
function closeModal() {
    const modal = document.getElementById('alarmDetailModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// ==================== 分页功能 ====================
// 跳转到指定页
function goToPage(page) {
    if (page < 1 || page > pagination.totalPages) {
        return;
    }

    const oldPage = pagination.currentPage;
    pagination.currentPage = page;

    // 重新应用当前筛选条件(不重置页码)
    let filteredAlarms = getFilteredAlarms();
    renderAlarmTable(filteredAlarms);
}

// 获取筛选后的数据
function getFilteredAlarms() {
    let filteredAlarms = alarms;

    // 按级别筛选
    if (currentFilters.level) {
        filteredAlarms = filteredAlarms.filter(alarm =>
            alarm.level === currentFilters.level
        );
    }

    // 按状态筛选
    if (currentFilters.status) {
        filteredAlarms = filteredAlarms.filter(alarm =>
            alarm.status === currentFilters.status
        );
    }

    // 按设备名称筛选
    if (currentFilters.device) {
        const searchTerm = currentFilters.device.toLowerCase();
        filteredAlarms = filteredAlarms.filter(alarm =>
            alarm.deviceName.toLowerCase().includes(searchTerm) ||
            alarm.deviceId.toLowerCase().includes(searchTerm)
        );
    }

    // 按时间范围筛选
    if (currentFilters.startDate || currentFilters.endDate) {
        filteredAlarms = filteredAlarms.filter(alarm => {
            const alarmDate = alarm.time.split(' ')[0]; // 提取日期部分

            if (currentFilters.startDate && currentFilters.endDate) {
                return alarmDate >= currentFilters.startDate && alarmDate <= currentFilters.endDate;
            } else if (currentFilters.startDate) {
                return alarmDate >= currentFilters.startDate;
            } else if (currentFilters.endDate) {
                return alarmDate <= currentFilters.endDate;
            }
            return true;
        });
    }

    return filteredAlarms;
}

// 更新分页控件UI
function updatePaginationUI() {
    const pageInfo = document.getElementById('pageInfo');
    const currentPageSpan = document.getElementById('currentPage');
    const totalPagesSpan = document.getElementById('totalPages');
    const btnFirstPage = document.getElementById('btnFirstPage');
    const btnPrevPage = document.getElementById('btnPrevPage');
    const btnNextPage = document.getElementById('btnNextPage');
    const btnLastPage = document.getElementById('btnLastPage');

    // 更新页码显示
    if (currentPageSpan) {
        currentPageSpan.textContent = pagination.currentPage;
    }
    if (totalPagesSpan) {
        totalPagesSpan.textContent = pagination.totalPages || 1;
    }

    // 更新分页信息
    if (pageInfo) {
        const startIndex = (pagination.currentPage - 1) * pagination.pageSize + 1;
        const endIndex = Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords);
        pageInfo.innerHTML = `显示 <span>${startIndex}</span> - <span>${endIndex}</span> 条，共 <span>${pagination.totalRecords}</span> 条`;
    }

    // 更新按钮状态
    if (btnFirstPage) {
        btnFirstPage.disabled = pagination.currentPage === 1;
    }
    if (btnPrevPage) {
        btnPrevPage.disabled = pagination.currentPage === 1;
    }
    if (btnNextPage) {
        btnNextPage.disabled = pagination.currentPage === pagination.totalPages || pagination.totalPages === 0;
    }
    if (btnLastPage) {
        btnLastPage.disabled = pagination.currentPage === pagination.totalPages || pagination.totalPages === 0;
    }
}
