package com.iliyadev.springboot.controllers.users

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.users.Notification
import com.iliyadev.springboot.services.users.NotificationService
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.utils.ServiceResponse
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/notifications")
@CrossOrigin
class NotificationController {
    
    @Autowired
    private lateinit var service: NotificationService
    
    @Autowired
    private lateinit var userService: UserService
    
    @Autowired
    private lateinit var jwtUtil: JwtTokenUtils
    
    // اعلان‌های کاربر
    @GetMapping
    fun getMyNotifications(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "20") pageSize: Int,
        request: HttpServletRequest
    ): ResponseEntity<Page<Notification>> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val data = service.getByUser(user.id, pageIndex, pageSize)
                ResponseEntity.ok(data)
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    // تعداد اعلان‌های خوانده نشده
    @GetMapping("/unread-count")
    fun getUnreadCount(request: HttpServletRequest): ResponseEntity<Map<String, Long>> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val count = service.countUnread(user.id)
                ResponseEntity.ok(mapOf("count" to count))
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    // خوانده شده کردن یک اعلان
    @PostMapping("/{id}/read")
    fun markAsRead(@PathVariable id: Long): ResponseEntity<Notification> {
        return try {
            val data = service.markAsRead(id)
            if (data != null) {
                ResponseEntity.ok(data)
            } else {
                ResponseEntity.notFound().build()
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    // خوانده شده کردن همه اعلان‌ها
    @PostMapping("/read-all")
    fun markAllAsRead(request: HttpServletRequest): ResponseEntity<Map<String, Any>> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val count = service.markAllAsRead(user.id)
                ResponseEntity.ok(mapOf("success" to true, "count" to count))
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}
