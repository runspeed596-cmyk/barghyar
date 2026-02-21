package com.iliyadev.springboot.viewmodels

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.UserType

data class UserViewModel(
    var id: Long = 0,
    var username: String = "",
    val oldPassword: String = "",
    var password: String = "",
    var repeatPassword: String = "",
    var token: String = "",
    var isAdmin: Boolean = false,
    
    // اطلاعات جدید برای اپلیکیشن کاریابی
    var userType: UserType = UserType.CLIENT,
    var email: String? = null,
    var phone: String? = null,
    var fullName: String? = null,
    var profileImage: String? = null,
    var bio: String? = null,
    
    // اطلاعات کارفرما
    var companyName: String? = null,
    var companyLogo: String? = null,
    var companyDescription: String? = null,
    var companyWebsite: String? = null,
    var companySize: String? = null,
    
    // اطلاعات کارجو/پیمانکار
    var skills: String? = null,
    var experience: String? = null,
    var education: String? = null,
    var hourlyRate: Long? = null,           // هزینه ساعتی (تومان)
    var specialties: String? = null,         // زیررشته‌های تخصصی
    var experienceLevel: String? = null,     // سطح تجربه (BEGINNER, INTERMEDIATE, EXPERT)
    
    // فیلدهای جدید ثبت‌نام
    var fathersName: String? = null,
    var companyPhone: String? = null,
    var companyRegistrationNumber: String? = null,
    var ownerNationalId: String? = null,
    
    // اطلاعات مالی و هویتی
    var nationalId: String? = null,
    var iban: String? = null,
    var isProfileComplete: Boolean = false,
    var isEmailVerified: Boolean = false,
    var isPhoneVerified: Boolean = false,
    var city: String? = null,
    var province: String? = null,
    
    // فیلدهای کپچا
    var captchaId: String? = null,
    var captchaCode: String? = null 
) {
    constructor(user: User) : this(
        id = user.id,
        username = user.username,
        isAdmin = user.isAdmin,
        userType = user.userType,
        email = user.email,
        phone = user.phone,
        fullName = user.fullName,
        profileImage = user.profileImage,
        bio = user.bio,
        companyName = user.companyName,
        companyLogo = user.companyLogo,
        companyDescription = user.companyDescription,
        companyWebsite = user.companyWebsite,
        companySize = user.companySize,
        skills = user.skills,
        experience = user.experience,
        education = user.education,
        hourlyRate = user.hourlyRate,
        specialties = user.specialties,
        experienceLevel = user.experienceLevel,
        nationalId = user.nationalId,
        iban = user.iban,
        isProfileComplete = user.isProfileComplete,
        isEmailVerified = user.isEmailVerified,
        isPhoneVerified = user.isPhoneVerified,
        city = user.cityName,
        province = user.province,
        
        // New fields mapping
        fathersName = user.fathersName,
        companyPhone = user.companyPhone,
        companyRegistrationNumber = user.companyRegistrationNumber,
        ownerNationalId = user.ownerNationalId
    )

    fun convertToUser(): User {
        return User(
            id = id,
            username = username,
            password = password,
            isAdmin = isAdmin,
            userType = userType,
            email = email,
            phone = phone,
            fullName = fullName,
            profileImage = profileImage,
            bio = bio,
            companyName = companyName,
            companyLogo = companyLogo,
            companyDescription = companyDescription,
            companyWebsite = companyWebsite,
            companySize = companySize,
            skills = skills,
            experience = experience,
            education = education,
            hourlyRate = hourlyRate,
            specialties = specialties,
            experienceLevel = experienceLevel,
            nationalId = nationalId,
            iban = iban,
            isProfileComplete = isProfileComplete,
            isEmailVerified = isEmailVerified,
            isPhoneVerified = isPhoneVerified,
            cityName = city,
            province = province,
            createdAt = java.time.LocalDateTime.now().toString(),
            
            // New fields mapping
            fathersName = fathersName,
            companyPhone = companyPhone,
            companyRegistrationNumber = companyRegistrationNumber,
            ownerNationalId = ownerNationalId
        )
    }
}