package com.iliyadev.springboot.services.customers

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.utils.SecurityUtil
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Service

@Service
class UserService {
    @Autowired
    lateinit var repository: UserRepository

    fun getById(id: Long): User? {
        val data = repository.findById(id)
        if (data.isEmpty) return null
        return data.get()
    }

    fun getUserByUserAndPas(user: String, pass: String): User? {
        if (user.isEmpty() || pass.isEmpty())
            throw Exception("please fill username and password")
        val password = SecurityUtil.encryptSHA256(pass)
        println("DEBUG: getUserByUserAndPas - username='$user', encrypted_pass='${password.take(20)}...'")
        val result = repository.findFirstByUsernameAndPassword(user, password)
        if (result == null) {
            // Check if user exists to see stored password
            val existingUser = repository.findFirstByUsername(user)
            if (existingUser != null) {
                println("DEBUG: User found but password mismatch. Stored: '${existingUser.password.take(20)}...', Provided: '${password.take(20)}...'")
            }
        }
        return result
    }

    fun getByUsername(user: String): User? {
        if (user.isEmpty())
            throw Exception("please fill username and password")
        return repository.findFirstByUsername(user) ?: repository.findFirstByEmail(user)
    }
    
    fun getByPhone(phone: String): User? {
        if (phone.isEmpty())
            throw Exception("شماره تلفن را وارد کنید")
        return repository.findFirstByPhone(phone)
    }
    
    fun getByNationalId(nationalId: String): User? {
        if (nationalId.isEmpty())
            throw Exception("کد ملی را وارد کنید")
        return repository.findFirstByNationalId(nationalId)
    }
    
    fun getUserByNationalIdAndPassword(nationalId: String, pass: String): User? {
        if (nationalId.isEmpty() || pass.isEmpty())
            throw Exception("لطفا کد ملی و رمز عبور را وارد کنید")
        val password = SecurityUtil.encryptSHA256(pass)
        return repository.findFirstByNationalIdAndPassword(nationalId, password)
    }

    fun insert(data: User): User {
        println("DEBUG INSERT: Received password length=${data.password.length}, first10='${data.password.take(10)}'")
        if (data.username.isEmpty())
            throw Exception("Username is Empty")
        if (data.password.isEmpty())
            throw Exception("Password is Empty")
        val oldData = getByUsername(data.username)
        if(oldData != null)
            throw Exception("User already Registered With this Username")
        val password = SecurityUtil.encryptSHA256(data.password)
        println("DEBUG INSERT: Encrypted password='${password.take(20)}...'")
        data.password = password
        val saveData = repository.save(data)
        println("DEBUG INSERT: After save, password='${saveData.password.take(20)}...'")
        // CRITICAL: Return immediately, DO NOT modify saveData
        return saveData
    }

    @org.springframework.transaction.annotation.Transactional
    fun update(data: User, currentUser: String): User? {
        try {
            println("DEBUG: Starting update for user: $currentUser")
            val user = repository.findFirstByUsername(currentUser)
            if(user == null) {
                println("ERROR: User not found with username: $currentUser")
                throw Exception("User not found")
            }
            
            println("DEBUG: User before update - Skills: ${user.skills}, Exp: ${user.experience}")
            
            // به‌روزرسانی اطلاعات کاربر
            user.apply {
                fullName = data.fullName
                phone = data.phone
                bio = data.bio
                profileImage = data.profileImage
                companyName = data.companyName
                companyLogo = data.companyLogo
                companyDescription = data.companyDescription
                companyWebsite = data.companyWebsite
                companySize = data.companySize
                skills = data.skills
                experience = data.experience
                education = data.education
                hourlyRate = data.hourlyRate
                specialties = data.specialties
                experienceLevel = data.experienceLevel
                
                // اطلاعات شخصی جدید
                gender = data.gender
                maritalStatus = data.maritalStatus
                militaryServiceStatus = data.militaryServiceStatus
                birthYear = data.birthYear
                birthMonth = data.birthMonth
                birthDay = data.birthDay
                cityName = data.cityName
                neighborhood = data.neighborhood
                isForeignNational = data.isForeignNational
                hasDisability = data.hasDisability
                
                // ترجیحات شغلی
                if (data.jobInterests != null) jobInterests = data.jobInterests
                if (data.jobInterestNames != null) jobInterestNames = data.jobInterestNames

                province = data.province
                cityName = data.cityName
                
                // اطلاعات مالی و هویتی
                nationalId = data.nationalId
                iban = data.iban
                
                // محاسبه خودکار تکمیل پروفایل
                isProfileComplete = if (data.isProfileComplete) {
                    true
                } else {
                    calculateProfileCompletion(this)
                }
            }
            
            println("DEBUG: User modified, attempting save...")
            val savedUser = repository.save(user)
            repository.flush() // Force DB sync to catch constraints immediately
            println("DEBUG: User saved successfully. New ID: ${savedUser.id}")
            
            return savedUser
        } catch (e: Exception) {
            println("CRITICAL_ERROR in update: ${e.message}")
            e.printStackTrace()
            throw e
        }
    }

    fun changePassword(data: User, oldPassword: String, repeatPassword: String, currentUser: String): User? {
        val user = repository.findFirstByUsername(currentUser)
        if(user == null || user.id != data.id)
            throw Exception("You Dont Have Permission To Update Info")
        if (data.password != repeatPassword)
            throw Exception("Passwords not match")
        if(user.password != SecurityUtil.encryptSHA256(oldPassword))
            throw Exception("Passwords not match")
        user.password = SecurityUtil.encryptSHA256(data.password)
        val saveData = repository.save(user)
        saveData.password = ""
        return saveData
    }

    @org.springframework.beans.factory.annotation.Value("\${upload.path:uploads/images}")
    private lateinit var uploadPath: String

    fun uploadProfileImage(file: org.springframework.web.multipart.MultipartFile, userId: Long): String? {
        try {
            val uploadDir = java.nio.file.Paths.get(uploadPath)
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir)
            }
            val originalFileName = file.originalFilename ?: "image.jpg"
            val extension = originalFileName.substringAfterLast(".", "jpg")
            val fileName = "profile_${userId}_${System.currentTimeMillis()}.$extension"
            val filePath = uploadDir.resolve(fileName)
            java.nio.file.Files.copy(file.inputStream, filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING)
            
            // Update User record
            val user = repository.findById(userId).orElse(null)
            if (user != null) {
                user.profileImage = "uploads/images/$fileName" // Relative path for serving
                repository.save(user)
                return user.profileImage
            }
            return null
        } catch (e: Exception) {
            e.printStackTrace()
            return null
        }
    }

    /**
     * Generic image upload that does NOT update the user entity automatically.
     * Used for company logo or other assets where we just want the path.
     */
    fun uploadImageGeneric(file: org.springframework.web.multipart.MultipartFile, userId: Long, prefix: String = "img"): String? {
        try {
            val uploadDir = java.nio.file.Paths.get(uploadPath)
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir)
            }
            val originalFileName = file.originalFilename ?: "image.jpg"
            val extension = originalFileName.substringAfterLast(".", "jpg")
            val fileName = "${prefix}_${userId}_${System.currentTimeMillis()}.$extension"
            val filePath = uploadDir.resolve(fileName)
            java.nio.file.Files.copy(file.inputStream, filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING)
            
            return "uploads/images/$fileName"
        } catch (e: Exception) {
            e.printStackTrace()
            return null
        }
    }

    fun uploadCompanyLogo(file: org.springframework.web.multipart.MultipartFile, userId: Long): String? {
        try {
            val uploadDir = java.nio.file.Paths.get(uploadPath)
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir)
            }
            val originalFileName = file.originalFilename ?: "logo.jpg"
            val extension = originalFileName.substringAfterLast(".", "jpg")
            val fileName = "logo_${userId}_${System.currentTimeMillis()}.$extension"
            val filePath = uploadDir.resolve(fileName)
            java.nio.file.Files.copy(file.inputStream, filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING)
            
            // Update User record
            val user = repository.findById(userId).orElse(null)
            if (user != null) {
                user.companyLogo = "uploads/images/$fileName"
                repository.save(user)
                return user.companyLogo
            }
            return null
        } catch (e: Exception) {
            e.printStackTrace()
            return null
        }
    }


    fun switchRole(currentUser: String): User? {
        val user = repository.findFirstByUsername(currentUser) ?: throw Exception("User not found")
        
        if (user.userType == com.iliyadev.springboot.models.enums.UserType.CLIENT) {
            user.userType = com.iliyadev.springboot.models.enums.UserType.CONTRACTOR
        } else if (user.userType == com.iliyadev.springboot.models.enums.UserType.CONTRACTOR) {
            user.userType = com.iliyadev.springboot.models.enums.UserType.CLIENT
        } else {
             throw Exception("Cannot switch role for ADMIN")
        }
        
        return repository.save(user)
    }
    
    /**
     * Calculate if profile is complete based on user type
     * - All users: fullName, phone, nationalId required
     * - Contractors: additionally need skills and experience
     */
    private fun calculateProfileCompletion(user: User): Boolean {
        val basicComplete = !user.fullName.isNullOrBlank() &&
                           !user.phone.isNullOrBlank() &&
                           !user.nationalId.isNullOrBlank()
        
        return if (user.userType == com.iliyadev.springboot.models.enums.UserType.CONTRACTOR) {
            basicComplete && !user.skills.isNullOrBlank() && !user.experience.isNullOrBlank()
        } else {
            basicComplete
        }
    }
}