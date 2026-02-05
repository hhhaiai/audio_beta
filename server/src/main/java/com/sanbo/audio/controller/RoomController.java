package com.sanbo.audio.controller;

import com.sanbo.audio.service.LiveKitTokenService;
import com.sanbo.audio.dto.JoinRoomRequest;
import com.sanbo.audio.dto.TokenResponse;
import com.sanbo.audio.core.adapter.SceneAdapter;
import com.sanbo.audio.core.adapter.AnonymousSocialAdapter;
import com.sanbo.audio.core.adapter.TencentMeetingAdapter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 语音房间控制器
 * 处理房间加入、Token 生成等请求
 * 支持多场景：匿名社交 / 腾讯会议模式
 */
@RestController
@RequestMapping("/room")
@CrossOrigin(origins = "*") // 生产环境应该限制具体域名
public class RoomController {

    @Autowired
    private LiveKitTokenService tokenService;

    @Autowired
    private AnonymousSocialAdapter anonymousAdapter;

    @Autowired
    private TencentMeetingAdapter enterpriseAdapter;

    /**
     * 加入房间接口 - 核心入口
     * 支持多场景：
     * - 匿名社交：自动生成匿名身份、面具系统
     * - 企业会议：实名认证、权限管理
     */
    @PostMapping("/join")
    public ResponseEntity<?> joinRoom(@RequestBody JoinRoomRequest request) {
        try {
            // 基础参数验证
            if (request.getRoomId() == null || request.getRoomId().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResp("房间ID不能为空"));
            }

            String sceneType = request.getSafeSceneType();

            // 根据场景类型选择适配器
            SceneAdapter adapter;
            if ("enterprise".equals(sceneType)) {
                adapter = enterpriseAdapter;
            } else {
                // 默认为匿名模式
                adapter = anonymousAdapter;
            }

            // 调用场景适配器处理
            SceneAdapter.JoinResult result = adapter.handleJoin(
                    SceneAdapter.JoinRequest.builder()
                            .userId(request.getUserId())
                            .roomId(request.getRoomId())
                            .displayName(request.getDisplayName())
                            .wantSpeaker(request.isSpeaker())
                            .sceneType(sceneType)
                            .sceneData(request.getSceneData())
                            .build()
            );

            if (!result.isSuccess()) {
                return ResponseEntity.badRequest().body(createErrorResp(result.getMessage()));
            }

            // 构建响应
            TokenResponse response = TokenResponse.builder()
                    .token(result.getToken())
                    .wsUrl(result.getWsUrl())
                    .roomId(request.getRoomId())
                    .userId(result.getUserId())
                    .displayId(result.getDisplayId())
                    .isSpeaker(request.isSpeaker())
                    .sceneType(sceneType)
                    .maskId(result.getMaskId())
                    .role(result.getRole())
                    .metadata(result.getMetadata())
                    .build();

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(createErrorResp("加入房间失败: " + e.getMessage()));
        }
    }

    /**
     * 获取可用面具列表 (仅匿名模式)
     */
    @GetMapping("/masks")
    public ResponseEntity<?> getAvailableMasks() {
        try {
            var masks = anonymousAdapter.getSceneInfo(); // 通过适配器获取
            // 这里简化处理，返回默认面具列表
            // 实际应该通过 MaskSystem 获取
            Map<String, Object> response = new HashMap<>();
            response.put("sceneInfo", masks);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(createErrorResp(e.getMessage()));
        }
    }

    /**
     * 切换面具 (仅匿名模式)
     */
    @PostMapping("/switch-mask")
    public ResponseEntity<?> switchMask(@RequestBody Map<String, String> request) {
        // 这里需要口罩系统集成，暂时保留
        return ResponseEntity.badRequest().body(createErrorResp("该功能需配合完整前端集成"));
    }

    /**
     * 获取系统配置和场景信息
     */
    @GetMapping("/config")
    public ResponseEntity<?> getSystemConfig() {
        Map<String, Object> config = new HashMap<>();
        config.put("systemName", "多场景视频会议系统");
        config.put("supportedScenes", new String[]{"anonymous", "enterprise"});
        config.put("version", "2.0.0");

        // 匿名场景信息
        Map<String, Object> anonymousInfo = new HashMap<>();
        anonymousInfo.put("name", "anonymous");
        anonymousInfo.put("displayName", "🎭 匿名面具社交");
        anonymousInfo.put("icon", "🎭");
        anonymousInfo.put("color", "#9B59B6");

        // 企业场景信息
        Map<String, Object> enterpriseInfo = new HashMap<>();
        enterpriseInfo.put("name", "enterprise");
        enterpriseInfo.put("displayName", "👔 腾讯会议模式");
        enterpriseInfo.put("icon", "💼");
        enterpriseInfo.put("color", "#2E5BBA");

        config.put("sceneDetails", Map.of(
            "anonymous", anonymousInfo,
            "enterprise", enterpriseInfo
        ));

        return ResponseEntity.ok(config);
    }

    /**
     * 申请上麦接口
     * 听众申请成为发言者，需要管理员同意或直接修改权限
     */
    @PostMapping("/apply-speak")
    public ResponseEntity<?> applySpeak(@RequestBody Map<String, String> request) {
        String userId = request.get("userId");
        String roomId = request.get("roomId");

        if (userId == null || roomId == null) {
            return ResponseEntity.badRequest().body(createErrorResp("参数缺失"));
        }

        // 这里通常需要：
        // 1. 记录申请到数据库
        // 2. 通知房主/管理员
        // 3. 等待批准

        // 示例：直接返回新 Token（实际需要审批流程）
        try {
            String newToken = tokenService.createRoomToken(userId, roomId, true, null);
            Map<String, Object> resp = new HashMap<>();
            resp.put("token", newToken);
            resp.put("isSpeaker", true);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(createErrorResp("申请失败: " + e.getMessage()));
        }
    }

    /**
     * 降级为听众接口
     * 发言者主动下麦
     */
    @PostMapping("/downgrade-audience")
    public ResponseEntity<?> downgradeToAudience(@RequestBody Map<String, String> request) {
        String userId = request.get("userId");
        String roomId = request.get("roomId");

        if (userId == null || roomId == null) {
            return ResponseEntity.badRequest().body(createErrorResp("参数缺失"));
        }

        try {
            String newToken = tokenService.createRoomToken(userId, roomId, false, null);
            Map<String, Object> resp = new HashMap<>();
            resp.put("token", newToken);
            resp.put("isSpeaker", false);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(createErrorResp("降级失败: " + e.getMessage()));
        }
    }

    private Map<String, Object> createErrorResp(String message) {
        Map<String, Object> resp = new HashMap<>();
        resp.put("error", true);
        resp.put("message", message);
        return resp;
    }
}