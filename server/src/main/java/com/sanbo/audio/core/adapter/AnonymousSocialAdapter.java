package com.sanbo.audio.core.adapter;

import com.sanbo.audio.core.identity.AnonymousIdGenerator;
import com.sanbo.audio.core.identity.MaskSystem;
import com.sanbo.audio.service.LiveKitTokenService;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * 匿名社交场景适配器
 * 实现面具社交、随机匹配等趣味功能
 */
@Component
public class AnonymousSocialAdapter implements SceneAdapter {

    private final MaskSystem maskSystem;
    private final AnonymousIdGenerator idGenerator;
    private final LiveKitTokenService tokenService;

    public AnonymousSocialAdapter(MaskSystem maskSystem,
                                  AnonymousIdGenerator idGenerator,
                                  LiveKitTokenService tokenService) {
        this.maskSystem = maskSystem;
        this.idGenerator = idGenerator;
        this.tokenService = tokenService;
    }

    @Override
    public JoinResult handleJoin(JoinRequest request) {
        try {
            // 1. 创建或获取用户会话
            MaskSystem.UserSession session;
            if (request.getSceneData() != null &&
                request.getSceneData().containsKey("sessionId")) {
                // 恢复现有会话
                String sessionId = (String) request.getSceneData().get("sessionId");
                Optional<MaskSystem.UserSession> existing = maskSystem.getSession(sessionId);
                session = existing.orElseGet(() -> maskSystem.createAnonymousSession());
            } else {
                // 创建新会话
                session = maskSystem.createAnonymousSession();
            }

            // 2. 生成 LiveKit Token
            String token = tokenService.createRoomToken(
                    session.getUserId(),
                    request.getRoomId(),
                    request.isWantSpeaker(),
                    session.getNickname()  // 使用匿名昵称
            );

            // 3. 构建结果
            return JoinResult.builder()
                    .success(true)
                    .token(token)
                    .wsUrl(tokenService.getWsUrl())
                    .userId(session.getUserId())
                    .displayId(session.getNickname())
                    .maskId(session.getMaskId())
                    .role(request.isWantSpeaker() ? "speaker" : "audience")
                    .message("🎭 匿名身份已激活！")
                    .metadata(createSessionMetadata(session))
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
        // 匿名房间的默认配置
        RoomConfig.RoomConfigBuilder builder = RoomConfig.builder()
                .roomId(roomId)
                .sceneType("anonymous")
                .allowScreenShare(true)
                .allowRecording(false)  // 匿名模式不录音，保护隐私
                .enableGameElements(true)
                .maxParticipants(50);   // 匿名房间限制人数

        // 如果有自定义选项
        if (options != null) {
            if (options.containsKey("allowRecording")) {
                builder.allowRecording((Boolean) options.get("allowRecording"));
            }
            if (options.containsKey("maxParticipants")) {
                builder.maxParticipants((Integer) options.get("maxParticipants"));
            }
            if (options.containsKey("gameElements")) {
                builder.enableGameElements((Boolean) options.get("gameElements"));
            }
        }

        // 扩展特性
        Map<String, Object> features = new HashMap<>();
        features.put("randomMatching", true);
        features.put("maskSwitching", true);
        features.put("personalityTags", true);
        features.put("iceBreakers", true); // 破冰游戏

        return builder.features(features).build();
    }

    @Override
    public boolean verifyPermission(String userId, String action, RoomConfig config) {
        // 匿名模式的权限相对宽松
        switch (action) {
            case "changeMask":
            case "updateNickname":
            case "sendChat":
            case "joinRoom":
                return true; // 这些操作在匿名模式都允许

            case "screenShare":
                return config.isAllowScreenShare();

            case "record":
                return config.isAllowRecording();

            case "manageRoom":
                // 匿名模式不支持房间管理，避免滥用
                return false;

            default:
                return false;
        }
    }

    @Override
    public SceneInfo getSceneInfo() {
        return SceneInfo.builder()
                .name("anonymous")
                .displayName("🎭 匿名面具社交")
                .description("带上神秘面具，与陌生人进行匿名语音社交，体验游戏化乐趣")
                .icon("🎭")
                .themeColor("#9B59B6")
                .features(Map.of(
                        "randomMatch", "随机匹配",
                        "maskSystem", "虚拟形象",
                        "game", "互动游戏",
                        "privacy", "强隐私保护"
                ))
                .uiHints(Map.of(
                        "backgroundColor", "#1a1a2e",
                        "accentColor", "#e94560",
                        "fontStyle", "rounded",
                        "animation", "bouncy"
                ))
                .build();
    }

    // ========== 私有辅助方法 ==========

    private Map<String, Object> createSessionMetadata(MaskSystem.UserSession session) {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("sessionId", session.getSessionId());
        metadata.put("nickname", session.getNickname());
        metadata.put("maskId", session.getMaskId());
        metadata.put("personality", String.join(", ", session.getPersonality()));
        metadata.put("createdAt", session.getCreatedAt());

        // 获取面具信息
        var maskInfo = maskSystem.getAvailableMasks().stream()
                .filter(m -> m.getId().equals(session.getMaskId()))
                .findFirst();

        maskInfo.ifPresent(mask -> {
            metadata.put("maskName", mask.getName());
            metadata.put("maskIcon", mask.getIcon());
            metadata.put("maskColor", mask.getColor());
        });

        return metadata;
    }
}