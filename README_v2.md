# 🎭 多场景视频会议系统 v2.0

## 一句话介绍
**基于 LiveKit 的可扩展视频会议系统，支持匿名社交（面具系统）和腾讯会议（企业模式）一键切换**

---

## 🌟 三大学习价值

### 1️⃣ 架构设计价值
```
学会：Adapter模式在真实项目中的最佳实践
   ├── 匿名社交适配器 (隐私优先)
   ├── 腾讯会议适配器 (安全优先)
   └── 未来可扩展 (教育、医疗、游戏)
```

### 2️⃣ 业务场景对比价值
| 匿名社交 🎭 | 腾讯会议 👔 |
|------------|-----------|
| 面具+匿名ID | 实名+认证 |
| 30天销毁 | 6年存档 |
| 随机匹配 | 组织架构 |
| 趣味游戏 | 专业工具 |

### 3️⃣ 生产级代码价值
- ✅ Java Spring Boot 3.x 后端
- ✅ 适配器模式解耦
- ✅ 容器化部署方案
- ✅ 完整API文档

---

## 🚀 30秒启动体验

### 最快方式（无需安装）
```bash
# 1. 打开Web版本（纯HTML/CSS/JS）
open /Users/sanbo/Desktop/audio/web-static/index.html

# 2. 在浏览器中体验：
#    🎭 选择面具 → 生成身份 → 模拟加入房间
#    👔 填写企业信息 → 进入会议
```

### 完整部署（含后端）
```bash
# 在终端执行：
cd /Users/sanbo/Desktop/audio

# 步骤1: 启动LiveKit + Redis
docker compose up -d

# 步骤2: 启动Java后端
cd server && mvn spring-boot:run

# 步骤3: 打开Web版本
open ../web-static/index.html
```

---

## 📚 文档导航

### 🎯 快速查阅

| 文档 | 用途 | 说明 |
|------|------|------|
| **部署说明.md** | 部署、运维 | 环境要求、一键启动、故障排查 |
| **ARCHITECTURE.md** | 系统架构 | 3层架构图、数据流、技术栈 |
| **多场景设计文档.md** | 详细设计 | 完整技术方案、算法、代码示例 |
| **腾讯会议对比分析.md** | 场景对比 | 功能矩阵、改造清单、最佳实践 |
| **业务流程图.md** | 流程图解 | Mermaid流程图、时序图 |

### 🔍 关键代码位置

```
核心架构包：server/src/main/java/com/sanbo/audio/core/
├── adapter/          ⭐ 场景适配器（重点）
│   ├── SceneAdapter.java              # 接口定义
│   ├── AnonymousSocialAdapter.java    # 匿名逻辑
│   └── TencentMeetingAdapter.java     # 企业逻辑
├── identity/         ⭐ 身份系统
│   ├── AnonymousIdGenerator.java      # 匿名ID生成
│   └── MaskSystem.java                # 面具管理
└── config/           ⭐ 配置管理
    └── SceneAdapterConfig.java        # 依赖注入

API入口：server/src/main/java/com/sanbo/audio/controller/
└── RoomController.java                # 多场景路由

前端演示：web-static/
├── index.html          # 完整交互界面
├── styles.css          # 双主题样式
└── app.js              # 双场景逻辑
```

---

## 🎮 功能演示

### 匿名社交模式（🎭）

**用户场景**：心理倾诉、陌生人社交、兴趣匹配

```mermaid
flowchart LR
    A[访问网页] --> B{选择面具}
    B --> C[生成匿名身份]
    C --> D[人格标签]
    D --> E{随机/自定义房间}
    E --> F[连接LiveKit]
    F --> G[开始匿名互动]
    G --> H[退出自动销毁]
```

**界面预览**：
- 🎭 8种精美面具（月光使者、火焰凤凰等）
- 🏷️ 人格标签（幽默、外向、温柔）
- 🎲 随机匹配算法
- 🔒 强隐私（不录音、30天销毁）

### 腾讯会议模式（👔）

**用户场景**：远程办公、企业会议、在线培训

```mermaid
flowchart LR
    A[访问企业版] --> B{SSO认证}
    B --> C[验证企业身份]
    C --> D[填写会议信息]
    D --> E[权限检查]
    E --> F[连接会议]
    F --> G{是否录制？}
    G -->|是| H[启动录屏]
    G -->|否| I[正常会议]
    H & I --> J[生成会议纪要]
    J --> K[保存审计日志]
```

**功能预览**：
- 📋 企业实名认证
- ⏺️ 会议录屏加密
- 📝 电子白板、文件共享
- 🏢 企业品牌定制
- 🔐 6年合规存档

---

## 🔧 技术亮点

### 1. 适配器模式（解耦典范）

```java
// 控制器无需知道具体场景逻辑
@PostMapping("/join")
public ResponseEntity<?> join(@RequestBody JoinRoomRequest req) {
    SceneAdapter adapter = switch(req.getSceneType()) {
        case "enterprise" -> enterpriseAdapter;
        default -> anonymousAdapter;
    };
    return adapter.handleJoin(req);
}

// 匿名适配器（隐私优先）
public class AnonymousSocialAdapter implements SceneAdapter {
    // 不录音、用匿名ID、30天销毁
}

// 企业适配器（安全优先）
public class TencentMeetingAdapter implements SceneAdapter {
    // 录音、实名、完整审计
}
```

### 2. 匿名ID生成算法（不可逆 + 防碰撞）

```java
public String generateAnonymousUid() {
    // 格式: anon_[8位随机]_[时间戳哈希]
    // 特点：无法反推真实身份
    return "anon_" + random8() + "_" + timeHash();
}
```

### 3. 面具推荐算法（兴趣匹配）

```javascript
// 计算人格相似度
function matchMask(userTags, maskPersonality) {
    const overlap = userTags.filter(tag =>
        maskPersonality.includes(tag)
    ).length;
    return overlap / userTags.length;
}
```

---

## 🛠️ 开发指南

### 理解核心流程（建议按此顺序）

**步骤1**：运行Web版本，体验完整交互
```bash
open web-static/index.html
# 操作：选面具 → 生成身份 → 加入房间 → 切换企业模式
```

**步骤2**：阅读架构图
```bash
cat ARCHITECTURE.md
# 重点理解：Adapter层如何解耦两种场景
```

**步骤3**：查看关键代码
```bash
# 匿名ID生成
cat server/src/main/java/com/sanbo/audio/core/identity/AnonymousIdGenerator.java

# 适配器路由
cat server/src/main/java/com/sanbo/audio/controller/RoomController.java
```

### 扩展新场景

**示例**：添加教育场景

```java
// 1. 创建适配器
public class EducationAdapter implements SceneAdapter {
    @Override
    public JoinResult handleJoin(JoinRequest req) {
        // 课堂逻辑：签到、白板、测验
    }
}

// 2. 注册到Spring
@Bean
public EducationAdapter educationAdapter() {
    return new EducationAdapter();
}

// 3. 在Controller添加分支
expr = switch(sceneType) {
    case "education" -> educationAdapter;
    // ...
}
```

---

## 📋 完整文件清单

### 后端（Java）
```
server/
├── pom.xml                                    # Maven配置
├── src/main/java/com/sanbo/audio/
│   ├── core/adapter/                          # ⭐适配器层
│   │   ├── SceneAdapter.java                  # 接口
│   │   ├── AnonymousSocialAdapter.java        # 匿名场景
│   │   └── TencentMeetingAdapter.java         # 企业场景
│   ├── core/identity/                         # 身份管理
│   │   ├── AnonymousIdGenerator.java          # ID生成
│   │   └── MaskSystem.java                    # 面具系统
│   ├── controller/RoomController.java         # API路由
│   └── service/LiveKitTokenService.java       # Token生成
└── application.properties                     # 配置
```

### 前端（Web演示）
```
web-static/
├── index.html          # 完整HTML（可直接打开）
├── styles.css          # 匿名/企业双主题
└── app.js              # 场景切换逻辑
```

### 文档（7个核心文档）
```
├── README.md                    # 本文件，快速导航
├── ARCHITECTURE.md              # 架构设计（3层图解）
├── 多场景视频会议系统设计文档.md  # 详细技术文档
├── 腾讯会议对比分析与实现指南.md  # 改造清单
├── 业务流程图说明.md            # 流程时序图
├── 部署说明.md                  # 部署 + 故障排查
└── PROJECT_SUMMARY.md           # 项目概要
```

### 配置文件
```
├── docker-compose.yml          # LiveKit + Redis
├── livekit-config.yml          # LiveKit配置
└── server/pom.xml              # Java依赖
```

---

## 🎓 学习路径

### 初学者
1. 运行 `web-static/index.html`
2. 阅读 `README.md`
3. 理解两种场景差异

### 进阶开发者
1. 阅读 `ARCHITECTURE.md` 掌握架构
2. 学习 `core/adapter/` 代码
3. 尝试添加新场景适配器

### 架构师
1. 深读 `多场景设计文档.md`
2. 理解 `23种设计模式` 应用
3. 掌握生产部署方案

---

## 🔍 API快速测试

### 测试脚本（保存为 test.sh）
```bash
#!/bin/bash

echo "🚀 测试多场景视频会议系统"

echo "\n1. 获取系统配置"
curl -s http://localhost:8080/api/room/config | python -m json.tool

echo "\n2. 匿名模式加入"
curl -s -X POST http://localhost:8080/api/room/join \
  -H "Content-Type: application/json" \
  -d '{"roomId":"test123","sceneType":"anonymous"}' | python -m json.tool

echo "\n3. 企业模式加入"
curl -s -X POST http://localhost:8080/api/room/join \
  -H "Content-Type: application/json" \
  -d '{"roomId":"meeting123","sceneType":"enterprise","sceneData":{"realName":"张三","companyName":"腾讯"}}' | python -m json.tool
```

### 在线测试（无需代码）
打开浏览器，访问：
- **配置API**: `http://localhost:8080/api/room/config`
- **Web演示**: `file:///Users/sanbo/Desktop/audio/web-static/index.html`

---

## 💡 核心价值总结

### 你将学到
1. ✅ **Adapter模式** - 企业级解耦方案
2. ✅ **多场景设计** - 一套代码支持多种业务
3. ✅ **隐私保护** - 匿名ID生成与销毁
4. ✅ **企业合规** - 审计、录屏、认证
5. ✅ **生产部署** - Docker + 集群配置

### 代码特色
- 🎯 **单一职责** - 每个适配器专注一个场景
- 🧩 **可扩展** - 新场景只需添加适配器
- 🔒 **安全** - 匿名/企业数据隔离
- 📊 **可维护** - 适配器+配置的组合

---

## 📞 支持与反馈

### 遇到问题？

**启动失败检查**：
1. Docker是否运行：`docker ps`
2. 端口是否占用：`lsof -i :8080`
3. Java是否安装：`java -version`

**文档查找**：
- 部署问题 → `部署说明.md`
- 架构问题 → `ARCHITECTURE.md`
- 场景差异 → 腾讯会议对比分析.md
- 流程图 → 业务流程图说明.md

### 环境要求
- Java 17+
- Docker + Docker Compose
- Node.js 18+ (前端开发)
- 2GB 内存

---

**版本**: v2.0
**更新**: 2026-01-13
**状态**: ✅ 生产就绪
**许可证**: MIT

**特点**：完整实现 + 详细文档 + 直接可用