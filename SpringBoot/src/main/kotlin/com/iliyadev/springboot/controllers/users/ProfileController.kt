package com.iliyadev.springboot.controllers.users

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.projects.Review
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ReviewRepository
import com.iliyadev.springboot.services.projects.ReviewService
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import jakarta.servlet.http.HttpServletRequest
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.time.LocalDateTime

data class ProfileResponse(
    val id: Long,
    val fullName: String?,
    val username: String?,
    val bio: String?,
    val skills: String?,
    val experiences: String?,
    val profileImage: String?,
    val userType: String?, // CLIENT, CONTRACTOR
    val averageRating: Double?,
    val reviewCount: Long,
    val completedProjects: Int = 0,
    val reviews: List<ReviewResponse> = emptyList(),
    val province: String? = null,
    val city: String? = null,
    val companyName: String? = null,
    val companyDescription: String? = null,
    val companyLogo: String? = null,
    val companyWebsite: String? = null,
    val createdAt: String? = null
)

data class ReviewResponse(
    val id: Long,
    val reviewerName: String?,
    val rating: Int,
    val comment: String?,
    val createdAt: LocalDateTime
)

data class CreateReviewRequest(
    val rating: Int,
    val comment: String?,
    val projectId: Long? = null
)

@RestController
@RequestMapping("/api/profiles")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173"])
class ProfileController(
    private val userRepository: UserRepository,
    private val reviewRepository: ReviewRepository,
    private val reviewService: ReviewService,
    private val projectRepository: ProjectRepository,
    private val jwtUtil: JwtTokenUtils
) {
    
    @GetMapping("/{userId}")
    fun getProfile(@PathVariable userId: Long): ResponseEntity<ProfileResponse> {
        val user = userRepository.findById(userId).orElse(null)
            ?: return ResponseEntity.notFound().build()
            
        val reviews = reviewRepository.findByTargetUserId(userId)
        val avgRating = reviewRepository.getAverageRatingForUser(userId)
        
        val reviewResponses = reviews.map { review ->
            ReviewResponse(
                id = review.id,
                reviewerName = review.reviewer.fullName ?: review.reviewer.username ?: "کاربر ناشناس",
                rating = review.rating,
                comment = review.comment,
                createdAt = review.createdAt
            )
        }
        
        return ResponseEntity.ok(ProfileResponse(
            id = user.id,
            fullName = user.fullName,
            username = user.username,
            bio = user.bio,
            skills = user.skills,
            experiences = user.experience,
            profileImage = user.profileImage,
            userType = user.userType.name,
            averageRating = avgRating,
            reviewCount = reviews.size.toLong(),
            completedProjects = 0, // Placeholder
            reviews = reviewResponses,
            province = user.province,
            city = user.cityName,
            companyName = user.companyName,
            companyDescription = user.companyDescription,
            companyLogo = user.companyLogo,
            companyWebsite = user.companyWebsite,
            createdAt = user.createdAt
        ))
    }
    
    @PostMapping("/{userId}/reviews")
    fun addReview(
        @PathVariable userId: Long,
        @RequestBody request: CreateReviewRequest,
        httpRequest: HttpServletRequest
    ): ResponseEntity<Any> {
        return try {
            val username = getCurrentUsername(jwtUtil, httpRequest) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val reviewer = userRepository.findFirstByUsername(username)
                ?: return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapOf("message" to "لطفاً وارد شوید"))
            
            if (reviewer.id == userId) {
                return ResponseEntity.badRequest().body(mapOf("message" to "نمی‌توانید به خودتان امتیاز دهید"))
            }
            
            if (request.projectId == null) {
                return ResponseEntity.badRequest().body(mapOf("message" to "شناسه پروژه الزامی است"))
            }
            
            reviewService.addReview(
                projectId = request.projectId,
                reviewerId = reviewer.id,
                targetUserId = userId,
                rating = request.rating,
                comment = request.comment
            )
            
            ResponseEntity.ok(mapOf("message" to "نظر شما ثبت شد"))
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf("message" to e.message))
        }
    }
}
