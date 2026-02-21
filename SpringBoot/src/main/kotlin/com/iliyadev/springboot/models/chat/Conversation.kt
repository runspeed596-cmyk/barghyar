package com.iliyadev.springboot.models.chat

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.projects.Proposal
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "conversations")
data class Conversation(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @ManyToOne
    @JoinColumn(name = "proposer_id")
    val participant1: User? = null, // Typically the contractor/sender

    @ManyToOne
    @JoinColumn(name = "acceptor_id")
    val participant2: User? = null, // Typically the client/receiver

    @ManyToOne
    @JoinColumn(name = "project_id")
    val project: Project? = null, // Connection to a project

    @ManyToOne
    @JoinColumn(name = "proposal_id")
    val proposal: Proposal? = null, // Connection to proposal that started this conversation

    @Column(columnDefinition = "TEXT")
    var lastMessageContent: String? = null,
    var lastMessageAt: LocalDateTime = LocalDateTime.now(),
    
    @Enumerated(EnumType.STRING)
    var status: com.iliyadev.springboot.models.enums.ConversationStatus = com.iliyadev.springboot.models.enums.ConversationStatus.ACTIVE,

    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    // Computed properties
    val proposalId: Long?
        get() = proposal?.id

    val projectId: Long?
        get() = project?.id

    val projectTitle: String?
        get() = project?.title
}
