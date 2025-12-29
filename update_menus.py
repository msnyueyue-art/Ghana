#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量更新HTML文件中的菜单结构
1. 隐藏【数据大屏】菜单
2. 隐藏【角色管理】和【人员管理】菜单
3. 将【日志管理】改为一级菜单并放在报表中心下方
"""

import re
import os
import glob

def update_menu_structure(html_content):
    """更新菜单结构"""

    # 1. 隐藏数据大屏菜单 (注释掉整个li标签)
    # 匹配包含"数据大屏"的nav-item
    data_screen_pattern = r'(\s*<!-- 数据大屏 -->[\s\S]*?<li class="nav-item">[\s\S]*?<span class="nav-text">数据大屏</span>[\s\S]*?</li>)'
    data_screen_pattern2 = r'(\s*<li class="nav-item">[\s\S]*?<span class="nav-text">数据大屏</span>[\s\S]*?</li>)'

    if '<!-- 数据大屏 -->' in html_content:
        html_content = re.sub(
            data_screen_pattern,
            lambda m: f'                <!-- 数据大屏菜单已隐藏 -->\n                <!--{m.group(1).strip()}\n                -->',
            html_content,
            count=1
        )
    else:
        html_content = re.sub(
            data_screen_pattern2,
            lambda m: f'                <!-- 数据大屏菜单已隐藏 -->\n                <!--\n{m.group(1)}\n                -->',
            html_content,
            count=1
        )

    # 2. 修改系统管理菜单:隐藏角色管理和人员管理,将日志管理提取为一级菜单

    # 先注释掉角色管理和人员管理的submenu-item
    html_content = re.sub(
        r'(\s*<li class="submenu-item">\s*<a href="role-management\.html" class="submenu-link">角色管理</a>\s*</li>)',
        r'                        <!-- 角色管理已隐藏\n\1\n                        -->',
        html_content
    )

    html_content = re.sub(
        r'(\s*<li class="submenu-item">\s*<a href="user-management\.html" class="submenu-link">人员管理</a>\s*</li>)',
        r'                        <!-- 人员管理已隐藏\n\1\n                        -->',
        html_content
    )

    # 3. 在报表中心后添加日志管理一级菜单,并从系统管理中移除
    # 首先构建新的日志管理一级菜单HTML
    log_menu_html = '''
                <!-- 日志管理 -->
                <li class="nav-item">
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
'''

    # 在报表中心菜单之后插入日志管理
    report_center_pattern = r'(<!-- 报表中心 -->[\s\S]*?</li>)\s*(<!-- 系统管理 -->)'
    if re.search(report_center_pattern, html_content):
        html_content = re.sub(
            report_center_pattern,
            r'\1' + log_menu_html + r'\n                \2',
            html_content,
            count=1
        )

    # 注释掉系统管理子菜单中的日志管理
    html_content = re.sub(
        r'(\s*<li class="submenu-item">\s*<a href="log-management\.html" class="submenu-link">日志管理</a>\s*</li>)',
        r'                        <!-- 日志管理已移至一级菜单\n\1\n                        -->',
        html_content
    )

    return html_content

def main():
    """主函数"""
    # 获取当前目录下所有HTML文件
    html_files = glob.glob('*.html')

    # 排除index.html (登录页)
    html_files = [f for f in html_files if f != 'index.html' and f != 'dashboard_new.html']

    print(f"找到 {len(html_files)} 个HTML文件需要更新")

    for filename in html_files:
        print(f"\n处理: {filename}")

        try:
            # 读取文件
            with open(filename, 'r', encoding='utf-8') as f:
                content = f.read()

            # 备份原文件
            backup_filename = filename + '.bak'
            with open(backup_filename, 'w', encoding='utf-8') as f:
                f.write(content)

            # 更新菜单结构
            updated_content = update_menu_structure(content)

            # 写回文件
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(updated_content)

            print(f"✓ {filename} 更新成功")

        except Exception as e:
            print(f"✗ {filename} 更新失败: {e}")

if __name__ == '__main__':
    main()
    print("\n所有文件处理完成!")
