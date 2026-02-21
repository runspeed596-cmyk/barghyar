package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.chat.Message
import com.iliyadev.springboot.repositories.chat.MessageRepository
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/admin/chats")
@CrossOrigin
class AdminChatController {

    @Autowired
    private lateinit var conversationRepository: com.iliyadev.springboot.repositories.chat.ConversationRepository

    @Autowired
    private lateinit var messageRepository: MessageRepository

    @Autowired
    private lateinit var notificationService: com.iliyadev.springboot.services.users.NotificationService
    
    @GetMapping
    fun getAllMessages(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "20") pageSize: Int,
        @RequestParam(required = false) search: String?
    ): ServiceResponse<Page<Message>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
            val data = messageRepository.adminSearchMessages(search, pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Delete inappropriate message
    @DeleteMapping("/{id}")
    fun deleteMessage(@PathVariable id: Long): ServiceResponse<Boolean> {
         return try {
            if (!messageRepository.existsById(id)) {
                return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Message not found")
            }
            messageRepository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // Flag inappropriate message
    @PutMapping("/{id}/flag")
    fun flagMessage(@PathVariable id: Long): ServiceResponse<Message> {
        return try {
            val message = messageRepository.findById(id).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Message not found")
            
            if (!message.content.startsWith("[FLAGGED]")) {
                message.content = "[FLAGGED] " + message.content
                val saved = messageRepository.save(message)
                ServiceResponse(listOf(saved), HttpStatus.OK)
            } else {
                 ServiceResponse(listOf(message), HttpStatus.OK)
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Freeze Conversation
    @PostMapping("/conversations/{conversationId}/freeze")
    fun freezeConversation(@PathVariable conversationId: Long): ServiceResponse<Boolean> {
        return try {
            val conversation = conversationRepository.findById(conversationId).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Conversation not found")
            
            conversation.status = com.iliyadev.springboot.models.enums.ConversationStatus.BLOCKED
            conversationRepository.save(conversation)
            
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
             ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // Warn User
    @PostMapping("/users/{userId}/warn")
    fun warnUser(@PathVariable userId: Long, @RequestBody body: Map<String, String>): ServiceResponse<Boolean> {
        return try {
            val reason = body["reason"] ?: "Violation of terms"
            // Send notification
            notificationService.createNotification(
                userId = userId,
                title = "اخطار ادمین",
                message = "پیام اخطار دریافت کردید: $reason.",
                type = "WARNING"
            )
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    // Get All Conversations
    @GetMapping("/conversations")
    fun getAllConversations(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "20") pageSize: Int
    ): ServiceResponse<Page<com.iliyadev.springboot.models.chat.Conversation>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "lastMessageAt"))
            val data = conversationRepository.findAll(pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Get Messages for Conversation
    @GetMapping("/conversations/{id}/messages")
    fun getConversationMessages(
        @PathVariable id: Long,
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "50") pageSize: Int
    ): ServiceResponse<Page<Message>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize)
            val data = messageRepository.findByConversationIdOrderByCreatedAtDesc(id, pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
