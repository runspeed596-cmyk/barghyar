package com.iliyadev.springboot.models.chat

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.MessageType
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.projects.Proposal
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "messages")
data class Message(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id")
    val conversation: Conversation? = null,

    @ManyToOne
    @JoinColumn(name = "sender_id")
    val sender: User? = null,

    @Column(columnDefinition = "TEXT")
    var content: String = "",

    // ========== نوع پیام ==========
    @Enumerated(EnumType.STRING)
    val messageType: MessageType = MessageType.TEXT,

    // ========== ارجاع به پیشنهاد (برای کارت پیشنهاد) ==========
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposal_id")
    val proposal: Proposal? = null,

    // ========== ارجاع به پروژه ==========
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    val project: Project? = null,

    var isRead: Boolean = false,
    
    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    // Computed properties for easy access
    val proposalId: Long?
        get() = proposal?.id

    val projectId: Long?
        get() = project?.id

    val projectTitle: String?
        get() = project?.title

    val proposedPrice: Long?
        get() = proposal?.proposedPrice

    val proposedTimeline: String?
        get() = proposal?.proposedTimeline

    val coverLetter: String?
        get() = proposal?.coverLetter
}
