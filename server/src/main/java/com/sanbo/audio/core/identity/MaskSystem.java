package com.sanbo.audio.core.identity;

import lombok.Builder;
import lombok.Data;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 面具系统
 * 管理虚拟身份、面具选择和场景切换
 */
@Component
public class MaskSystem {

    private final AnonymousIdGenerator idGenerator;

    // 会话存储 (实际生产环境建议使用 Redis)
    private final Map<String, UserSession> sessionStore = new ConcurrentHashMap<>();

    // 预设面具库
    private static final List<MaskInfo> DEFAULT_MASKS = Arrays.asList(
        MaskInfo.builder().id("mask_blue_luna_001").name("月光使者").icon("🌙").color("#4A90E2").personality("温柔,浪漫").build(),
        MaskInfo.builder().id("mask_red_phoenix_002").name("火焰凤凰").icon("🔥").color("#E74C3C").personality("热情,勇敢").build(),
        MaskInfo.builder().id("mask_green_dragon_003").name("翡翠龙").icon("🐉").color("#27AE60").personality("智慧,稳重").build(),
        MaskInfo.builder().id("mask_purple_eclipse_004").name("神秘星云").icon("✨").color("#9B59B6").personality("神秘,优雅").build(),
        MaskInfo.builder().id("mask_gold_panda_005").name("黄金熊猫").icon("🐼").color("#F39C12").personality("可爱,友善").build(),
        MaskInfo.builder().id("mask_silver_wolf_006").name("银月狼").icon("🐺").color("#BDC3C7").personality("独立,敏锐").build(),
        MaskInfo.builder().id("mask_rainbow_butterfly_007").name("彩虹蝶").icon("🦋").color("#E91E63").personality("活泼,快乐").build(),
        MaskInfo.builder().id("mask_cyan_dolphin_008").name("海洋精灵").icon("🐬").color("#00BCD4").personality("自由,灵动").build()
    );

    public MaskSystem(AnonymousIdGenerator idGenerator) {
        this.idGenerator = idGenerator;
    }

    /**
     * 创建匿名用户会话
     */
    public UserSession createAnonymousSession() {
        String uid = idGenerator.generateAnonymousUid();
        String nickname = idGenerator.generateCuteNickname();
        String maskId = selectRandomMask().getId();
        String[] personality = idGenerator.generatePersonalityTags();

        UserSession session = UserSession.builder()
                .sessionId(UUID.randomUUID().toString())
                .userId(uid)
                .nickname(nickname)
                .maskId(maskId)
                .personality(personality)
                .mode("anonymous")
                .createdAt(System.currentTimeMillis())
                .lastActive(System.currentTimeMillis())
                .build();

        sessionStore.put(session.getSessionId(), session);
        return session;
    }

    /**
     * 创建企业用户会话
     */
    public UserSession createEnterpriseSession(String realName, String company, String department) {
        String uid = idGenerator.generateMaskedRealId(realName, company);

        UserSession session = UserSession.builder()
                .sessionId(UUID.randomUUID().toString())
                .userId(uid)
                .nickname(realName) // 企业模式使用真实姓名
                .realName(realName)
                .companyName(company)
                .department(department)
                .mode("enterprise")
                .createdAt(System.currentTimeMillis())
                .lastActive(System.currentTimeMillis())
                .build();

        sessionStore.put(session.getSessionId(), session);
        return session;
    }

    /**
     * 切换面具 (匿名模式专属)
     */
    public boolean switchMask(String sessionId, String newMaskId) {
        UserSession session = sessionStore.get(sessionId);
        if (session == null || !"anonymous".equals(session.getMode())) {
            return false;
        }

        // 验证面具是否存在
        boolean maskExists = DEFAULT_MASKS.stream()
                .anyMatch(mask -> mask.getId().equals(newMaskId));

        if (maskExists) {
            session.setMaskId(newMaskId);
            session.setLastActive(System.currentTimeMillis());
            return true;
        }

        return false;
    }

    /**
     * 获取可用面具列表
     */
    public List<MaskInfo> getAvailableMasks() {
        return new ArrayList<>(DEFAULT_MASKS);
    }

    /**
     * 随机选择面具 (用于自动分配)
     */
    public MaskInfo selectRandomMask() {
        int index = new Random().nextInt(DEFAULT_MASKS.size());
        return DEFAULT_MASKS.get(index);
    }

    /**
     * 检查人格标签是否匹配
     */
    private boolean matchesPersonality(String maskPersonality, String[] tags) {
        for (String tag : tags) {
            if (maskPersonality.contains(tag)) {
                return true;
            }
        }
        return false;
    }

    /**
     * 根据人格标签推荐面具
     */
    public List<MaskInfo> recommendMasks(String[] personalityTags) {
        if (personalityTags == null || personalityTags.length == 0) {
            return getAvailableMasks();
        }

        return DEFAULT_MASKS.stream()
                .filter(mask -> matchesPersonality(mask.getPersonality(), personalityTags))
                .sorted((m1, m2) -> {
                    // 按匹配度排序
                    long match1 = Arrays.stream(personalityTags)
                            .filter(tag -> m1.getPersonality().contains(tag))
                            .count();
                    long match2 = Arrays.stream(personalityTags)
                            .filter(tag -> m2.getPersonality().contains(tag))
                            .count();
                    return Long.compare(match2, match1); // 降序
                })
                .limit(3) // 只返回前3个最匹配的
                .toList();
    }

    /**
     * 获取用户会话
     */
    public Optional<UserSession> getSession(String sessionId) {
        UserSession session = sessionStore.get(sessionId);
        if (session != null) {
            session.setLastActive(System.currentTimeMillis());
            return Optional.of(session);
        }
        return Optional.empty();
    }

    /**
     * 销毁会话 (隐私保护)
     */
    public void destroySession(String sessionId) {
        sessionStore.remove(sessionId);
    }

    /**
     * 清理过期会话 (30天)
     */
    public void cleanupExpiredSessions() {
        long now = System.currentTimeMillis();
        long thirtyDaysMs = 30L * 24 * 60 * 60 * 1000;

        sessionStore.entrySet().removeIf(entry -> {
            long age = now - entry.getValue().getCreatedAt();
            return age > thirtyDaysMs;
        });
    }

    // ========== 数据结构 ==========

    @Data
    @Builder
    public static class UserSession {
        private String sessionId;
        private String userId;           // 匿名或混淆的ID
        private String nickname;         // 显示昵称
        private String realName;         // 企业模式真实姓名
        private String maskId;           // 当前面具ID
        private String[] personality;    // 人格标签
        private String mode;             // anonymous | enterprise

        // 企业信息
        private String companyName;
        private String department;
        private String title;

        // 会话元数据
        private long createdAt;
        private long lastActive;
        private Map<String, Object> metadata; // 扩展字段

        public Map<String, Object> getMetadata() {
            if (metadata == null) {
                metadata = new HashMap<>();
            }
            return metadata;
        }
    }

    @Data
    @Builder
    public static class MaskInfo {
        private String id;
        private String name;
        private String icon;
        private String color;      // 十六进制颜色值
        private String personality; // 适合的人格：如"温柔,浪漫"
        private String description; // 可选描述
        private String imageUrl;    // 可选面具图片URL
    }
}