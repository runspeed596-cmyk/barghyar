package com.iliyadev.springboot.controllers.chat

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.chat.Conversation
import com.iliyadev.springboot.models.chat.Message
import com.iliyadev.springboot.services.chat.ChatService
import com.iliyadev.springboot.services.customers.UserService
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import jakarta.servlet.http.HttpServletRequest

@RestController
@RequestMapping("/api/chat")
class ChatController(
    private val chatService: ChatService,
    private val userService: UserService,
    private val jwtTokenUtils: JwtTokenUtils
) {

    /**
     * دریافت لیست مکالمات کاربر
     */
    @GetMapping("/conversations")
    fun getConversations(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Page<Conversation>> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val pageable = PageRequest.of(page, size)
        return ResponseEntity.ok(chatService.getUserConversations(user.id, pageable))
    }

    /**
     * دریافت یک مکالمه خاص
     */
    @GetMapping("/conversations/{id}")
    fun getConversation(
        @PathVariable id: Long,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Conversation> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val conversation = chatService.getConversationById(id)
            ?: return ResponseEntity.notFound().build()
        
        // Verify user is participant
        if (conversation.participant1?.id != user.id && conversation.participant2?.id != user.id) {
            return ResponseEntity.status(403).build()
        }
        
        return ResponseEntity.ok(conversation)
    }

    /**
     * دریافت مکالمه بر اساس شناسه پیشنهاد
     */
    @GetMapping("/conversations/by-proposal/{proposalId}")
    fun getConversationByProposal(
        @PathVariable proposalId: Long,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Conversation> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val conversation = chatService.getConversationByProposalId(proposalId)
            ?: return ResponseEntity.notFound().build()
        
        // Verify user is participant
        if (conversation.participant1?.id != user.id && conversation.participant2?.id != user.id) {
            return ResponseEntity.status(403).build()
        }
        
        return ResponseEntity.ok(conversation)
    }

    /**
     * دریافت پیام‌های یک مکالمه
     */
    @GetMapping("/conversations/{id}/messages")
    fun getMessages(
        @PathVariable id: Long,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "50") size: Int,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Page<Message>> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        
        // Verify user is participant
        val conversation = chatService.getConversationById(id)
        if (conversation == null) {
            return ResponseEntity.notFound().build()
        }
        if (conversation.participant1?.id != user.id && conversation.participant2?.id != user.id) {
            return ResponseEntity.status(403).build()
        }
        
        // Mark messages as read
        chatService.markAsRead(id, user.id)
        
        val pageable = PageRequest.of(page, size)
        return ResponseEntity.ok(chatService.getConversationMessages(id, pageable))
    }

    /**
     * شروع مکالمه جدید
     */
    @PostMapping("/conversations")
    fun startConversation(
        @RequestBody request: StartConversationRequest,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Conversation> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val conversation = chatService.startConversation(user.id, request.targetUserId, request.projectId)
        return ResponseEntity.ok(conversation)
    }

    /**
     * ارسال پیام جدید
     */
    @PostMapping("/messages")
    fun sendMessage(
        @RequestBody request: SendMessageRequest,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Message> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val message = chatService.sendMessage(user.id, request.conversationId, request.content)
        return ResponseEntity.ok(message)
    }

    /**
     * تعداد پیام‌های خوانده نشده برای badge در هدر
     */
    @GetMapping("/unread-count")
    fun getUnreadCount(httpRequest: HttpServletRequest): ResponseEntity<Map<String, Long>> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        val count = chatService.getTotalUnreadCount(user.id)
        return ResponseEntity.ok(mapOf("count" to count))
    }

    /**
     * علامت‌گذاری پیام‌ها به عنوان خوانده شده
     */
    @PostMapping("/conversations/{id}/read")
    fun markAsRead(
        @PathVariable id: Long,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Any> {
        val user = getUserByToken(httpRequest) ?: return ResponseEntity.status(401).build()
        chatService.markAsRead(id, user.id)
        return ResponseEntity.ok(mapOf("success" to true))
    }

    private fun getUserByToken(request: HttpServletRequest): com.iliyadev.springboot.models.customers.User? {
        val authHeader = request.getHeader("Authorization")
        if (!authHeader.isNullOrBlank() && authHeader.startsWith("Bearer ")) {
            val token = authHeader.substring(7)
            try {
                val username = jwtTokenUtils.getUsernameFromToken(token)
                return userService.getByUsername(username)
            } catch (e: Exception) {
                return null
            }
        }
        return null
    }
}

data class StartConversationRequest(val targetUserId: Long, val projectId: Long? = null)
data class SendMessageRequest(val conversationId: Long, val content: String)
