package com.iliyadev.springboot.controllers.stats

import com.iliyadev.springboot.models.enums.UserType
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

/**
 * Stats Controller
 * Provides public statistics for homepage
 */
@RestController
@RequestMapping("/api/stats")
class StatsController(
    private val userRepository: UserRepository,
    private val projectRepository: ProjectRepository,
    private val jwtTokenUtils: com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
) {
    
    /**
     * Get public stats for homepage
     * GET /api/stats
     */
    @GetMapping
    @org.springframework.cache.annotation.Cacheable("stats")
    fun getPublicStats(): ResponseEntity<Map<String, Any>> {
        val totalProjects = projectRepository.count()
        val totalContractors = userRepository.countByUserType(UserType.CONTRACTOR)
        val totalClients = userRepository.countByUserType(UserType.CLIENT)
        
        return ResponseEntity.ok(mapOf(
            "projectsCount" to totalProjects,
            "contractorsCount" to totalContractors,
            "clientsCount" to totalClients
        ))
    }

    
    /**
     * Get user-specific stats for dashboard
     * GET /api/stats/user
     */
    @GetMapping("/user")
    fun getUserStats(
        @RequestHeader(value = "Authorization", required = false) authHeader: String?,
        @RequestParam(required = false) userId: Long?,
        @RequestParam role: String,
        request: jakarta.servlet.http.HttpServletRequest
    ): ResponseEntity<Map<String, Any>> {
        val stats = mutableMapOf<String, Any>()
        
        try {
            val username = com.iliyadev.springboot.utils.UserUtil.getCurrentUsername(jwtTokenUtils, request)
            if (username == null && userId == null) {
                return ResponseEntity.status(401).build()
            }
            
            val user = if (username != null) userRepository.findFirstByUsername(username) else userRepository.findById(userId!!).orElse(null)
            
            if (user == null) {
                return ResponseEntity.status(404).build()
            }
            
            val targetId = user.id
            val userType = try {
                UserType.valueOf(role.uppercase())
            } catch (e: Exception) {
                UserType.CONTRACTOR
            }
            
            if (userType == UserType.CLIENT) {
                stats["active"] = projectRepository.countByClientIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.IN_PROGRESS)
                stats["open"] = projectRepository.countByClientIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.OPEN) +
                                projectRepository.countByClientIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.BIDDING)
                stats["completed"] = projectRepository.countByClientIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.COMPLETED)
                stats["total"] = projectRepository.countByClientId(targetId)
            } else {
                 stats["active"] = projectRepository.countByContractorIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.IN_PROGRESS)
                 stats["completed"] = projectRepository.countByContractorIdAndStatus(targetId, com.iliyadev.springboot.models.enums.ProjectStatus.COMPLETED)
                 // Total for contractor is usually accepted projects
                 stats["total"] = (stats["active"] as Long) + (stats["completed"] as Long)
                 // Opportunities are global open projects
                 stats["opportunities"] = projectRepository.countByStatus(com.iliyadev.springboot.models.enums.ProjectStatus.OPEN) +
                                          projectRepository.countByStatus(com.iliyadev.springboot.models.enums.ProjectStatus.BIDDING)
            }
            
            return ResponseEntity.ok(stats)
        } catch (e: Exception) {
            e.printStackTrace()
            return ResponseEntity.internalServerError().build()
        }
    }
}
