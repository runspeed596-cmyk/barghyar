package com.iliyadev.springboot.services.websocket

import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Service

/**
 * سرویس ارسال نوتیفیکیشن Real-time از طریق WebSocket
 */
@Service
class WebSocketNotificationService(
    private val messagingTemplate: SimpMessagingTemplate
) {
    
    /**
     * ارسال نوتیف به همه کاربران متصل
     */
    fun broadcastNotification(notification: NotificationMessage) {
        messagingTemplate.convertAndSend("/topic/notifications", notification)
    }
    
    /**
     * ارسال نوتیف به یک کاربر خاص
     */
    fun sendToUser(userId: Long, notification: NotificationMessage) {
        messagingTemplate.convertAndSend("/topic/notifications/$userId", notification)
    }
}

/**
 * مدل پیام نوتیفیکیشن
 */
data class NotificationMessage(
    val id: Long,
    val title: String,
    val message: String,
    val type: String = "broadcast",
    val timestamp: Long = System.currentTimeMillis()
)
