package com.iliyadev.springboot.controllers.projects

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.dtos.projects.CreateProgressReportRequest
import com.iliyadev.springboot.models.projects.ProgressReport
import com.iliyadev.springboot.services.projects.ProgressReportService
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import jakarta.servlet.http.HttpServletRequest
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/projects")
class ProgressReportController(
    private val progressReportService: ProgressReportService,
    private val userService: UserService,
    private val jwtUtil: JwtTokenUtils
) {

    @PostMapping("/{projectId}/reports")
    fun createReport(
        @PathVariable projectId: Long,
        @RequestBody request: CreateProgressReportRequest,
        httpServletRequest: HttpServletRequest
    ): ResponseEntity<Any> {
        val username = getCurrentUsername(jwtUtil, httpServletRequest) ?: return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
        val user = userService.getByUsername(username) ?: return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
        
        val report = progressReportService.createReport(projectId, user.id, request)
        return ResponseEntity.ok(mapOf("success" to true, "data" to report))
    }

    @GetMapping("/{projectId}/reports")
    fun getReports(@PathVariable projectId: Long): ResponseEntity<Any> {
        val reports = progressReportService.getProjectReports(projectId)
        return ResponseEntity.ok(mapOf("success" to true, "data" to reports))
    }
}
