package com.iliyadev.springboot.config

import org.springframework.context.annotation.Configuration
import org.springframework.messaging.simp.config.MessageBrokerRegistry
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker
import org.springframework.web.socket.config.annotation.StompEndpointRegistry
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer

@Configuration
@EnableWebSocketMessageBroker
class WebSocketConfig : WebSocketMessageBrokerConfigurer {
    
    override fun configureMessageBroker(registry: MessageBrokerRegistry) {
        // پیشوند برای topic های broadcast
        registry.enableSimpleBroker("/topic")
        // پیشوند برای پیام‌هایی که از کلاینت میان
        registry.setApplicationDestinationPrefixes("/app")
    }
    
    override fun registerStompEndpoints(registry: StompEndpointRegistry) {
        // Endpoint برای اتصال WebSocket
        registry.addEndpoint("/ws")
            .setAllowedOriginPatterns("*") // اجازه همه origin ها
            .withSockJS() // پشتیبانی از SockJS برای مرورگرهای قدیمی
            
        // Endpoint بدون SockJS برای اپ موبایل
        registry.addEndpoint("/ws-native")
            .setAllowedOriginPatterns("*")
    }
}
