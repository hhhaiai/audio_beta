# 🚀 生产环境部署指南

## 概述

这是一个生产就绪的多场景视频会议系统，支持匿名社交和企业会议两种模式。本指南将指导您完成完整的部署流程。

## 🔧 系统架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   用户浏览器      │    │    Nginx        │    │  LiveKit        │
│  (Web Interface) │◄──►│  (80/443)       │◄──►│  (7880-7882)    │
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
│        (localhost:8080)               │
│                                      │
│  • 多场景适配器 (Adapter Pattern)     │
│  • 实时 Token 生成                    │
│  • 匿名身份/Mask 系统                 │
│  • 企业会议管理                       │
└──────────────────────────────────────┘
```

## 📋 环境要求

### 最低配置
- **CPU**: 2 核
- **内存**: 4GB RAM
- **磁盘**: 20GB 可用空间
- **OS**: Linux (Ubuntu 20.04+), macOS, Windows

### 推荐配置
- **CPU**: 4 核
- **内存**: 8GB RAM
- **磁盘**: 50GB SSD
- **带宽**: 100Mbps+

### 软件依赖
- Docker 24.0+
- Docker Compose 2.20+
- Git

## 🚀 快速开始 (5分钟部署)

### 1️⃣ 获取代码
```bash
cd /opt
git clone <repository-url> audio-conference
cd audio-conference
```

### 2️⃣ 部署命令
```bash
# 如需自配置，编辑 docker-compose.yml
# 然后运行：
docker-compose up -d --build
```

### 3️⃣ 验证部署
```bash
# 检查所有服务状态
docker-compose ps

# 预期输出：
# NAME                COMMAND                  SERVICE             STATUS              PORTS
# audio-nginx         "/docker-entrypoint.…"   nginx               running             0.0.0.0:80->80/tcp
# audio-backend       "java -jar app.jar"      backend             running             0.0.0.0:8080->8080/tcp
# audio-livekit       "/usr/local/bin/liv..."  livekit             running             0.0.0.0:7880-7882->7880-7882/tcp
# audio-redis         "redis-server"           redis               running             0.0.0.0:6379->6379/tcp
```

### 4️⃣ 访问系统
- **Web 界面**: http://your-server-ip:80
- **API 测试**: http://your-server-ip:80/api/room/config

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

## 🛠️ 服务管理

### 查看日志
```bash
# 所有服务日志
docker-compose logs -f

# 单个服务日志
docker-compose logs -f nginx
docker-compose logs -f backend
docker-compose logs -f livekit
docker-compose logs -f redis
```

### 重启服务
```bash
# 重启全部
docker-compose restart

# 重启指定服务
docker-compose restart backend
```

### 停止系统
```bash
docker-compose down
```

### 查看资源使用
```bash
docker stats
```

## 🔒 安全配置

### 1. 修改敏感信息
编辑 `server/src/main/resources/application.properties`：
```properties
# 修改 LiveKit 凭证
livekit.api.key=your-production-key
livekit.api.secret=your-production-secret
livekit.ws.url=wss://your-livekit-domain.com

# 限制 CORS
cors.allowed-origins=https://your-frontend-domain.com
```

### 2. 配置 HTTPS
编辑 `nginx.conf`，启用 HTTPS 配置：
```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    # SSL 配置...
}
```

### 3. 防火墙规则
```bash
# 仅开放必要端口
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS (如启用)
ufw allow 22/tcp    # SSH
ufw enable
```

## 📊 监控和维护

### 服务健康检查
```bash
# Nginx
curl -I http://localhost/health

# 后端 API
curl http://localhost:80/api/room/config

# LiveKit
curl http://localhost:7880/health
```

### 磁盘空间管理
```bash
# 查看 Docker 磁盘使用
docker system df

# 清理无用资源
docker system prune -f
```

### 日志轮转
编辑 `docker-compose.yml`，添加日志配置：
```yaml
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "100m"
        max-file: "3"
```

## 🐛 故障排除

### 问题：Nginx 启动失败
```bash
# 检查配置语法
docker exec audio-nginx nginx -t

# 查看错误日志
docker-compose logs nginx
```

### 问题：后端无法连接 Redis
```bash
# 检查 Redis 状态
docker-compose ps redis
docker exec audio-redis redis-cli ping

# 重启后端
docker-compose restart backend
```

### 问题：LiveKit 无法生成 Token
```bash
# 检查配置
docker exec audio-backend cat /app/application.properties

# 验证 LiveKit 连接
docker exec audio-backend curl http://audio-livekit:7880/health
```

### 问题：前端无法访问
```bash
# 检查 Nginx 端口
netstat -tuln | grep 80

# 检查 Docker 网络
docker network ls
docker network inspect audio-conference_default
```

## 📈 性能优化

### 1. LiveKit 集群
如需支持更多并发，建议部署 LiveKit 集群：
```yaml
# docker-compose.yml
services:
  livekit:
    environment:
      - LIVEKIT_API_KEY=your-key
      - LIVEKIT_API_SECRET=your-secret
      - LIVEKIT_REDIS_URL=redis://redis:6379
```

### 2. 后端扩展
可部署多个后端实例，由 Nginx 负载均衡：
```nginx
upstream backend {
    server backend1:8080;
    server backend2:8080;
    server backend3:8080;
}
```

### 3. Redis 持久化
启用 Redis AOF 持久化以保证数据安全：
```yaml
# 在 docker-compose.yml 的 redis 服务中
command: redis-server --appendonly yes
volumes:
  - redis-data:/data
```

## 🔄 升级指南

### 小版本升级
```bash
git pull origin main
docker-compose up -d --build backend
```

### 大版本升级
```bash
# 1. 备份数据
docker-compose down
cp -r . /backup/audio-$(date +%Y%m%d)

# 2. 更新代码
git pull origin main

# 3. 重新构建
docker-compose up -d --build

# 4. 验证
docker-compose ps
```

## 📞 技术支持

### 查看系统状态
```bash
# 生成诊断报告
./scripts/diagnostics.sh
```

### 收集日志
```bash
# 导出所有日志到文件
docker-compose logs > system-logs-$(date +%Y%m%d).txt
```

## 🎯 生产环境检查清单

- [ ] 所有服务正常运行
- [ ] HTTPS 证书已配置（生产环境必需）
- [ ] LiveKit 使用生产凭证
- [ ] CORS 限制到具体域名
- [ ] 防火墙已配置
- [ ] 日志轮转已启用
- [ ] 监控告警已设置
- [ ] 备份策略已制定
- [ ] 数据库持久化卷已配置
- [ ] 系统文档已归档

---

**完成！** 您的多场景视频会议系统已在生产环境就绪。

访问 `http://your-server-ip` 开始使用！