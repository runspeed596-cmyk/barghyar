package com.iliyadev.springboot.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.client.RestTemplate

/**
 * REST Client Configuration
 * 
 * Provides RestTemplate bean for external API calls (IDPay, etc.)
 */
@Configuration
class RestClientConfig {
    
    @Bean
    fun restTemplate(): RestTemplate {
        return RestTemplate()
    }
}
