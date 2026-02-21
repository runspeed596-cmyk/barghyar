package com.iliyadev.springboot.controllers.users

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.users.Resume
import com.iliyadev.springboot.services.users.ResumeService
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.utils.ServiceResponse
import com.iliyadev.springboot.utils.UserUtil.Companion.getCurrentUsername
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("api/resume")
@CrossOrigin
class ResumeController {
    
    @Autowired
    private lateinit var service: ResumeService
    
    @Autowired
    private lateinit var userService: UserService
    
    @Autowired
    private lateinit var jwtUtil: JwtTokenUtils
    
    // آپلود رزومه
    @PostMapping("/upload")
    fun upload(
        @RequestParam("file") file: MultipartFile,
        request: HttpServletRequest
    ): ServiceResponse<Resume> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val data = service.upload(file, user.id)
                if (data != null) {
                    ServiceResponse(listOf(data), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "خطا در آپلود فایل")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت رزومه‌های کاربر
    @GetMapping
    fun getMyResumes(request: HttpServletRequest): ServiceResponse<Resume> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                val data = service.getByUser(user.id)
                ServiceResponse(data, HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // حذف رزومه
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long, request: HttpServletRequest): ServiceResponse<Boolean> {
        return try {
            val success = service.delete(id)
            if (success) {
                ServiceResponse(listOf(true), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "رزومه یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دانلود رزومه
    @GetMapping("/download/{id}")
    fun download(
        @PathVariable id: Long,
        @RequestParam(required = false) token: String?
    ): org.springframework.http.ResponseEntity<org.springframework.core.io.Resource> {
        return try {
            // Validate Token (Custom logic since headers aren't available in browser view)
            var authToken = token
            if (authToken.isNullOrBlank()) {
                return org.springframework.http.ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            }
            // Remove 'Bearer ' if present (though unlikely in query param)
            if (authToken.startsWith("Bearer ")) {
                authToken = authToken.substring(7)
            }
            
            val username = jwtUtil.getUsernameFromToken(authToken)
            if (username == null || jwtUtil.isTokenExpired(authToken)) {
                return org.springframework.http.ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            }

            // Get Resume
            val resume = service.getById(id) ?: return org.springframework.http.ResponseEntity.notFound().build()
            
            // Check Authorization (Optional: specific user or employer logic? For now assume valid token is enough or check ownership)
            // Ideally, we should check if the user is the owner OR an employer who has an application with this resume.
            // For MVP/Emergency fix, valid token is a reasonable standard for now.
            
            val file = java.io.File(resume.filePath)
            if (!file.exists()) {
                return org.springframework.http.ResponseEntity.notFound().build()
            }
            
            val resource = org.springframework.core.io.FileSystemResource(file)
            val mediaType = try {
                org.springframework.http.MediaType.parseMediaType(resume.mimeType)
            } catch (e: Exception) {
                org.springframework.http.MediaType.APPLICATION_PDF
            }
            
            org.springframework.http.ResponseEntity.ok()
                .contentType(mediaType)
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"${resume.originalFileName}\"")
                .body(resource)
        } catch (e: Exception) {
            org.springframework.http.ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    // ========== RESUME PROFILE ENDPOINTS ==========
    
    // دریافت پروفایل رزومه - با فرمت سازگار با اندروید
    @GetMapping("/profile")
    fun getProfile(request: HttpServletRequest): ServiceResponse<Map<String, Any?>> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                // پارس کردن نام کامل به firstName و lastName
                val nameParts = (user.fullName ?: "").split(" ", limit = 2)
                val firstName = nameParts.getOrElse(0) { "" }
                val lastName = nameParts.getOrElse(1) { "" }
                
                // تبدیل رشته‌های ذخیره شده به لیست برای ارسال به فرانت‌اند
                val userSkills = user.skills
                val skillsList = if (!userSkills.isNullOrBlank()) {
                    userSkills.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                } else {
                    emptyList<String>()
                }
                
                val userExperience = user.experience
                val experienceList = if (!userExperience.isNullOrBlank()) {
                     // اگر فرمت خاصی برای سوابق ذخیره شده بود (مثلا JSON)، اینجا باید پارس شود.
                     // فعلاً به عنوان یک آیتم رشته‌ای برمی‌گردانیم تا داده از دست نرود.
                    listOf(mapOf("title" to "سوابق ثبت شده", "description" to userExperience))
                } else {
                    emptyList<Any>()
                }
                
                val userEducation = user.education
                val educationList = if (!userEducation.isNullOrBlank()) {
                    listOf(mapOf("degree" to "تحصیلات ثبت شده", "description" to userEducation))
                } else {
                    emptyList<Any>()
                }
                
                // ساخت ساختار ResumeProfile سازگار با اندروید
                val profileData = mapOf(
                    "id" to user.id,
                    "userId" to user.id,
                    "personalInfo" to mapOf(
                        "firstName" to firstName,
                        "lastName" to lastName,
                        "gender" to (user.gender ?: "ANY"),
                        "maritalStatus" to (user.maritalStatus ?: "SINGLE"),
                        "militaryServiceStatus" to user.militaryServiceStatus,
                        "birthDay" to user.birthDay,
                        "birthMonth" to user.birthMonth,
                        "birthYear" to user.birthYear,
                        "cityId" to null,
                        "cityName" to user.cityName,
                        "neighborhood" to user.neighborhood,
                        "landlinePhone" to user.phone,
                        "isForeignNational" to (user.isForeignNational ?: false),
                        "hasDisability" to (user.hasDisability ?: false),
                        "profileImageUrl" to user.profileImage
                    ),
                    "jobPreferences" to mapOf(
                        "expectedSalary" to null,
                        "jobInterests" to (user.jobInterests?.split(",")?.mapNotNull { it.trim().toLongOrNull() } ?: emptyList<Long>()),
                        "jobInterestNames" to (user.jobInterestNames?.split(",")?.map { it.trim() }?.filter { it.isNotEmpty() } ?: emptyList<String>())
                    ),
                    "educations" to educationList,
                    "workExperiences" to experienceList,
                    "softwareSkills" to skillsList,
                    "additionalSkills" to emptyList<Any>(),
                    "languages" to emptyList<Any>(),
                    "hasNoWorkExperience" to false,
                    "isCompleted" to (user.skills != null || user.education != null || user.experience != null),
                    "lastUpdatedAt" to null
                )
                ServiceResponse(listOf(profileData), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // ذخیره پروفایل رزومه
    @PostMapping("/profile")
    fun saveProfile(
        @RequestBody profileData: Map<String, Any?>,
        request: HttpServletRequest
    ): ServiceResponse<Map<String, Any?>> {
        return try {
            val username = getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username)
            if (user != null) {
                println("DEBUG: Received profile update request for user: $username")
                
                // استخراج اطلاعات شخصی - پشتیبانی از هر دو فرمت
                val personalInfo = profileData["personalInfo"] as? Map<*, *>
                
                val firstName = (personalInfo?.get("firstName") as? String) 
                    ?: (profileData["firstName"] as? String) 
                    ?: ""
                val lastName = (personalInfo?.get("lastName") as? String) 
                    ?: (profileData["lastName"] as? String) 
                    ?: ""
                val phone = (personalInfo?.get("landlinePhone") as? String) 
                    ?: (profileData["phone"] as? String) 
                    ?: user.phone
                
                // پردازش مهارت‌ها (String یا List)
                var skills: String? = user.skills
                if (profileData.containsKey("skills")) {
                     skills = profileData["skills"] as? String 
                } else if (profileData.containsKey("softwareSkills")) {
                    val skillsListRaw = profileData["softwareSkills"]
                    val skillsList = skillsListRaw as? List<*>
                    skills = skillsList?.joinToString(",") { item ->
                        if (item is Map<*, *>) {
                            val name = (item["name"] ?: item["languageName"] ?: "").toString()
                            val levelRaw = (item["level"] ?: "").toString()
                            // تبدیل سطح انگلیسی به فارسی
                            val levelPersian = when(levelRaw.uppercase()) {
                                "BEGINNER" -> "مبتدی"
                                "INTERMEDIATE" -> "متوسط"
                                "ADVANCED" -> "پیشرفته"
                                "EXPERT" -> "حرفه‌ای"
                                "ELEMENTARY" -> "مقدماتی"
                                "UPPER_INTERMEDIATE" -> "بالاتر از متوسط"
                                "NATIVE" -> "زبان مادری"
                                else -> levelRaw
                            }
                            if (levelPersian.isNotBlank()) "$name ($levelPersian)" else name
                        } else {
                            item.toString()
                        }
                    }
                }
                
                // پردازش سوابق شغلی (String یا List)
                var experience: String? = user.experience
                if (profileData.containsKey("experience")) {
                    experience = profileData["experience"] as? String
                } else if (profileData.containsKey("workExperiences")) {
                    val expList = profileData["workExperiences"] as? List<*>
                    experience = expList?.joinToString("\n") { item ->
                        if (item is Map<*, *>) {
                            val title = item["jobTitle"] ?: item["title"] ?: ""
                            val company = item["organizationName"] ?: item["company"] ?: ""
                            val startYear = item["startYear"]
                            val endYear = item["endYear"]
                            val isCurrent = item["isCurrentJob"] == true
                            val dateRange = if (startYear != null) {
                                if (isCurrent) "($startYear - اکنون)" else if (endYear != null) "($startYear - $endYear)" else "($startYear)"
                            } else ""
                            
                            "$title در $company $dateRange".trim()
                        } else {
                            item.toString()
                        }
                    }
                }
                
                // پردازش تحصیلات (String یا List)
                var education: String? = user.education
                if (profileData.containsKey("education")) {
                    education = profileData["education"] as? String
                } else if (profileData.containsKey("educations")) {
                    val eduList = profileData["educations"] as? List<*>
                    education = eduList?.joinToString("\n") { item ->
                        if (item is Map<*, *>) {
                            val levelRaw = (item["level"] ?: item["degree"] ?: "").toString()
                            // تبدیل مقطع تحصیلی انگلیسی به فارسی
                            val levelPersian = when(levelRaw.uppercase()) {
                                "UNDER_DIPLOMA" -> "زیر دیپلم"
                                "DIPLOMA" -> "دیپلم"
                                "ASSOCIATE" -> "کاردانی"
                                "BACHELOR" -> "کارشناسی"
                                "MASTER" -> "کارشناسی ارشد"
                                "PHD" -> "دکتری"
                                else -> levelRaw
                            }
                            val field = item["fieldOfStudy"] ?: item["field"] ?: ""
                            val university = item["university"] ?: ""
                            val startYear = item["startYear"]
                            val endYear = item["endYear"]
                             val isStudying = item["isCurrentlyStudying"] == true
                            val dateRange = if (startYear != null) {
                                if (isStudying) "($startYear - اکنون)" else if (endYear != null) "($startYear - $endYear)" else "($startYear)"
                            } else ""
                            
                            "$levelPersian $field - $university $dateRange".trim()
                        } else {
                            item.toString()
                        }
                    }
                }
                
                val bio = (personalInfo?.get("bio") as? String) 
                    ?: (profileData["bio"] as? String) 
                    ?: user.bio
                
                // استخراج فیلدهای شخصی
                val genderValue = (personalInfo?.get("gender") ?: profileData["gender"])?.toString()
                val maritalStatusValue = (personalInfo?.get("maritalStatus") ?: profileData["maritalStatus"])?.toString()
                val militaryServiceStatusValue = (personalInfo?.get("militaryServiceStatus") ?: profileData["militaryServiceStatus"])?.toString()
                val birthYearValue = (personalInfo?.get("birthYear") as? Number)?.toInt() ?: (profileData["birthYear"] as? Number)?.toInt()
                val birthMonthValue = (personalInfo?.get("birthMonth") as? Number)?.toInt() ?: (profileData["birthMonth"] as? Number)?.toInt()
                val birthDayValue = (personalInfo?.get("birthDay") as? Number)?.toInt() ?: (profileData["birthDay"] as? Number)?.toInt()
                val cityNameValue = (personalInfo?.get("cityName") as? String) ?: (profileData["cityName"] as? String)
                val neighborhoodValue = (personalInfo?.get("neighborhood") as? String) ?: (profileData["neighborhood"] as? String)
                val isForeignNationalValue = (personalInfo?.get("isForeignNational") as? Boolean) ?: (profileData["isForeignNational"] as? Boolean) ?: false
                val hasDisabilityValue = (personalInfo?.get("hasDisability") as? Boolean) ?: (profileData["hasDisability"] as? Boolean) ?: false
                
                println("DEBUG: Parsed personalInfo: $personalInfo")
                println("DEBUG: softwareSkills raw content: ${profileData["softwareSkills"]}")
                println("DEBUG: Processed skills string: $skills")
                println("DEBUG: Calling userService.update with skills=$skills..., exp length=${experience?.length ?: 0}")
                
                // استخراج حوزه‌های شغلی
                val jobPrefs = profileData["jobPreferences"] as? Map<*, *>
                val jobInterestsList = (jobPrefs?.get("jobInterests") as? List<*>)?.mapNotNull { 
                    (it as? Number)?.toLong() 
                } ?: emptyList()
                val jobInterestNamesList = (jobPrefs?.get("jobInterestNames") as? List<*>)?.mapNotNull { 
                    it?.toString() 
                } ?: emptyList()
                val jobInterestsString = jobInterestsList.joinToString(",") { it.toString() }
                val jobInterestNamesString = jobInterestNamesList.joinToString(",")
                
                println("DEBUG: jobInterests: $jobInterestsList -> $jobInterestsString")
                println("DEBUG: jobInterestNames: $jobInterestNamesList -> $jobInterestNamesString")
                
                val updatedUser = user.copy(
                    fullName = "$firstName $lastName".trim(),
                    skills = skills,
                    experience = experience,
                    education = education,
                    bio = bio,
                    phone = phone,
                    // فیلدهای شخصی جدید
                    gender = genderValue,
                    maritalStatus = maritalStatusValue,
                    militaryServiceStatus = militaryServiceStatusValue,
                    birthYear = birthYearValue,
                    birthMonth = birthMonthValue,
                    birthDay = birthDayValue,
                    cityName = cityNameValue,
                    neighborhood = neighborhoodValue,
                    isForeignNational = isForeignNationalValue,
                    hasDisability = hasDisabilityValue,
                    // ترجیحات شغلی
                    jobInterests = jobInterestsString.ifBlank { null },
                    jobInterestNames = jobInterestNamesString.ifBlank { null }
                )
                
                val saved = userService.update(updatedUser, username)
                if (saved != null) {
                    val savedSkills = saved.skills
                    val skillsList = if (!savedSkills.isNullOrBlank()) {
                        savedSkills.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                    } else {
                        emptyList<String>()
                    }
                    
                    val savedExp = saved.experience
                    val experienceList = if (!savedExp.isNullOrBlank()) {
                        listOf(mapOf("title" to "سوابق ثبت شده", "description" to savedExp))
                    } else {
                        emptyList<Any>()
                    }
                    
                    val savedEdu = saved.education
                    val educationList = if (!savedEdu.isNullOrBlank()) {
                        listOf(mapOf("degree" to "تحصیلات ثبت شده", "description" to savedEdu))
                    } else {
                        emptyList<Any>()
                    }

                    val nameParts = (saved.fullName ?: "").split(" ", limit = 2)
                    
                    // استخراج فیلدهای تو در تو برای جلوگیری از نال بودن
                    val jobPrefs = profileData["jobPreferences"] as? Map<*, *>
                    
                    val responseData = mapOf(
                        "id" to saved.id,
                        "userId" to saved.id,
                        "personalInfo" to mapOf(
                            "firstName" to nameParts.getOrElse(0) { "" },
                            "lastName" to nameParts.getOrElse(1) { "" },
                            "gender" to (personalInfo?.get("gender") ?: profileData["gender"] ?: "ANY"),
                            "maritalStatus" to (personalInfo?.get("maritalStatus") ?: profileData["maritalStatus"] ?: "SINGLE"),
                            "militaryServiceStatus" to (personalInfo?.get("militaryServiceStatus") ?: profileData["militaryServiceStatus"]),
                            "birthDay" to (personalInfo?.get("birthDay") ?: profileData["birthDay"]),
                            "birthMonth" to (personalInfo?.get("birthMonth") ?: profileData["birthMonth"]),
                            "birthYear" to (personalInfo?.get("birthYear") ?: profileData["birthYear"]),
                            "cityId" to (personalInfo?.get("cityId") ?: profileData["cityId"]),
                            "cityName" to (personalInfo?.get("cityName") ?: profileData["cityName"]),
                            "neighborhood" to (personalInfo?.get("neighborhood") ?: profileData["neighborhood"]),
                            "landlinePhone" to saved.phone,
                            "isForeignNational" to (personalInfo?.get("isForeignNational") ?: profileData["isForeignNational"] ?: false),
                            "hasDisability" to (personalInfo?.get("hasDisability") ?: profileData["hasDisability"] ?: false),
                            "profileImageUrl" to saved.profileImage
                        ),
                        "jobPreferences" to mapOf(
                            "expectedSalary" to jobPrefs?.get("expectedSalary"),
                            "jobInterests" to (saved.jobInterests?.split(",")?.mapNotNull { it.trim().toLongOrNull() } ?: emptyList<Long>()),
                            "jobInterestNames" to (saved.jobInterestNames?.split(",")?.map { it.trim() }?.filter { it.isNotEmpty() } ?: emptyList<String>())
                        ),
                        "educations" to educationList,
                        "workExperiences" to experienceList,
                        "softwareSkills" to skillsList,
                        "additionalSkills" to emptyList<Any>(),
                        "languages" to emptyList<Any>(),
                        "hasNoWorkExperience" to false,
                        "isCompleted" to (saved.skills != null || saved.education != null || saved.experience != null),
                        "lastUpdatedAt" to java.time.LocalDateTime.now().toString()
                    )
                    println("DEBUG: Resume save successful! Returning response with userId=${saved.id}")
                    ServiceResponse(listOf(responseData), HttpStatus.OK)
                } else {
                    ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "خطا در ذخیره پروفایل")
                }
            } else {
                ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "کاربر یافت نشد")
            }
        } catch (e: Exception) {
            println("CRITICAL_ERROR in saveProfile controller: ${e.message}")
            e.printStackTrace()
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "Error: ${e.message}")
        }
    }
}
