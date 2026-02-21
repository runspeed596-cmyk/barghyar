package com.iliyadev.springboot.repositories.projects

import com.iliyadev.springboot.models.projects.Review
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface ReviewRepository : JpaRepository<Review, Long> {
    fun findByProjectId(projectId: Long): List<Review>
    fun findByTargetUserId(userId: Long): List<Review>
    fun findByTargetUserIdIn(userIds: List<Long>): List<Review>
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.targetUser.id = :userId")
    fun getAverageRatingForUser(userId: Long): Double?
    
    fun countByTargetUserId(userId: Long): Long
}
