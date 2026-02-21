package com.iliyadev.springboot.models.customers

import com.fasterxml.jackson.annotation.JsonIgnore
import com.iliyadev.springboot.models.enums.UserType
import com.iliyadev.springboot.models.enums.UserStatus
import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.users.*
import jakarta.persistence.*

@Entity
@Table(name = "users")
data class User(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    var username: String = "",
    var password: String = "",
    var email: String? = null,           // ایمیل
    var phone: String? = null,           // شماره تلفن
    
    var isAdmin: Boolean = false,
    
    @Enumerated(EnumType.STRING)
    var userType: UserType = UserType.CLIENT,  // نوع کاربر

    @Enumerated(EnumType.STRING)
    var status: UserStatus = UserStatus.ACTIVE, // وضعیت کاربر
    
    // اطلاعات پروفایل
    var fullName: String? = null,        // نام کامل
    var profileImage: String? = null,    // عکس پروفایل
    @Column(columnDefinition = "TEXT")
    var bio: String? = null,             // درباره من
    
    // اطلاعات کارفرما
    var companyName: String? = null,     // نام شرکت
    var companyLogo: String? = null,     // لوگوی شرکت
    @Column(columnDefinition = "TEXT")
    var companyDescription: String? = null,  // توضیحات شرکت
    var companyWebsite: String? = null,  // وب‌سایت شرکت
    var companySize: String? = null,     // اندازه شرکت
    var companyCity: String? = null,      // شهر شرکت
    var companyAddress: String? = null,   // آدرس شرکت
    
    // اطلاعات کارجو
    @Column(columnDefinition = "TEXT")
    var skills: String? = null,          // مهارت‌ها
    @Column(columnDefinition = "TEXT")
    var experience: String? = null,      // سابقه کار
    @Column(columnDefinition = "TEXT")
    var education: String? = null,       // تحصیلات
    
    // اطلاعات هویتی جدید
    var fathersName: String? = null,              // نام پدر (برای ثبت‌نام شخصی)
    
    // اطلاعات تکمیلی شرکت
    var companyPhone: String? = null,             // تلفن شرکت
    var companyRegistrationNumber: String? = null, // شماره ثبت شرکت
    var ownerNationalId: String? = null,          // کد ملی مالک شرکت (در صورتی که با کد ملی کاربر متفاوت باشد)

    // اطلاعات شخصی کارجو (رزومه)
    var hasDisability: Boolean? = false,              // معلولیت
    var isForeignNational: Boolean? = false,          // اتباع خارجی
    var militaryServiceStatus: String? = null,        // وضعیت سربازی
    var gender: String? = null,                       // جنسیت
    var maritalStatus: String? = null,                // وضعیت تأهل
    var birthYear: Int? = null,                       // سال تولد
    var birthMonth: Int? = null,                      // ماه تولد
    var birthDay: Int? = null,                        // روز تولد
    var cityName: String? = null,                     // شهر محل سکونت
    var province: String? = null,                     // استان
    var neighborhood: String? = null,                 // محله
    
    // اطلاعات مالی و هویتی
    var nationalId: String? = null,                   // کد ملی
    var iban: String? = null,                         // شماره شبا
    var isProfileComplete: Boolean = false,           // تکمیل پروفایل
    var isEmailVerified: Boolean = false,             // تایید ایمیل
    var isPhoneVerified: Boolean = false,             // تایید موبایل
    
    // ترجیحات شغلی
    var jobInterests: String? = null,                 // حوزه‌های شغلی (ذخیره به صورت comma-separated IDs)
    var jobInterestNames: String? = null,             // نام حوزه‌های شغلی (ذخیره به صورت comma-separated)
    
    // اطلاعات پیمانکار
    var hourlyRate: Long? = null,                     // هزینه ساعتی (تومان)
    var specialties: String? = null,                  // زیررشته‌های تخصصی (ذخیره به صورت comma-separated)
    var experienceLevel: String? = null,              // سطح تجربه (BEGINNER, INTERMEDIATE, EXPERT)
    
    val createdAt: String? = null,       // تاریخ ثبت‌نام
    
    // روابط
    @JsonIgnore
    @OneToMany(mappedBy = "client")
    val postedProjects: Set<Project>? = null,  // آگهی‌های ثبت شده
    
    @JsonIgnore
    @OneToMany(mappedBy = "contractor")
    val proposals: Set<Proposal>? = null,  // درخواست‌های کار
    
    @JsonIgnore
    @OneToMany(mappedBy = "user")
    val resumes: Set<Resume>? = null,    // رزومه‌ها
    
    @JsonIgnore
    @OneToMany(mappedBy = "user")
    val bookmarks: Set<Bookmark>? = null,  // نشان‌شده‌ها
    
    @JsonIgnore
    @OneToMany(mappedBy = "user")
    val notifications: Set<Notification>? = null,  // اعلان‌ها
    
    @JsonIgnore
    @OneToMany(mappedBy = "user")
    val followedCompanies: Set<FollowedCompany>? = null,  // شرکت‌های دنبال شده
    
    @JsonIgnore
    @OneToMany(mappedBy = "toUser")
    val receivedRatings: Set<Rating>? = null  // امتیازهای دریافتی
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is User) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()

    override fun toString(): String {
        return "User(id=$id, username='$username', email=$email)"
    }
}