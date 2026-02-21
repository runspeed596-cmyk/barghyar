package com.iliyadev.springboot.repositories.projects

import com.iliyadev.springboot.models.projects.ProgressReport
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface ProgressReportRepository : JpaRepository<ProgressReport, Long> {
    fun findByProject_IdOrderByCreatedAtDesc(projectId: Long): List<ProgressReport>
}
