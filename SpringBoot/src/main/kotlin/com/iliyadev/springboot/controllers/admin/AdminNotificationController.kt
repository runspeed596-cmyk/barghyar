package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.users.Notification
import com.iliyadev.springboot.repositories.users.NotificationRepository
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.services.najva.NajvaService
import com.iliyadev.springboot.services.websocket.WebSocketNotificationService
import com.iliyadev.springboot.services.websocket.NotificationMessage
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.time.LocalDateTime

@RestController
@RequestMapping("api/admin/notifications")
@CrossOrigin
class AdminNotificationController {
    
    @Autowired
    private lateinit var repository: NotificationRepository
    
    @Autowired
    private lateinit var userRepository: UserRepository
    
    @Autowired
    private lateinit var najvaService: NajvaService
    
    @Autowired
    private lateinit var webSocketService: WebSocketNotificationService
    
    // لیست همه اعلان‌ها با صفحه‌بندی
    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int
    ): ServiceResponse<Page<Notification>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
            // Filter out system generated notifications
            val data = repository.findByTypeNotIn(listOf("PROPOSAL", "PROJECT"), pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ایجاد اعلان جدید برای کاربر مشخص
    @PostMapping
    fun create(@RequestBody request: CreateNotificationRequest): ServiceResponse<Notification> {
        return try {
            val user = userRepository.findById(request.userId).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            
            val notification = Notification(
                title = request.title,
                message = request.message,
                user = user,
                createdAt = LocalDateTime.now()
            )
            val saved = repository.save(notification)
            
            // ارسال Real-time به کاربر خاص
            webSocketService.sendToUser(user.id, NotificationMessage(
                id = saved.id,
                title = saved.title,
                message = saved.message,
                type = "personal"
            ))
            
            ServiceResponse(listOf(saved), HttpStatus.CREATED)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ارسال اعلان به همه کاربران (Broadcast)
    @PostMapping("/broadcast")
    fun broadcast(@RequestBody request: BroadcastNotificationRequest): ServiceResponse<Int> {
        return try {
            val notification = Notification(
                title = request.title,
                message = request.message,
                user = null,
                createdAt = LocalDateTime.now()
            )
            val saved = repository.save(notification)
            
            // Broadcast Real-time
            webSocketService.broadcastNotification(NotificationMessage(
                id = saved.id,
                title = saved.title,
                message = saved.message,
                type = "broadcast"
            ))
            
            // Return 1 as we created 1 record (representing all users)
            ServiceResponse(listOf(1), HttpStatus.CREATED, message = "اعلان عمومی با موفقیت ارسال شد")
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    /**
     * ارسال Push Notification به همه کاربران اپلیکیشن
     * - از طریق WebSocket (Real-time)
     * - ذخیره یک اعلان عمومی (Global) در دیتابیس
     */
    @Autowired
    private lateinit var smsService: com.iliyadev.springboot.services.sms.SmsService

    /**
     * ارسال پیام چندکاناله (Omni-channel Broadcast)
     */
    @PostMapping("/broadcast-v2")
    fun broadcastV2(@RequestBody request: MultiChannelBroadcastRequest): ServiceResponse<Map<String, Any>> {
        return try {
            val results = mutableMapOf<String, Any>()
            
            // 1. In-App (Database + WebSocket)
            if (request.channels.contains("IN_APP")) {
                val notification = Notification(
                    title = request.title,
                    message = request.message,
                    user = null,
                    createdAt = LocalDateTime.now()
                )
                val saved = repository.save(notification)
                webSocketService.broadcastNotification(NotificationMessage(
                    id = saved.id,
                    title = saved.title,
                    message = saved.message,
                    type = "broadcast"
                ))
                results["in_app"] = "Sent to all active users"
            }
            
            // 2. Push Notification (Najva)
            if (request.channels.contains("PUSH")) {
                try {
                    najvaService.sendPushToAll(request.title, request.message)
                    results["push"] = "Sent via Najva"
                } catch (e: Exception) {
                    results["push_error"] = e.message ?: "Unknown error"
                }
            }
            
            // 3. SMS
            if (request.channels.contains("SMS")) {
                // Fetch all users with phone numbers (Potentially slow for large userbase, should use batch job in prod)
                val users = userRepository.findAll()
                val phones = users.mapNotNull { it.phone }
                val count = smsService.sendBroadcast(phones, request.message)
                results["sms"] = "Sent to $count numbers"
            }
            
            ServiceResponse(listOf(results), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    
    // حذف اعلان
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            if (!repository.existsById(id)) {
                return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "اعلان یافت نشد")
            }
            repository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // تعداد کل اعلان‌ها
    @GetMapping("/count")
    fun count(): ServiceResponse<Long> {
        return try {
            val count = repository.count()
            ServiceResponse(listOf(count), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}

// Request DTOs
data class CreateNotificationRequest(
    val userId: Long,
    val title: String,
    val message: String
)

data class BroadcastNotificationRequest(
    val title: String,
    val message: String
)

data class PushBroadcastRequest(
    val title: String,
    val body: String
)

data class MultiChannelBroadcastRequest(
    val title: String,
    val message: String,
    val channels: List<String> // IN_APP, PUSH, SMS
)
