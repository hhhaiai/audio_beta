package com.sanbo.audio.core.adapter;

import com.sanbo.audio.service.LiveKitTokenService;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * 腾讯会议场景适配器
 * 实现企业级会议功能：认证、录屏、权限管理
 */
@Component
public class TencentMeetingAdapter implements SceneAdapter {

    private final LiveKitTokenService tokenService;

    public TencentMeetingAdapter(LiveKitTokenService tokenService) {
        this.tokenService = tokenService;
    }

    @Override
    public JoinResult handleJoin(JoinRequest request) {
        try {
            // 1. 验证企业数据完整性
            Map<String, Object> sceneData = request.getSceneData();
            if (sceneData == null) {
                return JoinResult.builder()
                        .success(false)
                        .message("企业信息缺失")
                        .build();
            }

            String realName = (String) sceneData.get("realName");
            String company = (String) sceneData.get("companyName");
            String employeeId = (String) sceneData.get("employeeId");

            if (realName == null || company == null) {
                return JoinResult.builder()
                        .success(false)
                        .message("实名信息和公司名称为必填项")
                        .build();
            }

            // 2. 生成企业级 Token (使用真实姓名)
            String userId = generateEnterpriseUserId(realName, company, employeeId);
            String token = tokenService.createRoomToken(
                    userId,
                    request.getRoomId(),
                    request.isWantSpeaker(),
                    realName  // 使用真实姓名
            );

            // 3. 构建企业模式结果
            return JoinResult.builder()
                    .success(true)
                    .token(token)
                    .wsUrl(tokenService.getWsUrl())
                    .userId(userId)
                    .displayId(realName)
                    .role(request.isWantSpeaker() ? "speaker" : "audience")
                    .message("📋 企业模式已激活")
                    .metadata(createEnterpriseMetadata(sceneData))
                    .build();

        } catch (Exception e) {
            return JoinResult.builder()
                    .success(false)
                    .message("加入失败: " + e.getMessage())
                    .build();
        }
    }

    @Override
    public RoomConfig generateRoomConfig(String roomId, Map<String, Object> options) {
        // 企业会议默认配置（严格、安全）
        RoomConfig.RoomConfigBuilder builder = RoomConfig.builder()
                .roomId(roomId)
                .sceneType("enterprise")
                .allowScreenShare(true)
                .allowRecording(true)  // 企业模式支持录音
                .enableGameElements(false)  // 企业场景无需游戏
                .maxParticipants(100);  // 企业支持更大规模

        // 企业特性开关
        if (options != null) {
            if (options.containsKey("requireAuth")) {
                builder.allowScreenShare((Boolean) options.get("requireAuth"));
            }
            if (options.containsKey("enableRecording")) {
                builder.allowRecording((Boolean) options.get("enableRecording"));
            }
        }

        // 扩展特性
        Map<String, Object> features = new HashMap<>();
        features.put("meetingMinutes", true);      // 会议纪要
        features.put("whiteboard", true);          // 电子白板
        features.put("fileShare", true);           // 文件共享
        features.put("approvalJoin", false);       // 需要审批加入（可选）
        features.put("branding", true);            // 企业品牌定制

        return builder.features(features).build();
    }

    @Override
    public boolean verifyPermission(String userId, String action, RoomConfig config) {
        // 企业模式的权限基于角色
        // 这里简化处理，实际应该从企业数据库查询角色
        boolean isHost = userId.contains("_host") || userId.contains("admin");
        boolean isManager = userId.contains("_mgr");

        switch (action) {
            case "createRoom":
            case "closeRoom":
            case "kickUser":
            case "muteAll":
                return isHost || isManager;

            case "record":
            case "shareScreen":
            case "uploadFile":
                return true; // 所有参会者基本功能

            case "viewAnalytics":
                return isHost; // 仅主持人查看数据

            case "changeAttendeeRole":
                return isHost;

            default:
                return false;
        }
    }

    @Override
    public SceneInfo getSceneInfo() {
        return SceneInfo.builder()
                .name("enterprise")
                .displayName("👔 腾讯会议模式")
                .description("专业的企业级视频会议，支持实名认证、会议录屏、协作工具")
                .icon("💼")
                .themeColor("#2E5BBA")
                .features(Map.of(
                        "recording", "会议录屏",
                        "whiteboard", "互动白板",
                        "sharing", "文件共享",
                        "minutes", "会议纪要",
                        "branding", "企业品牌"
                ))
                .uiHints(Map.of(
                        "backgroundColor", "#f5f7fa",
                        "accentColor", "#2E5BBA",
                        "fontStyle", "sans-serif",
                        "animation", "none"
                ))
                .build();
    }

    // ========== 私有辅助方法 ==========

    private String generateEnterpriseUserId(String realName, String company, String employeeId) {
        // 企业用户ID格式: company_realName_hash
        String base = company + "_" + realName;
        if (employeeId != null) {
            base += "_" + employeeId;
        }
        int hash = base.hashCode() & 0xFFFF;
        return String.format("ent_%s_%04x", realName, hash);
    }

    private Map<String, Object> createEnterpriseMetadata(Map<String, Object> sceneData) {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("realName", sceneData.get("realName"));
        metadata.put("companyName", sceneData.get("companyName"));

        if (sceneData.containsKey("department")) {
            metadata.put("department", sceneData.get("department"));
        }
        if (sceneData.containsKey("title")) {
            metadata.put("title", sceneData.get("title"));
        }
        if (sceneData.containsKey("employeeId")) {
            metadata.put("employeeId", sceneData.get("employeeId"));
        }

        // 添加合规字段
        metadata.put("auditEnabled", true);
        metadata.put("recordingConsent", true);
        metadata.put("requiresAuthentication", true);

        return metadata;
    }
}