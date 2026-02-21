package com.iliyadev.springboot.services.projects

import com.iliyadev.springboot.models.enums.ProposalStatus
import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ProposalRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import org.slf4j.LoggerFactory
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class ProposalService(
    private val proposalRepository: ProposalRepository,
    private val projectRepository: ProjectRepository,
    private val userRepository: UserRepository,
    private val chatService: com.iliyadev.springboot.services.chat.ChatService,
    private val notificationService: com.iliyadev.springboot.services.users.NotificationService
) {
    private val logger = LoggerFactory.getLogger(ProposalService::class.java)
    
    /**
     * Submit a new proposal for a project by fetching entities by ID
     * This is the primary method to use from controllers
     */
    @Transactional
    fun submitProposalForProject(
        projectId: Long,
        contractorId: Long,
        proposedPrice: Long,
        proposedTimeline: String?,
        coverLetter: String?,
        portfolioReferences: String?,
        approach: String?
    ): Proposal {
        // Fetch project entity
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("پروژه یافت نشد") }
        
        // Fetch contractor entity
        val contractor = userRepository.findById(contractorId)
            .orElseThrow { IllegalArgumentException("کاربر یافت نشد") }
        
        // Check if already submitted
        if (proposalRepository.existsByProjectIdAndContractorId(projectId, contractorId)) {
            throw IllegalStateException("شما قبلاً برای این پروژه پیشنهاد ارسال کرده‌اید")
        }
        
        // Create and save proposal with proper entity references
        val proposal = Proposal(
            proposedPrice = proposedPrice,
            proposedTimeline = proposedTimeline,
            coverLetter = coverLetter,
            portfolioReferences = portfolioReferences,
            approach = approach,
            status = ProposalStatus.PENDING,
            submittedAt = LocalDateTime.now(),
            project = project,
            contractor = contractor
        )
        
        val savedProposal = proposalRepository.save(proposal)
        
        // Update project proposal count
        projectRepository.save(project.copy(
            proposalCount = project.proposalCount + 1
        ))
        
        // Handle Notifications and Chat
        try {
            if (project.client != null) {
                // 1. Start Conversation (Linked to Proposal)
                val conversation = chatService.startConversationWithProposal(contractorId, project.client.id, savedProposal)
                
                // 2. Send Detailed Text Message (Human Readable as requested)
                val formattedPrice = String.format("%,d", proposedPrice)
                val messageContent = """
                    📋 پیشنهاد جدید برای پروژه "${project.title}"
                    
                    💰 قیمت پیشنهادی: $formattedPrice ریال
                    ⏱️ زمان انجام: ${proposedTimeline ?: "توافقی"}
                    
                    📝 توضیحات:
                    ${coverLetter ?: "بدون توضیحات"}
                    
                    ${if (approach != null) "روش انجام کار:\n$approach" else ""}
                """.trimIndent()
                
                chatService.sendMessage(contractorId, conversation.id, messageContent)
                
                // 4. Send Notification to Client
                notificationService.create(com.iliyadev.springboot.models.users.Notification(
                    user = project.client,
                    title = "پیشنهاد جدید برای پروژه «${project.title}»",
                    message = "${contractor.fullName ?: contractor.username}: مبلغ $formattedPrice ریال | مدت: ${proposedTimeline ?: "توافقی"}",
                    type = "PROPOSAL",
                    relatedProposalId = savedProposal.id,
                    relatedProjectId = projectId,
                    relatedConversationId = conversation.id,
                    actionUrl = "/messages?conversationId=${conversation.id}"
                ))
            }
        } catch (e: Exception) {
            logger.error("Failed to create chat/notification for proposal: ${e.message}")
        }
        
        logger.info("Proposal submitted: contractor=$contractorId, project=$projectId")
        return savedProposal
    }
    
    /**
     * Submit a new proposal for a project (legacy method)
     */
    @Transactional
    fun submitProposal(proposal: Proposal): Proposal {
        val projectId = proposal.projectId 
            ?: throw IllegalArgumentException("Project ID is required")
        val contractorId = proposal.contractorId 
            ?: throw IllegalArgumentException("Contractor ID is required")
        
        // Check if already submitted
        if (proposalRepository.existsByProjectIdAndContractorId(projectId, contractorId)) {
            throw IllegalStateException("You have already submitted a proposal for this project")
        }
        
        val savedProposal = proposalRepository.save(proposal.copy(
            status = ProposalStatus.PENDING,
            submittedAt = LocalDateTime.now()
        ))
        
        // Update project proposal count
        projectRepository.findById(projectId).ifPresent { project ->
            projectRepository.save(project.copy(
                proposalCount = project.proposalCount + 1
            ))
        }
        
        logger.info("Proposal submitted: contractor=$contractorId, project=$projectId")
        return savedProposal
    }
    
    /**
     * Update proposal details
     */
    @Transactional
    fun updateProposal(proposalId: Long, updatedProposal: Proposal): Proposal {
        val existing = proposalRepository.findById(proposalId)
            .orElseThrow { IllegalArgumentException("Proposal not found: $proposalId") }
        
        if (existing.status != ProposalStatus.PENDING) {
            throw IllegalStateException("Cannot update proposal in ${existing.status} status")
        }
        
        return proposalRepository.save(updatedProposal.copy(id = proposalId))
    }
    
    /**
     * Withdraw proposal
     */
    @Transactional
    fun withdrawProposal(proposalId: Long): Proposal {
        val proposal = proposalRepository.findById(proposalId)
            .orElseThrow { IllegalArgumentException("Proposal not found: $proposalId") }
        
        if (proposal.status != ProposalStatus.PENDING) {
            throw IllegalStateException("Cannot withdraw proposal in ${proposal.status} status")
        }
        
        val withdrawnProposal = proposalRepository.save(proposal.copy(
            status = ProposalStatus.WITHDRAWN
        ))
        
        // Update project proposal count
        proposal.projectId?.let { projectId ->
            projectRepository.findById(projectId).ifPresent { project ->
                projectRepository.save(project.copy(
                    proposalCount = (project.proposalCount - 1).coerceAtLeast(0)
                ))
            }
        }
        
        logger.info("Proposal $proposalId withdrawn")
        return withdrawnProposal
    }
    
    // ========== Query Methods ==========
    
    fun getProposalById(proposalId: Long): Proposal? {
        return proposalRepository.findById(proposalId).orElse(null)
    }
    
    fun getProposalsForProject(projectId: Long, pageable: Pageable): Page<Proposal> {
        return proposalRepository.findByProjectId(projectId, pageable)
    }
    
    fun getProposalsByContractor(contractorId: Long, pageable: Pageable): Page<Proposal> {
        return proposalRepository.findByContractorId(contractorId, pageable)
    }
    
    fun getPendingProposalsForProject(projectId: Long): List<Proposal> {
        return proposalRepository.findByProjectIdAndStatus(projectId, ProposalStatus.PENDING)
    }
    
    fun getAcceptedProposalsCount(contractorId: Long): Long {
        return proposalRepository.countByContractorIdAndStatus(contractorId, ProposalStatus.ACCEPTED)
    }
    
    fun getProposalsReceivedByClient(clientId: Long, pageable: Pageable): Page<Proposal> {
        return proposalRepository.findByProjectClientId(clientId, pageable)
    }
}
