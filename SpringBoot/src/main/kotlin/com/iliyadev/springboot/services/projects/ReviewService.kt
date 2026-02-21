package com.iliyadev.springboot.services.projects

import com.iliyadev.springboot.models.projects.Review
import com.iliyadev.springboot.repositories.projects.ReviewRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.services.customers.UserService
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class ReviewService(
    private val reviewRepository: ReviewRepository,
    private val projectRepository: ProjectRepository,
    private val userService: UserService
) {

    @Transactional
    fun addReview(projectId: Long, reviewerId: Long, targetUserId: Long, rating: Int, comment: String?): Review {
        val project = projectRepository.findById(projectId).orElseThrow { Exception("Project not found") }
        val reviewer = userService.getById(reviewerId) ?: throw Exception("Reviewer not found")
        val targetUser = userService.getById(targetUserId) ?: throw Exception("Target user not found")

        // Validate: Only participants can review
        if (project.client?.id != reviewerId && project.contractor?.id != reviewerId) {
             throw Exception("You are not part of this project")
        }

        val review = Review(
            project = project,
            reviewer = reviewer,
            targetUser = targetUser,
            rating = rating,
            comment = comment
        )
        
        return reviewRepository.save(review)
    }

    fun getAverageRating(userId: Long): Double {
        return reviewRepository.getAverageRatingForUser(userId) ?: 0.0
    }
    
    fun getReviewCount(userId: Long): Long {
        return reviewRepository.countByTargetUserId(userId)
    }
}
