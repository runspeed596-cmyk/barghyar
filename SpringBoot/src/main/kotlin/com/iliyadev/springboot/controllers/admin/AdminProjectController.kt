package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.services.projects.ProjectService
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.models.enums.ProjectStatus

@RestController
@RequestMapping("api/admin/projects")
@CrossOrigin
class AdminProjectController {
    
    @Autowired
    private lateinit var service: ProjectService
    
    @Autowired
    private lateinit var repository: ProjectRepository
    
    @Autowired
    private lateinit var userService: com.iliyadev.springboot.services.customers.UserService
    
    @Autowired
    private lateinit var jwtUtil: com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils

    // لیست پروژه‌ها برای ادمین
    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int,
        @RequestParam(required = false) status: String?,
        @RequestParam(required = false) search: String?
    ): ServiceResponse<Page<Project>> {
        return try {
            val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "id"))
            
            val statusEnum = if (!status.isNullOrEmpty()) ProjectStatus.valueOf(status.uppercase()) else null
            
            // Assuming adminSearchProjects exists in ProjectRepository or needs to be added/adjusted.
            // If adminSearchProjects expects ProjectStatus, we are good.
            val data = repository.adminSearchProjects(statusEnum, search, pageable)
            
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ایجاد پروژه
    @PostMapping
    fun create(@RequestBody project: Project): ServiceResponse<Project> {
        return try {
            val data = service.createProject(project)
            ServiceResponse(listOf(data), HttpStatus.CREATED)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // به‌روزرسانی پروژه
    @PutMapping("/{id}")
    fun update(@PathVariable id: Long, @RequestBody project: Project): ServiceResponse<Project> {
        return try {
            val data = service.updateProject(id, project)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
             // In ProjectService, update might throw if not found or invalid status
             // We catch generic Exception
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // حذف پروژه
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            service.deleteProject(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // غیرفعال کردن پروژه (Cancel)
    @PutMapping("/{id}/deactivate")
    fun deactivate(@PathVariable id: Long, request: jakarta.servlet.http.HttpServletRequest): ServiceResponse<Project> {
        return try {
            val username = com.iliyadev.springboot.utils.UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username) ?: throw com.iliyadev.springboot.utils.exceptions.NotfoundExceptions("User not found")
            
            val data = service.cancelProject(id, user.id, "Cancelled by Admin")
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
