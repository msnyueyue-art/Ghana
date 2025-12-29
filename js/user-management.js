// 人员管理页面逻辑

// 模拟用户数据
let users = [
    {
        id: 1,
        name: '张三',
        account: 'zhangsan@example.com',
        roles: ['super-admin'],
        roleNames: ['超级管理员'],
        stations: ['全部站点'],
        status: 'enabled',
        createTime: '2024-01-01 10:00:00',
        devicePermissions: {
            beijing: ['storage-001', 'storage-002', 'storage-003'],
            shanghai: ['inverter-001', 'inverter-002'],
            shenzhen: ['pcs-001'],
            'pv-a': ['inverter-001', 'inverter-002'],
            guangzhou: ['storage-001'],
            chengdu: ['storage-001']
        }
    },
    {
        id: 2,
        name: '李四',
        account: 'lisi@example.com',
        roles: ['operator'],
        roleNames: ['运维人员'],
        stations: ['北京数据中心', '上海工业园区'],
        status: 'enabled',
        createTime: '2024-01-02 14:30:00',
        devicePermissions: {
            beijing: ['storage-001', 'storage-002', 'storage-003'],
            shanghai: ['inverter-001', 'inverter-002']
        }
    },
    {
        id: 3,
        name: '王五',
        account: 'wangwu@example.com',
        roles: ['staff'],
        roleNames: ['操作员'],
        stations: ['深圳科技园'],
        status: 'enabled',
        createTime: '2024-01-03 09:15:00',
        devicePermissions: {
            shenzhen: ['pcs-001']
        }
    },
    {
        id: 4,
        name: '赵六',
        account: 'zhaoliu@example.com',
        roles: ['visitor'],
        roleNames: ['访客'],
        stations: ['广州商业中心', '成都物流基地'],
        status: 'disabled',
        createTime: '2024-01-05 16:20:00',
        devicePermissions: {
            guangzhou: ['storage-001'],
            chengdu: ['storage-001']
        }
    }
];

// 当前编辑的用户
let currentUser = null;
let isEditMode = false;

// 站点和设备映射
const stationDeviceMap = {
    'beijing': {
        name: '北京数据中心',
        devices: [
            { id: 'storage-001', name: '储能柜-001' },
            { id: 'storage-002', name: '储能柜-002' },
            { id: 'storage-003', name: '储能柜-003' }
        ]
    },
    'shanghai': {
        name: '上海工业园区',
        devices: [
            { id: 'inverter-001', name: '逆变器-001' },
            { id: 'inverter-002', name: '逆变器-002' }
        ]
    },
    'shenzhen': {
        name: '深圳科技园',
        devices: [
            { id: 'pcs-001', name: 'PCS-001' }
        ]
    },
    'pv-a': {
        name: '光伏电站A',
        devices: [
            { id: 'inverter-001', name: '逆变器-001' },
            { id: 'inverter-002', name: '逆变器-002' }
        ]
    },
    'guangzhou': {
        name: '广州商业中心',
        devices: [
            { id: 'storage-001', name: '储能柜-001' }
        ]
    },
    'chengdu': {
        name: '成都物流基地',
        devices: [
            { id: 'storage-001', name: '储能柜-001' }
        ]
    }
};

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    // 渲染用户表格
    renderUserTable();

    // 初始化权限树折叠功能
    initPermissionTree();

    // 绑定事件
    bindEvents();
});

// 渲染用户表格
function renderUserTable(filterRole = '') {
    const tbody = document.getElementById('userTableBody');
    const searchInput = document.getElementById('userSearchInput');
    const searchTerm = searchInput.value.toLowerCase();

    let filteredUsers = users;

    // 根据角色筛选
    if (filterRole) {
        filteredUsers = filteredUsers.filter(user => user.roles.includes(filterRole));
    }

    // 根据搜索词筛选
    if (searchTerm) {
        filteredUsers = filteredUsers.filter(user =>
            user.name.toLowerCase().includes(searchTerm) ||
            user.account.toLowerCase().includes(searchTerm)
        );
    }

    tbody.innerHTML = '';

    filteredUsers.forEach(user => {
        const tr = document.createElement('tr');

        // 角色标签
        const rolesBadges = user.roleNames.map(role => {
            const roleClass = user.roles[user.roleNames.indexOf(role)];
            return `<span class="role-badge ${roleClass}">${role}</span>`;
        }).join(' ');

        // 状态标签
        const statusText = user.status === 'enabled' ? '启用' : '禁用';
        const statusClass = user.status === 'enabled' ? 'enabled' : 'disabled';

        tr.innerHTML = `
            <td>${user.name}</td>
            <td>${user.account}</td>
            <td>${rolesBadges}</td>
            <td>${user.stations.join(', ')}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>${user.createTime}</td>
            <td>
                <button class="action-btn" onclick="editUser(${user.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="action-btn delete" onclick="deleteUser(${user.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // 更新分页信息
    updatePaginationInfo(filteredUsers.length);
}

// 更新分页信息
function updatePaginationInfo(total) {
    const paginationInfo = document.getElementById('paginationInfo');
    paginationInfo.textContent = `显示 1-${total} 条,共 ${total} 条`;
}

// 初始化权限树折叠功能
function initPermissionTree() {
    const permissionGroups = document.querySelectorAll('.permission-group');

    permissionGroups.forEach(group => {
        const parentItem = group.querySelector('.parent-item');
        const icon = parentItem.querySelector('.permission-icon');

        icon.addEventListener('click', function(e) {
            e.stopPropagation();
            group.classList.toggle('collapsed');
        });
    });
}

// 绑定事件
function bindEvents() {
    // 查询按钮
    document.getElementById('searchBtn').addEventListener('click', function() {
        const roleFilter = document.getElementById('roleFilter').value;
        renderUserTable(roleFilter);
    });

    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', function() {
        document.getElementById('userSearchInput').value = '';
        document.getElementById('roleFilter').value = '';
        renderUserTable();
    });

    // 新增人员按钮
    document.getElementById('createBtn').addEventListener('click', function() {
        openModal();
    });

    // 导出按钮
    document.getElementById('exportBtn').addEventListener('click', function() {
        alert('导出功能待开发');
    });

    // 关闭弹窗
    document.getElementById('modalClose').addEventListener('click', function() {
        closeModal();
    });

    document.getElementById('cancelBtn').addEventListener('click', function() {
        closeModal();
    });

    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', function() {
        saveUser();
    });

    // 角色下拉筛选
    document.getElementById('roleFilter').addEventListener('change', function() {
        const roleFilter = this.value;
        renderUserTable(roleFilter);
    });

    // 搜索框回车事件
    document.getElementById('userSearchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const roleFilter = document.getElementById('roleFilter').value;
            renderUserTable(roleFilter);
        }
    });

    // 父级复选框事件
    const parentCheckboxes = document.querySelectorAll('.parent-checkbox');
    parentCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const station = this.dataset.station;
            const childCheckboxes = document.querySelectorAll(
                `.child-checkbox[data-station="${station}"]`
            );
            childCheckboxes.forEach(child => {
                child.checked = this.checked;
            });
        });
    });

    // 子级复选框事件
    const childCheckboxes = document.querySelectorAll('.child-checkbox');
    childCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const station = this.dataset.station;
            updateParentCheckbox(station);
        });
    });
}

// 更新父级复选框状态
function updateParentCheckbox(station) {
    const childCheckboxes = document.querySelectorAll(
        `.child-checkbox[data-station="${station}"]`
    );
    const parentCheckbox = document.querySelector(
        `.parent-checkbox[data-station="${station}"]`
    );

    if (!parentCheckbox) return;

    const checkedCount = Array.from(childCheckboxes).filter(cb => cb.checked).length;

    if (checkedCount === 0) {
        parentCheckbox.checked = false;
        parentCheckbox.indeterminate = false;
    } else if (checkedCount === childCheckboxes.length) {
        parentCheckbox.checked = true;
        parentCheckbox.indeterminate = false;
    } else {
        parentCheckbox.checked = false;
        parentCheckbox.indeterminate = true;
    }
}

// 打开弹窗
function openModal(editMode = false) {
    const modal = document.getElementById('userModal');
    const modalTitle = document.getElementById('modalTitle');

    isEditMode = editMode;
    modalTitle.textContent = editMode ? '编辑人员' : '新增人员';

    if (!editMode) {
        resetForm();
    }

    modal.classList.add('active');
}

// 关闭弹窗
function closeModal() {
    const modal = document.getElementById('userModal');
    modal.classList.remove('active');
    resetForm();
    currentUser = null;
    isEditMode = false;
}

// 重置表单
function resetForm() {
    document.getElementById('userForm').reset();

    // 清空所有复选框
    const allCheckboxes = document.querySelectorAll('.permission-checkbox, .role-checkbox');
    allCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
        checkbox.indeterminate = false;
    });
}

// 编辑用户
function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    currentUser = user;
    openModal(true);

    // 填充表单
    document.getElementById('userName').value = user.name;
    document.getElementById('userAccount').value = user.account;

    // 设置角色
    user.roles.forEach(role => {
        const checkbox = document.querySelector(`.role-checkbox[value="${role}"]`);
        if (checkbox) checkbox.checked = true;
    });

    // 设置设备权限
    Object.keys(user.devicePermissions).forEach(station => {
        const devices = user.devicePermissions[station];
        devices.forEach(deviceId => {
            const checkbox = document.querySelector(
                `.child-checkbox[data-station="${station}"][data-device="${deviceId}"]`
            );
            if (checkbox) checkbox.checked = true;
        });
        updateParentCheckbox(station);
    });
}

// 删除用户
function deleteUser(userId) {
    if (confirm('确定要删除该用户吗?')) {
        users = users.filter(u => u.id !== userId);
        renderUserTable();
    }
}

// 保存用户
function saveUser() {
    // 获取表单数据
    const userName = document.getElementById('userName').value.trim();
    const userAccount = document.getElementById('userAccount').value.trim();

    // 验证
    if (!userName) {
        alert('请输入账称');
        return;
    }

    if (!userAccount) {
        alert('请输入账号');
        return;
    }

    // 获取选中的角色
    const selectedRoles = [];
    const selectedRoleNames = [];
    const roleCheckboxes = document.querySelectorAll('.role-checkbox:checked');
    roleCheckboxes.forEach(checkbox => {
        selectedRoles.push(checkbox.value);
        selectedRoleNames.push(checkbox.dataset.role);
    });

    if (selectedRoles.length === 0) {
        alert('请至少选择一个角色');
        return;
    }

    // 获取设备权限
    const devicePermissions = {};
    const stations = [];

    Object.keys(stationDeviceMap).forEach(stationId => {
        const childCheckboxes = document.querySelectorAll(
            `.child-checkbox[data-station="${stationId}"]:checked`
        );

        if (childCheckboxes.length > 0) {
            devicePermissions[stationId] = [];
            childCheckboxes.forEach(checkbox => {
                devicePermissions[stationId].push(checkbox.dataset.device);
            });
            stations.push(stationDeviceMap[stationId].name);
        }
    });

    if (stations.length === 0) {
        alert('请至少选择一个站点的设备权限');
        return;
    }

    // 保存或更新
    if (isEditMode && currentUser) {
        // 更新现有用户
        currentUser.name = userName;
        currentUser.account = userAccount;
        currentUser.roles = selectedRoles;
        currentUser.roleNames = selectedRoleNames;
        currentUser.stations = stations;
        currentUser.devicePermissions = devicePermissions;
    } else {
        // 新增用户
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name: userName,
            account: userAccount,
            roles: selectedRoles,
            roleNames: selectedRoleNames,
            stations: stations,
            status: 'enabled',
            createTime: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).replace(/\//g, '-'),
            devicePermissions: devicePermissions
        };
        users.push(newUser);
    }

    // 刷新表格
    renderUserTable();
    closeModal();
}
