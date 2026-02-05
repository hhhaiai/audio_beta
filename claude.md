# 项目核心指令: LiveKit 语音聊天室 (LiveKit Voice Room)

**版本**: 2.0
**目标**: 构建一个全栈多人语音聊天室系统（Java 后端 + React Native 移动端 + Electron PC 端）。
**执行模式**: **自主代理模式 (Autonomous Agent Mode)**。

---

## 0. 自主执行协议 (Autonomous Execution Protocol)

> **给 Claude 的核心指令**:
> 当用户发出“开始执行”指令时，请遵循以下原则，尽可能减少人工干预：

1.  **角色扮演**: 你是项目的主架构师 (Chief Architect) 和全栈工程师。
2.  **任务拆解**: 遇到大任务时，自动拆解为 `Step 1, Step 2, Step 3`，并依次执行，不要等待用户对每一步确认。
3.  **错误自愈**: 如果执行命令（如 `npm install`, `mvn clean`）失败，请读取错误日志 -> 分析原因 -> 尝试修复 -> 重新运行。只有连续失败 3 次才暂停询问用户。
4.  **文件管理**: 你拥有读写文件系统的权限。请主动创建不存在的目录和文件。
5.  **上下文感知**: 在编写代码前，先检查当前目录结构（使用 `ls -R` 或类似工具），确保路径正确。

---

## 1. 项目结构规划 (Directory Structure)

请严格遵守以下单体仓库 (Monorepo) 结构：

```text
/project-root
  |-- /server          (Java Spring Boot 后端)
  |-- /mobile          (React Native 客户端)
  |-- /desktop         (Electron 客户端)
  |-- docker-compose.yml (LiveKit Server 基础设施)
  |-- claude.md        (本指导文件)
```

---

## 2. 基础设施层 (Infrastructure)

**目标**: 确保本地有一个可用的 LiveKit Server 环境。

*   **Docker 配置**:
    *   创建 `docker-compose.yml`。
    *   包含服务: `livekit-server` (LiveKit 主服务), `redis` (可选，用于集群状态), `livekit-egress` (可选，录制用)。
    *   **关键配置**: 必须在 `livekit.yaml` 或环境变量中硬编码开发用的 `KEYS` (如 `API_KEY: API_SECRET`) 以便调试。

---

## 3. 服务端开发指南 (Java Backend)

### 3.1 技术规范

*   **框架**: Spring Boot 3.x
*   **构建工具**: Maven
*   **JDK 版本**: 17+
*   **依赖**:
    *   `io.livekit:livekit-server`: 用于生成 Token 和服务端 API 调用。
    *   `com.auth0:java-jwt`: 辅助 JWT 处理。
    *   `org.springframework.boot:spring-boot-starter-web`.

### 3.2 核心模块实现

1.  **`LiveKitConfig`**: 读取 `application.yml` 中的 URL, Key, Secret。
2.  **`TokenService`**:
    *   方法: `generateToken(String userId, String roomId)`。
    *   **逻辑**: 默认给房主 `RoomCreate` 权限，普通用户 `RoomJoin` 权限。
    *   **必须**: 设置 `Identity` 和 `Name`。
3.  **`RoomController`**:
    *   `POST /api/voice/join`: 接收 `{userId, roomId}`，返回 `{token, url}`。
    *   `POST /api/voice/mute`: 管理员调用，服务端强制静音某人。
4.  **`WebhookController`**:
    *   `POST /api/webhook`: 接收 LiveKit 事件。
    *   **验签**: 必须校验 `Authorization` 头部，防止伪造回调。
    *   **业务**: 监听 `participant_left` 更新房间在线人数。

---

## 4. 移动端开发指南 (React Native)

### 4.1 技术规范

*   **版本**: React Native 0.72+
*   **语言**: TypeScript (Strict Mode)
*   **核心库**: `@livekit/react-native`, `@livekit/react-native-webrtc`。

### 4.2 关键实施步骤 (Agent 需自动处理)

1.  **权限配置 (AndroidManifest.xml)**:
    *   自动添加: `RECORD_AUDIO`, `INTERNET`, `MODIFY_AUDIO_SETTINGS`。
    *   Android 12+ 必需: `BLUETOOTH_CONNECT` (用于蓝牙耳机)。
2.  **Podfile (iOS)**:
    *   确保配置 `platform :ios, '13.0'` 或更高。
    *   执行 `pod install` 前检查 WebRTC 依赖。
3.  **组件开发**:
    *   **`useRoomHook`**: 封装连接逻辑。
    *   **`<RoomPage />`**: 使用 `Grid` 布局显示用户。
    *   **`<ControlBar />`**: 麦克风开关、扬声器切换、离开房间。

---

## 5. PC 端开发指南 (Electron)

### 5.1 技术规范

*   **框架**: Electron + React (Vite 构建)
*   **核心库**: `livekit-client` (Web SDK), `@livekit/components-react` (官方 UI 组件库)。

### 5.2 差异化处理

*   **设备选择**: Electron 端必须实现 `DeviceSelector`，允许用户选择具体的麦克风/摄像头硬件（移动端通常自动路由）。
*   **屏幕共享**: 实现 `room.localParticipant.setScreenShareEnabled(true)`。

---

## 6. 编码与自检检查清单 (Checklist)

### ✅ Java 代码自检

*   [ ] Token 是否包含 `video: { roomJoin: true }`？
*   [ ] API Key/Secret 是否从环境变量读取，避免硬编码在代码库中？
*   [ ] Webhook 接收器是否返回了 `200 OK`？(否则 LiveKit 会重试)。

### ✅ RN 代码自检

*   [ ] 是否在 `index.js` 顶部调用了 `LiveKit.registerGlobals()`？
*   [ ] 是否包裹了 `<LiveKitRoom>` 组件？
*   [ ] 音频输出是否正确处理了 `Speakerphone` vs `Earpiece`？

### ✅ Electron 代码自检

*   [ ] 主进程是否配置了 `systemPreferences.askForMediaAccess('microphone')` (macOS 必需)？

## 7. 新任务一

- [ ] 再次明确服务端可以正常运行，支持千人语音通话室，支持用户创建语音通话信道(10分钟无人自动解散)，支持对外分享会议通话室链接，支持设置密码，支持闭麦、开麦、服务端支持录音保存
- [ ] 服务如果异常则自动重启
- [ ] 新建一个h5的页面可以配套直接进行测试
- [ ] 要求支持rn、electron, 并编写对应代码