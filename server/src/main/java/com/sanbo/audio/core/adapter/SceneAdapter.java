package com.sanbo.audio.core.adapter;

import com.sanbo.audio.core.identity.MaskSystem;
import lombok.Builder;
import lombok.Data;

import java.util.Map;

/**
 * 场景适配器
 * 统一不同场景（匿名社交 vs 腾讯会议）的接口
 */
public interface SceneAdapter {

    /**
     * 处理用户加入请求
     */
    JoinResult handleJoin(JoinRequest request);

    /**
     * 生成房间配置
     */
    RoomConfig generateRoomConfig(String roomId, Map<String, Object> options);

    /**
     * 验证用户权限
     */
    boolean verifyPermission(String userId, String action, RoomConfig config);

    /**
     * 获取场景特定信息
     */
    SceneInfo getSceneInfo();

    // ========== 通用数据结构 ==========

    @Data
    @Builder
    class JoinRequest {
        private String userId;
        private String roomId;
        private String displayName;
        private boolean wantSpeaker;
        private String sceneType;  // "anonymous" 或 "enterprise"
        private Map<String, Object> sceneData; // 场景特定数据
    }

    @Data
    @Builder
    class JoinResult {
        private boolean success;
        private String token;
        private String wsUrl;
        private String userId;
        private String displayId;  // 最终显示的ID
        private String maskId;     // 匿名场景面具
        private String role;       // 角色
        private String message;    // 额外信息
        private Map<String, Object> metadata;
    }

    @Data
    @Builder
    class RoomConfig {
        private String roomId;
        private String sceneType;
        private boolean allowScreenShare;
        private boolean allowRecording;
        private boolean enableGameElements;
        private int maxParticipants;
        private Map<String, Object> features;
    }

    @Data
    @Builder
    class SceneInfo {
        private String name;
        private String displayName;
        private String description;
        private String icon;
        private String themeColor;
        private Map<String, String> features;
        private Map<String, String> uiHints;
    }
}
