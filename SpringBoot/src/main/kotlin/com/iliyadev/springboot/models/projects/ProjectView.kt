package com.iliyadev.springboot.models.projects

import jakarta.persistence.*
import java.time.LocalDateTime

/**
 * Tracks unique project views by visitor
 * Used to prevent duplicate view counting
 */
@Entity
@Table(
    name = "project_views",
    uniqueConstraints = [
        UniqueConstraint(columnNames = ["project_id", "visitor_id"])
    ]
)
data class ProjectView(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(name = "project_id", nullable = false)
    val projectId: Long,
    
    @Column(name = "visitor_id", nullable = false, length = 64)
    val visitorId: String,
    
    @Column(name = "user_id")
    val userId: Long? = null,
    
    @Column(name = "viewed_at", nullable = false)
    val viewedAt: LocalDateTime = LocalDateTime.now()
)
