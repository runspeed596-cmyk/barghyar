package com.iliyadev.springboot.controllers.projects

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.models.users.Notification
import com.iliyadev.springboot.services.chat.ChatService
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.services.projects.ProposalService
import com.iliyadev.springboot.services.projects.ProjectService
import com.iliyadev.springboot.services.users.NotificationService
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import jakarta.servlet.http.HttpServletRequest
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api")
class ProposalController(
    private val proposalService: ProposalService,
    private val userService: UserService,
    private val projectService: ProjectService,
    private val notificationService: NotificationService,
    private val chatService: ChatService,
    private val jwtUtil: JwtTokenUtils
) {
    
    /**
     * Submit a proposal for a project
     * POST /api/projects/{projectId}/proposals
     * 
     * این متد:
     * 1. پیشنهاد را ذخیره می‌کند
     * 2. یک مکالمه جدید بین پیمانکار و کارفرما ایجاد می‌کند
     * 3. کارت پیشنهاد را به عنوان اولین پیام ارسال می‌کند
     * 4. نوتیفیکیشن برای کارفرما ایجاد می‌کند
     */
    @PostMapping("/projects/{projectId}/proposals")
    fun submitProposal(
        @PathVariable projectId: Long,
        @RequestBody request: SubmitProposalRequest,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Any> {
        return try {
            // Get current user from JWT token
            val username = getCurrentUsername(jwtUtil, httpRequest) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val currentUser = userService.getByUsername(username)
                ?: return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(mapOf("message" to "لطفاً وارد شوید"))
            
            val savedProposal = proposalService.submitProposalForProject(
                projectId = projectId,
                contractorId = currentUser.id,
                proposedPrice = request.proposedPrice,
                proposedTimeline = request.proposedTimeline,
                coverLetter = request.coverLetter,
                portfolioReferences = request.portfolioReferences,
                approach = request.approach
            )
            
            // Logic for chat and notification is now handled inside ProposalService
            
            ResponseEntity.ok(savedProposal)
        } catch (e: IllegalArgumentException) {
            ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(mapOf("message" to e.message))
        } catch (e: IllegalStateException) {
            ResponseEntity.status(HttpStatus.CONFLICT)
                .body(mapOf("message" to e.message))
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(mapOf("message" to "خطای سرور: ${e.message}"))
        }
    }
    
    /**
     * Get proposals for a project
     * GET /api/projects/{projectId}/proposals
     */
    @GetMapping("/projects/{projectId}/proposals")
    fun getProjectProposals(
        @PathVariable projectId: Long,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ResponseEntity<Page<Proposal>> {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "submittedAt"))
        return ResponseEntity.ok(proposalService.getProposalsForProject(projectId, pageable))
    }
    
    /**
     * Get my proposals (contractor's proposals)
     * GET /api/proposals/my
     */
    @GetMapping("/proposals/my")
    fun getMyProposals(
        @RequestParam contractorId: Long,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ResponseEntity<Page<Proposal>> {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "submittedAt"))
        return ResponseEntity.ok(proposalService.getProposalsByContractor(contractorId, pageable))
    }
    
    /**
     * Get proposal by ID
     * GET /api/proposals/{id}
     */
    @GetMapping("/proposals/{id}")
    fun getProposal(@PathVariable id: Long): ResponseEntity<Proposal> {
        val proposal = proposalService.getProposalById(id)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(proposal)
    }
    
    /**
     * Update proposal
     * PUT /api/proposals/{id}
     */
    @PutMapping("/proposals/{id}")
    fun updateProposal(
        @PathVariable id: Long,
        @RequestBody request: UpdateProposalRequest
    ): ResponseEntity<Proposal> {
        val existing = proposalService.getProposalById(id)
            ?: return ResponseEntity.notFound().build()
        
        val updatedProposal = existing.copy(
            proposedPrice = request.proposedPrice ?: existing.proposedPrice,
            proposedTimeline = request.proposedTimeline ?: existing.proposedTimeline,
            coverLetter = request.coverLetter ?: existing.coverLetter
        )
        
        return ResponseEntity.ok(proposalService.updateProposal(id, updatedProposal))
    }
    
    /**
     * Withdraw proposal
     * DELETE /api/proposals/{id}
     */
    @DeleteMapping("/proposals/{id}")
    fun withdrawProposal(@PathVariable id: Long): ResponseEntity<Proposal> {
        return ResponseEntity.ok(proposalService.withdrawProposal(id))
    }

    /**
     * Accept proposal (Client only)
     * POST /api/projects/{projectId}/proposals/{id}/accept
     */
    @PostMapping("/projects/{projectId}/proposals/{id}/accept")
    fun acceptProposal(
        @PathVariable projectId: Long,
        @PathVariable id: Long,
        httpRequest: HttpServletRequest
    ): ResponseEntity<com.iliyadev.springboot.utils.ServiceResponse<com.iliyadev.springboot.models.projects.Project>> {
        return try {
            // Verify project ownership
            val username = getCurrentUsername(jwtUtil, httpRequest) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            val project = projectService.getProjectById(projectId)
            
            if (project == null || project.client?.id != user?.id) {
                 return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                     com.iliyadev.springboot.utils.ServiceResponse(status = HttpStatus.FORBIDDEN, message = "Only project owner can accept proposals")
                 )
            }

            // Logic moved to ProjectService to be Transactional and consistent
            val updatedProject = projectService.selectProposal(projectId, id)
            
            ResponseEntity.ok(com.iliyadev.springboot.utils.ServiceResponse(listOf(updatedProject), HttpStatus.OK))
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                com.iliyadev.springboot.utils.ServiceResponse(status = HttpStatus.BAD_REQUEST, message = e.message ?: "Error")
            )
        }
    }
}

// ========== Request DTOs ==========

data class SubmitProposalRequest(
    val proposedPrice: Long,
    val proposedTimeline: String? = null,
    val coverLetter: String? = null,
    val portfolioReferences: String? = null,
    val approach: String? = null
)

data class UpdateProposalRequest(
    val proposedPrice: Long? = null,
    val proposedTimeline: String? = null,
    val coverLetter: String? = null
)
