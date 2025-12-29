// ==================== 策略管理页面逻辑 ====================

// 策略数据
let strategies = [
    {
        id: 1,
        name: '防逆流策略-主站',
        type: 'anti-backflow',
        typeName: '防逆流策略',
        station: 'Accra Solar Park',
        priority: 1,
        threshold: '1.0A',
        controlObject: '逆变器组-01',
        status: 'enabled',
        createTime: '2024-12-20 10:30:00',
        modifier: '张工',
        monitorDevice: 'meter-01',
        monitorParam: 'reverse-current',
        duration: 5,
        samplingInterval: 1,
        timeout: 10,
        controlDevice: 'inverter-01',
        controlMode: 'power-reduction',
        powerStep: 5,
        minPower: 20,
        controlDelay: 2,
        retryCount: 3,
        enableLinkage: true,
        linkageDevice: 'breaker-01',
        linkageDelay: 30,
        linkageAlarm: true,
        startTime: '08:00',
        endTime: '18:00',
        weekdays: [1, 2, 3, 4, 5, 6, 7],
        autoRecover: true,
        description: '主站防逆流控制策略，监测并网点反向电流，自动调节逆变器功率'
    },
    {
        id: 2,
        name: '功率限制策略-A区',
        type: 'power-limit',
        typeName: '功率限制',
        station: 'Kumasi Industrial Solar',
        priority: 2,
        threshold: '500kW',
        controlObject: '逆变器组-02',
        status: 'enabled',
        createTime: '2024-12-19 14:20:00',
        modifier: '李工',
        monitorDevice: 'meter-02',
        monitorParam: 'active-power',
        duration: 10,
        samplingInterval: 2,
        timeout: 15,
        controlDevice: 'inverter-02',
        controlMode: 'power-reduction',
        powerStep: 10,
        minPower: 30,
        controlDelay: 3,
        retryCount: 5,
        enableLinkage: false,
        startTime: '00:00',
        endTime: '23:59',
        weekdays: [1, 2, 3, 4, 5],
        autoRecover: true,
        description: 'A区功率限制策略，确保不超过变压器容量'
    },
    {
        id: 3,
        name: '需求响应策略-01',
        type: 'demand-response',
        typeName: '需求响应',
        station: 'Tamale Solar Station',
        priority: 3,
        threshold: '峰值时段',
        controlObject: '逆变器组-03',
        status: 'disabled',
        createTime: '2024-12-18 09:15:00',
        modifier: '王工',
        monitorDevice: 'grid-signal',
        monitorParam: 'demand-signal',
        duration: 30,
        samplingInterval: 5,
        timeout: 20,
        controlDevice: 'inverter-03',
        controlMode: 'power-reduction',
        powerStep: 15,
        minPower: 40,
        controlDelay: 5,
        retryCount: 3,
        enableLinkage: true,
        linkageDevice: 'breaker-02',
        linkageDelay: 60,
        linkageAlarm: true,
        startTime: '10:00',
        endTime: '16:00',
        weekdays: [1, 2, 3, 4, 5],
        autoRecover: false,
        description: '响应电网调度指令，在峰值时段限制光伏出力'
    }
];

// 分页配置
let currentPage = 1;
let pageSize = 10;
let filteredStrategies = [...strategies];

// 筛选条件
let filters = {
    type: '',
    status: '',
    station: '',
    name: ''
};

// 当前编辑的策略ID
let currentEditId = null;

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initEventListeners();
    renderTable();
    updateStrategyCount();
});

// ==================== 事件监听 ====================
function initEventListeners() {
    // 侧边栏切换
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }

    // 筛选事件
    document.getElementById('typeSelect').addEventListener('change', handleFilter);
    document.getElementById('statusSelect').addEventListener('change', handleFilter);
    document.getElementById('stationSelect').addEventListener('change', handleFilter);
    document.getElementById('nameInput').addEventListener('input', handleFilter);

    // 查询和重置按钮
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('resetBtn').addEventListener('click', handleReset);

    // 操作按钮
    document.getElementById('createBtn').addEventListener('click', openCreateModal);
    document.getElementById('batchEnableBtn').addEventListener('click', () => batchOperation('enable'));
    document.getElementById('batchDisableBtn').addEventListener('click', () => batchOperation('disable'));

    // 全选复选框
    document.getElementById('selectAll').addEventListener('change', handleSelectAll);

    // 模态框关闭按钮
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // 取消按钮
    document.querySelectorAll('.btn-secondary[onclick*="closeModal"]').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', handleSave);

    // 联动保护复选框
    document.getElementById('enableLinkage').addEventListener('change', function() {
        const linkageFields = document.getElementById('linkageDeviceGroup');
        const linkageDelayGroup = document.getElementById('linkageDelayGroup');
        const linkageAlarmGroup = document.getElementById('linkageAlarmGroup');

        if (this.checked) {
            linkageFields.style.display = 'block';
            linkageDelayGroup.style.display = 'block';
            linkageAlarmGroup.style.display = 'block';
        } else {
            linkageFields.style.display = 'none';
            linkageDelayGroup.style.display = 'none';
            linkageAlarmGroup.style.display = 'none';
        }
    });

    // 控制方式变化
    document.getElementById('controlMode').addEventListener('change', function() {
        const powerStepGroup = document.getElementById('powerStepGroup');
        const minPowerGroup = document.getElementById('minPowerGroup');
        const controlDelayGroup = document.getElementById('controlDelayGroup');
        const retryCountGroup = document.getElementById('retryCountGroup');

        if (this.value === 'power-reduction') {
            powerStepGroup.style.display = 'block';
            minPowerGroup.style.display = 'block';
            controlDelayGroup.style.display = 'block';
            retryCountGroup.style.display = 'block';
        } else {
            powerStepGroup.style.display = 'none';
            minPowerGroup.style.display = 'none';
            controlDelayGroup.style.display = 'none';
            retryCountGroup.style.display = 'none';
        }
    });

    // 测试连接按钮
    document.getElementById('testMonitorBtn').addEventListener('click', () => testConnection('monitor'));
    document.getElementById('testControlBtn').addEventListener('click', () => testConnection('control'));

    // 分页按钮
    document.getElementById('prevPageBtn').addEventListener('click', () => changePage(currentPage - 1));
    document.getElementById('nextPageBtn').addEventListener('click', () => changePage(currentPage + 1));

    // 模态框背景点击关闭
    document.getElementById('strategyModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
}

// ==================== 侧边栏切换 ====================
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    if (sidebar) {
        sidebar.classList.toggle('collapsed');
    }
    if (mainContent) {
        mainContent.classList.toggle('expanded');
    }
}

// ==================== 筛选功能 ====================
function handleFilter(e) {
    const id = e.target.id;
    const value = e.target.value;

    if (id === 'typeSelect') filters.type = value;
    if (id === 'statusSelect') filters.status = value;
    if (id === 'stationSelect') filters.station = value;
    if (id === 'nameInput') filters.name = value;
}

function handleSearch() {
    applyFilters();
    renderTable();
    updateStrategyCount();
}

function handleReset() {
    // 重置筛选条件
    filters = {
        type: '',
        status: '',
        station: '',
        name: ''
    };

    // 重置表单
    document.getElementById('typeSelect').value = '';
    document.getElementById('statusSelect').value = '';
    document.getElementById('stationSelect').value = '';
    document.getElementById('nameInput').value = '';

    // 重新渲染
    filteredStrategies = [...strategies];
    currentPage = 1;
    renderTable();
    updateStrategyCount();
}

function applyFilters() {
    filteredStrategies = strategies.filter(strategy => {
        let match = true;

        if (filters.type && strategy.type !== filters.type) {
            match = false;
        }

        if (filters.status && strategy.status !== filters.status) {
            match = false;
        }

        if (filters.station && strategy.station !== filters.station) {
            match = false;
        }

        if (filters.name && !strategy.name.toLowerCase().includes(filters.name.toLowerCase())) {
            match = false;
        }

        return match;
    });

    currentPage = 1; // 重置到第一页
}

// ==================== 表格渲染 ====================
function renderTable() {
    const tbody = document.getElementById('strategyTableBody');
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredStrategies.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" style="text-align: center; padding: 40px; color: #9e9e9e;">
                    <div style="font-size: 16px; margin-bottom: 8px;">暂无数据</div>
                    <div style="font-size: 14px;">请调整筛选条件或创建新策略</div>
                </td>
            </tr>
        `;
        updatePagination();
        return;
    }

    tbody.innerHTML = pageData.map(strategy => `
        <tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${strategy.id}"></td>
            <td style="font-weight: 500; color: #212121;">${strategy.name}</td>
            <td>${strategy.typeName}</td>
            <td>${strategy.station}</td>
            <td>${renderPriorityBadge(strategy.priority)}</td>
            <td>${strategy.threshold}</td>
            <td>${strategy.controlObject}</td>
            <td>${renderStatusBadge(strategy.status)}</td>
            <td>${strategy.createTime}</td>
            <td>${strategy.modifier}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action" onclick="viewStrategy(${strategy.id})">查看</button>
                    <button class="btn-action" onclick="editStrategy(${strategy.id})">编辑</button>
                    <button class="btn-action" onclick="copyStrategy(${strategy.id})">复制</button>
                    ${strategy.status === 'enabled'
                        ? `<button class="btn-action danger" onclick="toggleStatus(${strategy.id})">停用</button>`
                        : `<button class="btn-action success" onclick="toggleStatus(${strategy.id})">启用</button>`
                    }
                    <button class="btn-action danger" onclick="deleteStrategy(${strategy.id})">删除</button>
                </div>
            </td>
        </tr>
    `).join('');

    updatePagination();
}

function renderStatusBadge(status) {
    const statusConfig = {
        enabled: { text: '已启用', class: 'enabled' },
        disabled: { text: '已停用', class: 'disabled' }
    };

    const config = statusConfig[status];
    return `
        <span class="status-badge ${config.class}">
            <span class="status-indicator ${config.class}"></span>
            ${config.text}
        </span>
    `;
}

function renderPriorityBadge(priority) {
    const priorityTexts = {
        1: '1 - 最高',
        2: '2 - 高',
        3: '3 - 中',
        4: '4 - 低',
        5: '5 - 最低'
    };

    return `<span class="priority-badge priority-${priority}">${priorityTexts[priority]}</span>`;
}

// ==================== 分页功能 ====================
function updatePagination() {
    const totalPages = Math.ceil(filteredStrategies.length / pageSize);
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, filteredStrategies.length);

    document.getElementById('paginationInfo').textContent =
        `显示 ${start}-${end} 条，共 ${filteredStrategies.length} 条`;
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = totalPages;

    // 更新按钮状态
    document.getElementById('prevPageBtn').disabled = currentPage === 1;
    document.getElementById('nextPageBtn').disabled = currentPage === totalPages || totalPages === 0;
}

function changePage(page) {
    const totalPages = Math.ceil(filteredStrategies.length / pageSize);
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    renderTable();
}

// ==================== 策略统计 ====================
function updateStrategyCount() {
    const count = filteredStrategies.length;
    document.querySelector('.strategy-count').innerHTML =
        `共 <strong>${count}</strong> 条策略`;
}

// ==================== 全选功能 ====================
function handleSelectAll(e) {
    const checkboxes = document.querySelectorAll('.row-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = e.target.checked;
    });
}

// ==================== 批量操作 ====================
function batchOperation(operation) {
    const selectedIds = Array.from(document.querySelectorAll('.row-checkbox:checked'))
        .map(cb => parseInt(cb.dataset.id));

    if (selectedIds.length === 0) {
        alert('请至少选择一条策略');
        return;
    }

    const operationText = operation === 'enable' ? '启用' : '停用';
    if (!confirm(`确定要${operationText}选中的 ${selectedIds.length} 条策略吗?`)) {
        return;
    }

    selectedIds.forEach(id => {
        const strategy = strategies.find(s => s.id === id);
        if (strategy) {
            strategy.status = operation === 'enable' ? 'enabled' : 'disabled';
        }
    });

    // 取消全选
    document.getElementById('selectAll').checked = false;

    // 重新渲染
    applyFilters();
    renderTable();

    alert(`成功${operationText} ${selectedIds.length} 条策略`);
}

// ==================== 模态框操作 ====================
function openCreateModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = '新建策略';
    document.getElementById('strategyForm').reset();

    // 重置所有复选框
    document.querySelectorAll('input[name="weekday"]').forEach(cb => cb.checked = true);

    // 重置动态显示字段
    document.getElementById('linkageDeviceGroup').style.display = 'none';
    document.getElementById('linkageDelayGroup').style.display = 'none';
    document.getElementById('linkageAlarmGroup').style.display = 'none';

    document.getElementById('strategyModal').classList.add('active');
}

function closeModal() {
    document.getElementById('strategyModal').classList.remove('active');
    currentEditId = null;
}

// ==================== 查看策略 ====================
function viewStrategy(id) {
    const strategy = strategies.find(s => s.id === id);
    if (!strategy) return;

    // 填充表单(只读模式)
    fillForm(strategy);
    document.getElementById('modalTitle').textContent = '查看策略';

    // 禁用所有输入
    const inputs = document.querySelectorAll('#strategyForm input, #strategyForm select, #strategyForm textarea');
    inputs.forEach(input => input.disabled = true);

    // 隐藏保存按钮
    document.getElementById('saveBtn').style.display = 'none';

    document.getElementById('strategyModal').classList.add('active');

    // 恢复时需要重新启用
    setTimeout(() => {
        document.getElementById('saveBtn').style.display = 'inline-flex';
        inputs.forEach(input => input.disabled = false);
    }, 100);
}

// ==================== 编辑策略 ====================
function editStrategy(id) {
    const strategy = strategies.find(s => s.id === id);
    if (!strategy) return;

    currentEditId = id;
    document.getElementById('modalTitle').textContent = '编辑策略';
    fillForm(strategy);
    document.getElementById('strategyModal').classList.add('active');
}

function fillForm(strategy) {
    // 基础信息
    document.getElementById('strategyName').value = strategy.name;
    document.getElementById('strategyType').value = strategy.type;
    document.getElementById('station').value = strategy.station;
    document.getElementById('priority').value = strategy.priority;
    document.getElementById('description').value = strategy.description;

    // 监测配置
    document.getElementById('monitorDevice').value = strategy.monitorDevice;
    document.getElementById('monitorParam').value = strategy.monitorParam;
    document.getElementById('threshold').value = parseFloat(strategy.threshold);
    document.getElementById('duration').value = strategy.duration;
    document.getElementById('samplingInterval').value = strategy.samplingInterval;
    document.getElementById('timeout').value = strategy.timeout;

    // 控制策略
    document.getElementById('controlDevice').value = strategy.controlDevice;
    document.getElementById('controlMode').value = strategy.controlMode;

    if (strategy.controlMode === 'power-reduction') {
        document.getElementById('powerStep').value = strategy.powerStep;
        document.getElementById('minPower').value = strategy.minPower;
        document.getElementById('controlDelay').value = strategy.controlDelay;
        document.getElementById('retryCount').value = strategy.retryCount;
    }

    // 联动保护
    document.getElementById('enableLinkage').checked = strategy.enableLinkage;
    if (strategy.enableLinkage) {
        document.getElementById('linkageDeviceGroup').style.display = 'block';
        document.getElementById('linkageDelayGroup').style.display = 'block';
        document.getElementById('linkageAlarmGroup').style.display = 'block';
        document.getElementById('linkageDevice').value = strategy.linkageDevice;
        document.getElementById('linkageDelay').value = strategy.linkageDelay;
        document.getElementById('linkageAlarm').checked = strategy.linkageAlarm;
    }

    // 高级设置
    document.getElementById('startTime').value = strategy.startTime;
    document.getElementById('endTime').value = strategy.endTime;

    // 星期选择
    document.querySelectorAll('input[name="weekday"]').forEach(cb => {
        cb.checked = strategy.weekdays.includes(parseInt(cb.value));
    });

    document.getElementById('autoRecover').checked = strategy.autoRecover;

    // 策略状态
    document.getElementById('strategyEnabled').checked = strategy.status === 'enabled';
}

// ==================== 复制策略 ====================
function copyStrategy(id) {
    const strategy = strategies.find(s => s.id === id);
    if (!strategy) return;

    currentEditId = null;
    document.getElementById('modalTitle').textContent = '复制策略';
    fillForm(strategy);

    // 修改名称
    document.getElementById('strategyName').value = strategy.name + ' - 副本';

    document.getElementById('strategyModal').classList.add('active');
}

// ==================== 切换状态 ====================
function toggleStatus(id) {
    const strategy = strategies.find(s => s.id === id);
    if (!strategy) return;

    const newStatus = strategy.status === 'enabled' ? 'disabled' : 'enabled';
    const actionText = newStatus === 'enabled' ? '启用' : '停用';

    if (!confirm(`确定要${actionText}策略 "${strategy.name}" 吗?`)) {
        return;
    }

    strategy.status = newStatus;
    applyFilters();
    renderTable();

    alert(`策略已${actionText}`);
}

// ==================== 删除策略 ====================
function deleteStrategy(id) {
    const strategy = strategies.find(s => s.id === id);
    if (!strategy) return;

    if (!confirm(`确定要删除策略 "${strategy.name}" 吗?\n此操作不可恢复!`)) {
        return;
    }

    strategies = strategies.filter(s => s.id !== id);
    applyFilters();
    renderTable();
    updateStrategyCount();

    alert('策略已删除');
}

// ==================== 保存策略 ====================
function handleSave() {
    // 验证必填字段
    const requiredFields = [
        { id: 'strategyName', name: '策略名称' },
        { id: 'strategyType', name: '策略类型' },
        { id: 'station', name: '所属站点' },
        { id: 'priority', name: '优先级' },
        { id: 'monitorDevice', name: '监测设备' },
        { id: 'monitorParam', name: '监测参数' },
        { id: 'threshold', name: '触发阈值' },
        { id: 'duration', name: '持续时间' },
        { id: 'controlDevice', name: '控制设备' },
        { id: 'controlMode', name: '控制方式' }
    ];

    for (let field of requiredFields) {
        const value = document.getElementById(field.id).value;
        if (!value || value.trim() === '') {
            alert(`请填写 ${field.name}`);
            document.getElementById(field.id).focus();
            return;
        }
    }

    // 收集表单数据
    const formData = {
        name: document.getElementById('strategyName').value,
        type: document.getElementById('strategyType').value,
        typeName: getTypeName(document.getElementById('strategyType').value),
        station: document.getElementById('station').value,
        priority: parseInt(document.getElementById('priority').value),
        description: document.getElementById('description').value,

        monitorDevice: document.getElementById('monitorDevice').value,
        monitorParam: document.getElementById('monitorParam').value,
        threshold: document.getElementById('threshold').value + getThresholdUnit(),
        duration: parseInt(document.getElementById('duration').value),
        samplingInterval: parseInt(document.getElementById('samplingInterval').value),
        timeout: parseInt(document.getElementById('timeout').value),

        controlDevice: document.getElementById('controlDevice').value,
        controlObject: getControlObjectName(document.getElementById('controlDevice').value),
        controlMode: document.getElementById('controlMode').value,
        powerStep: parseInt(document.getElementById('powerStep').value) || 5,
        minPower: parseInt(document.getElementById('minPower').value) || 20,
        controlDelay: parseInt(document.getElementById('controlDelay').value) || 2,
        retryCount: parseInt(document.getElementById('retryCount').value) || 3,

        enableLinkage: document.getElementById('enableLinkage').checked,
        linkageDevice: document.getElementById('linkageDevice').value,
        linkageDelay: parseInt(document.getElementById('linkageDelay').value) || 30,
        linkageAlarm: document.getElementById('linkageAlarm').checked,

        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        weekdays: Array.from(document.querySelectorAll('input[name="weekday"]:checked'))
            .map(cb => parseInt(cb.value)),
        autoRecover: document.getElementById('autoRecover').checked,

        status: document.getElementById('strategyEnabled').checked ? 'enabled' : 'disabled',
        modifier: '当前用户',
        createTime: currentEditId ? strategies.find(s => s.id === currentEditId).createTime : getCurrentTime()
    };

    if (currentEditId) {
        // 更新现有策略
        const index = strategies.findIndex(s => s.id === currentEditId);
        if (index !== -1) {
            strategies[index] = { ...strategies[index], ...formData };
        }
        alert('策略已更新');
    } else {
        // 创建新策略
        const newId = Math.max(...strategies.map(s => s.id), 0) + 1;
        strategies.push({ id: newId, ...formData });
        alert('策略已创建');
    }

    closeModal();
    applyFilters();
    renderTable();
    updateStrategyCount();
}

// ==================== 辅助函数 ====================
function getTypeName(type) {
    const typeNames = {
        'anti-backflow': '防逆流策略',
        'power-limit': '功率限制',
        'demand-response': '需求响应'
    };
    return typeNames[type] || type;
}

function getThresholdUnit() {
    const monitorParam = document.getElementById('monitorParam').value;
    const units = {
        'reverse-current': 'A',
        'active-power': 'kW',
        'voltage': 'V',
        'frequency': 'Hz'
    };
    return units[monitorParam] || '';
}

function getControlObjectName(deviceId) {
    const deviceNames = {
        'inverter-01': '逆变器组-01',
        'inverter-02': '逆变器组-02',
        'inverter-03': '逆变器组-03'
    };
    return deviceNames[deviceId] || deviceId;
}

function getCurrentTime() {
    const now = new Date();
    return now.getFullYear() + '-' +
           String(now.getMonth() + 1).padStart(2, '0') + '-' +
           String(now.getDate()).padStart(2, '0') + ' ' +
           String(now.getHours()).padStart(2, '0') + ':' +
           String(now.getMinutes()).padStart(2, '0') + ':' +
           String(now.getSeconds()).padStart(2, '0');
}

// ==================== 测试连接 ====================
function testConnection(type) {
    const deviceId = type === 'monitor'
        ? document.getElementById('monitorDevice').value
        : document.getElementById('controlDevice').value;

    if (!deviceId) {
        alert('请先选择设备');
        return;
    }

    const btnId = type === 'monitor' ? 'testMonitorBtn' : 'testControlBtn';
    const btn = document.getElementById(btnId);
    const originalText = btn.textContent;

    btn.textContent = '测试中...';
    btn.disabled = true;

    // 模拟测试
    setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;

        const success = Math.random() > 0.2; // 80% 成功率
        if (success) {
            alert(`✓ 设备连接成功\n设备ID: ${deviceId}\n响应时间: ${Math.floor(Math.random() * 50 + 10)}ms`);
        } else {
            alert(`✗ 设备连接失败\n设备ID: ${deviceId}\n请检查设备状态和网络连接`);
        }
    }, 1500);
}
