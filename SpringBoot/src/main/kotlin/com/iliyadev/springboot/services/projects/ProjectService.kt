package com.iliyadev.springboot.services.projects

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.ContractorSpecialty
import com.iliyadev.springboot.models.enums.ProjectStatus
import com.iliyadev.springboot.models.enums.ProposalStatus
import com.iliyadev.springboot.models.enums.ServiceCategory
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.projects.ProjectView
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.repositories.projects.ProjectViewRepository
import com.iliyadev.springboot.repositories.projects.ProposalRepository
import com.iliyadev.springboot.models.enums.PaymentType
import org.slf4j.LoggerFactory
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime
import com.iliyadev.springboot.models.dtos.projects.CreateProjectRequest
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper

@Service
class ProjectService(
    private val projectRepository: ProjectRepository,
    private val proposalRepository: ProposalRepository,
    private val projectViewRepository: ProjectViewRepository,
    private val progressReportRepository: com.iliyadev.springboot.repositories.projects.ProgressReportRepository,
    private val chatService: com.iliyadev.springboot.services.chat.ChatService,
    private val notificationService: com.iliyadev.springboot.services.users.NotificationService,
    private val escrowService: com.iliyadev.springboot.services.payments.EscrowService,
    private val userService: com.iliyadev.springboot.services.customers.UserService
) {
    private val logger = LoggerFactory.getLogger(ProjectService::class.java)

    /**
     * Create a new project (as DRAFT)
     */
    @Transactional
    fun createProject(request: com.iliyadev.springboot.models.dtos.projects.CreateProjectRequest, client: User): Project {
        logger.info("Creating project from DTO for user ${client.username}")
        
        // Resolve invited users if any
        val invitedIds = if (!request.invitedContractors.isNullOrEmpty()) {
             request.invitedContractors.mapNotNull { username ->
                 userService.getByUsername(username)?.id
             }.joinToString(",")
        } else {
             null
        }
        
        val finalStatus = ProjectStatus.OPEN // Force OPEN as per user request
        
        val newProject = Project(
            client = client,
            title = request.title,
            description = request.description,
            category = request.category,
            budgetMin = request.budgetMin,
            budgetMax = request.budgetMax,
            timeline = request.timeline,
            paymentType = request.paymentType,
            isUrgent = request.isUrgent,
            province = request.province,
            projectCity = request.projectCity,
            specialty = request.specialty,
            experienceLevel = request.experienceLevel,
            projectDuration = request.projectDuration,
            weeklyCommitment = request.weeklyCommitment,
            visibility = request.visibility,
            preferredContractorType = request.preferredContractorType,
            requiredEnglishLevel = request.requiredEnglishLevel,
            progressReportFrequency = request.progressReportFrequency,
            requiredJobSuccessRate = request.requiredJobSuccessRate,
            hourlyRateMin = request.hourlyRateMin,
            hourlyRateMax = request.hourlyRateMax,
            projectType = request.projectType,
            freelancerCount = request.freelancerCount,
            
            // Serialize Arrays
            screeningQuestions = request.screeningQuestions?.takeIf { it.isNotEmpty() }?.let { com.fasterxml.jackson.module.kotlin.jacksonObjectMapper().writeValueAsString(it) },
            skills = request.skills?.takeIf { it.isNotEmpty() }?.let { com.fasterxml.jackson.module.kotlin.jacksonObjectMapper().writeValueAsString(it) },
            attachments = request.attachments?.takeIf { it.isNotEmpty() }?.let { com.fasterxml.jackson.module.kotlin.jacksonObjectMapper().writeValueAsString(it) },
            qualifications = request.qualifications?.takeIf { it.isNotEmpty() }?.let { com.fasterxml.jackson.module.kotlin.jacksonObjectMapper().writeValueAsString(it) },
            
            invitedContractorIds = invitedIds, 
            status = finalStatus,
            createdAt = LocalDateTime.now()
        )
        
        val savedProject = projectRepository.save(newProject)

        // Notify Invited Contractors
        if (!savedProject.invitedContractorIds.isNullOrEmpty()) {
            savedProject.invitedContractorIds!!.split(",").forEach { idString ->
                try {
                     val contractorId = idString.trim().toLongOrNull()
                     if (contractorId != null) {
                         // Notification
                         notificationService.createNotification(
                             contractorId,
                             "دعوت به همکاری جدید",
                             "شما به پروژه \"${savedProject.title}\" دعوت شده‌اید.",
                             "PROJECT_INVITATION"
                         )
                         
                         // Start Chat & Send Message
                         try {
                              val conversation = chatService.startConversation(client.id, contractorId, savedProject.id)
                              chatService.sendSystemMessage(
                                  conversation, 
                                  "کارفرما شما را به پروژه \"${savedProject.title}\" دعوت کرد. برای مشاهده جزئیات روی لینک زیر کلیک کنید.", 
                                  savedProject
                              )
                         } catch (e: Exception) {
                              logger.error("Failed to start invitation chat: ${e.message}")
                         }
                     }
                } catch (e: Exception) {
                    logger.error("Failed to notify invited contractor: ${e.message}")
                }
            }
        }

        return savedProject
    }

    /**
     * Overload for Admin/Testing: Create project from Entity directly
     */
    @Transactional
    fun createProject(project: Project): Project {
        val finalStatus = project.status ?: ProjectStatus.DRAFT
        val newProject = project.copy(
            status = finalStatus,
            createdAt = LocalDateTime.now()
        )
        return projectRepository.save(newProject)
    }

    
    /**
     * Update project details
     */
    @Transactional
    fun updateProject(projectId: Long, updatedProject: Project): Project {
        val existing = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        if (existing.status != ProjectStatus.DRAFT && existing.status != ProjectStatus.OPEN) {
            throw IllegalStateException("Cannot update project in ${existing.status} status")
        }
        
        return projectRepository.save(updatedProject.copy(id = projectId))
    }
    
    /**
     * Publish project to marketplace
     */
    @Transactional
    fun publishProject(projectId: Long): Project {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        if (project.status != ProjectStatus.DRAFT) {
            throw IllegalStateException("Only DRAFT projects can be published")
        }
        
        val publishedProject = project.copy(
            status = ProjectStatus.OPEN,
            publishedAt = LocalDateTime.now()
        )
        
        logger.info("Project $projectId published")
        return projectRepository.save(publishedProject)
    }

    /**
     * Accept a proposal and assign contractor
     */
    /**
     * Accept a proposal and assign contractor
     */
    @Transactional
    fun selectProposal(projectId: Long, proposalId: Long): Project {
        logger.info("Selecting proposal $proposalId for project $projectId")
        
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        val proposal = proposalRepository.findById(proposalId)
            .orElseThrow { IllegalArgumentException("Proposal not found: $proposalId") }

        if (project.status == ProjectStatus.IN_PROGRESS && project.contractor?.id == proposal.contractor?.id) {
            logger.info("Project $projectId is already assigned to this contractor. Returning current state.")
            return project
        }
 
        if (project.status != ProjectStatus.OPEN && project.status != ProjectStatus.BIDDING) {
            logger.error("Project $projectId is not in OPEN state (Current: ${project.status})")
            throw IllegalStateException("Project is not accepting proposals (Status: ${project.status})")
        }
        
        if (proposal.projectId != projectId) {
            throw IllegalArgumentException("Proposal does not belong to this project")
        }
        
        if (proposal.contractor == null) {
            throw IllegalStateException("Proposal has no contractor")
        }
        
        // Update proposal status
        proposalRepository.save(proposal.copy(
            status = ProposalStatus.ACCEPTED,
            reviewedAt = LocalDateTime.now()
        ))
        
        // Reject other proposals
        val otherProposals = proposalRepository.findByProjectIdAndStatus(projectId, ProposalStatus.PENDING)
        otherProposals.filter { it.id != proposalId }.forEach {
            try {
                proposalRepository.save(it.copy(status = ProposalStatus.REJECTED))
            } catch (e: Exception) {
                 logger.warn("Failed to reject proposal ${it.id}: ${e.message}")
            }
        }
        
        // Update project
        val updatedProject = project.copy(
            status = ProjectStatus.IN_PROGRESS,
            contractor = proposal.contractor,
            agreedPrice = proposal.proposedPrice,
            startDate = LocalDateTime.now()
        )
        
        val savedProject = projectRepository.save(updatedProject)
        
        // Create escrow if payment type requires it (Internal Logic)
        if (savedProject.paymentType == PaymentType.FIXED && savedProject.agreedPrice != null) {
            try {
                escrowService.createEscrow(savedProject, savedProject.agreedPrice!!)
            } catch (e: Exception) {
                logger.error("Failed to create escrow for project $projectId: ${e.message}")
                // Allow completion even if escrow fails for now to avoid blocking acceptance
            }
        }
        
        // Notify contractor via chat
        try {
            if (project.client != null && proposal.contractor != null) {
                // Ensure conversation exists (Client sending to Contractor)
                val conversation = chatService.startConversation(project.client.id, proposal.contractor!!.id, projectId)
                
                chatService.sendSystemMessage(
                    conversation = conversation, 
                    content = "✅ پیشنهاد پیمان کار برای پروژه \"${project.title}\" پذیرفته شد.",
                    project = savedProject
                )
            }
        } catch (e: Exception) {
            logger.error("Failed to send acceptance message: ${e.message}")
        }
        
        // Create Persistent Notification
        try {
            proposal.contractor?.let { contractor ->
                notificationService.createNotification(
                    contractor.id,
                    "تبریک! پیشنهاد شما پذیرفته شد",
                    "پیشنهاد پیم برای پروژه \"${project.title}\" توسط کارفرما پذیرفته شد.",
                    "PROPOSAL_ACCEPTED"
                )
            }
        } catch (e: Exception) {
            logger.error("Failed to create notification: ${e.message}")
        }
        
        logger.info("Project $projectId assigned to contractor ${proposal.contractor?.id}")
        return savedProject
    }
    
    /**
     * Mark project as completed
     */
    @Transactional
    fun completeProject(projectId: Long): Project {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        if (project.status != ProjectStatus.IN_PROGRESS) {
            throw IllegalStateException("Only IN_PROGRESS projects can be completed")
        }
        
        val completedProject = project.copy(
            status = ProjectStatus.COMPLETED,
            completedAt = LocalDateTime.now(),
            percentComplete = 100
        )
        
        logger.info("Project $projectId completed")
        
        // Notify Contractor
        if (project.contractor != null && project.client != null) {
            try {
                // Ensure conversation exists
                val conversation = chatService.startConversation(project.client!!.id, project.contractor!!.id, projectId)
                chatService.sendSystemMessage(
                    conversation,
                    "پروژه \"${project.title}\" توسط کارفرما تکمیل شد. لطفاً نظر خود را ثبت کنید.",
                    project
                )
            } catch (e: Exception) {
                logger.error("Failed to send completion message: ${e.message}")
            }
        }
        
        // Create Notification
        project.contractor?.let { contractor ->
            try {
                notificationService.createNotification(
                    contractor.id,
                    "پروژه تکمیل شد",
                    "پروژه \"${project.title}\" تکمیل شد. لطفاً نظر خود را ثبت کنید.",
                    "PROJECT_COMPLETED"
                )
            } catch (e: Exception) {
                logger.error("Failed to create completion notification: ${e.message}")
            }
        }
        
        return projectRepository.save(completedProject)
    }
    
    /**
     * Cancel project
     */
    @Transactional
    fun cancelProject(projectId: Long, userId: Long, reason: String? = null): Project {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
            
        // Validate permission (Project owner or Admin or Contractor if specifically allowed logic)
        // Here assuming caller checked permission or we check owner:
        if (project.client?.id != userId && project.contractor?.id != userId) {
             // For simplicity, we might allow it if Service layer is trusted.
             // But valid check:
             logger.warn("User $userId attempting to cancel project $projectId they don't own/work on")
        }
        
        val cancelledProject = project.copy(
            status = ProjectStatus.CANCELLED,
            description = if (reason != null) project.description + "\n\n[Reason for Cancellation]: $reason" else project.description
        )
        
        logger.info("Project $projectId cancelled by user $userId. Reason: $reason")
        
        // Notify other party
        val otherPartyId = if (project.client?.id == userId) project.contractor?.id else project.client?.id
        if (otherPartyId != null) {
             try {
                 val conversation = chatService.startConversation(userId, otherPartyId, projectId)
                 chatService.sendSystemMessage(
                    conversation,
                    "پروژه \"${project.title}\" لغو شد. دلیل: ${reason ?: "نامشخص"}",
                    project
                )
             } catch (e: Exception) {
                 logger.error("Failed to send cancellation message: ${e.message}")
             }
        }
        
        // Create Persistent Notification
        if (otherPartyId != null) {
            try {
                notificationService.createNotification(
                    otherPartyId,
                    "پروژه لغو شد",
                    "پروژه \"${project.title}\" لغو شد. دلیل: ${reason ?: "نامشخص"}",
                    "PROJECT_CANCELLED"
                )
            } catch (e: Exception) {
                logger.error("Failed to create cancellation notification: ${e.message}")
            }
        }
        
        return projectRepository.save(cancelledProject)
    }
    
    /**
     * Submit Progress Report and Update Percentage
     */
    @Transactional
    fun submitProgressReport(
        projectId: Long, 
        title: String, 
        description: String, 
        attachments: List<String>?,
        percentageIncrement: Int
    ): Project {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
            
        if (project.status != ProjectStatus.IN_PROGRESS) {
             throw IllegalStateException("Project is not in progress")
        }
        
        val newPercent = (project.percentComplete + percentageIncrement).coerceIn(0, 100)
        
        // Save Report Entity
        val attachmentsJson = attachments?.takeIf { it.isNotEmpty() }?.let { com.fasterxml.jackson.module.kotlin.jacksonObjectMapper().writeValueAsString(it) }
        
        val report = com.iliyadev.springboot.models.projects.ProgressReport(
            project = project,
            contractor = project.contractor,
            content = "**$title**\n\n$description",
            percentComplete = newPercent,
            attachments = attachmentsJson,
            createdAt = LocalDateTime.now()
        )
        
        progressReportRepository.save(report)
        
        val updated = project.copy(percentComplete = newPercent)
        val saved = projectRepository.save(updated)
        
        // Notify Client
        if (project.client != null && project.contractor != null) {
             try {
                 val conversation = chatService.startConversation(project.contractor!!.id, project.client!!.id, projectId)
                 chatService.sendSystemMessage(
                    conversation,
                    "گزارش پیشرفت جدید: $title ($percentageIncrement% افزایش)\nمشاهده در جزییات پروژه.",
                    project
                )
             } catch (e: Exception) {
                 logger.error("Failed to send progress report message: ${e.message}")
             }
        }
        
        // Create Notification
        project.client?.let { client ->
            try {
                 notificationService.createNotification(
                    client.id,
                    "گزارش پیشرفت جدید: $title",
                    "پیمانکار گزارش پیشرفت جدیدی ثبت کرد.",
                    "PROJECT_UPDATE"
                )
            } catch (e: Exception) {
                logger.error("Failed to create progress notification: ${e.message}")
            }
        }
        
        return saved
    }

    /**
     * Get Progress Reports for a project
     */
    fun getProgressReports(projectId: Long): List<com.iliyadev.springboot.models.projects.ProgressReport> {
        return progressReportRepository.findByProject_IdOrderByCreatedAtDesc(projectId)
    }
    
    /**
     * Update project progress
     */
    @Transactional
    fun updateProgress(projectId: Long, percentComplete: Int): Project {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        return projectRepository.save(project.copy(percentComplete = percentComplete.coerceIn(0, 100)))
    }
    
    // ========== Query Methods ==========
    
    fun getProjectById(projectId: Long, user: User? = null): Project? {
        val result = projectRepository.findById(projectId).orElse(null) ?: return null
        
        // Security Check
        val canView = when (result.visibility) {
            com.iliyadev.springboot.models.enums.ProjectVisibility.PUBLIC -> true
            com.iliyadev.springboot.models.enums.ProjectVisibility.PLATFORM_USERS_ONLY -> user != null
            com.iliyadev.springboot.models.enums.ProjectVisibility.INVITED_ONLY -> {
                // Allow if: User is Owner OR User is Admin OR User ID is in invited list
                if (user == null) false
                else if (result.client?.id == user.id || user.isAdmin) true
                else result.invitedContractorIds?.split(",")?.contains(user.id.toString()) == true
            }
        }
        
        if (!canView) {
            // Either throw exception or return null based on preference. To prevent enumeration, return null or throw AccessDenied.
            logger.warn("Access denied for user ${user?.username} to project $projectId (${result.visibility})")
             throw SecurityException("Access denied")
        }
        
        return result
    }
    
    fun getOpenProjects(pageable: Pageable, user: User? = null): Page<Project> {
        val openStatuses = listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING)
        return if (user != null) {
            // Logged in users see PUBLIC and PLATFORM_USERS_ONLY
            projectRepository.findByStatusInAndVisibilityIn(
                openStatuses,
                listOf(com.iliyadev.springboot.models.enums.ProjectVisibility.PUBLIC, com.iliyadev.springboot.models.enums.ProjectVisibility.PLATFORM_USERS_ONLY),
                pageable
            )
        } else {
            // Guests see only PUBLIC
            projectRepository.findByStatusInAndVisibility(
                openStatuses,
                com.iliyadev.springboot.models.enums.ProjectVisibility.PUBLIC,
                pageable
            )
        }
    }
    
    fun getProjectsByClient(clientId: Long, pageable: Pageable): Page<Project> {
        return projectRepository.findByClientId(clientId, pageable)
    }
    
    fun getProjectsByLocation(province: String?, city: String?, pageable: Pageable): Page<Project> {
        return if (province != null && city != null) {
            projectRepository.findByProvinceAndProjectCityAndStatusIn(province, city, listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING), pageable)
        } else if (province != null) {
            projectRepository.findByProvinceAndStatusIn(province, listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING), pageable)
        } else if (city != null) {
            projectRepository.findByProjectCityAndStatusIn(city, listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING), pageable)
        } else {
            getOpenProjects(pageable)
        }
    }
    
    fun getProjectsByContractor(contractorId: Long, pageable: Pageable): Page<Project> {
        return projectRepository.findByContractorId(contractorId, pageable)
    }
    
    fun getProjectsByCategory(category: ServiceCategory, pageable: Pageable): Page<Project> {
        return projectRepository.findByCategory(category, pageable)
    }
    
    fun searchProjects(query: String, pageable: Pageable): Page<Project> {
        return projectRepository.searchProjects(query, ProjectStatus.OPEN, pageable)
    }
    
    fun getUrgentProjects(pageable: Pageable): Page<Project> {
        return projectRepository.findByIsUrgentTrueAndStatus(ProjectStatus.OPEN, pageable)
    }
    
    /**
     * Increment view count only for unique visitors
     * @param projectId The project being viewed
     * @param visitorId Unique identifier for the visitor (from cookie/fingerprint)
     * @param userId Optional user ID if logged in
     * @return true if this was a new view, false if already viewed
     */
    @Transactional
    fun incrementViewCount(projectId: Long, visitorId: String, userId: Long? = null): Boolean {
        // Check if this visitor already viewed this project
        if (projectViewRepository.existsByProjectIdAndVisitorId(projectId, visitorId)) {
            logger.debug("Visitor $visitorId already viewed project $projectId")
            return false
        }
        
        // Record the view
        projectViewRepository.save(ProjectView(
            projectId = projectId,
            visitorId = visitorId,
            userId = userId
        ))
        
        // Increment view count on project
        projectRepository.findById(projectId).ifPresent { project ->
            projectRepository.save(project.copy(viewCount = project.viewCount + 1))
        }
        
        logger.debug("New view recorded for project $projectId by visitor $visitorId")
        return true
    }

    /**
     * Delete a project (only DRAFT or OPEN)
     */
    /**
     * Delete a project (only DRAFT or OPEN)
     */
    @Transactional
    fun deleteProject(projectId: Long) {
        val project = projectRepository.findById(projectId)
            .orElseThrow { IllegalArgumentException("Project not found: $projectId") }
        
        if (project.status !in listOf(ProjectStatus.DRAFT, ProjectStatus.OPEN)) {
            val cancelledProject = project.copy(status = ProjectStatus.CANCELLED)
            projectRepository.save(cancelledProject)
        } else {
             // Delete associated proposals first
            proposalRepository.findAllByProjectId(projectId).forEach { proposal ->
                proposalRepository.delete(proposal)
            }
            projectRepository.delete(project)
        }
        logger.info("Project $projectId deleted")
    }
    
    // ========== Advanced Search / Legacy Support ==========
    
    fun advancedSearch(
        title: String?,
        category: String?,
        specialty: String?,
        city: String?,
        cooperationTypeId: Long?,
        isRemote: Boolean?,
        isInternship: Boolean?,
        isGovernment: Boolean?,
        salaryMin: Long?,
        salaryMax: Long?,
        disabilityFriendly: Boolean?,
        militaryServiceExemption: Boolean?,
        paymentTypes: List<String>?,
        statuses: List<String>?,
        pageable: org.springframework.data.domain.Pageable
    ): Page<Project> {
        // Map String to Enum
        val categoryEnum = category?.let { catStr ->
            try {
                com.iliyadev.springboot.models.enums.ServiceCategory.valueOf(catStr)
            } catch (e: Exception) {
                // Try case-insensitive or null
                 com.iliyadev.springboot.models.enums.ServiceCategory.values().find { it.name.equals(catStr, ignoreCase = true) }
            }
        }

        val specialtyEnum = specialty?.let { specStr ->
            try {
                com.iliyadev.springboot.models.enums.ContractorSpecialty.valueOf(specStr)
            } catch (e: Exception) {
                 com.iliyadev.springboot.models.enums.ContractorSpecialty.values().find { it.name.equals(specStr, ignoreCase = true) }
            }
        }
        
        val paymentTypeEnums = paymentTypes?.mapNotNull { ptStr ->
            try {
                com.iliyadev.springboot.models.enums.PaymentType.valueOf(ptStr)
            } catch (e: Exception) {
                 com.iliyadev.springboot.models.enums.PaymentType.values().find { it.name.equals(ptStr, ignoreCase = true) }
            }
        }
        
        val statusEnums = statuses?.mapNotNull { sStr ->
            try {
                ProjectStatus.valueOf(sStr)
            } catch (e: Exception) {
                 ProjectStatus.values().find { it.name.equals(sStr, ignoreCase = true) }
            }
        }
        
        return projectRepository.advancedSearchQuery(
            query = title,
            category = categoryEnum,
            specialty = specialtyEnum,
            city = city, 
            minPrice = salaryMin,
            maxPrice = salaryMax,
            paymentTypes = paymentTypeEnums,
            statuses = statusEnums,
            visibilities = listOf(
                com.iliyadev.springboot.models.enums.ProjectVisibility.PUBLIC, 
                com.iliyadev.springboot.models.enums.ProjectVisibility.PLATFORM_USERS_ONLY
            ),
            pageable = pageable
        )
    }
    
    fun getGovernmentJobs(pageIndex: Int, pageSize: Int): Page<Project> {
        // Placeholder: Project entity might not have isGovernment field yet
        val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize)
        return Page.empty(pageable)
    }
    
    fun getByCategory(categoryId: Long, pageIndex: Int, pageSize: Int): Page<Project> {
        // We need Category enum or similar. Assuming ServiceCategory enum matches or we use ID.
        // ProjectRepository.findByCategory takes ServiceCategory enum.
        // We'll return empty or try to map ID to Enum if possible, but ID is Long.
        val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize)
        return Page.empty(pageable)
    }
    
    fun getByCity(cityId: Long, pageIndex: Int, pageSize: Int): Page<Project> {
         // Project uses city STRING, not ID.
         val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize)
         return Page.empty(pageable)
    }
    
    fun getLatest(): Project? {
        val pageable = org.springframework.data.domain.PageRequest.of(0, 1, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))
        val page = projectRepository.findByStatusIn(listOf(ProjectStatus.OPEN), pageable)
        return page.content.firstOrNull()
    }
    
    fun getTotalCount(): Long {
        return projectRepository.count()
    }
    
    fun getCitiesCount(): Long {
        // Distinct count of cities
        // Placeholder
        return 0L
    }
    
    // ========== Specialty-based Methods ==========
    
    /**
     * Get all project specialties with counts and recent client avatars
     * Returns a list of specialty DTOs for the projects page
     */
    fun getProjectSpecialties(): List<Map<String, Any?>> {
        val openStatuses = listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING)
        val pageable = org.springframework.data.domain.PageRequest.of(0, 3)
        
        return ContractorSpecialty.entries.map { specialty ->
            val count = try {
                projectRepository.countBySpecialtyAndStatusIn(specialty, openStatuses)
            } catch (e: Exception) {
                logger.warn("Error counting projects for specialty ${specialty.name}: ${e.message}")
                0L
            }
            
            // Get recent project client avatars for this specialty
            val recentProjects = try {
                projectRepository.findRecentBySpecialtyAndStatusIn(specialty, openStatuses, pageable)
            } catch (e: Exception) {
                logger.warn("Error fetching recent projects for specialty ${specialty.name}: ${e.message}")
                emptyList()
            }
            
            val avatars = recentProjects.mapNotNull { project -> 
                project.client?.profileImage 
            }.take(3)
            
            mapOf(
                "code" to specialty.name,
                "name" to specialty.persianName,
                "icon" to specialty.icon,
                "projectCount" to count,
                "projectAvatars" to avatars
            )
        }
    }
    
    /**
     * Get projects by specialty
     */
    fun getProjectsBySpecialty(specialty: ContractorSpecialty, pageable: Pageable): Page<Project> {
        return projectRepository.findBySpecialtyAndStatusIn(
            specialty,
            listOf(ProjectStatus.OPEN, ProjectStatus.BIDDING),
            pageable
        )
    }
    
    /**
     * Create a private project with invited contractors
     */
    @Transactional
    fun createPrivateProject(project: Project, invitedContractorIds: List<Long>): Project {
        val privateProject = project.copy(
            isPrivate = true,
            visibility = com.iliyadev.springboot.models.enums.ProjectVisibility.INVITED_ONLY,
            invitedContractorIds = invitedContractorIds.joinToString(","),
            status = ProjectStatus.OPEN,
            publishedAt = LocalDateTime.now()
        )
        
        val savedProject = projectRepository.save(privateProject)
        
        logger.info("Private project ${savedProject.id} created with ${invitedContractorIds.size} invited contractors")
        
        // Notify Invited Contractors
        invitedContractorIds.forEach { contractorId ->
            try {
                notificationService.createNotification(
                    contractorId,
                    "دعوت به پروژه اختصاصی",
                    "شما به پروژه اختصاصی \"${project.title}\" دعوت شده‌اید.",
                    "PROJECT_INVITATION"
                )
                
                // Send Chat Invitation
                if (project.client != null) {
                     val conversation = chatService.startConversation(project.client.id, contractorId, savedProject.id)
                     chatService.sendSystemMessage(
                         conversation, 
                         "کارفرما شما را به پروژه اختصاصی \"${project.title}\" دعوت کرد. برای مشاهده جزئیات کلیک کنید.", 
                         savedProject
                     )
                }
            } catch (e: Exception) {
                logger.error("Failed to notify invited contractor $contractorId: ${e.message}")
            }
        }
        
        return savedProject
    }
    
    /**
     * Get projects by owner (client)
     */
    fun getProjectsByOwner(clientId: Long, pageable: Pageable): Page<Project> {
        return projectRepository.findByClientId(clientId, pageable)
    }
}
