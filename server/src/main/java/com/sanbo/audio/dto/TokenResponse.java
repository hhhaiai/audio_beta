package com.sanbo.audio.dto;

import lombok.Builder;
import lombok.Data;

import java.util.Map;

/**
 * Token 响应 DTO
 * 支持多场景元数据
 */
@Data
@Builder
public class TokenResponse {
    // 基础连接信息
    private String token;
    private String wsUrl;
    private String roomId;

    // 用户信息
    private String userId;           // 系统用户ID
    private String displayId;        // 显示ID（匿名昵称或真实姓名）
    private boolean isSpeaker;

    // 场景信息
    private String sceneType;        // anonymous | enterprise
    private String maskId;           // 匿名模式面具ID
    private String role;             // 角色描述

    // 扩展元数据
    private Map<String, Object> metadata;
}