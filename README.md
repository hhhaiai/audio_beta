# 🎭 多场景视频会议系统

> 一个支持匿名社交和企业会议的**多场景**可扩展视频会议平台

## ✨ 核心特点

### 🎯 双场景支持
- **🎭 匿名面具社交**：带上神秘面具，与陌生人进行匿名语音互动
- **👔 企业会议模式**：专业会议体验，支持实名认证和权限管理

### 🔧 技术亮点
- **适配器模式架构**：轻松扩展新场景
- **一键匿名ID**：无需注册，立即开始
- **虚拟身份系统**：8种个性面具 + 智能匹配
- **JWT即时Token**：无需SDK依赖
- **完整Docker部署**：一键启动所有服务
- **WebRTC实时通信**：基于LiveKit技术栈

### 🚀 生产就绪
- ✅ 容器化部署
- ✅ HTTPS支持
- ✅ 健康检查
- ✅ 日志监控
- ✅ 负载均衡就绪
- ✅ 故障自愈

## 🏗️ 系统架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   用户浏览器      │    │    Nginx        │    │  LiveKit        │
│  (Web Interface) │◄──►│  (Port 80)      │◄──►│  (7880-7882)    │
│                 │    │   反向代理       │    │   实时通信      │
└────────┬────────┘    └────────┬────────┘    └─────────────────┘
         │                      │
         │                      │    ┌─────────────────┐
         │                      │    │   Redis         │
         │                      │    │  (6379)         │
         │                      │    │  会话管理        │
         │                      │    └─────────────────┘
         │                      │
         ▼                      ▼
┌──────────────────────────────────────┐
│        Spring Boot Backend            │
│        (Port 8080)                    │
│                                      │
│  • 多场景适配器 (Adapter Pattern)     │
│  • 实时 Token 生成                    │
│  • 匿名身份/Mask 系统                 │
│  • 企业会议管理                       │
└──────────────────────────────────────┘
```

## 🚀 5分钟快速开始

### 1️⃣ 一键部署
```bash
# 克隆项目
git clone <repository-url> audio-conference
cd audio-conference

# 启动所有服务
docker-compose up -d --build
```

### 2️⃣ 访问系统
- **Web 界面**: http://localhost:80
- **API 测试**: http://localhost:80/api/room/config

### 3️⃣ 选择场景开始使用
- **🎭 匿名社交** → 生成随机昵称 → 选择面具 → 匹配聊天
- **👔 企业会议** → 输入真实姓名 → 加入会议

## 📁 项目结构

```
audio/
├── server/                          # 后端服务
│   ├── src/main/java/com/sanbo/audio/
│   │   ├── core/
│   │   │   ├── adapter/            # 适配器模式
│   │   │   │   ├── SceneAdapter.java
│   │   │   │   ├── AnonymousSocialAdapter.java
│   │   │   │   └── TencentMeetingAdapter.java
│   │   │   └── identity/           # 匿名身份系统
│   │   │       ├── AnonymousIdGenerator.java
│   │   │       └── MaskSystem.java
│   │   ├── controller/             # API控制器
│   │   │   └── RoomController.java
│   │   └── service/                # 业务服务
│   │       └── LiveKitTokenService.java
│   ├── pom.xml                     # Maven配置
│   └── Dockerfile                  # 容器构建
├── web-static/                     # 前端界面
│   ├── index.html                  # 主页面
│   ├── styles.css                  # 样式
│   └── app.js                      # 交互逻辑
├── docker-compose.yml              # Docker编排
├── nginx.conf                      # Nginx配置
├── README.md                       # 说明文档
└── PRODUCTION_DEPLOYMENT.md        # 生产部署指南
```

## 📖 使用指南

### 匿名社交模式
1. 选择 **🎭 匿名面具社交** 场景
2. 系统自动生成随机昵称（如：神秘的章鱼）
3. 选择虚拟面具（可选修改昵称）
4. 点击 **随机匹配** 或 **创建房间**
5. 房间链接分享给好友
6. 戴上面具开始语音交流

### 企业会议模式
1. 选择 **👔 腾讯会议模式** 场景
2. 输入真实姓名和会议号
3. 点击 **加入会议**
4. 授权麦克风权限
5. 开始专业会议

## 🔧 技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| **前端** | HTML/CSS/JS | Web界面 |
| **后端** | Spring Boot 2.7 + Java 17 | 业务逻辑 |
| **实时通信** | LiveKit | WebRTC引擎 |
| **缓存** | Redis | 会话管理 |
| **代理** | Nginx | 反向代理 / 静态文件 |
| **部署** | Docker / Docker Compose | 容器化 |

## 🔍 API 参考

### 基础信息
```
GET /api/room/config
返回系统配置和支持的场景
```

### 加入房间
```json
POST /api/room/join
{
  "roomId": "room123",
  "userId": "user456",
  "displayName": "测试用户",
  "isSpeaker": true,
  "sceneType": "anonymous",
  "sceneData": {
    "personalities": ["幽默", "活泼"]
  }
}
```

**响应示例**：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5...",
  "wsUrl": "ws://localhost:7880",
  "roomId": "room123",
  "userId": "anon_7h3k9d2a_8f4e6c5b",
  "displayId": "🎭 神秘狐狸",
  "isSpeaker": true,
  "sceneType": "anonymous",
  "maskId": "fox",
  "role": "speaker"
}
```

## ⚙️ 配置管理

### 环境变量
编辑 `docker-compose.yml`：
```yaml
services:
  backend:
    environment:
      - LIVEKIT_API_KEY=devkey
      - LIVEKIT_API_SECRET=secret
      - LIVEKIT_WS_URL=ws://livekit:7880
```

### 生产环境配置
参考 [PRODUCTION_DEPLOYMENT.md](PRODUCTION_DEPLOYMENT.md)

## 🔒 安全特性

### 匿名模式安全
- ✅ **不可逆ID**: 单向哈希，无法追踪
- ✅ **虚拟身份**: 面具系统，完全匿名
- ✅ **不录音**: 仅实时传输
- ✅ **端到端加密**: WebRTC标准

### 企业模式安全
- ✅ **实名认证**: 身份验证
- ✅ **权限管理**: 角色分级
- ✅ **审计日志**: 操作记录
- ✅ **数据合规**: GDPR兼容

## 🛠️ 开发指南

### 本地开发
```bash
# 启动依赖服务
docker-compose up -d redis livekit

# 运行后端
cd server
mvn spring-boot:run

# 前端开发
# 直接打开 web-static/index.html
```

### 扩展新场景
1. 创建适配器类实现 `SceneAdapter` 接口
2. 在 `SceneAdapterConfig` 中注册 Bean
3. 修改 `RoomController` 支持新场景类型
4. 前端增加场景选择逻辑

## 📊 服务管理

### 查看状态
```bash
# 所有服务
docker-compose ps

# 预期输出：
# audio-nginx     running   0.0.0.0:80->80/tcp
# audio-backend   running   0.0.0.0:8080->8080/tcp
# audio-livekit   running   0.0.0.0:7880-7882->7880-7882/tcp
# audio-redis     running   0.0.0.0:6379->6379/tcp
```

### 查看日志
```bash
# 所有服务
docker-compose logs -f

# 单个服务
docker-compose logs -f backend
docker-compose logs -f nginx
```

### 停止系统
```bash
docker-compose down
```

## 🐛 故障排除

### Nginx 启动失败
```bash
docker exec audio-nginx nginx -t
docker-compose logs nginx
```

### 后端无法连接
```bash
curl http://localhost:8080/api/room/config
docker-compose logs backend
```

### LiveKit 问题
```bash
docker exec audio-backend curl http://audio-livekit:7880/health
```

## 🎯 生产环境检查清单

部署前请确认：

- [ ] 所有服务正常运行
- [ ] HTTPS 证书已配置
- [ ] LiveKit 使用生产凭证
- [ ] CORS 限制到具体域名
- [ ] 防火墙已配置
- [ ] 日志轮转已启用
- [ ] 监控告警已设置
- [ ] 备份策略已制定

## 📈 性能指标

- **并发支持**: LiveKit 可支持数千人同时在线
- **延迟**: WebRTC P2P 模式下 <100ms
- **部署时间**: Docker 部署 <2 分钟
- **冷启动**: Spring Boot <5 秒

## 🤝 贡献指南

欢迎贡献代码和建议！

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 创建 Pull Request

## 📄 许可证

MIT License - 自由使用，欢迎学习和生产部署

## 🌟 明星特性

✅ **一键部署** - 一条命令启动完整服务
✅ **场景无关** - 架构设计支持无限扩展
✅ **完全匿名** - 无需注册，保护隐私
✅ **生产就绪** - 包含所有运维工具
✅ **文档完善** - 从入门到精通全覆盖

---

**立即开始** 🚀
```bash
docker-compose up -d --build
# 打开 http://localhost:80
```

**详细部署**: 参考 [PRODUCTION_DEPLOYMENT.md](PRODUCTION_DEPLOYMENT.md)

**开发时间**: 2026-01-13
**版本**: 2.0 (生产就绪版)
