#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
统一更新所有HTML文件的菜单为7个固定菜单项
"""

import re
import os

# 标准菜单HTML (不包含active类,会根据页面动态添加)
STANDARD_MENU = '''        <nav class="sidebar-nav">
            <ul class="nav-menu">
                <!-- 仪表盘 -->
                <li class="nav-item{dashboard_active}">
                    <a href="dashboard.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="3" y="3" width="7" height="7"/>
                            <rect x="14" y="3" width="7" height="7"/>
                            <rect x="14" y="14" width="7" height="7"/>
                            <rect x="3" y="14" width="7" height="7"/>
                        </svg>
                        <span class="nav-text">仪表盘</span>
                    </a>
                </li>

                <!-- 站点管理 -->
                <li class="nav-item{station_active}">
                    <a href="station-management.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span class="nav-text">站点管理</span>
                    </a>
                </li>

                <!-- 设备管理 -->
                <li class="nav-item{device_active}">
                    <a href="device-management.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                        </svg>
                        <span class="nav-text">设备管理</span>
                    </a>
                </li>

                <!-- 报警管理 -->
                <li class="nav-item{alarm_active}">
                    <a href="alarm-management.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/>
                        </svg>
                        <span class="nav-text">报警管理</span>
                    </a>
                </li>

                <!-- 策略管理 -->
                <li class="nav-item{strategy_active}">
                    <a href="strategy-management.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                            <path d="M2 17l10 5 10-5"/>
                            <path d="M2 12l10 5 10-5"/>
                        </svg>
                        <span class="nav-text">策略管理</span>
                    </a>
                </li>

                <!-- 报表中心 -->
                <li class="nav-item{report_active}">
                    <a href="report-center.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M3 3v18h18"/>
                            <path d="m19 9-5 5-4-4-3 3"/>
                        </svg>
                        <span class="nav-text">报表中心</span>
                    </a>
                </li>

                <!-- 日志管理 -->
                <li class="nav-item{log_active}">
                    <a href="log-management.html" class="nav-link">
                        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="16" y1="13" x2="8" y2="13"/>
                            <line x1="16" y1="17" x2="8" y2="17"/>
                            <polyline points="10 9 9 9 8 9"/>
                        </svg>
                        <span class="nav-text">日志管理</span>
                    </a>
                </li>
            </ul>
        </nav>'''

# 文件到active菜单的映射
FILE_ACTIVE_MAP = {
    'dashboard.html': 'dashboard',
    'station-management.html': 'station',
    'device-management.html': 'device',
    'device-detail.html': 'device',
    'alarm-management.html': 'alarm',
    'strategy-management.html': 'strategy',
    'report-center.html': 'report',
    'log-management.html': 'log',
    'role-management.html': '',  # 无active
    'user-management.html': '',  # 无active
    'distribution-view.html': 'device'  # 属于设备管理相关
}

def update_menu(html_content, active_menu=''):
    """更新菜单结构"""

    # 准备active类
    active_flags = {
        'dashboard_active': ' active' if active_menu == 'dashboard' else '',
        'station_active': ' active' if active_menu == 'station' else '',
        'device_active': ' active' if active_menu == 'device' else '',
        'alarm_active': ' active' if active_menu == 'alarm' else '',
        'strategy_active': ' active' if active_menu == 'strategy' else '',
        'report_active': ' active' if active_menu == 'report' else '',
        'log_active': ' active' if active_menu == 'log' else ''
    }

    # 生成带active的菜单
    menu_html = STANDARD_MENU.format(**active_flags)

    # 匹配并替换整个nav菜单部分
    # 从 <nav class="sidebar-nav"> 到 </nav>
    pattern = r'<nav class="sidebar-nav">.*?</nav>'

    # 使用DOTALL标志使.匹配换行符
    updated_content = re.sub(
        pattern,
        menu_html,
        html_content,
        count=1,
        flags=re.DOTALL
    )

    return updated_content

def main():
    """主函数"""

    # 需要更新的文件列表
    files_to_update = [
        'device-detail.html',
        'distribution-view.html',
        'log-management.html',
        'role-management.html',
        'user-management.html'
    ]

    print(f"准备更新 {len(files_to_update)} 个HTML文件的菜单")

    for filename in files_to_update:
        if not os.path.exists(filename):
            print(f"⚠ 跳过不存在的文件: {filename}")
            continue

        print(f"\n处理: {filename}")

        try:
            # 读取文件
            with open(filename, 'r', encoding='utf-8') as f:
                content = f.read()

            # 备份原文件
            backup_filename = filename + '.menu_bak'
            with open(backup_filename, 'w', encoding='utf-8') as f:
                f.write(content)

            # 获取active菜单
            active_menu = FILE_ACTIVE_MAP.get(filename, '')

            # 更新菜单
            updated_content = update_menu(content, active_menu)

            # 写回文件
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(updated_content)

            print(f"✓ {filename} 更新成功 (active: {active_menu or 'none'})")

        except Exception as e:
            print(f"✗ {filename} 更新失败: {e}")

if __name__ == '__main__':
    main()
    print("\n所有文件处理完成!")
