package com.iliyadev.springboot.services.chat

import com.iliyadev.springboot.models.chat.Conversation
import com.iliyadev.springboot.models.chat.Message
import com.iliyadev.springboot.models.enums.MessageType
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.repositories.chat.ConversationRepository
import com.iliyadev.springboot.repositories.chat.MessageRepository
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.repositories.projects.ProposalRepository
import com.iliyadev.springboot.utils.exceptions.NotfoundExceptions
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class ChatService(
    private val conversationRepository: ConversationRepository,
    private val messageRepository: MessageRepository,
    private val userRepository: UserRepository,
    private val projectRepository: ProjectRepository,
    private val proposalRepository: ProposalRepository
) {

    fun getUserConversations(userId: Long, pageable: Pageable): Page<Conversation> {
        return conversationRepository.findByUserId(userId, pageable)
    }

    fun getConversationMessages(conversationId: Long, pageable: Pageable): Page<Message> {
        return messageRepository.findByConversationIdOrderByCreatedAtDesc(conversationId, pageable)
    }

    fun getConversationById(conversationId: Long): Conversation? {
        return conversationRepository.findById(conversationId).orElse(null)
    }

    fun getConversationByProposalId(proposalId: Long): Conversation? {
        return conversationRepository.findByProposalId(proposalId)
    }

    @Transactional
    fun startConversation(starterId: Long, targetId: Long, projectId: Long?): Conversation {
        // Check if conversation already exists (Handle duplicates gracefully)
        val existingList = conversationRepository.findByParticipants(starterId, targetId)
        if (existingList.isNotEmpty()) {
            return existingList[0]
        }

        val starter = userRepository.findById(starterId).orElseThrow { NotfoundExceptions("User not found") }
        val target = userRepository.findById(targetId).orElseThrow { NotfoundExceptions("User not found") }
        val project = projectId?.let { projectRepository.findById(it).orElse(null) }

        val conversation = Conversation(
            participant1 = starter,
            participant2 = target,
            project = project
        )
        return conversationRepository.save(conversation)
    }

    /**
     * شروع مکالمه با پیشنهاد
     * وقتی پیمانکار پیشنهاد ارسال می‌کند، یک مکالمه جدید با ارجاع به پیشنهاد ایجاد می‌شود
     */
    @Transactional
    fun startConversationWithProposal(contractorId: Long, clientId: Long, proposal: Proposal): Conversation {
        // Check if conversation for this proposal already exists
        val existingByProposal = conversationRepository.findByProposalId(proposal.id)
        if (existingByProposal != null) {
            return existingByProposal
        }

        val contractor = userRepository.findById(contractorId).orElseThrow { NotfoundExceptions("Contractor not found") }
        val client = userRepository.findById(clientId).orElseThrow { NotfoundExceptions("Client not found") }

        val conversation = Conversation(
            participant1 = contractor,
            participant2 = client,
            project = proposal.project,
            proposal = proposal,
            lastMessageContent = "پیشنهاد جدید ارسال شد",
            lastMessageAt = LocalDateTime.now()
        )
        return conversationRepository.save(conversation)
    }

    /**
     * ارسال کارت پیشنهاد به عنوان اولین پیام در مکالمه
     */
    @Transactional
    fun sendProposalCardMessage(senderId: Long, conversation: Conversation, proposal: Proposal): Message {
        val sender = userRepository.findById(senderId).orElseThrow { NotfoundExceptions("User not found") }

        val message = Message(
            conversation = conversation,
            sender = sender,
            content = "پیشنهاد جدید برای پروژه «${proposal.project?.title ?: "بدون عنوان"}»",
            messageType = MessageType.PROPOSAL_CARD,
            proposal = proposal,
            project = proposal.project,
            createdAt = LocalDateTime.now(),
            isRead = false
        )

        val savedMessage = messageRepository.save(message)

        // Update conversation last message
        conversation.apply {
            lastMessageContent = "پیشنهاد جدید ارسال شد"
            lastMessageAt = LocalDateTime.now()
        }
        conversationRepository.save(conversation)

        return savedMessage
    }

    /**
     * ارسال پیام سیستمی (مثل تغییر وضعیت پروژه)
     */
    @Transactional
    fun sendSystemMessage(conversation: Conversation, content: String, project: Project? = null): Message {
        val message = Message(
            conversation = conversation,
            sender = null, // System message
            content = content,
            messageType = MessageType.SYSTEM,
            project = project,
            createdAt = LocalDateTime.now(),
            isRead = false
        )

        val savedMessage = messageRepository.save(message)

        conversation.apply {
            lastMessageContent = content
            lastMessageAt = LocalDateTime.now()
        }
        conversationRepository.save(conversation)

        return savedMessage
    }

    @Transactional
    fun sendMessage(senderId: Long, conversationId: Long, content: String): Message {
        val conversation = conversationRepository.findById(conversationId)
            .orElseThrow { NotfoundExceptions("Conversation not found") }

        val sender = userRepository.findById(senderId)
            .orElseThrow { NotfoundExceptions("User not found") }

        // Verify participant
        if (conversation.participant1?.id != senderId && conversation.participant2?.id != senderId) {
            throw IllegalAccessException("User is not a participant in this conversation")
        }

        val message = Message(
            conversation = conversation,
            sender = sender,
            content = content,
            messageType = MessageType.TEXT,
            createdAt = LocalDateTime.now(),
            isRead = false
        )

        val savedMessage = messageRepository.save(message)

        // Update conversation last message
        conversation.apply {
            lastMessageContent = content
            lastMessageAt = LocalDateTime.now()
        }
        conversationRepository.save(conversation)

        return savedMessage
    }
    
    @Transactional
    fun markAsRead(conversationId: Long, userId: Long) {
        val messages = messageRepository.findByConversationIdAndSenderIdNotAndIsReadFalse(conversationId, userId)
        messages.forEach { it.isRead = true }
        messageRepository.saveAll(messages)
    }

    /**
     * تعداد کل پیام‌های خوانده نشده کاربر در همه مکالمات
     */
    fun getTotalUnreadCount(userId: Long): Long {
        return messageRepository.countTotalUnreadForUser(userId)
    }
}
