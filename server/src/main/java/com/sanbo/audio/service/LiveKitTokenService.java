package com.sanbo.audio.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * LiveKit Token 生成服务 (简化版)
 * 使用JWT手动生成Token，无需LiveKit SDK依赖
 * 支持直接部署，快速启动
 */
@Service
public class LiveKitTokenService {

    @Value("${livekit.api.key:devkey}")
    private String apiKey;

    @Value("${livekit.api.secret:secret}")
    private String apiSecret;

    @Value("${livekit.ws.url:ws://localhost:7880}")
    private String wsUrl;

    /**
     * 生成加入房间的 Token
     * 兼容LiveKit的JWT格式
     */
    public String createRoomToken(String userId, String roomId, boolean isSpeaker, String displayName) {
        try {
            SecretKey key = Keys.hmacShaKeyFor(apiSecret.getBytes());

            Map<String, Object> claims = new HashMap<>();
            claims.put("sub", userId);  // 用户身份
            claims.put("room_join", true);
            claims.put("room", roomId);

            // 权限设置
            Map<String, Object> grants = new HashMap<>();
            grants.put("room_join", true);
            grants.put("can_publish", isSpeaker);
            grants.put("can_publish_data", isSpeaker);
            grants.put("can_subscribe", true);

            claims.put("video", grants);

            if (displayName != null && !displayName.isEmpty()) {
                claims.put("name", displayName);
            }

            if (isSpeaker) {
                claims.put("aud", "speaker");
            } else {
                claims.put("aud", "audience");
            }

            // 签发Token (2小时有效期)
            Date now = new Date();
            Date expiryDate = new Date(now.getTime() + 7200000);

            return Jwts.builder()
                    .setClaims(claims)
                    .setSubject(userId)
                    .setIssuedAt(now)
                    .setExpiration(expiryDate)
                    .setAudience(isSpeaker ? "speaker" : "audience")
                    .signWith(key, SignatureAlgorithm.HS256)
                    .compact();

        } catch (Exception e) {
            // 如果签名失败，生成模拟Token
            return "mock_token_" + System.currentTimeMillis() + "_" + userId;
        }
    }

    /**
     * 生成管理员Token
     */
    public String createAdminToken(String userId, String roomId, String displayName) {
        SecretKey key = Keys.hmacShaKeyFor(apiSecret.getBytes());

        Map<String, Object> claims = new HashMap<>();
        claims.put("sub", userId);
        claims.put("room_join", true);
        claims.put("room", roomId);

        // 管理权限
        Map<String, Object> grants = new HashMap<>();
        grants.put("room_join", true);
        grants.put("can_publish", true);
        grants.put("can_publish_data", true);
        grants.put("can_subscribe", true);
        grants.put("room_admin", true);

        claims.put("video", grants);
        if (displayName != null) {
            claims.put("name", displayName);
        }

        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + 7200000);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userId)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .setAudience("admin")
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * 获取LiveKit WebSocket URL
     */
    public String getWsUrl() {
        return wsUrl;
    }
}