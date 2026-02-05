package com.sanbo.audio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 音频聊天室后端主应用
 *
 * 启动命令:
 * cd server && mvn clean install && mvn spring-boot:run
 *
 * 访问地址: http://localhost:8080
 */
@SpringBootApplication
public class AudioChatApplication {

    public static void main(String[] args) {
        SpringApplication.run(AudioChatApplication.class, args);
        System.out.println("=============================================");
        System.out.println("  Audio Chat Backend Service Started!");
        System.out.println("  API Base URL: http://localhost:8080/api/room");
        System.out.println("  Webhook URL: http://localhost:8080/webhook/livekit");
        System.out.println("=============================================");
    }
}
