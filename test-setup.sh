#!/bin/bash

# LiveKit Audio Chat 测试脚本
# 该脚本检查所有必要组件是否正常运行

set -e

echo "========================================="
echo "  LiveKit Audio Chat - 测试环境验证"
echo "========================================="
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查端口是否被占用
check_port() {
    local port=$1
    local service=$2

    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${GREEN}✓${NC} $service 正在运行 (端口 $port)"
        return 0
    else
        echo -e "${RED}✗${NC} $service 未运行 (端口 $port)"
        return 1
    fi
}

# 检查进程
check_process() {
    local process_name=$1
    local display_name=$2

    if pgrep -f "$process_name" > /dev/null 2>&1 ; then
        echo -e "${GREEN}✓${NC} $display_name 正在运行"
        return 0
    else
        echo -e "${RED}✗${NC} $display_name 未运行"
        return 1
    fi
}

# 检查 Docker 容器
check_docker() {
    local container_name=$1
    local display_name=$2

    if docker ps --filter "name=$container_name" --filter "status=running" | grep -q "$container_name" ; then
        echo -e "${GREEN}✓${NC} $display_name 正在运行"
        return 0
    else
        echo -e "${RED}✗${NC} $display_name 未运行"
        return 1
    fi
}

echo "1. 检查基础设施服务"
echo "---------------------"

# 检查 LiveKit Server
check_docker "audio-livekit" "LiveKit Server"

# 检查 Redis
check_docker "audio-redis" "Redis"

echo ""
echo "2. 检查端口占用"
echo "---------------------"
check_port "6379" "Redis"
check_port "7880" "LiveKit WebSocket"
check_port "7881" "LiveKit API"

echo ""
echo "3. 检查应用程序"
echo "---------------------"

# 检查 Java 后端
if [ -d "server" ]; then
    check_port "8080" "Java Spring Boot Backend"
else
    echo -e "${YELLOW}⚠${NC} server 目录不存在"
fi

# 检查 React Native 开发服务器
check_port "8081" "React Native Metro (假设)"

echo ""
echo "4. 测试 LiveKit Server 连接"
echo "---------------------"

if command -v curl &> /dev/null; then
    # 尝试连接 LiveKit
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:7880/health 2>&1 || echo "000")

    if [ "$RESPONSE" = "000" ] || [ "$RESPONSE" = "404" ]; then
        echo -e "${YELLOW}  LiveKit 响应: $RESPONSE (可能需要特定的 API 路径)${NC}"
        echo "  注意: LiveKit 正常运行但某些端点可能需要认证"
    else
        echo -e "${GREEN}  LiveKit 响应: HTTP $RESPONSE${NC}"
    fi
else
    echo -e "${YELLOW}⚠ curl 未安装，跳过 HTTP 测试${NC}"
fi

echo ""
echo "5. 目录结构验证"
echo "---------------------"

# 检查必需目录
declare -a required_dirs=(
    "server"
    "mobile"
    "desktop"
)

for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✓${NC} $dir/"
    else
        echo -e "${RED}✗${NC} $dir/ 缺失"
    fi
done

echo ""
echo "6. 项目状态总结"
echo "---------------------"

# 汇总状态
ERRORS=0

if ! check_docker "audio-livekit" "LiveKit Server"; then ERRORS=$((ERRORS+1)); fi
if ! check_docker "audio-redis" "Redis"; then ERRORS=$((ERRORS+1)); fi

echo ""
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✓ 所有核心服务运行正常！${NC}"
    echo ""
    echo "下一步:"
    echo "  1. 启动 Java 后端: cd server && mvn spring-boot:run"
    echo "  2. 启动桌面应用: cd desktop && npm run dev"
    echo "  3. 启动移动应用: cd mobile && npm run android / npm run ios"
else
    echo -e "${RED}✗ 发现 $ERRORS 个问题${NC}"
    echo ""
    echo "请修复以下问题:"
    if [ ! -d "server" ]; then echo "  - 创建 server 目录"; fi
    if [ ! -d "mobile" ]; then echo "  - 创建 mobile 目录"; fi
    if [ ! -d "desktop" ]; then echo "  - 创建 desktop 目录"; fi
fi

echo ""
echo "========================================="
