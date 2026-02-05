# 多场景视频会议系统 - 后端服务Dockerfile
FROM maven:3.9.5-eclipse-temurin-17 AS builder

WORKDIR /app

# 复制pom.xml先下载依赖（利用Docker缓存）
COPY pom.xml .
RUN mvn dependency:go-offline -q

# 复制源代码
COPY src ./src

# 编译打包
RUN mvn clean package -DskipTests -q

# 运行时镜像（轻量级）
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# 复制编译后的jar
COPY --from=builder /app/target/audio-chat-backend-1.0.0.jar app.jar

# 暴露端口
EXPOSE 8080

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

# 启动应用
ENTRYPOINT ["java", "-jar", "app.jar"]