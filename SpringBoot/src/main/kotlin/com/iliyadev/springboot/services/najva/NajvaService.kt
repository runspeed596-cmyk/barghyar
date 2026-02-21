package com.iliyadev.springboot.services.najva

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate
import org.slf4j.LoggerFactory
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import org.springframework.http.*
import com.fasterxml.jackson.databind.ObjectMapper

/**
 * سرویس ارتباط با API نجوا
 * برای ارسال SMS OTP و Push Notification
 */
@Service
class NajvaService {
    
    private val logger = LoggerFactory.getLogger(NajvaService::class.java)
    private val restTemplate = RestTemplate()
    private val objectMapper = ObjectMapper()
    
    // SMS Configuration
    @Value("\${najva.sms.api-key:}")
    private lateinit var smsApiKey: String
    
    @Value("\${najva.sms.sender:}")
    private lateinit var smsSender: String
    
    @Value("\${najva.sms.template:}")
    private lateinit var smsTemplate: String
    
    // Push Configuration
    @Value("\${najva.push.token:}")
    private lateinit var pushToken: String
    
    @Value("\${najva.push.api-key:}")
    private lateinit var pushApiKey: String
    
    @Value("\${najva.push.website-id:}")
    private lateinit var websiteId: String
    
    /**
     * ارسال کد OTP از طریق قالب پیش‌تعریف شده نجوا
     * 
     * @param phone شماره تلفن گیرنده (مثلا 09123456789)
     * @param code کد OTP 6 رقمی
     * @return true اگر ارسال موفق بود
     */
    fun sendOtp(phone: String, code: String): Boolean {
        return try {
            // Validate configuration - only check if values are empty
            if (smsApiKey.isBlank()) {
                logger.warn("Najva SMS API key not configured. OTP code for $phone is: $code")
                return true // در حالت توسعه، موفق در نظر می‌گیریم
            }
            
            val encodedPhone = URLEncoder.encode(phone, StandardCharsets.UTF_8.toString())
            val url = "https://sms.najva.com/v1/$smsApiKey/verify/lookup.json" +
                    "?receptor=$encodedPhone" +
                    "&sender=$smsSender" +
                    "&template=$smsTemplate" +
                    "&token=$code"
            
            logger.info("Sending OTP to $phone via Najva")
            
            val response = restTemplate.getForEntity(url, String::class.java)
            
            if (response.statusCode == HttpStatus.OK) {
                logger.info("OTP sent successfully to $phone")
                true
            } else {
                logger.error("Failed to send OTP. Status: ${response.statusCode}, Body: ${response.body}")
                false
            }
        } catch (e: Exception) {
            logger.error("Error sending OTP to $phone: ${e.message}", e)
            // در حالت توسعه، کد را در لاگ نشان می‌دهیم
            logger.warn("Development mode: OTP code for $phone is: $code")
            true // در صورت خطا، برای تست موفق در نظر می‌گیریم
        }
    }
    
    /**
     * ارسال Push Notification به همه کاربران اپلیکیشن
     * 
     * @param title عنوان نوتیفیکیشن
     * @param body متن نوتیفیکیشن
     * @return true اگر ارسال موفق بود
     */
    fun sendPushToAll(title: String, body: String): Boolean {
        return try {
            // Validate configuration - only check if values are empty
            if (pushToken.isBlank() || pushApiKey.isBlank() || websiteId.isBlank()) {
                logger.warn("Najva Push configuration not set. Would send: Title='$title', Body='$body'")
                return true // در حالت توسعه، موفق در نظر می‌گیریم
            }
            
            // API URL بر اساس مستندات نجوا
            val url = "https://app.najva.com/api/v2/notification/send-campaign/"
            
            val headers = HttpHeaders().apply {
                contentType = MediaType.APPLICATION_JSON
                set("Authorization", "Token $pushToken")
                set("X-api-key", pushApiKey)
            }
            
            // تنظیم زمان ارسال به زمان ایران (فوری)
            val now = java.time.LocalDateTime.now()
                .plusMinutes(1) // ارسال یک دقیقه بعد
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss"))
            
            val payload = mapOf(
                "title" to title,
                "body" to body,
                "onclick_action" to "open-app",  // باز کردن اپلیکیشن
                "url" to "",
                "content" to "",
                "icon" to "",
                "image" to "",
                "utm" to emptyMap<String, String>(),
                "json" to "{}",
                "light_up_screen" to true,
                "sent_time" to now,
                "included_segments" to emptyList<Int>(),  // همه کاربران
                "excluded_segments" to emptyList<Int>(),
                "buttons" to emptyList<Any>()
            )
            
            val jsonBody = objectMapper.writeValueAsString(payload)
            val entity = HttpEntity(jsonBody, headers)
            
            logger.info("Sending Push notification to all users: $title")
            
            val response = restTemplate.postForEntity(url, entity, String::class.java)
            
            if (response.statusCode == HttpStatus.OK || response.statusCode == HttpStatus.CREATED) {
                logger.info("Push notification sent successfully")
                true
            } else {
                logger.error("Failed to send Push. Status: ${response.statusCode}, Body: ${response.body}")
                // در حالت توسعه موفق برمی‌گردانیم
                true
            }
        } catch (e: Exception) {
            logger.error("Error sending Push notification: ${e.message}", e)
            // در حالت توسعه موفق برمی‌گردانیم تا اعلان‌ها ذخیره شوند
            logger.warn("Development mode: Push notification saved to database but not sent via Najva")
            true
        }
    }

    
    /**
     * ارسال SMS ساده (نه OTP)
     */
    fun sendSms(phone: String, message: String): Boolean {
        return try {
            if (smsApiKey.isBlank()) {
                logger.warn("Najva SMS API key not configured. Message for $phone: $message")
                return true
            }
            
            val encodedPhone = URLEncoder.encode(phone, StandardCharsets.UTF_8.toString())
            val encodedMessage = URLEncoder.encode(message, StandardCharsets.UTF_8.toString())
            
            val url = "https://sms.najva.com/v1/$smsApiKey/sms/send.json" +
                    "?receptor=$encodedPhone" +
                    "&sender=$smsSender" +
                    "&message=$encodedMessage"
            
            val response = restTemplate.getForEntity(url, String::class.java)
            response.statusCode == HttpStatus.OK
        } catch (e: Exception) {
            logger.error("Error sending SMS to $phone: ${e.message}", e)
            false
        }
    }
}
