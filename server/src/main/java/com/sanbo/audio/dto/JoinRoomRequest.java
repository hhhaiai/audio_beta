package com.sanbo.audio.dto;

import lombok.Data;
import java.util.Map;

/**
 * 加入房间请求 DTO
 * 支持多场景：匿名社交 / 企业会议
 */
@Data
public class JoinRoomRequest {
    // 基础信息
    private String userId;           // 可选，系统会为匿名模式自动生成
    private String roomId;
    private boolean isSpeaker;
    private String displayName;      // 匿名模式：昵称 / 企业模式：真实姓名

    // 场景类型
    private String sceneType;        // "anonymous" 或 "enterprise"

    // 场景特定数据
    private Map<String, Object> sceneData;

    // 构造函数
    public JoinRoomRequest() {}

    public JoinRoomRequest(String userId, String roomId, boolean isSpeaker, String displayName) {
        this.userId = userId;
        this.roomId = roomId;
        this.isSpeaker = isSpeaker;
        this.displayName = displayName;
        this.sceneType = "anonymous"; // 默认为匿名模式，保持向后兼容
    }

    // 辅助方法
    public boolean isAnonymousMode() {
        return "anonymous".equals(sceneType);
    }

    public boolean isEnterpriseMode() {
        return "enterprise".equals(sceneType);
    }

    public String getSafeSceneType() {
        return sceneType != null ? sceneType : "anonymous";
    }
}