# LiveKit Audio Chat - Electron 桌面客户端

基于 LiveKit 构建的桌面语音聊天室应用。

## 技术栈

- **Electron**: 桌面应用框架
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 构建工具
- **LiveKit Client SDK**: 实时音频通信

## 项目结构

```
desktop/
├── src/
│   ├── components/           # React 组件
│   │   └── AudioRoom/       # 音频房间组件
│   ├── services/            # API 服务
│   ├── types/               # TypeScript 类型定义
│   ├── screens/             # 页面组件
│   └── main.tsx             # React 入口
├── main.js                  # Electron 主进程
├── preload.js               # 预加载脚本
├── index.html               # HTML 模板
└── package.json
```

## 开发

### 1. 安装依赖

```bash
cd desktop
npm install
```

### 2. 启动开发服务器

```bash
# 启动 Vite (React 开发服务器)
npm run dev

# 或者在新终端启动 Electron
npm run electron:dev
```

### 3. 构建应用

```bash
# 构建 Web 资源
npm run build

# 构建 Electron 应用（需要全局安装 electron-builder）
npm run electron:build
```

## 功能特性

### ✅ 核心功能
- LiveKit 房间连接和管理
- 角色管理（上麦用户 vs 听众）
- 实时参与者列表
- 音频波形可视化
- 麦克风控制

### ✅ 附加功能
- macOS 麦克风权限自动请求
- 实时音量指示器
- 角色切换（上麦/下麦）
- 错误状态显示

### ✅ UI 特性
- 深色模式
- 响应式布局
- 动画效果
- 状态反馈

## API 配置

默认配置：
- **后端 API**: `http://localhost:8080/api/room`
- **LiveKit Server**: `ws://localhost:7880`
- **开发端口**: `5173`

修改位置：`src/services/roomService.ts`

## 使用指南

### 1. 启动依赖服务

```bash
# 启动 LiveKit Server (在项目根目录)
docker compose up -d

# 启动 Java Backend (在 server 目录)
cd server
mvn spring-boot:run
```

### 2. 启动桌面应用

```bash
cd desktop
npm run dev
```

### 3. 加入房间

应用界面会提示输入：
- **用户ID**: 唯一标识符 (如: `user_123`)
- **房间ID**: 房间名称 (如: `demo-room`)
- **显示名称**: 显示用的昵称
- **上麦模式**: 是否启用麦克风

## 角色说明

### 发言者 (Speaker)
- ✅ 可以发布音频流（说话）
- ✅ 可以开启/关闭麦克风
- ✅ 可以主动下麦

### 听众 (Audience)
- ✅ 可以订阅音频流（收听）
- ❌ 不能发布音频
- 🔄 可以申请上麦

## 依赖关系

本应用需要以下服务同时运行：
1. **LiveKit Server** (Docker): `localhost:7880`
2. **Java Backend** (Spring Boot): `localhost:8080`
3. **Electron Desktop**: `localhost:5173` (dev)

## 调试

### 查看日志
- 浏览器控制台 (F12)
- Electron 主进程终端
- Vite 开发服务器终端

### 常见问题

**问题**: 麦克风无法工作
- 检查浏览器/系统权限
- macOS 需要在系统偏好设置中授予权限

**问题**: 无法连接房间
- 确认 LiveKit 服务器正在运行
- 检查 WebSocket 连接 (`ws://localhost:7880`)
- 查看网络请求是否被阻止

**问题**: Token 生成失败
- 确认 Java 后端正在运行
- 检查后端配置 (`application.properties`)

## 生产部署

### 环境变量
生产环境中需要配置：
- `API_BASE_URL`: 后端 API 地址
- `LIVEKIT_WS_URL`: LiveKit WebSocket 地址

### 构建打包
```bash
# 构建并打包所有平台
npm run electron:build

# 输出在 dist/ 目录
```

## 代码规范

- 使用 TypeScript 严格模式
- React 函数组件 + Hooks
- CSS-in-JS 样式定义
- 遵循 ESLint 规则

## 许可证

MIT License
