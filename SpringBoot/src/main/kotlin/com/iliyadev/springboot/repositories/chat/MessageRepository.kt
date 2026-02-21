package com.iliyadev.springboot.repositories.chat

import com.iliyadev.springboot.models.chat.Message
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface MessageRepository : JpaRepository<Message, Long> {
    fun findByConversationIdOrderByCreatedAtDesc(conversationId: Long, pageable: Pageable): Page<Message>
    
    fun countByConversationIdAndIsReadFalseAndSenderIdNot(conversationId: Long, userId: Long): Long

    fun findByConversationIdAndSenderIdNotAndIsReadFalse(conversationId: Long, userId: Long): List<Message>

    /**
     * تعداد کل پیام‌های خوانده نشده که به کاربر ارسال شده‌اند
     * (پیام‌هایی که فرستنده خود کاربر نیست و در مکالماتی که کاربر عضو آن است)
     */
    @Query("""
        SELECT COUNT(m) FROM Message m 
        JOIN m.conversation c 
        WHERE m.isRead = false 
        AND m.sender.id <> :userId 
        AND (c.participant1.id = :userId OR c.participant2.id = :userId)
    """)
    fun countTotalUnreadForUser(@Param("userId") userId: Long): Long

    // Admin Search
    @Query("""
        SELECT m FROM Message m 
        LEFT JOIN m.conversation c 
        LEFT JOIN c.project p 
        WHERE (:search IS NULL 
            OR LOWER(CAST(m.content AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)) 
            OR LOWER(CAST(m.sender.fullName AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string))
            OR LOWER(CAST(p.title AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string))
        )
    """)
    fun adminSearchMessages(@Param("search") search: String?, pageable: Pageable): Page<Message>
}
