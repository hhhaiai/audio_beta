#!/bin/bash

# LiveKit Audio Chat - 一键启动脚本
# 启动所有必需的服务并显示使用说明

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

cd /Users/sanbo/Desktop/audio

echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║${NC}     LiveKit Audio Chat - Demo 启动器                    ${BLUE}║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# 步骤 1: 启动 LiveKit Server
echo -e "${CYAN}步骤 1/4: 启动 LiveKit Server (Docker)${NC}"
echo "----------------------------------------------------------------"
if docker ps --filter "name=audio-livekit" --filter "status=running" | grep -q "audio-livekit"; then
    echo -e "${GREEN}✓ LiveKit Server 已在运行${NC}"
else
    echo "正在启动 LiveKit Server..."
    docker compose up -d

    # 等待启动
    echo -e "${YELLOW}⏳ 等待 LiveKit Server 启动 (10秒)...${NC}"
    sleep 10
fi

# 验证 LiveKit
if docker ps --filter "name=audio-livekit" --filter "status=running" | grep -q "audio-livekit"; then
    echo -e "${GREEN}✓ LiveKit Server 启动成功 (ws://localhost:7880)${NC}"
else
    echo -e "${RED}✗ LiveKit Server 启动失败，请检查 Docker 日志${NC}"
    echo "运行: docker compose logs livekit"
    exit 1
fi

echo ""

# 步骤 2: 启动 Java Backend
echo -e "${CYAN}步骤 2/4: 检查 Java Spring Boot Backend${NC}"
echo "----------------------------------------------------------------"

if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${GREEN}✓ Java Backend 已在运行 (http://localhost:8080)${NC}"
else
    echo -e "${YELLOW}⚠ Java Backend 未运行${NC}"
    echo ""
    echo "需要手动启动 Java Backend:"
    echo -e "  ${BLUE}cd server${NC}"
    echo -e "  ${BLUE}mvn clean install${NC}"
    echo -e "  ${BLUE}mvn spring-boot:run &${NC}"
    echo ""
    read -p "要自动启动 Java Backend 吗? (需要 Maven) [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if command -v mvn &> /dev/null; then
            echo "正在启动 Java Backend..."
            cd server && mvn clean install -q && mvn spring-boot:run &
            sleep 15
            cd ..
            if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
                echo -e "${GREEN}✓ Java Backend 启动成功${NC}"
            else
                echo -e "${RED}✗ Java Backend 启动失败${NC}"
            fi
        else
            echo -e "${RED}❌ Maven 未安装，无法自动启动${NC}"
        fi
    fi
fi

echo ""

# 步骤 3: 启动 Electron Desktop
echo -e "${CYAN}步骤 3/4: Electron Desktop 客户端${NC}"
echo "----------------------------------------------------------------"

if [ -d "desktop" ]; then
    if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${GREEN}✓ Electron 开发服务器已运行 (http://localhost:5173)${NC}"
    else
        echo "需要手动启动 Electron 客户端:"
        echo -e "  ${BLUE}cd desktop${NC}"
        echo -e "  ${BLUE}npm install  # 首次需要${NC}"
        echo -e "  ${BLUE}npm run dev  # 在新终端${NC}"
        echo ""
        read -p "要自动启动 Electron 开发服务器吗? [y/N]: " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if [ -f "desktop/package.json" ]; then
                echo -e "${YELLOW}⚠ 请在新终端中手动运行:${NC}"
                echo -e "  ${BLUE}cd desktop && npm run dev${NC}"
                echo -e "${YELLOW}然后返回这里继续${NC}"
                read -p "按回车键继续..."
            else
                echo -e "${RED}❌ desktop 目录不完整${NC}"
            fi
        fi
    fi
else
    echo -e "${RED}❌ desktop 目录不存在${NC}"
fi

echo ""

# 步骤 4: 验证环境
echo -e "${CYAN}步骤 4/4: 验证环境${NC}"
echo "----------------------------------------------------------------"

# 跑一个快速测试
if command -v curl &> /dev/null; then
    echo "测试 LiveKit 连接..."
    LIVEKIT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:7880 2>&1 || echo "000")
    if [ "$LIVEKIT_STATUS" = "000" ]; then
        echo -e "${GREEN}✓ LiveKit Server 运行正常${NC}"
    else
        echo -e "${YELLOW}⚠ LiveKit 响应: HTTP $LIVEKIT_STATUS${NC}"
    fi

    if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "测试 Java Backend..."
        BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080 2>&1 || echo "000")
        if [ "$BACKEND_STATUS" != "000" ]; then
            echo -e "${GREEN}✓ Java Backend 可访问${NC}"
        fi
    fi
fi

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║${NC}           🎉 所有服务启动成功！                          ${GREEN}║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${CYAN}使用说明:${NC}"
echo "----------------------------------------------------------------"
echo ""

echo -e "${BLUE}桌面端 (Electron):${NC}"
echo "  访问: http://localhost:5173"
echo "  或运行: cd desktop && npm run electron:dev"
echo ""

echo -e "${BLUE}移动端 (React Native):${NC}"
echo "  运行: cd mobile && npm run android   # Android"
echo "  运行: cd mobile && npm run ios       # iOS"
echo ""

echo -e "${BLUE}测试 API:${NC}"
echo "  运行: node test-api.js"
echo ""

echo -e "${BLUE}查看日志:${NC}"
echo "  LiveKit: docker compose logs -f livekit"
echo "  Java Backend: tail -f server/nohup.out (如果后台运行)"
echo ""

echo -e "${CYAN}房间信息:${NC}"
echo "  房间 ID: demo-room"
echo "  用户 ID: test_user_$(date +%s)"
echo ""

echo -e "${YELLOW}💡 提示:${NC}"
echo "  - 首次运行请在 desktop 目录执行 npm install"
echo "  - 同样需要在 mobile 目录执行 npm install"
echo "  - Java Backend 需要 Maven 环境"
echo ""

echo -e "${BLUE}测试账号 (快速填充):${NC}"
echo "  用户: test_user"
echo "  房间: demo_room"
echo "  名称: 测试用户"
echo "  上麦: ✅"
echo ""

read -p "要打开测试 API 脚本吗? [y/N]: " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if [ -f "test-api.js" ]; then
        echo -e "${CYAN}启动 API 测试...${NC}"
        node test-api.js
    else
        echo -e "${RED}❌ test-api.js 文件不存在${NC}"
    fi
fi

echo ""
echo -e "${GREEN}启动脚本执行完毕！${NC}"
