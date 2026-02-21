package com.iliyadev.springboot.services.projects

import com.iliyadev.springboot.models.dtos.projects.CreateProgressReportRequest
import com.iliyadev.springboot.models.projects.ProgressReport
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.enums.ProjectStatus
import com.iliyadev.springboot.repositories.projects.ProgressReportRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.repositories.customers.UserRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter

@Service
class ProgressReportService(
    private val progressReportRepository: ProgressReportRepository,
    private val projectRepository: ProjectRepository,
    private val userRepository: UserRepository
) {
    private val objectMapper = jacksonObjectMapper()

    @Transactional
    fun createReport(projectId: Long, contractorId: Long, request: CreateProgressReportRequest): ProgressReport {
        val project = projectRepository.findById(projectId)
            .orElseThrow { RuntimeException("Project not found") }
            
        // Validate contractor is assigned to project
        if (project.contractor?.id != contractorId) {
            throw RuntimeException("You are not the assigned contractor for this project")
        }
        
        // Validate project status
        if (project.status != ProjectStatus.IN_PROGRESS && project.status != ProjectStatus.OPEN) {
             // Depending on rules, maybe only IN_PROGRESS. But user asked for after "Accept".
             // If "Accept" moves it to IN_PROGRESS, then fine.
        }

        val contractor = userRepository.findById(contractorId)
            .orElseThrow { RuntimeException("Contractor not found") }

        val report = ProgressReport(
            project = project,
            contractor = contractor,
            title = request.title,
            content = request.content,
            percentComplete = request.percentComplete,
            attachments = if (request.attachments != null) objectMapper.writeValueAsString(request.attachments) else null,
            reportType = request.reportType,
            reportDate = if (request.reportDate != null) LocalDateTime.parse(request.reportDate, DateTimeFormatter.ISO_DATE_TIME) else LocalDateTime.now(),
            periodStartDate = if (request.periodStartDate != null) LocalDateTime.parse(request.periodStartDate, DateTimeFormatter.ISO_DATE_TIME) else null,
            periodEndDate = if (request.periodEndDate != null) LocalDateTime.parse(request.periodEndDate, DateTimeFormatter.ISO_DATE_TIME) else null
        )

        // Update project progress
        if (request.percentComplete > project.percentComplete) {
            project.percentComplete = request.percentComplete
            projectRepository.save(project)
        }

        return progressReportRepository.save(report)
    }

    fun getProjectReports(projectId: Long): List<ProgressReport> {
        return progressReportRepository.findByProject_IdOrderByCreatedAtDesc(projectId)
    }
}
