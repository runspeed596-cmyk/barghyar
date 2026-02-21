package com.iliyadev.springboot.repositories.projects

import com.iliyadev.springboot.models.projects.ProjectView
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface ProjectViewRepository : JpaRepository<ProjectView, Long> {
    
    /**
     * Check if a visitor has already viewed a project
     */
    fun existsByProjectIdAndVisitorId(projectId: Long, visitorId: String): Boolean
    
    /**
     * Count total unique views for a project
     */
    fun countByProjectId(projectId: Long): Long
}
