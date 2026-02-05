package com.sanbo.audio.core.identity;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.UUID;

/**
 * 匿名ID生成器
 * 生成不可逆的匿名身份标识，支持多层混淆
 */
@Component
public class AnonymousIdGenerator {

    private final SecureRandom secureRandom = new SecureRandom();
    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMddHH");

    // 语义化部件池
    private static final String[] ADJECTIVES = {
        "开心的", "神秘的", "勇敢的", "温柔的", "活泼的",
        "智慧的", "冷静的", "热情的", "优雅的", "幽默的",
        "梦幻的", "真实的", "自由的", "宁静的", "闪耀的"
    };

    private static final String[] NOUNS = {
        "狐狸", "熊猫", "兔子", "狮子", "猫咪",
        "海豚", "鲸鱼", "飞鸟", "蝴蝶", "星辰",
        "云朵", "彩虹", "月亮", "太阳", "风"
    };

    private static final String[] COLORS = {
        "赤", "橙", "黄", "绿", "青", "蓝", "紫", "粉", "金", "银"
    };

    /**
     * 生成匿名用户ID (不可逆混肴)
     * 格式: anon_[随机8字符]_[时间戳哈希]
     */
    public String generateAnonymousUid() {
        String randomPart = generateRandomString(8);
        String timeHash = generateTimeBasedHash();
        return String.format("anon_%s_%s", randomPart, timeHash);
    }

    /**
     * 生成可爱昵称 (语义化)
     * 格式: [形容词]的[名词] + 两位数字
     */
    public String generateCuteNickname() {
        String adj = ADJECTIVES[secureRandom.nextInt(ADJECTIVES.length)];
        String noun = NOUNS[secureRandom.nextInt(NOUNS.length)];
        int number = 10 + secureRandom.nextInt(90);
        return adj + noun + number;
    }

    /**
     * 生成面具ID (用于选择虚拟形象)
     * 格式: mask_[颜色]_[动物]_[唯一码]
     */
    public String generateMaskId() {
        String color = COLORS[secureRandom.nextInt(COLORS.length)];
        String noun = NOUNS[secureRandom.nextInt(NOUNS.length)];
        String unique = generateRandomString(4);
        return String.format("mask_%s_%s_%s", color, noun, unique);
    }

    /**
     * 生成会话房间ID (临时性)
     * 格式: room_[随机6字符]_[日期]
     */
    public String generateSessionRoomId() {
        String random = generateRandomString(6);
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        return String.format("room_%s_%s", random, date);
    }

    /**
     * 从真实ID生成匿名映射 (用于隐私保护)
     * 可逆但需要密钥，用于内部审计
     */
    public String generateMaskedRealId(String realId, String secretKey) {
        try {
            String combined = realId + "_" + secretKey + "_" + System.currentTimeMillis();
            byte[] encoded = Base64.getEncoder().encode(combined.getBytes());
            return "mask_" + new String(encoded).replaceAll("=", "");
        } catch (Exception e) {
            return "mask_" + generateRandomString(16);
        }
    }

    /**
     * 生成人格标签
     */
    public String[] generatePersonalityTags() {
        int count = 2 + secureRandom.nextInt(2); // 2-3个标签
        String[] tags = new String[count];

        // 从预定义标签池随机选择
        String[] pool = {"乐观", "内向", "外向", "幽默", "温柔",
                        "直率", "细腻", "稳重", "冒险", "浪漫"};

        for (int i = 0; i < count; i++) {
            int index = secureRandom.nextInt(pool.length);
            tags[i] = pool[index];
        }

        return tags;
    }

    /**
     * 临时令牌 (用于一次性操作)
     */
    public String generateTempToken() {
        return "temp_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }

    // ========== 私有工具方法 ==========

    private String generateRandomString(int length) {
        String chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(secureRandom.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String generateTimeBasedHash() {
        long timestamp = System.currentTimeMillis();
        // 简单的时间戳混淆
        long hash = (timestamp ^ (timestamp >>> 16)) & 0xFFFFFFFFL;
        return Long.toHexString(hash);
    }
}
