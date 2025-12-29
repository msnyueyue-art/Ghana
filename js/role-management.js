// ==================== 角色管理页面逻辑 ====================

// 角色数据
let roles = [
    {
        id: 1,
        name: '超级管理员',
        description: '拥有系统所有权限',
        userCount: 1,
        status: 'enabled',
        createTime: '2024-01-01 10:00:00',
        permissions: {
            dashboard: ['view'],
            station: ['view', 'create', 'edit'],
            device: ['view', 'export']
        }
    },
    {
        id: 2,
        name: '运维人员',
        description: '负责设备维护和告警处理',
        userCount: 3,
        status: 'enabled',
        createTime: '2024-01-02 14:30:00',
        permissions: {
            dashboard: ['view'],
            station: ['view'],
            device: ['view', 'export']
        }
    },
    {
        id: 3,
        name: '操作员',
        description: '负责日常操作和监控',
        userCount: 3,
        status: 'enabled',
        createTime: '2024-01-03 09:15:00',
        permissions: {
            dashboard: ['view'],
            station: ['view'],
            device: ['view']
        }
    },
    {
        id: 4,
        name: '访客',
        description: '只能查看数据',
        userCount: 1,
        status: 'disabled',
        createTime: '2024-01-05 16:20:00',
        permissions: {
            dashboard: ['view']
        }
    }
];

// 分页配置
let currentPage = 1;
let pageSize = 10;
let filteredRoles = [...roles];

// 筛选条件
let searchKeyword = '';

// 当前编辑的角色ID
let currentEditId = null;

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initEventListeners();
    renderTable();
    updatePagination();
});

// ==================== 事件监听 ====================
function initEventListeners() {
    // 侧边栏切换
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }

    // 搜索按钮
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('resetBtn').addEventListener('click', handleReset);

    // 搜索框回车
    document.getElementById('roleSearchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // 操作按钮
    document.getElementById('createBtn').addEventListener('click', openCreateModal);
    document.getElementById('exportBtn').addEventListener('click', handleExport);

    // 模态框按钮
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('saveBtn').addEventListener('click', handleSave);

    // 模态框背景点击关闭
    document.getElementById('roleModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });

    // 分页按钮
    document.getElementById('prevPageBtn').addEventListener('click', () => changePage(currentPage - 1));
    document.getElementById('nextPageBtn').addEventListener('click', () => changePage(currentPage + 1));

    // 权限树展开/折叠
    initPermissionTree();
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

// ==================== 搜索功能 ====================
function handleSearch() {
    searchKeyword = document.getElementById('roleSearchInput').value.trim();
    applyFilters();
    renderTable();
    updatePagination();
}

function handleReset() {
    searchKeyword = '';
    document.getElementById('roleSearchInput').value = '';
    filteredRoles = [...roles];
    currentPage = 1;
    renderTable();
    updatePagination();
}

function applyFilters() {
    filteredRoles = roles.filter(role => {
        if (searchKeyword && !role.name.toLowerCase().includes(searchKeyword.toLowerCase())) {
            return false;
        }
        return true;
    });
    currentPage = 1;
}

// ==================== 表格渲染 ====================
function renderTable() {
    const tbody = document.getElementById('roleTableBody');
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredRoles.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #9e9e9e;">
                    <div style="font-size: 16px; margin-bottom: 8px;">暂无数据</div>
                    <div style="font-size: 14px;">请调整筛选条件或创建新角色</div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = pageData.map(role => `
        <tr>
            <td class="role-name">${role.name}</td>
            <td>${role.description}</td>
            <td class="user-count">${role.userCount}</td>
            <td>${renderStatusBadge(role.status)}</td>
            <td>${role.createTime}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action" onclick="editRole(${role.id})">编辑</button>
                    <button class="btn-action danger" onclick="deleteRole(${role.id})">删除</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderStatusBadge(status) {
    const statusConfig = {
        enabled: { text: '启用', class: 'enabled' },
        disabled: { text: '禁用', class: 'disabled' }
    };

    const config = statusConfig[status];
    return `
        <span class="status-badge ${config.class}">
            <span class="status-indicator ${config.class}"></span>
            ${config.text}
        </span>
    `;
}

// ==================== 分页功能 ====================
function updatePagination() {
    const totalPages = Math.ceil(filteredRoles.length / pageSize);
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, filteredRoles.length);

    document.getElementById('paginationInfo').textContent =
        `显示 ${start}-${end} 条,共 ${filteredRoles.length} 条`;
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = totalPages || 1;

    // 更新按钮状态
    document.getElementById('prevPageBtn').disabled = currentPage === 1;
    document.getElementById('nextPageBtn').disabled = currentPage === totalPages || totalPages === 0;
}

function changePage(page) {
    const totalPages = Math.ceil(filteredRoles.length / pageSize);
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    renderTable();
    updatePagination();
}

// ==================== 模态框操作 ====================
function openCreateModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = '新增角色';
    document.getElementById('roleForm').reset();
    resetPermissions();
    document.getElementById('roleModal').classList.add('active');
}

function closeModal() {
    document.getElementById('roleModal').classList.remove('active');
    currentEditId = null;
}

// ==================== 编辑角色 ====================
function editRole(id) {
    const role = roles.find(r => r.id === id);
    if (!role) return;

    currentEditId = id;
    document.getElementById('modalTitle').textContent = '编辑角色';
    fillForm(role);
    document.getElementById('roleModal').classList.add('active');
}

function fillForm(role) {
    document.getElementById('roleName').value = role.name;
    document.getElementById('roleDescription').value = role.description;

    // 重置所有权限
    resetPermissions();

    // 设置权限
    if (role.permissions) {
        Object.keys(role.permissions).forEach(module => {
            const actions = role.permissions[module];
            actions.forEach(action => {
                const checkbox = document.querySelector(
                    `input[data-module="${module}"][data-action="${action}"]`
                );
                if (checkbox) {
                    checkbox.checked = true;
                }
            });

            // 更新父级复选框
            updateParentCheckbox(module);
        });
    }
}

// ==================== 删除角色 ====================
function deleteRole(id) {
    const role = roles.find(r => r.id === id);
    if (!role) return;

    if (!confirm(`确定要删除角色 "${role.name}" 吗?\n此操作不可恢复!`)) {
        return;
    }

    roles = roles.filter(r => r.id !== id);
    applyFilters();
    renderTable();
    updatePagination();

    alert('角色已删除');
}

// ==================== 保存角色 ====================
function handleSave() {
    // 验证必填字段
    const name = document.getElementById('roleName').value.trim();
    if (!name) {
        alert('请填写角色名称');
        document.getElementById('roleName').focus();
        return;
    }

    const description = document.getElementById('roleDescription').value.trim();

    // 收集权限
    const permissions = {};
    const checkedBoxes = document.querySelectorAll('.child-checkbox:checked');

    checkedBoxes.forEach(checkbox => {
        const module = checkbox.dataset.module;
        const action = checkbox.dataset.action;

        if (!permissions[module]) {
            permissions[module] = [];
        }
        permissions[module].push(action);
    });

    const formData = {
        name: name,
        description: description,
        permissions: permissions,
        status: 'enabled',
        createTime: currentEditId ? roles.find(r => r.id === currentEditId).createTime : getCurrentTime(),
        userCount: currentEditId ? roles.find(r => r.id === currentEditId).userCount : 0
    };

    if (currentEditId) {
        // 更新现有角色
        const index = roles.findIndex(r => r.id === currentEditId);
        if (index !== -1) {
            roles[index] = { ...roles[index], ...formData };
        }
        alert('角色已更新');
    } else {
        // 创建新角色
        const newId = Math.max(...roles.map(r => r.id), 0) + 1;
        roles.push({ id: newId, ...formData });
        alert('角色已创建');
    }

    closeModal();
    applyFilters();
    renderTable();
    updatePagination();
}

// ==================== 权限树功能 ====================
function initPermissionTree() {
    // 父级复选框点击事件
    const parentCheckboxes = document.querySelectorAll('.parent-checkbox');
    parentCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const module = this.dataset.module;
            const isChecked = this.checked;
            const childCheckboxes = document.querySelectorAll(
                `.child-checkbox[data-module="${module}"]`
            );

            childCheckboxes.forEach(child => {
                child.checked = isChecked;
            });
        });
    });

    // 子级复选框点击事件
    const childCheckboxes = document.querySelectorAll('.child-checkbox');
    childCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const module = this.dataset.module;
            updateParentCheckbox(module);
        });
    });

    // 权限组展开/折叠
    const parentItems = document.querySelectorAll('.parent-item');
    parentItems.forEach(item => {
        const icon = item.querySelector('.permission-icon');
        if (icon) {
            icon.addEventListener('click', function(e) {
                e.stopPropagation();
                const group = item.closest('.permission-group');
                group.classList.toggle('collapsed');
            });
        }
    });
}

function updateParentCheckbox(module) {
    const childCheckboxes = document.querySelectorAll(
        `.child-checkbox[data-module="${module}"]`
    );
    const parentCheckbox = document.querySelector(
        `.parent-checkbox[data-module="${module}"]`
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

function resetPermissions() {
    const allCheckboxes = document.querySelectorAll('.permission-checkbox');
    allCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
        checkbox.indeterminate = false;
    });
}

// ==================== 导出功能 ====================
function handleExport() {
    alert('导出功能开发中...');
}

// ==================== 辅助函数 ====================
function getCurrentTime() {
    const now = new Date();
    return now.getFullYear() + '-' +
           String(now.getMonth() + 1).padStart(2, '0') + '-' +
           String(now.getDate()).padStart(2, '0') + ' ' +
           String(now.getHours()).padStart(2, '0') + ':' +
           String(now.getMinutes()).padStart(2, '0') + ':' +
           String(now.getSeconds()).padStart(2, '0');
}
