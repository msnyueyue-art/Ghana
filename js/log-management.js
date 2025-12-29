// 日志管理 JavaScript

// 模拟日志数据
let logs = [
    {
        id: 'LOG-20250126-001234',
        time: '2025-01-26 14:23:45',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '功率控制',
        operator: '张三',
        operatorAccount: 'zhangsan@example.com',
        operatorRole: '运维人员',
        target: '光伏电站A-逆变器-001',
        content: '下发有功功率至50kW',
        result: 'success',
        resultText: '成功',
        ipAddress: '192.168.1.100',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-789',
        // 详细信息
        detail: {
            deviceType: '逆变器',
            station: '光伏电站A',
            modbusAddr: '01',
            operationDesc: '下发有功功率控制指令',
            parameterBefore: {
                power: '80kW',
                mode: '自动运行'
            },
            parameterAfter: {
                power: '50kW',
                mode: '手动控制'
            },
            commandParams: {
                registerAddr: '40001',
                writeValue: '50000 (W)',
                functionCode: '0x10 (写多个寄存器)'
            },
            responseTime: '245ms',
            deviceFeedback: '指令已接收并执行',
            actualEffect: '有功功率已降至50.2kW',
            impact: '单台设备',
            verification: '已通过遥测数据验证'
        },
        // 关联信息
        relatedStrategy: {
            id: 'STR-001',
            name: '削峰填谷策略',
            type: 'manual_override',
            desc: '手动操作覆盖自动策略'
        },
        relatedAlarm: {
            id: 'ALM-20250126-056',
            level: 'warning',
            content: '逆变器-001功率异常',
            type: 'trigger',
            desc: '因告警触发的人工干预'
        },
        relatedWorkOrder: {
            id: 'WO-20250126-012',
            type: '设备调试',
            status: '进行中',
            desc: '调试工作相关操作'
        },
        remark: '根据调度指令临时限功率,预计持续2小时'
    },
    {
        id: 'LOG-20250126-001235',
        time: '2025-01-26 14:15:32',
        category: 'AUTO',
        categoryName: '系统自动',
        type: '策略触发',
        operator: '系统',
        operatorAccount: 'system',
        operatorRole: '自动控制',
        target: '削峰填谷策略',
        content: '检测到峰时段,自动执行削峰策略',
        result: 'success',
        resultText: '成功',
        ipAddress: '127.0.0.1',
        terminal: 'EMS控制器',
        sessionId: 'AUTO-20250126-456',
        detail: {
            deviceType: '策略控制',
            station: '全站',
            modbusAddr: '-',
            operationDesc: '自动触发削峰填谷策略',
            parameterBefore: {
                totalPower: '200kW',
                mode: '自动运行'
            },
            parameterAfter: {
                totalPower: '150kW',
                mode: '削峰运行'
            },
            commandParams: {
                strategyId: 'STR-001',
                targetPower: '150000 (W)',
                duration: '2小时'
            },
            responseTime: '156ms',
            deviceFeedback: '策略已激活',
            actualEffect: '全站功率降至148.5kW',
            impact: '全站设备',
            verification: '已验证功率调整'
        },
        relatedStrategy: {
            id: 'STR-001',
            name: '削峰填谷策略',
            type: 'triggered',
            desc: '策略自动触发执行'
        },
        remark: '峰时段自动限功率运行'
    },
    {
        id: 'LOG-20250126-001236',
        time: '2025-01-26 13:58:23',
        category: 'PROTECTION',
        categoryName: '保护动作',
        type: '过载保护',
        operator: '保护系统',
        operatorAccount: 'protection',
        operatorRole: '保护控制',
        target: '上海工业园区-储能柜-002',
        content: '检测到电流过载,触发保护跳闸',
        result: 'success',
        resultText: '成功',
        ipAddress: '127.0.0.1',
        terminal: 'BMS保护单元',
        sessionId: 'PROT-20250126-123',
        detail: {
            deviceType: '储能柜',
            station: '上海工业园区',
            modbusAddr: '02',
            operationDesc: '过载保护触发跳闸',
            parameterBefore: {
                current: '125A',
                status: '运行中'
            },
            parameterAfter: {
                current: '0A',
                status: '保护跳闸'
            },
            commandParams: {
                protectionType: '过流保护',
                threshold: '120A',
                actualValue: '125A'
            },
            responseTime: '35ms',
            deviceFeedback: '断路器已分闸',
            actualEffect: '设备已停止运行',
            impact: '单台设备',
            verification: '保护动作正确'
        },
        relatedAlarm: {
            id: 'ALM-20250126-045',
            level: 'critical',
            content: '储能柜-002电流过载',
            type: 'cause',
            desc: '保护动作产生告警'
        },
        relatedWorkOrder: {
            id: 'WO-20250126-010',
            type: '故障处理',
            status: '待处理',
            desc: '保护动作需要检查'
        },
        remark: '过载保护正常动作,需现场检查负载情况'
    },
    {
        id: 'LOG-20250126-001237',
        time: '2025-01-26 13:45:12',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '策略创建',
        operator: '李四',
        operatorAccount: 'lisi@example.com',
        operatorRole: '管理员',
        target: '需量管理策略',
        content: '创建新的需量管理策略',
        result: 'success',
        resultText: '成功',
        ipAddress: '192.168.1.105',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-567',
        detail: {
            deviceType: '策略配置',
            station: '全站',
            modbusAddr: '-',
            operationDesc: '新建需量管理控制策略',
            parameterBefore: {
                strategyCount: '5个'
            },
            parameterAfter: {
                strategyCount: '6个'
            },
            commandParams: {
                strategyName: '需量管理策略',
                targetDemand: '180kW',
                controlMode: '自动控制'
            },
            responseTime: '89ms',
            deviceFeedback: '策略配置已保存',
            actualEffect: '策略已创建,未启用',
            impact: '配置变更',
            verification: '配置数据已验证'
        },
        remark: '为电费优化创建需量管理策略'
    },
    {
        id: 'LOG-20250126-001238',
        time: '2025-01-26 13:32:45',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '断路器操作',
        operator: '王五',
        operatorAccount: 'wangwu@example.com',
        operatorRole: '运维人员',
        target: '深圳科技园-断路器-CB01',
        content: '手动合闸操作',
        result: 'failed',
        resultText: '失败',
        ipAddress: '192.168.1.112',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-890',
        detail: {
            deviceType: '断路器',
            station: '深圳科技园',
            modbusAddr: '05',
            operationDesc: '手动合闸控制',
            parameterBefore: {
                status: '分闸'
            },
            parameterAfter: {
                status: '分闸'
            },
            commandParams: {
                operation: '合闸指令',
                functionCode: '0x05'
            },
            responseTime: '超时',
            deviceFeedback: '通讯超时',
            actualEffect: '操作未成功',
            impact: '无影响',
            verification: '状态未变化',
            errorMsg: 'Modbus通讯超时,设备无响应 (Error Code: 0x04)'
        },
        relatedAlarm: {
            id: 'ALM-20250126-048',
            level: 'error',
            content: '断路器-CB01通讯故障',
            type: 'cause',
            desc: '操作失败产生告警'
        },
        relatedWorkOrder: {
            id: 'WO-20250126-011',
            type: '通讯故障',
            status: '待处理',
            desc: '通讯故障排查'
        },
        remark: '设备通讯异常,需检查现场通讯链路'
    },
    {
        id: 'LOG-20250126-001239',
        time: '2025-01-26 13:20:18',
        category: 'AUTO',
        categoryName: '系统自动',
        type: '策略下发',
        operator: '系统',
        operatorAccount: 'system',
        operatorRole: '自动控制',
        target: '光伏电站A',
        content: '自动下发功率调度指令',
        result: 'partial',
        resultText: '部分成功',
        ipAddress: '127.0.0.1',
        terminal: 'EMS控制器',
        sessionId: 'AUTO-20250126-234',
        detail: {
            deviceType: '电站控制',
            station: '光伏电站A',
            modbusAddr: '-',
            operationDesc: '批量下发功率调度指令',
            parameterBefore: {
                deviceCount: '3台',
                totalPower: '240kW'
            },
            parameterAfter: {
                successCount: '2台',
                failedCount: '1台',
                totalPower: '160kW'
            },
            commandParams: {
                targetDevices: '逆变器-001, 002, 003',
                targetPower: '80kW/台'
            },
            responseTime: '456ms',
            deviceFeedback: '2台成功, 1台失败',
            actualEffect: '部分设备已调整功率',
            impact: '2台设备',
            verification: '部分完成',
            errorMsg: '逆变器-003响应失败'
        },
        relatedStrategy: {
            id: 'STR-002',
            name: '功率平衡策略',
            type: 'triggered',
            desc: '策略自动执行'
        },
        remark: '部分设备调度成功,1台设备需人工处理'
    },
    {
        id: 'LOG-20250126-001240',
        time: '2025-01-26 12:58:34',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '用户登录',
        operator: '张三',
        operatorAccount: 'zhangsan@example.com',
        operatorRole: '运维人员',
        target: '系统登录',
        content: '用户登录系统',
        result: 'success',
        resultText: '成功',
        ipAddress: '192.168.1.100',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-789',
        detail: {
            deviceType: '系统管理',
            station: '-',
            modbusAddr: '-',
            operationDesc: '用户身份认证登录',
            parameterBefore: {
                loginStatus: '未登录'
            },
            parameterAfter: {
                loginStatus: '已登录'
            },
            commandParams: {
                authMethod: '账号密码',
                loginTime: '2025-01-26 12:58:34'
            },
            responseTime: '123ms',
            deviceFeedback: '登录成功',
            actualEffect: '会话已建立',
            impact: '无',
            verification: 'Token已签发'
        },
        remark: '正常登录'
    },
    {
        id: 'LOG-20250126-001241',
        time: '2025-01-26 12:45:56',
        category: 'PROTECTION',
        categoryName: '保护动作',
        type: '电压保护',
        operator: '保护系统',
        operatorAccount: 'protection',
        operatorRole: '保护控制',
        target: '北京数据中心-储能柜-001',
        content: '检测到电压过高,触发过压保护',
        result: 'success',
        resultText: '成功',
        ipAddress: '127.0.0.1',
        terminal: 'BMS保护单元',
        sessionId: 'PROT-20250126-456',
        detail: {
            deviceType: '储能柜',
            station: '北京数据中心',
            modbusAddr: '01',
            operationDesc: '过压保护触发',
            parameterBefore: {
                voltage: '590V',
                status: '运行中'
            },
            parameterAfter: {
                voltage: '580V',
                status: '保护限功率'
            },
            commandParams: {
                protectionType: '过压保护',
                threshold: '580V',
                actualValue: '590V'
            },
            responseTime: '28ms',
            deviceFeedback: '已限制充电功率',
            actualEffect: '充电功率降至50%',
            impact: '单台设备',
            verification: '保护动作正确'
        },
        relatedAlarm: {
            id: 'ALM-20250126-042',
            level: 'warning',
            content: '储能柜-001电压过高',
            type: 'cause',
            desc: '保护动作产生告警'
        },
        remark: '过压保护正常,电压已恢复正常范围'
    },
    {
        id: 'LOG-20250126-001242',
        time: '2025-01-26 12:30:22',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '配置变更',
        operator: '李四',
        operatorAccount: 'lisi@example.com',
        operatorRole: '管理员',
        target: '系统参数配置',
        content: '修改通讯超时参数',
        result: 'success',
        resultText: '成功',
        ipAddress: '192.168.1.105',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-567',
        detail: {
            deviceType: '系统配置',
            station: '-',
            modbusAddr: '-',
            operationDesc: '修改Modbus通讯超时设置',
            parameterBefore: {
                timeout: '3000ms'
            },
            parameterAfter: {
                timeout: '5000ms'
            },
            commandParams: {
                configKey: 'modbus.timeout',
                oldValue: '3000',
                newValue: '5000'
            },
            responseTime: '45ms',
            deviceFeedback: '配置已更新',
            actualEffect: '通讯超时延长至5秒',
            impact: '全站通讯',
            verification: '配置已生效'
        },
        remark: '因偶发超时告警,适当延长超时时间'
    },
    {
        id: 'LOG-20250126-001243',
        time: '2025-01-26 12:15:47',
        category: 'MANUAL',
        categoryName: '人工操作',
        type: '数据导出',
        operator: '王五',
        operatorAccount: 'wangwu@example.com',
        operatorRole: '运维人员',
        target: '历史数据',
        content: '导出1月份运行数据报表',
        result: 'success',
        resultText: '成功',
        ipAddress: '192.168.1.112',
        terminal: 'Web管理后台',
        sessionId: 'SESSION-20250126-890',
        detail: {
            deviceType: '数据管理',
            station: '全站',
            modbusAddr: '-',
            operationDesc: '导出历史运行数据',
            parameterBefore: {
                exportCount: '156次'
            },
            parameterAfter: {
                exportCount: '157次'
            },
            commandParams: {
                dataType: '运行数据',
                timeRange: '2025-01-01 ~ 2025-01-25',
                format: 'Excel (XLSX)'
            },
            responseTime: '2345ms',
            deviceFeedback: '导出成功',
            actualEffect: '已生成Excel文件',
            impact: '无',
            verification: '文件已下载'
        },
        remark: '月度数据报表导出'
    }
];

// 当前页面
let currentPage = 1;
const pageSize = 10;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    renderLogTable();
    updateStatistics();
});

// 初始化事件监听
function initializeEventListeners() {
    // 查询按钮
    document.getElementById('searchBtn').addEventListener('click', filterLogs);

    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', resetFilters);

    // 导出按钮
    document.getElementById('exportBtn').addEventListener('click', exportLogs);

    // 分页按钮
    document.getElementById('prevPage').addEventListener('click', () => changePage(-1));
    document.getElementById('nextPage').addEventListener('click', () => changePage(1));

    // 关闭详情弹窗
    document.getElementById('closeDetailModal').addEventListener('click', closeDetailModal);

    // 点击弹窗外部关闭
    document.getElementById('logDetailModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeDetailModal();
        }
    });

    // Tab 切换
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
}

// 渲染日志表格
function renderLogTable() {
    const tbody = document.getElementById('logTableBody');
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = logs.slice(start, end);

    tbody.innerHTML = pageData.map(log => `
        <tr>
            <td>${log.time}</td>
            <td><span class="log-id">${log.id}</span></td>
            <td>
                <span class="category-badge category-badge-${log.category.toLowerCase()}">
                    ${getCategoryIcon(log.category)} ${log.categoryName}
                </span>
            </td>
            <td><span class="type-tag">${log.type}</span></td>
            <td>${log.operator}</td>
            <td><span class="target-object">${log.target}</span></td>
            <td>${log.content}</td>
            <td>
                <span class="result-badge result-${log.result}">
                    ${getResultIcon(log.result)} ${log.resultText}
                </span>
            </td>
            <td>
                <button class="action-btn" onclick="showLogDetail('${log.id}')">详情</button>
            </td>
        </tr>
    `).join('');

    updatePagination();
}

// 获取分类图标
function getCategoryIcon(category) {
    const icons = {
        'MANUAL': '🔵',
        'AUTO': '🟢',
        'PROTECTION': '🔴'
    };
    return icons[category] || '';
}

// 获取结果图标
function getResultIcon(result) {
    const icons = {
        'success': '✅',
        'failed': '❌',
        'partial': '⚠️'
    };
    return icons[result] || '';
}

// 更新统计信息
function updateStatistics() {
    document.getElementById('todayTotal').textContent = logs.length;
    document.getElementById('successCount').textContent = logs.filter(l => l.result === 'success').length;
    document.getElementById('failedCount').textContent = logs.filter(l => l.result === 'failed').length;
    document.getElementById('protectionCount').textContent = logs.filter(l => l.category === 'PROTECTION').length;
}

// 筛选日志
function filterLogs() {
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;
    const category = document.getElementById('categoryFilter').value;
    const type = document.getElementById('typeFilter').value;
    const result = document.getElementById('resultFilter').value;
    const operator = document.getElementById('operatorSearch').value.toLowerCase();
    const target = document.getElementById('targetSearch').value.toLowerCase();

    // 这里简化处理,实际应该调用后端API
    currentPage = 1;
    renderLogTable();
}

// 重置筛选
function resetFilters() {
    document.getElementById('startTime').value = '2025-01-26T00:00';
    document.getElementById('endTime').value = '2025-01-26T23:59';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('typeFilter').value = '';
    document.getElementById('resultFilter').value = '';
    document.getElementById('operatorSearch').value = '';
    document.getElementById('targetSearch').value = '';

    currentPage = 1;
    renderLogTable();
}

// 导出日志
function exportLogs() {
    alert('导出功能：将生成Excel文件\n包含当前筛选条件下的所有日志数据');
}

// 翻页
function changePage(direction) {
    const totalPages = Math.ceil(logs.length / pageSize);
    const newPage = currentPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        renderLogTable();
    }
}

// 更新分页信息
function updatePagination() {
    const totalPages = Math.ceil(logs.length / pageSize);
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalLogs').textContent = logs.length;

    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages;
}

// 显示日志详情
function showLogDetail(logId) {
    const log = logs.find(l => l.id === logId);
    if (!log) return;

    // 设置标题
    document.getElementById('detailLogId').textContent = logId;

    // 基本信息
    document.getElementById('basic_logId').textContent = log.id;
    document.getElementById('basic_time').textContent = log.time;
    document.getElementById('basic_category').innerHTML = `<span class="category-badge category-badge-${log.category.toLowerCase()}">${getCategoryIcon(log.category)} ${log.categoryName}</span>`;
    document.getElementById('basic_type').textContent = log.type;
    document.getElementById('basic_operator').textContent = `${log.operator} (${log.operatorAccount})`;
    document.getElementById('basic_role').textContent = log.operatorRole;
    document.getElementById('basic_terminal').textContent = log.terminal;
    document.getElementById('basic_ip').textContent = log.ipAddress;
    document.getElementById('basic_session').textContent = log.sessionId;

    // 操作详情
    if (log.detail) {
        document.getElementById('op_target').textContent = log.target;
        document.getElementById('op_deviceType').textContent = log.detail.deviceType;
        document.getElementById('op_station').textContent = log.detail.station;
        document.getElementById('op_modbusAddr').textContent = log.detail.modbusAddr;
        document.getElementById('op_content').textContent = log.detail.operationDesc;

        // 参数对比
        if (log.detail.parameterBefore && log.detail.parameterAfter) {
            const compareHtml = `
                <div class="param-column param-column-before">
                    <div class="param-column-title">变更前</div>
                    ${Object.entries(log.detail.parameterBefore).map(([key, value]) => `
                        <div class="param-item">
                            <span class="param-name">${key}</span>
                            <span class="param-value">${value}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="param-column param-column-after">
                    <div class="param-column-title">变更后</div>
                    ${Object.entries(log.detail.parameterAfter).map(([key, value]) => `
                        <div class="param-item">
                            <span class="param-name">${key}</span>
                            <span class="param-value">${value}</span>
                        </div>
                    `).join('')}
                </div>
            `;
            document.getElementById('parameterCompare').innerHTML = compareHtml;
        }

        // 下发参数
        if (log.detail.commandParams) {
            const paramsHtml = Object.entries(log.detail.commandParams).map(([key, value]) => `
                <div class="detail-item command-param-item">
                    <label class="detail-label">${key}</label>
                    <div class="detail-value">${value}</div>
                </div>
            `).join('');
            document.getElementById('commandParams').innerHTML = paramsHtml;
        }
    }

    // 执行结果
    if (log.detail) {
        document.getElementById('result_status').innerHTML = `<span class="result-badge result-${log.result}">${getResultIcon(log.result)} ${log.resultText}</span>`;
        document.getElementById('result_responseTime').textContent = log.detail.responseTime;
        document.getElementById('result_feedback').textContent = log.detail.deviceFeedback;
        document.getElementById('result_effect').textContent = log.detail.actualEffect;
        document.getElementById('result_impact').textContent = log.detail.impact;
        document.getElementById('result_verification').textContent = log.detail.verification;

        // 失败原因
        const errorSection = document.getElementById('errorSection');
        if (log.result === 'failed' && log.detail.errorMsg) {
            errorSection.style.display = 'block';
            document.getElementById('result_errorMsg').textContent = log.detail.errorMsg;
        } else {
            errorSection.style.display = 'none';
        }
    }

    // 关联信息
    renderRelatedStrategy(log.relatedStrategy);
    renderRelatedAlarm(log.relatedAlarm);
    renderRelatedWorkOrder(log.relatedWorkOrder);
    document.getElementById('remarkContent').textContent = log.remark || '无';

    // 显示弹窗
    document.getElementById('logDetailModal').classList.add('active');

    // 默认显示基本信息
    switchTab('basic');
}

// 渲染关联策略
function renderRelatedStrategy(strategy) {
    const container = document.getElementById('strategyContent');
    if (!strategy) {
        container.innerHTML = '<div class="no-data">暂无关联策略</div>';
        return;
    }

    container.innerHTML = `
        <div class="relation-item">
            <div class="relation-label">策略ID</div>
            <div class="relation-value">
                <a href="#" class="relation-link">${strategy.id}</a>
            </div>
        </div>
        <div class="relation-item">
            <div class="relation-label">策略名称</div>
            <div class="relation-value">${strategy.name}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">关联类型</div>
            <div class="relation-value">${strategy.type}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">关联说明</div>
            <div class="relation-value">${strategy.desc}</div>
        </div>
    `;
}

// 渲染关联告警
function renderRelatedAlarm(alarm) {
    const container = document.getElementById('alarmContent');
    if (!alarm) {
        container.innerHTML = '<div class="no-data">暂无关联告警</div>';
        return;
    }

    container.innerHTML = `
        <div class="relation-item">
            <div class="relation-label">告警ID</div>
            <div class="relation-value">
                <a href="#" class="relation-link">${alarm.id}</a>
            </div>
        </div>
        <div class="relation-item">
            <div class="relation-label">告警等级</div>
            <div class="relation-value">${alarm.level}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">告警内容</div>
            <div class="relation-value">${alarm.content}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">关联类型</div>
            <div class="relation-value">${alarm.type}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">关联说明</div>
            <div class="relation-value">${alarm.desc}</div>
        </div>
    `;
}

// 渲染关联工单
function renderRelatedWorkOrder(workOrder) {
    const container = document.getElementById('workOrderContent');
    if (!workOrder) {
        container.innerHTML = '<div class="no-data">暂无关联工单</div>';
        return;
    }

    container.innerHTML = `
        <div class="relation-item">
            <div class="relation-label">工单ID</div>
            <div class="relation-value">
                <a href="#" class="relation-link">${workOrder.id}</a>
            </div>
        </div>
        <div class="relation-item">
            <div class="relation-label">工单类型</div>
            <div class="relation-value">${workOrder.type}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">工单状态</div>
            <div class="relation-value">${workOrder.status}</div>
        </div>
        <div class="relation-item">
            <div class="relation-label">关联说明</div>
            <div class="relation-value">${workOrder.desc}</div>
        </div>
    `;
}

// 切换 Tab
function switchTab(tabName) {
    // 切换 Tab 按钮状态
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // 切换面板显示
    document.querySelectorAll('.detail-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    const panelMap = {
        'basic': 'basicPanel',
        'operation': 'operationPanel',
        'result': 'resultPanel',
        'relation': 'relationPanel'
    };

    document.getElementById(panelMap[tabName]).classList.add('active');
}

// 关闭详情弹窗
function closeDetailModal() {
    document.getElementById('logDetailModal').classList.remove('active');
}
