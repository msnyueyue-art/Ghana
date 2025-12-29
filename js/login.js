/**
 * EMS管理系统 - 登录页面JavaScript
 * 实现登录表单验证和提交逻辑
 */

// ==================== DOM元素引用 ====================
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberMeCheckbox = document.getElementById('rememberMe');
const togglePasswordBtn = document.getElementById('togglePassword');
const btnLogin = document.getElementById('btnLogin');
const errorMessage = document.getElementById('errorMessage');
const languageToggle = document.getElementById('languageToggle');
const languageText = document.getElementById('languageText');

// ==================== 语言状态 ====================
let currentLanguage = 'en'; // 默认英文

// ==================== 工具函数 ====================

/**
 * 显示错误提示信息
 * @param {string} message - 错误信息
 */
function showError(message) {
    const errorText = errorMessage.querySelector('.error-text');
    errorText.textContent = message;
    errorMessage.style.display = 'flex';

    // 3秒后自动隐藏
    setTimeout(() => {
        hideError();
    }, 3000);
}

/**
 * 隐藏错误提示信息
 */
function hideError() {
    errorMessage.style.display = 'none';
}

/**
 * 显示加载状态
 */
function showLoading() {
    const btnText = btnLogin.querySelector('.btn-text');
    const btnLoading = btnLogin.querySelector('.btn-loading');

    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    btnLogin.disabled = true;
}

/**
 * 隐藏加载状态
 */
function hideLoading() {
    const btnText = btnLogin.querySelector('.btn-text');
    const btnLoading = btnLogin.querySelector('.btn-loading');

    btnText.style.display = 'inline';
    btnLoading.style.display = 'none';
    btnLogin.disabled = false;
}

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * 验证密码强度（至少6位）
 * @param {string} password - 密码
 * @returns {boolean} 是否有效
 */
function validatePassword(password) {
    return password.length >= 6;
}

/**
 * 存储登录凭证到localStorage（记住我功能）
 * @param {string} email - 邮箱地址
 */
function saveCredentials(email) {
    if (rememberMeCheckbox.checked) {
        localStorage.setItem('rememberedEmail', email);
        localStorage.setItem('rememberMe', 'true');
    } else {
        localStorage.removeItem('rememberedEmail');
        localStorage.removeItem('rememberMe');
    }
}

/**
 * 从localStorage加载已保存的凭证
 */
function loadSavedCredentials() {
    const savedEmail = localStorage.getItem('rememberedEmail');
    const rememberMe = localStorage.getItem('rememberMe');

    if (rememberMe === 'true' && savedEmail) {
        emailInput.value = savedEmail;
        rememberMeCheckbox.checked = true;
    }
}

/**
 * 模拟登录验证（实际项目中应调用后端API）
 * @param {string} email - 邮箱地址
 * @param {string} password - 密码
 * @returns {Promise<Object>} 登录结果
 */
async function authenticateUser(email, password) {
    // 模拟API调用延迟
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // 演示用的测试账户
            const testAccounts = [
                { email: 'admin@alwayscontrol.com', password: 'admin123' },
                { email: 'demo@alwayscontrol.com', password: 'demo123' },
                { email: 'test@test.com', password: 'test123' }
            ];

            const user = testAccounts.find(
                account => account.email === email && account.password === password
            );

            if (user) {
                resolve({
                    success: true,
                    message: '登录成功',
                    user: {
                        email: user.email,
                        name: user.email.split('@')[0],
                        role: email.includes('admin') ? 'admin' : 'user'
                    }
                });
            } else {
                reject({
                    success: false,
                    message: '邮箱或密码错误，请重试'
                });
            }
        }, 1500); // 模拟网络延迟
    });
}

/**
 * 存储用户会话信息
 * @param {Object} user - 用户信息
 */
function saveUserSession(user) {
    // 存储用户信息到sessionStorage
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('userInfo', JSON.stringify(user));
    sessionStorage.setItem('loginTime', new Date().toISOString());
}

/**
 * 跳转到仪表盘页面
 */
function redirectToDashboard() {
    // 平滑过渡动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';

    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 300);
}

/**
 * 切换语言
 */
function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'zh' : 'en';

    // 保存语言选择到localStorage
    localStorage.setItem('language', currentLanguage);

    // 更新按钮文本
    languageText.textContent = currentLanguage === 'en' ? '中文' : 'English';

    // 更新页面语言属性
    document.documentElement.lang = currentLanguage === 'en' ? 'en' : 'zh-CN';

    // 更新页面标题
    document.title = currentLanguage === 'en'
        ? 'EMS Management System - Login'
        : 'EMS管理系统 - 登录';

    // 更新所有带有data-en和data-zh属性的元素
    updatePageLanguage();
}

/**
 * 更新页面中所有可翻译元素
 */
function updatePageLanguage() {
    const elements = document.querySelectorAll('[data-en][data-zh]');

    elements.forEach(element => {
        const text = currentLanguage === 'en'
            ? element.getAttribute('data-en')
            : element.getAttribute('data-zh');

        if (text) {
            element.textContent = text;
        }
    });

    // 更新输入框的placeholder
    const inputs = document.querySelectorAll('input[data-placeholder-en][data-placeholder-zh]');
    inputs.forEach(input => {
        const placeholder = currentLanguage === 'en'
            ? input.getAttribute('data-placeholder-en')
            : input.getAttribute('data-placeholder-zh');

        if (placeholder) {
            input.placeholder = placeholder;
        }
    });
}

/**
 * 加载保存的语言设置
 */
function loadLanguagePreference() {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && savedLanguage !== currentLanguage) {
        currentLanguage = savedLanguage;
        languageText.textContent = currentLanguage === 'en' ? '中文' : 'English';
        updatePageLanguage();
    }
}

// ==================== 事件处理 ====================

/**
 * 表单提交处理（无验证，直接跳转）
 */
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 隐藏之前的错误信息
    hideError();

    // 获取表单数据
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // 显示加载状态
    showLoading();

    // 模拟短暂延迟后直接跳转
    setTimeout(() => {
        // 创建用户会话信息
        const user = {
            email: email || 'user@example.com',
            name: email ? email.split('@')[0] : 'user',
            role: 'user'
        };

        // 保存登录凭证（如果勾选了记住我）
        saveCredentials(email);

        // 保存用户会话信息
        saveUserSession(user);

        // 跳转到仪表盘
        redirectToDashboard();
    }, 800);
});

/**
 * 密码显示/隐藏切换
 */
togglePasswordBtn.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type');
    const eyeIcon = togglePasswordBtn.querySelector('.eye-icon');

    if (type === 'password') {
        passwordInput.setAttribute('type', 'text');
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        `;
    } else {
        passwordInput.setAttribute('type', 'password');
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        `;
    }
});

/**
 * 输入框焦点处理 - 隐藏错误提示
 */
emailInput.addEventListener('focus', hideError);
passwordInput.addEventListener('focus', hideError);

/**
 * 语言切换按钮点击事件
 */
languageToggle.addEventListener('click', toggleLanguage);

/**
 * 键盘事件处理 - Enter键提交
 */
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !btnLogin.disabled) {
        loginForm.dispatchEvent(new Event('submit'));
    }
});

// ==================== 页面初始化 ====================

/**
 * 初始化页面
 */
function initLoginPage() {
    // 加载语言偏好
    loadLanguagePreference();

    // 加载已保存的凭证
    loadSavedCredentials();

    // 检查是否已登录
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        // 如果已登录，直接跳转到仪表盘
        redirectToDashboard();
        return;
    }

    // 设置焦点到邮箱输入框
    if (!emailInput.value) {
        emailInput.focus();
    } else {
        passwordInput.focus();
    }

    // 打印提示信息到控制台
    console.log('%c🌍 EMS Management System', 'color: #64b5f6; font-size: 16px; font-weight: bold;');
    console.log('%c点击登录按钮即可进入系统，无需验证 | Click login button to enter, no validation required', 'color: #00875a; font-size: 14px;');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initLoginPage);
