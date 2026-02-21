package com.iliyadev.springboot.models.users

import com.iliyadev.springboot.models.customers.User
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "notifications")
data class Notification(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val title: String = "",              // عنوان اعلان
    val message: String = "",            // متن اعلان
    val type: String = "",               // نوع اعلان (PROPOSAL, PROJECT, SYSTEM)
    var isRead: Boolean = false,         // خوانده شده
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    // ========== ارجاعات ==========
    val relatedJobId: Long? = null,      // شناسه آگهی مرتبط (legacy)
    val relatedProposalId: Long? = null, // شناسه پیشنهاد مرتبط
    val relatedProjectId: Long? = null,  // شناسه پروژه مرتبط
    val relatedConversationId: Long? = null, // شناسه مکالمه مرتبط
    
    // URL برای هدایت کاربر هنگام کلیک
    val actionUrl: String? = null,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    val user: User? = null
)
