package com.sanbo.audio.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * LiveKit Webhook 控制器
 * 处理 LiveKit 服务器推送的事件，用于状态同步
 */
@RestController
@RequestMapping("/webhook")
public class WebhookController {

    /**
     * 接收 LiveKit Webhook 事件
     * 需要在 LiveKit Server 配置 Webhook URL
     *
     * 生产环境应该验证 Webhook 签名（LiveKit 提供了签名验证机制）
     */
    @PostMapping("/livekit")
    public ResponseEntity<?> handleWebhook(@RequestBody Map<String, Object> payload) {
        String event = (String) payload.get("event");

        if (event == null) {
            return ResponseEntity.badRequest().build();
        }

        Map<String, Object> eventData = (Map<String, Object>) payload.get("data");

        switch (event) {
            case "participant_joined":
                handleParticipantJoined(eventData);
                break;

            case "participant_left":
                handleParticipantLeft(eventData);
                break;

            case "room_started":
                handleRoomStarted(eventData);
                break;

            case "room_finished":
                handleRoomFinished(eventData);
                break;

            case "track_published":
                handleTrackPublished(eventData);
                break;

            case "track_unpublished":
                handleTrackUnpublished(eventData);
                break;

            default:
                System.out.println("Unhandled webhook event: " + event);
        }

        return ResponseEntity.ok().build();
    }

    /**
     * 处理用户加入房间
     * 更新数据库中的房间成员列表
     */
    private void handleParticipantJoined(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        String participantIdentity = (String) data.get("identity");

        System.out.println("用户加入房间 - Room: " + roomId + ", User: " + participantIdentity);

        // TODO: 更新数据库
        // Update room member count in database
        // Add participant to room member list
    }

    /**
     * 处理用户离开房间
     * 更新数据库中的房间成员列表
     */
    private void handleParticipantLeft(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        String participantIdentity = (String) data.get("identity");

        System.out.println("用户离开房间 - Room: " + roomId + ", User: " + participantIdentity);

        // TODO: 更新数据库
        // Update room member count in database
        // Remove participant from room member list
        // Clean up if room is empty
    }

    /**
     * 房间开始
     */
    private void handleRoomStarted(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        System.out.println("房间开始: " + roomId);

        // TODO: 更新房间状态为活跃
    }

    /**
     * 房间结束
     */
    private void handleRoomFinished(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        System.out.println("房间结束: " + roomId);

        // TODO: 更新房间状态为结束，清理相关数据
    }

    /**
     * 用户发布音视频轨道
     */
    private void handleTrackPublished(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        String participantIdentity = (String) data.get("identity");
        Map<String, Object> trackInfo = (Map<String, Object>) data.get("track");

        System.out.println("轨道发布 - Room: " + roomId + ", User: " + participantIdentity + ", Track: " + trackInfo.get("name"));
    }

    /**
     * 用户取消发布音视频轨道
     */
    private void handleTrackUnpublished(Map<String, Object> data) {
        String roomId = (String) data.get("room");
        String participantIdentity = (String) data.get("identity");

        System.out.println("轨道取消发布 - Room: " + roomId + ", User: " + participantIdentity);
    }
}