package com.iliyadev.springboot.models.projects

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.ProposalStatus
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "proposals")
data class Proposal(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    // ========== پیشنهاد مالی ==========
    val proposedPrice: Long = 0,                // مبلغ پیشنهادی (ریال)
    val proposedTimeline: String? = null,       // زمان‌بندی پیشنهادی
    
    // ========== توضیحات ==========
    @Column(columnDefinition = "TEXT")
    val coverLetter: String? = null,            // نامه پیشنهاد
    
    @Column(columnDefinition = "TEXT")
    val portfolioReferences: String? = null,    // پروژه‌های مرتبط قبلی (JSON)
    
    @Column(columnDefinition = "TEXT")
    val approach: String? = null,               // رویکرد اجرا
    
    // ========== وضعیت ==========
    @Enumerated(EnumType.STRING)
    var status: ProposalStatus = ProposalStatus.PENDING,
    
    // ========== تاریخ ==========
    val submittedAt: LocalDateTime = LocalDateTime.now(),
    var reviewedAt: LocalDateTime? = null,
    
    // ========== ضمیمه‌ها ==========
    @Column(columnDefinition = "TEXT")
    val attachments: String? = null,            // فایل‌های پیوست (JSON)
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null,
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "contractor_id")
    val contractor: User? = null
) {
    // Computed properties
    val contractorName: String?
        get() = contractor?.fullName ?: contractor?.username
    
    val contractorImage: String?
        get() = contractor?.profileImage
    
    val contractorId: Long?
        get() = contractor?.id
    
    val projectId: Long?
        get() = project?.id
    
    val projectTitle: String?
        get() = project?.title
    
    // رتبه پیمانکار (از امتیازات)
    val contractorRating: Double?
        get() {
            val ratings = contractor?.receivedRatings
            if (ratings.isNullOrEmpty()) return null
            return ratings.map { it.score }.average()
        }
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Proposal) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
    
    override fun toString(): String {
        return "Proposal(id=$id, proposedPrice=$proposedPrice, status=$status)"
    }
}
