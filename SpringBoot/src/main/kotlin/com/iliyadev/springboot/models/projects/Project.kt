package com.iliyadev.springboot.models.projects

import com.fasterxml.jackson.annotation.JsonIgnore
import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.*
import com.iliyadev.springboot.models.locations.City
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "projects")
data class Project(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val title: String = "",                     // عنوان پروژه
    
    @Column(columnDefinition = "TEXT")
    val description: String = "",               // توضیحات کامل پروژه
    
    @Enumerated(EnumType.STRING)
    val category: ServiceCategory = ServiceCategory.ELECTRICAL_INSTALLATION,
    
    // ========== بودجه ==========
    val budgetMin: Long? = null,                // حداقل بودجه (ریال)
    val budgetMax: Long? = null,                // حداکثر بودجه (ریال)
    
    // ========== زمان‌بندی ==========
    val timeline: String? = null,               // مدت زمان پیش‌بینی شده
    val startDate: LocalDateTime? = null,       // تاریخ شروع پیش‌بینی شده
    val deadline: LocalDateTime? = null,        // ضرب‌الاجل
    
    // ========== نیازمندی‌ها ==========
    @Column(columnDefinition = "TEXT")
    val requirements: String? = null,           // نیازمندی‌های فنی
    
    @Column(columnDefinition = "TEXT")
    val specialRequirements: String? = null,    // نیازمندی‌های خاص
    
    val experienceYearsRequired: Int? = null,   // سال‌های تجربه مورد نیاز
    
    // ========== وضعیت ==========
    @Enumerated(EnumType.STRING)
    var status: ProjectStatus = ProjectStatus.DRAFT,
    
    @Enumerated(EnumType.STRING)
    val paymentType: PaymentType = PaymentType.NEGOTIABLE,
    
    var isUrgent: Boolean = false,              // فوری
    var isFeatured: Boolean = false,            // ویژه
    
    // ========== آمار ==========
    var viewCount: Int = 0,                     // تعداد بازدید
    var proposalCount: Int = 0,                 // تعداد پیشنهاد
    
    // ========== تاریخ ==========
    val createdAt: LocalDateTime = LocalDateTime.now(),
    var publishedAt: LocalDateTime? = null,
    var completedAt: LocalDateTime? = null,
    
    // ========== مبلغ نهایی ==========
    var agreedPrice: Long? = null,              // مبلغ توافق شده
    var percentComplete: Int = 0,               // درصد پیشرفت
    
    // ========== موقعیت ==========
    val province: String? = null,                // استان
    val projectCity: String? = null,             // شهر پروژه
    
    // ========== ضمیمه‌ها ==========
    @Column(columnDefinition = "TEXT")
    val attachments: String? = null,            // فایل‌های پیوست (JSON)
    
    // ========== تنظیمات پیشرفته پروژه ==========
    
    // تخصص مورد نیاز (از ContractorSpecialty)
    @Enumerated(EnumType.STRING)
    val specialty: ContractorSpecialty? = null,
    
    // سطح تجربه مورد نیاز
    @Enumerated(EnumType.STRING)
    val experienceLevel: ExperienceLevel? = null,
    
    // مدت زمان پیش‌بینی شده پروژه
    @Enumerated(EnumType.STRING)
    val projectDuration: ProjectDuration? = null,
    
    // تعهد هفتگی مورد نیاز
    @Enumerated(EnumType.STRING)
    val weeklyCommitment: WeeklyCommitment? = null,
    
    // تنظیمات قابلیت دیدن پروژه
    @Enumerated(EnumType.STRING)
    val visibility: ProjectVisibility = ProjectVisibility.PUBLIC,
    
    // نوع پیمانکار ترجیحی
    @Enumerated(EnumType.STRING)
    val preferredContractorType: PreferredContractorType? = null,
    
    // سطح زبان انگلیسی مورد نیاز
    @Enumerated(EnumType.STRING)
    val requiredEnglishLevel: EnglishLevel? = null,
    
    // تناوب ارسال گزارش پیشرفت
    @Enumerated(EnumType.STRING)
    val progressReportFrequency: ProgressReportFrequency? = null,
    
    // حداقل نرخ موفقیت پیمانکار (۱۰ تا ۹۰ درصد)
    val requiredJobSuccessRate: Int? = null,
    
    // نرخ ساعتی (برای نوع پرداخت ساعتی)
    val hourlyRateMin: Long? = null,           // حداقل نرخ ساعتی
    val hourlyRateMax: Long? = null,           // حداکثر نرخ ساعتی
    
    // سوالات غربالگری (JSON array of strings)
    @Column(columnDefinition = "TEXT")
    val screeningQuestions: String? = null,
    
    // آی‌دی‌های پیمانکاران دعوت شده (JSON array برای پروژه‌های خصوصی)
    @Column(columnDefinition = "TEXT")
    val invitedContractorIds: String? = null,
    
    // مهارت‌های مورد نیاز (JSON array مطابق با کدهای ContractorSpecialty)
    @Column(columnDefinition = "TEXT")
    val skills: String? = null,
    
    // آدرس اسناد ترجیحی
    val preferredCredentialsUrl: String? = null,
    
    // پروژه خصوصی
    val isPrivate: Boolean = false,
    
    // نوع پروژه (یکباره یا مداوم)
    @Enumerated(EnumType.STRING)
    val projectType: ProjectType? = null,
    
    // تعداد فریلنسر مورد نیاز
    @Enumerated(EnumType.STRING)
    val freelancerCount: FreelancerCount? = null,

    // صلاحیت‌های درخواستی
    @Column(columnDefinition = "TEXT")
    val qualifications: String? = null,
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "client_id")
    val client: User? = null,                   // کارفرما
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "contractor_id")
    var contractor: User? = null,               // پیمانکار انتخاب شده
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "city_id")
    val city: City? = null,
    
    @JsonIgnore
    @OneToMany(mappedBy = "project", cascade = [CascadeType.ALL])
    val proposals: Set<Proposal>? = null,
    
    @JsonIgnore
    @OneToMany(mappedBy = "project", cascade = [CascadeType.ALL])
    val progressReports: Set<ProgressReport>? = null,
    
    @Transient
    var invitedContractors: List<String>? = null
) {
    // Computed properties
    val clientName: String?
        get() = client?.fullName ?: client?.username
    
    val clientImage: String?
        get() = client?.profileImage
    
    val contractorName: String?
        get() = contractor?.fullName ?: contractor?.username
    
    val cityName: String?
        get() = city?.name
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Project) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
    
    override fun toString(): String {
        return "Project(id=$id, title='$title', status=$status)"
    }
}
