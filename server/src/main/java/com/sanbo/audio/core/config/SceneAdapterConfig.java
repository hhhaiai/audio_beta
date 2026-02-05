package com.sanbo.audio.core.config;

import com.sanbo.audio.core.adapter.AnonymousSocialAdapter;
import com.sanbo.audio.core.adapter.TencentMeetingAdapter;
import com.sanbo.audio.core.identity.AnonymousIdGenerator;
import com.sanbo.audio.core.identity.MaskSystem;
import com.sanbo.audio.service.LiveKitTokenService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 场景适配器配置
 * 配置依赖注入
 */
@Configuration
public class SceneAdapterConfig {

    // AnonymousIdGenerator 和 MaskSystem 已有 @Component 注解，Spring 会自动扫描
    // 这里只需要配置需要手动创建的适配器 Bean

    @Bean
    public AnonymousSocialAdapter anonymousSocialAdapter(
            MaskSystem maskSystem,
            AnonymousIdGenerator idGenerator,
            LiveKitTokenService tokenService) {
        return new AnonymousSocialAdapter(maskSystem, idGenerator, tokenService);
    }

    @Bean
    public TencentMeetingAdapter tencentMeetingAdapter(LiveKitTokenService tokenService) {
        return new TencentMeetingAdapter(tokenService);
    }
}