package com.iliyadev.springboot.models.projects

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.ReportType
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "progress_reports")
data class ProgressReport(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    @Enumerated(EnumType.STRING)
    val reportType: ReportType = ReportType.WEEKLY,
    
    @Column(columnDefinition = "TEXT")
    val content: String = "",                   // محتوای گزارش
    
    val title: String = "",                     // عنوان گزارش
    
    val percentComplete: Int = 0,               // درصد پیشرفت کل پروژه

    val reportDate: LocalDateTime = LocalDateTime.now(), // تاریخ انجام کار (توسط کاربر وارد می‌شود)
    val periodStartDate: LocalDateTime? = null,          // شروع بازه گزارش
    val periodEndDate: LocalDateTime? = null,            // پایان بازه گزارش
    
    // ========== ضمیمه‌ها ==========
    @Column(columnDefinition = "TEXT")
    val attachments: String? = null,            // تصاویر و اسناد (JSON)
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null,
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "contractor_id")
    val contractor: User? = null
) {
    val projectId: Long?
        get() = project?.id
    
    val contractorName: String?
        get() = contractor?.fullName ?: contractor?.username
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is ProgressReport) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
