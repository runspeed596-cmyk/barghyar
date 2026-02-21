package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.UserType
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ProjectRepository
import com.iliyadev.springboot.repositories.projects.ProposalRepository
import com.iliyadev.springboot.repositories.users.ResumeRepository
import com.iliyadev.springboot.utils.SecurityUtil
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.time.format.DateTimeFormatter

@RestController
@RequestMapping("api/admin/users")
@CrossOrigin
class AdminUserController {
    
    @Autowired
    private lateinit var repository: UserRepository
    
    @Autowired
    private lateinit var projectRepository: ProjectRepository
    
    @Autowired
    private lateinit var proposalRepository: ProposalRepository

    @Autowired
    private lateinit var resumeRepository: ResumeRepository
    
    // لیست همه کاربران با صفحه‌بندی
    // لیست همه کاربران با صفحه‌بندی و جستجو
    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int,
        @RequestParam(required = false) userType: String?,
        @RequestParam(required = false) search: String?
    ): ServiceResponse<Page<User>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "id"))
            
            val typeEnum = if (!userType.isNullOrEmpty()) com.iliyadev.springboot.models.enums.UserType.valueOf(userType.uppercase()) else null
            
            val data = repository.searchUsers(typeEnum, search, pageable)
            
            // Clear passwords before sending
            data.content.forEach { it.password = "" }
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت کاربر با شناسه
    @GetMapping("/{id}")
    fun getById(@PathVariable id: Long): ServiceResponse<User> {
        return try {
            val user = repository.findById(id).orElse(null)
            if (user != null) {
                user.password = ""
                ServiceResponse(listOf(user), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ایجاد کاربر جدید
    @PostMapping
    fun create(@RequestBody user: User): ServiceResponse<User> {
        return try {
            if (user.username.isEmpty()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "نام کاربری الزامی است")
            }
            if (user.password.isEmpty()) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "رمز عبور الزامی است")
            }
            // بررسی تکراری نبودن
            val existing = repository.findFirstByUsername(user.username)
            if (existing != null) {
                return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "این نام کاربری قبلاً استفاده شده است")
            }
            // رمزنگاری پسورد
            val hashedPassword = SecurityUtil.encryptSHA256(user.password)
            val newUser = user.copy(password = hashedPassword)
            val saved = repository.save(newUser)
            saved.password = ""
            ServiceResponse(listOf(saved), HttpStatus.CREATED)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // به‌روزرسانی کاربر
    @PutMapping("/{id}")
    fun update(@PathVariable id: Long, @RequestBody userData: User): ServiceResponse<User> {
        return try {
            val existingUser = repository.findById(id).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            
            // به‌روزرسانی فیلدها
            existingUser.apply {
                fullName = userData.fullName
                phone = userData.phone
                email = userData.email
                bio = userData.bio
                profileImage = userData.profileImage
                userType = userData.userType
                isAdmin = userData.isAdmin
                companyName = userData.companyName
                companyLogo = userData.companyLogo
                companyDescription = userData.companyDescription
                companyWebsite = userData.companyWebsite
                companySize = userData.companySize
                companyCity = userData.companyCity
                companyAddress = userData.companyAddress
                skills = userData.skills
                experience = userData.experience
                education = userData.education
                gender = userData.gender
                maritalStatus = userData.maritalStatus
                militaryServiceStatus = userData.militaryServiceStatus
                birthYear = userData.birthYear
                birthMonth = userData.birthMonth
                birthDay = userData.birthDay
                cityName = userData.cityName
                neighborhood = userData.neighborhood
                isForeignNational = userData.isForeignNational
                hasDisability = userData.hasDisability
                jobInterests = userData.jobInterests
                jobInterestNames = userData.jobInterestNames
            }
            
            // اگر پسورد جدید وارد شده، رمزنگاری و ذخیره
            if (userData.password.isNotEmpty()) {
                existingUser.password = SecurityUtil.encryptSHA256(userData.password)
            }
            
            val saved = repository.save(existingUser)
            saved.password = ""
            ServiceResponse(listOf(saved), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // حذف کاربر
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            if (!repository.existsById(id)) {
                return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "کاربر یافت نشد")
            }
            repository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // تعداد کل کاربران
    @GetMapping("/count")
    fun count(): ServiceResponse<Long> {
        return try {
            val count = repository.count()
            ServiceResponse(listOf(count), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // آمار کامل برای داشبورد (واقعی)
    @GetMapping("/stats")
    fun stats(): ServiceResponse<Map<String, Any>> {
        return try {
            // آمار کاربران
            val allUsers = repository.findAll()
            val contractors = allUsers.count { it.userType == UserType.CONTRACTOR }.toLong()
            val clients = allUsers.count { it.userType == UserType.CLIENT }.toLong()
            val admins = allUsers.count { it.isAdmin }.toLong()
            
            // آمار آگهی‌ها
            val projectCount = projectRepository.count()
            val projects = projectRepository.findAll()
            val projectDates = projects.map { it.createdAt.toString() } // LocalDateTime to String
            
            // آمار درخواست‌ها
            val proposalCount = proposalRepository.count()
            
            // آمار رزومه‌ها
            val resumeCount = resumeRepository.count()

            // تاریخ عضویت کاربران برای نمودار رشد (در صورت وجود)
            val userDates = allUsers.mapNotNull { it.createdAt }

            val stats = mapOf(
                "totalUsers" to allUsers.size.toLong(),
                "contractors" to contractors,
                "clients" to clients,
                "admins" to admins,
                "totalProjects" to projectCount,
                "totalProposals" to proposalCount,
                "totalResumes" to resumeCount,
                "projectDates" to projectDates,
                "userDates" to userDates
            )
            ServiceResponse(listOf(stats), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    // Action: Change Status (Suspend/Ban/Activate)
    @PutMapping("/{id}/status")
    fun changeStatus(@PathVariable id: Long, @RequestParam status: String): ServiceResponse<Boolean> {
        return try {
            val user = repository.findById(id).orElse(null) ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "User not found")
            try {
                user.status = com.iliyadev.springboot.models.enums.UserStatus.valueOf(status.uppercase())
                repository.save(user)
                ServiceResponse(listOf(true), HttpStatus.OK)
            } catch (e: IllegalArgumentException) {
                ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "Invalid status")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Action: Change Role
    @PutMapping("/{id}/role")
    fun changeRole(@PathVariable id: Long, @RequestParam role: String): ServiceResponse<Boolean> {
         return try {
            val user = repository.findById(id).orElse(null) ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "User not found")
            try {
                user.userType = com.iliyadev.springboot.models.enums.UserType.valueOf(role.uppercase())
                repository.save(user)
                ServiceResponse(listOf(true), HttpStatus.OK)
            } catch (e: IllegalArgumentException) {
                ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "Invalid role")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Action: Reset Password
    @PostMapping("/{id}/reset-password")
    fun resetPassword(@PathVariable id: Long, @RequestBody body: Map<String, String>): ServiceResponse<Boolean> {
        return try {
            val user = repository.findById(id).orElse(null) ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "User not found")
            val newPass = body["password"]
            if (newPass.isNullOrEmpty()) return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "Password required")
            
            user.password = SecurityUtil.encryptSHA256(newPass)
            repository.save(user)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Action: Soft Delete
    @DeleteMapping("/{id}/soft")
    fun softDelete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            val user = repository.findById(id).orElse(null) ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "User not found")
            user.status = com.iliyadev.springboot.models.enums.UserStatus.DELETED
            repository.save(user)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
             ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
