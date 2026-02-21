package com.iliyadev.springboot.controllers.projects

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.enums.ContractorSpecialty
import com.iliyadev.springboot.models.enums.ProjectStatus
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.services.projects.ProjectService
import com.iliyadev.springboot.services.projects.ProposalService
import com.iliyadev.springboot.services.projects.ReviewService
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.utils.ServiceResponse
import com.iliyadev.springboot.utils.UserUtil
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import jakarta.servlet.http.HttpServletRequest
import java.time.LocalDateTime

import org.springframework.cache.annotation.CacheEvict
import org.springframework.cache.annotation.Cacheable
import org.springframework.cache.annotation.Caching

@RestController
@RequestMapping("api/projects")
@CrossOrigin
class ProjectController(
    private val service: ProjectService,
    private val reviewService: ReviewService,
    private val userService: UserService,
    private val jwtUtil: JwtTokenUtils
) {
    
    // لیست پروژه‌ها با صفحه‌بندی و جستجو
    @GetMapping
    @Cacheable("projects")
    fun getAll(
        @RequestParam(required = false) title: String?,
        @RequestParam(required = false) category: String?,
        @RequestParam(required = false) specialty: String?,
        @RequestParam(required = false) city: String?,
        @RequestParam(required = false) isRemote: Boolean?,
        @RequestParam(required = false) salaryMin: Long?,
        @RequestParam(required = false) salaryMax: Long?,
        @RequestParam(required = false) budgetMin: Long?,
        @RequestParam(required = false) budgetMax: Long?,
        @RequestParam(required = false) paymentTypes: List<String>?,
        @RequestParam(required = false) statuses: List<String>?,
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "5") pageSize: Int,
        @RequestParam(defaultValue = "createdAt,desc") sort: String,
        request: HttpServletRequest
    ): ServiceResponse<Page<Project>> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request)
            val user = if (username != null) userService.getByUsername(username) else null

            // Parse sort
            val sortParts = sort.split(",")
            val sortField = if (sortParts.isNotEmpty()) sortParts[0] else "createdAt"
            val sortDir = if (sortParts.size > 1 && sortParts[1].equals("asc", ignoreCase = true)) 
                org.springframework.data.domain.Sort.Direction.ASC 
            else 
                org.springframework.data.domain.Sort.Direction.DESC
            
            val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize, org.springframework.data.domain.Sort.by(sortDir, sortField))

            // If any filter is present, use advanced search
            if (title != null || category != null || specialty != null || city != null || isRemote != null || salaryMin != null || salaryMax != null || budgetMin != null || budgetMax != null || paymentTypes != null || statuses != null) {
                 val data = service.advancedSearch(
                    title = title,
                    category = category,
                    specialty = specialty,
                    city = city,
                    cooperationTypeId = null,
                    isRemote = isRemote,
                    isInternship = null,
                    isGovernment = null,
                    salaryMin = salaryMin ?: budgetMin,
                    salaryMax = salaryMax ?: budgetMax,
                    disabilityFriendly = null,
                    militaryServiceExemption = null,
                    paymentTypes = paymentTypes,
                    statuses = statuses,
                    pageable = pageable
                )
                return ServiceResponse(listOf(data), HttpStatus.OK)
            }

            // Otherwise default logic
            val data = service.getOpenProjects(pageable, user)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // جدیدترین پروژه‌ها
    @GetMapping("/latest")
    @Cacheable("projects")
    fun getLatest(): ServiceResponse<Project> {
        return try {
            val data = service.getLatest()
            ServiceResponse(listOfNotNull(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت جزئیات پروژه با ID
    @GetMapping("/{id}")
    fun getById(
        @PathVariable id: Long,
        request: HttpServletRequest
    ): ServiceResponse<Project> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request)
            val user = if (username != null) userService.getByUsername(username) else null
            
            val data = service.getProjectById(id, user)
            if (data != null) {
                ServiceResponse(listOf(data), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Project not found")
            }
        } catch (e: Exception) {
            // Check if it was an access denied error
            if (e.message?.contains("Access denied") == true || e is SecurityException) {
                ServiceResponse(status = HttpStatus.FORBIDDEN, message = "Access denied")
            } else {
                ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
            }
        }
    }
    
    // تعداد کل پروژه‌ها
    @GetMapping("/count")
    fun getTotalCount(): ServiceResponse<Long> {
        return try {
            val count = service.getTotalCount()
            ServiceResponse(listOf(count), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت پروژه‌های من (کارفرما)
    @GetMapping("/my")
    fun getMyProjects(
        @RequestParam clientId: Long,
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "5") pageSize: Int
    ): ServiceResponse<Page<Project>> {
        return try {
             val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))
             val data = service.getProjectsByOwner(clientId, pageable)
             ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // دریافت پروژه‌های تخصیص یافته به پیمانکار
    @GetMapping("/assigned")
    fun getAssignedProjects(
        @RequestParam contractorId: Long,
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "5") pageSize: Int
    ): ServiceResponse<Page<Project>> {
        return try {
            val pageable = org.springframework.data.domain.PageRequest.of(pageIndex, pageSize, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))
            val data = service.getProjectsByContractor(contractorId, pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // ایجاد پروژه جدید
    @PostMapping
    @CacheEvict(value = ["projects", "stats"], allEntries = true)
    fun createProject(
        @RequestBody requestDTO: com.iliyadev.springboot.models.dtos.projects.CreateProjectRequest,
        request: HttpServletRequest
    ): ServiceResponse<Project> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                // Resolve invitations (simplistic approach: resolve in service or here? Service takes DTO now.)
                // Pass DTO and Client User to Service
                
                // Note: The Service now handles the mapping from DTO to Entity.
                val data = service.createProject(requestDTO, user)
                
                println("DEBUG: Project created with ID: ${data.id}, Status: ${data.status}, Title: ${data.title}")
                ServiceResponse(listOf(data), HttpStatus.CREATED)
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // انتشار پروژه
    @PostMapping("/{id}/publish")
    fun publishProject(
        @PathVariable id: Long,
        request: HttpServletRequest
    ): ServiceResponse<Project> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val existingProject = service.getProjectById(id)
                if (existingProject != null && existingProject.client?.id == user.id) {
                    val data = service.publishProject(id)
                    ServiceResponse(listOf(data), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.FORBIDDEN, message = "شما مجاز به انتشار این پروژه نیستید")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // به‌روزرسانی پروژه
    @PutMapping("/{id}")
    @CacheEvict(value = ["projects"], allEntries = true)
    fun updateProject(
        @PathVariable id: Long,
        @RequestBody project: Project,
        request: HttpServletRequest
    ): ServiceResponse<Project> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val existingProject = service.getProjectById(id)
                if (existingProject != null && existingProject.client?.id == user.id) {
                    val data = service.updateProject(id, project)
                    ServiceResponse(listOf(data), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.FORBIDDEN, message = "شما مجاز به ویرایش این پروژه نیستید")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    

    
    // لغو پروژه
    @PostMapping("/{id}/cancel")
    @CacheEvict(value = ["projects", "stats"], allEntries = true)
    fun cancelProject(
        @PathVariable id: Long,
        @RequestBody(required = false) body: Map<String, String>?,
        request: HttpServletRequest
    ): ResponseEntity<ServiceResponse<Project>> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val project = service.getProjectById(id)
                // Allow Client (Owner) or Contractor (if assigned) to cancel
                if (project != null && (project.client?.id == user.id || project.contractor?.id == user.id)) {
                    val reason = body?.get("reason")
                    val data = service.cancelProject(id, user.id, reason)
                    ResponseEntity.ok(ServiceResponse(listOf(data), HttpStatus.OK))
                } else {
                    ResponseEntity.status(HttpStatus.FORBIDDEN).body(ServiceResponse(status = HttpStatus.FORBIDDEN, message = "Access denied"))
                }
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "User not found"))
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error"))
        }
    }
    
    // تکمیل پروژه
    @PostMapping("/{id}/complete")
    @CacheEvict(value = ["projects", "stats"], allEntries = true)
    fun completeProject(
        @PathVariable id: Long,
        request: HttpServletRequest
    ): ResponseEntity<ServiceResponse<Project>> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val project = service.getProjectById(id)
                if (project != null && project.client?.id == user.id) {
                    val data = service.completeProject(id) // Ideally pass userId for verification in service too
                    ResponseEntity.ok(ServiceResponse(listOf(data), HttpStatus.OK))
                } else {
                    ResponseEntity.status(HttpStatus.FORBIDDEN).body(ServiceResponse(status = HttpStatus.FORBIDDEN, message = "Access denied"))
                }
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "User not found"))
            }
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error"))
        }
    }
    
    // ثبت گزارش پیشرفت
    @PostMapping("/{id}/progress")
    @CacheEvict(value = ["projects", "stats"], allEntries = true)
    fun submitProgress(
        @PathVariable id: Long,
        @RequestBody body: Map<String, Any>,
        request: HttpServletRequest
    ): ResponseEntity<ServiceResponse<Project>> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val project = service.getProjectById(id)
                if (project != null && project.contractor?.id == user.id) {
                    val title = body["title"] as? String ?: "Reports"
                    val description = body["description"] as? String ?: ""
                    val percentageIncrement = (body["percentageIncrement"] as? Number)?.toInt() ?: 0
                    
                    @Suppress("UNCHECKED_CAST")
                    val attachmentsRaw = body["attachments"] as? List<*>
                    val attachments = attachmentsRaw?.map { it.toString() }
                    
                    val data = service.submitProgressReport(id, title, description, attachments, percentageIncrement)
                    ResponseEntity.ok(ServiceResponse(listOf(data), HttpStatus.OK))
                } else {
                     ResponseEntity.status(HttpStatus.FORBIDDEN).body(ServiceResponse(status = HttpStatus.FORBIDDEN, message = "Only assigned contractor can submit progress"))
                }
            } else {
                 ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "User not found"))
            }
        } catch (e: Exception) {
             ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error"))
        }
    }

    
    // ثبت نظر
    @PostMapping("/{id}/reviews")
    @CacheEvict(value = ["stats"], allEntries = true)
    fun createReview(
        @PathVariable id: Long,
        @RequestBody body: Map<String, Any>,
        request: HttpServletRequest
    ): ResponseEntity<ServiceResponse<com.iliyadev.springboot.models.projects.Review>> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val rating = (body["rating"] as? Number)?.toInt() ?: 5
                val comment = body["comment"] as? String
                val targetUserId = (body["targetUserId"] as? Number)?.toLong() ?: throw Exception("Target user ID is required")
                
                val data = reviewService.addReview(id, user.id, targetUserId, rating, comment)
                ResponseEntity.ok(ServiceResponse(listOf(data), HttpStatus.OK))
            } else {
                ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "User not found"))
            }
        } catch (e: Exception) {
             ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error"))
        }
    }
    
    // ========== Specialty-based Endpoints ==========
    
    // دریافت لیست تخصص‌ها با تعداد پروژه‌ها و آواتار
    @GetMapping("/specialties")
    @Cacheable("project-specialties")
    fun getSpecialties(): ServiceResponse<Map<String, Any?>> {
        return try {
            val data = service.getProjectSpecialties()
            ServiceResponse(data, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت پروژه‌ها براساس تخصص
    @GetMapping("/by-specialty/{specialty}")
    fun getBySpecialty(
        @PathVariable specialty: String,
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int
    ): ServiceResponse<Page<Project>> {
        return try {
            val specialtyEnum = ContractorSpecialty.fromString(specialty)
            if (specialtyEnum != null) {
                val pageable = org.springframework.data.domain.PageRequest.of(
                    pageIndex, 
                    pageSize, 
                    org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")
                )
                val data = service.getProjectsBySpecialty(specialtyEnum, pageable)
                ServiceResponse(listOf(data), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "تخصص نامعتبر است")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ایجاد پروژه خصوصی با دعوت پیمانکار
    @PostMapping("/invite")
    @CacheEvict(value = ["projects", "stats", "project-specialties"], allEntries = true)
    fun createPrivateProject(
        @RequestBody request: Map<String, Any>,
        httpRequest: HttpServletRequest
    ): ServiceResponse<Project> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, httpRequest) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                @Suppress("UNCHECKED_CAST")
                val invitedUsernamesRaw = request["invitedContractors"] as? List<*>
                val invitedUsernames = invitedUsernamesRaw?.map { it.toString() } ?: emptyList()
                
                // Resolve usernames to IDs
                val invitedIds = invitedUsernames.mapNotNull { uname ->
                    userService.getByUsername(uname)?.id
                }
                
                if (invitedIds.isEmpty() && invitedUsernames.isNotEmpty()) {
                    return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "هیچ پیمانکار معتبری یافت نشد. لطفاً نام کاربری صحیح را وارد کنید.")
                }
                
                // Create project from request data
                // Create project from request data with SAFTEY DEFAULTS
                val title = request["title"] as? String ?: "پروژه اختصاصی"
                val description = request["description"] as? String ?: "توضیحات پروژه اختصاصی"
                val budgetMin = (request["budgetMin"] as? Number)?.toLong()
                val budgetMax = (request["budgetMax"] as? Number)?.toLong()
                val specialtyStr = request["specialty"] as? String
                // Safer specialty parsing
                val specialty = specialtyStr?.let { 
                    try { 
                        ContractorSpecialty.fromString(it) ?: ContractorSpecialty.entries.find { e -> e.name.equals(it, ignoreCase = true) }
                    } catch (e: Exception) { null } 
                }
                
                val categoryStr = request["category"] as? String // Could be null
                val categoryEnum = categoryStr?.let { 
                     try { com.iliyadev.springboot.models.enums.ServiceCategory.valueOf(it) } catch(e: Exception) { com.iliyadev.springboot.models.enums.ServiceCategory.ELECTRICAL_INSTALLATION }
                } ?: com.iliyadev.springboot.models.enums.ServiceCategory.ELECTRICAL_INSTALLATION

                val paymentTypeStr = request["paymentType"] as? String
                val paymentTypeEnum = paymentTypeStr?.let {
                    try { com.iliyadev.springboot.models.enums.PaymentType.valueOf(it) } catch(e: Exception) { com.iliyadev.springboot.models.enums.PaymentType.FIXED } 
                } ?: com.iliyadev.springboot.models.enums.PaymentType.FIXED
                
                val project = Project(
                    title = title,
                    description = description,
                    budgetMin = budgetMin,
                    budgetMax = budgetMax,
                    specialty = specialty,
                    client = user,
                    category = categoryEnum,
                    paymentType = paymentTypeEnum,
                    status = ProjectStatus.OPEN,
                    visibility = com.iliyadev.springboot.models.enums.ProjectVisibility.INVITED_ONLY,
                    createdAt = LocalDateTime.now()
                )
                
                val data = service.createPrivateProject(project, invitedIds)
                println("DEBUG: Private Project created with ID: ${data.id}")
                ServiceResponse(listOf(data), HttpStatus.CREATED)
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            e.printStackTrace()
            println("ERROR createPrivateProject: ${e.message}")
            // Log full stack trace for debugging
            e.printStackTrace() 
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "Server Error: ${e.message} - Cause: ${e.cause?.message}")
        }
    }
}
