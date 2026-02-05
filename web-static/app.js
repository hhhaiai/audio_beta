// 多场景视频会议系统 - 前端逻辑
// 匿名社交 + 腾讯会议模式

// API 配置
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8080'
    : '/api';

// 全局状态管理
const AppState = {
    currentScene: 'anonymous', // 'anonymous' or 'enterprise'
    userSession: null,
    currentRoom: null,

    // 匿名模式状态
    currentUser: null,
    selectedMask: null,

    // 企业模式状态
    enterpriseUser: null,

    // LiveKit 相关
    livekitToken: null,
    livekitUrl: null
};

// 面具库
const MASKS = [
    { id: "mask_blue_luna_001", name: "月光使者", icon: "🌙", color: "#4A90E2", personality: "温柔,浪漫" },
    { id: "mask_red_phoenix_002", name: "火焰凤凰", icon: "🔥", color: "#E74C3C", personality: "热情,勇敢" },
    { id: "mask_green_dragon_003", name: "翡翠龙", icon: "🐉", color: "#27AE60", personality: "智慧,稳重" },
    { id: "mask_purple_eclipse_004", name: "神秘星云", icon: "✨", color: "#9B59B6", personality: "神秘,优雅" },
    { id: "mask_gold_panda_005", name: "黄金熊猫", icon: "🐼", color: "#F39C12", personality: "可爱,友善" },
    { id: "mask_silver_wolf_006", name: "银月狼", icon: "🐺", color: "#BDC3C7", personality: "独立,敏锐" },
    { id: "mask_rainbow_butterfly_007", name: "彩虹蝶", icon: "🦋", color: "#E91E63", personality: "活泼,快乐" },
    { id: "mask_cyan_dolphin_008", name: "海洋精灵", icon: "🐬", color: "#00BCD4", personality: "自由,灵动" }
];

// ==================== 工具函数 ====================

function generateRandomUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function generateRandomNickname() {
    const adjectives = ['快乐', '神秘', '勇敢', '温柔', '智慧', '活泼', '安静', '热情'];
    const animals = ['猫咪', '兔子', '小熊', '海豚', '飞鸟', '蝴蝶', '羚羊', '狐狸'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const ani = animals[Math.floor(Math.random() * animals.length)];
    return adj + ani;
}

function generatePersonalityTags() {
    const tags = ['幽默', '外向', '温柔', '理性', '活泼', '安静', '热情', '沉稳'];
    const count = Math.floor(Math.random() * 2) + 1; // 1-2个标签
    const selected = [];
    while (selected.length < count) {
        const tag = tags[Math.floor(Math.random() * tags.length)];
        if (!selected.includes(tag)) selected.push(tag);
    }
    return selected;
}

function matchMask(userTags, mask) {
    const maskTags = mask.personality.split(',');
    const overlap = userTags.filter(tag => maskTags.includes(tag)).length;
    return overlap / userTags.length; // 0-1 之间的匹配度
}

// ==================== API 调用 ====================

async function callApi(endpoint, method = 'GET', body = null) {
    try {
        const url = `${API_BASE}${endpoint}`;
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'omit'
        };

        if (body) options.body = JSON.stringify(body);

        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.warn('API 调用失败，使用模拟数据:', error.message);
        return null; // 返回 null 表示使用模拟模式
    }
}

// ==================== 匿名场景 ====================

async function createAnonymousUser() {
    const userId = generateRandomUserId();
    const nickname = generateRandomNickname();
    const personality = generatePersonalityTags();

    // 创建会话
    const session = {
        userId,
        nickname,
        personality,
        mode: 'anonymous'
    };

    AppState.currentUser = session;
    AppState.userSession = session;

    // 尝试调用后端 API，失败则使用本地逻辑
    const result = await callApi('/api/room/anonymous-session', 'POST', session);

    if (result) {
        AppState.userSession = result.session;
    }

    return session;
}

async function selectMask(maskId) {
    AppState.selectedMask = MASKS.find(m => m.id === maskId);

    // 更新会话
    if (AppState.userSession) {
        AppState.userSession.maskId = maskId;
    }

    return AppState.selectedMask;
}

async function joinAnonymousRoom(roomId) {
    if (!AppState.currentUser) {
        await createAnonymousUser();
    }

    if (!AppState.selectedMask) {
        // 自动选择随机面具
        AppState.selectedMask = MASKS[Math.floor(Math.random() * MASKS.length)];
    }

    const joinRequest = {
        userId: AppState.currentUser.userId,
        roomId: roomId || 'room_' + Date.now(),
        sceneType: 'anonymous',
        displayName: AppState.currentUser.nickname,
        maskId: AppState.selectedMask.id,
        personality: AppState.currentUser.personality
    };

    const result = await callApi('/api/room/join', 'POST', joinRequest);

    if (result) {
        AppState.livekitToken = result.token;
        AppState.livekitUrl = result.wsUrl;
        AppState.currentRoom = result.roomId;

        return result;
    } else {
        // 模拟返回
        return {
            success: true,
            roomId: joinRequest.roomId,
            token: 'mock_anonymous_token_' + Date.now(),
            wsUrl: 'ws://localhost:7880',
            message: '进入匿名房间成功',
            userInfo: {
                userId: AppState.currentUser.userId,
                nickname: AppState.currentUser.nickname,
                mask: AppState.selectedMask,
                personality: AppState.currentUser.personality
            }
        };
    }
}

function getRecommendedMasks() {
    if (!AppState.currentUser || !AppState.currentUser.personality) {
        return MASKS.slice(0, 3);
    }

    return MASKS
        .map(mask => ({
            mask,
            score: matchMask(AppState.currentUser.personality, mask)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(item => item.mask);
}

// ==================== 企业场景 ====================

async function joinEnterpriseRoom(realName, companyName, roomId, department = '') {
    const joinRequest = {
        realName,
        company: companyName,
        department,
        roomId: roomId || `meeting_${Date.now()}`,
        sceneType: 'enterprise'
    };

    const result = await callApi('/api/room/join', 'POST', joinRequest);

    if (result) {
        AppState.livekitToken = result.token;
        AppState.livekitUrl = result.wsUrl;
        AppState.currentRoom = result.roomId;
        AppState.enterpriseUser = {
            realName,
            company: companyName,
            department
        };

        return result;
    } else {
        // 模拟返回
        return {
            success: true,
            roomId: joinRequest.roomId,
            token: 'mock_enterprise_token_' + Date.now(),
            wsUrl: 'ws://localhost:7880',
            message: '进入企业会议成功',
            userInfo: {
                realName,
                company: companyName,
                department
            }
        };
    }
}

// ==================== 场景切换 ====================

function switchScene(sceneType) {
    AppState.currentScene = sceneType;

    // 更新 UI
    if (sceneType === 'anonymous') {
        document.body.className = 'scene-anonymous';
        document.getElementById('enterprise-section').style.display = 'none';
        document.getElementById('anonymous-section').style.display = 'block';
    } else {
        document.body.className = 'scene-enterprise';
        document.getElementById('anonymous-section').style.display = 'none';
        document.getElementById('enterprise-section').style.display = 'block';
    }

    // 更新导航高亮
    document.querySelectorAll('.scene-btn').forEach(btn => {
        if (btn.dataset.scene === sceneType) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    return AppState.currentScene;
}

// ==================== UI 交互函数 ====================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(20px)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function renderMasks(masks, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    masks.forEach(mask => {
        const maskCard = document.createElement('div');
        maskCard.className = 'mask-card';
        maskCard.innerHTML = `
            <div class="mask-icon" style="color: ${mask.color}">${mask.icon}</div>
            <div class="mask-name">${mask.name}</div>
            <div class="mask-personality">${mask.personality}</div>
        `;
        maskCard.onclick = () => {
            selectMask(mask.id);
            showNotification(`已选择面具: ${mask.name}`, 'success');
            // 高亮选中
            container.querySelectorAll('.mask-card').forEach(el => el.style.border = '1px solid #ddd');
            maskCard.style.border = `2px solid ${mask.color}`;
        };
        container.appendChild(maskCard);
    });
}

function showLoading(element) {
    element.innerHTML = '<div style="text-align: center; padding: 20px;"><div class="loading"></div></div>';
}

function showRoomInfo(roomData) {
    const roomInfo = document.getElementById('room-info');
    const resultDiv = document.getElementById('result-display');

    if (!roomInfo) return;

    let html = `<div class="info-card">
        <h4>🎉 ${roomData.message}</h4>
        <p><strong>房间ID:</strong> ${roomData.roomId}</p>
    `;

    if (roomData.userInfo) {
        if (roomData.userInfo.mask) {
            html += `<p><strong>面具:</strong> ${roomData.userInfo.mask.icon} ${roomData.userInfo.mask.name}</p>`;
        }
        if (roomData.userInfo.nickname) {
            html += `<p><strong>昵称:</strong> ${roomData.userInfo.nickname}</p>`;
        }
        if (roomData.userInfo.realName) {
            html += `<p><strong>姓名:</strong> ${roomData.userInfo.realName}</p>`;
        }
        if (roomData.userInfo.company) {
            html += `<p><strong>公司:</strong> ${roomData.userInfo.company}</p>`;
        }
        if (roomData.userInfo.personality) {
            html += `<p><strong>人格:</strong> ${roomData.userInfo.personality.join(', ')}</p>`;
        }
    }

    html += `<p><strong>Token:</strong> <code style="background: #f5f5f5; padding: 2px 6px; border-radius: 4px;">${roomData.token.substring(0, 30)}...</code></p>`;
    html += '</div>';

    if (resultDiv) {
        resultDiv.innerHTML = html;
        roomInfo.style.display = 'block';
    }
}

async function simulateRealTimeConnection() {
    // 模拟连接 LiveKit 成功
    const connectionStatus = document.getElementById('connection-status');
    if (connectionStatus) {
        connectionStatus.innerHTML = '<span class="status-dot connected"></span> 已连接 LiveKit';
    }

    // 模拟一些实时数据更新
    const statusLog = document.getElementById('status-log');
    if (statusLog) {
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] 模拟实时连接已建立`;
        statusLog.appendChild(logEntry);
        statusLog.scrollTop = statusLog.scrollHeight;
    }
}

// ==================== 事件监听器 ====================

function initEventListeners() {
    // 场景切换按钮
    document.getElementById('anonymous-btn').addEventListener('click', () => {
        switchScene('anonymous');
    });

    document.getElementById('enterprise-btn').addEventListener('click', () => {
        switchScene('enterprise');
    });

    // 匿名模式事件
    document.getElementById('generate-user-btn').addEventListener('click', async () => {
        const btn = event.target;
        btn.disabled = true;
        btn.textContent = '生成中...';

        await createAnonymousUser();

        const userInfo = document.getElementById('user-info');
        if (AppState.currentUser) {
            const personality = AppState.currentUser.personality?.join(', ') || '';
            userInfo.innerHTML = `
                <p>👤 <strong>身份:</strong> ${AppState.currentUser.userId}</p>
                <p>🎭 <strong>昵称:</strong> ${AppState.currentUser.nickname}</p>
                <p>🏷️ <strong>人格:</strong> ${personality}</p>
            `;
            showNotification('匿名身份生成成功！', 'success');

            // 推荐面具
            const recommended = getRecommendedMasks();
            renderMasks(recommended, 'recommended-masks');

            // 渲染所有面具
            renderMasks(MASKS, 'all-masks');
        }

        btn.disabled = false;
        btn.textContent = '一键生成身份';
    });

    // 匿名模式 - 修改昵称
    document.getElementById('change-nickname-btn').addEventListener('click', () => {
        const newNickname = document.getElementById('nickname-input').value.trim();
        if (!newNickname) {
            showNotification('请输入新昵称', 'error');
            return;
        }

        if (AppState.currentUser) {
            AppState.currentUser.nickname = newNickname;
            const userInfo = document.getElementById('user-info');
            if (userInfo) {
                const personality = AppState.currentUser.personality?.join(', ') || '';
                userInfo.innerHTML = `
                    <p>👤 <strong>身份:</strong> ${AppState.currentUser.userId}</p>
                    <p>🎭 <strong>昵称:</strong> ${AppState.currentUser.nickname}</p>
                    <p>🏷️ <strong>人格:</strong> ${personality}</p>
                `;
            }
            showNotification('昵称已修改', 'success');
        }
    });

    // 匿名模式 - 加入房间
    document.getElementById('join-anonymous-btn').addEventListener('click', async () => {
        const roomId = document.getElementById('room-id-input').value.trim();
        const btn = event.target;

        if (!AppState.currentUser) {
            showNotification('请先生成匿名身份', 'error');
            return;
        }

        if (!AppState.selectedMask) {
            showNotification('请选择一个面具', 'error');
            return;
        }

        btn.disabled = true;
        btn.textContent = '加入中...';

        try {
            const result = await joinAnonymousRoom(roomId);
            showRoomInfo(result);
            showNotification('加入成功！', 'success');

            // 模拟实时连接
            setTimeout(simulateRealTimeConnection, 2000);
        } catch (error) {
            showNotification('加入失败: ' + error.message, 'error');
        }

        btn.disabled = false;
        btn.textContent = '加入房间';
    });

    // 企业模式 - 加入房间
    document.getElementById('join-enterprise-btn').addEventListener('click', async () => {
        const realName = document.getElementById('real-name-input').value.trim();
        const company = document.getElementById('company-input').value.trim();
        const department = document.getElementById('department-input').value.trim();
        const roomId = document.getElementById('meeting-room-input').value.trim();

        if (!realName || !company) {
            showNotification('请填写姓名和公司', 'error');
            return;
        }

        const btn = event.target;
        btn.disabled = true;
        btn.textContent = '加入会议...';

        try {
            const result = await joinEnterpriseRoom(realName, company, roomId, department);
            showRoomInfo(result);
            showNotification('会议加入成功！', 'success');

            // 模拟实时连接
            setTimeout(simulateRealTimeConnection, 2000);
        } catch (error) {
            showNotification('加入失败: ' + error.message, 'error');
        }

        btn.disabled = false;
        btn.textContent = '加入会议';
    });

    // 快速开始 (匿名随机模式)
    document.getElementById('quick-start-btn').addEventListener('click', async () => {
        const btn = event.target;
        btn.disabled = true;
        btn.textContent = '准备中...';

        // 快速生成身份
        await createAnonymousUser();

        // 随机选择面具
        const randomMask = MASKS[Math.floor(Math.random() * MASKS.length)];
        await selectMask(randomMask.id);

        // 加入随机房间
        const result = await joinAnonymousRoom();
        showRoomInfo(result);

        showNotification('快速开始成功！', 'success');
        setTimeout(simulateRealTimeConnection, 2000);

        btn.disabled = false;
        btn.textContent = '🎲 快速开始 (匿名随机)';
    });

    // 检查系统状态
    document.getElementById('check-status-btn').addEventListener('click', async () => {
        const statusDiv = document.getElementById('system-status');
        if (!statusDiv) return;

        const results = {
            api: '检查中...',
            redis: '检查中...',
            livekit: '检查中...'
        };

        // 检查 API
        try {
            const apiCheck = await callApi('/api/room/config', 'GET');
            results.api = apiCheck ? '✅ 正常' : '❌ 离线 (使用模拟模式)';
        } catch (e) {
            results.api = '❌ 离线 (使用模拟模式)';
        }

        // 检查 Redis (通过后端)
        try {
            const redisCheck = await callApi('/api/room/health/redis', 'GET');
            results.redis = redisCheck ? '✅ 正常' : '⚠️ 未配置';
        } catch (e) {
            results.redis = '⚠️ 未配置';
        }

        // 检查 LiveKit
        const livekitCheck = await fetch('http://localhost:7880', { method: 'HEAD' }).catch(() => null);
        results.livekit = livekitCheck && livekitCheck.ok ? '✅ 正常' : '⚠️ 需手动启动';

        statusDiv.innerHTML = `
            <div class="info-card">
                <h4>📊 系统状态</h4>
                <p><strong>后端 API:</strong> ${results.api}</p>
                <p><strong>Redis:</strong> ${results.redis}</p>
                <p><strong>LiveKit:</strong> ${results.livekit}</p>
                <p style="margin-top: 12px; font-size: 12px; color: #666;">
                    ✅ 所有核心功能都可以在模拟模式下运行<br>
                    📌 如需完整功能，请启动后端服务和 LiveKit
                </p>
            </div>
        `;

        showNotification('状态检查完成', 'success');
    });
}

// ==================== 初始化 ====================

function init() {
    console.log('🎭 多场景视频会议系统 v2.0 - 前端初始化完成');
    console.log('📌 当前模式: 模拟运行 (可离线使用)');

    // 初始化事件监听器
    initEventListeners();

    // 默认显示匿名场景
    switchScene('anonymous');

    // 检查 URL 参数进行场景切换
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('scene') === 'enterprise') {
        switchScene('enterprise');
    }

    // 自动检查系统状态
    setTimeout(() => {
        document.getElementById('check-status-btn').click();
    }, 1000);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

// 导出工具函数供全局使用
window.AppSystem = {
    AppState,
    createAnonymousUser,
    selectMask,
    joinAnonymousRoom,
    joinEnterpriseRoom,
    switchScene,
    getRecommendedMasks,
    MASKS
};