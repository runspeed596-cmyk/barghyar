package com.iliyadev.springboot.models.payments

import com.iliyadev.springboot.models.enums.GuaranteeStatus
import com.iliyadev.springboot.models.projects.Project
import jakarta.persistence.*
import java.time.LocalDate
import java.time.LocalDateTime

@Entity
@Table(name = "bank_guarantees")
data class BankGuarantee(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val guaranteeNumber: String = "",           // شماره ضمانت‌نامه
    val bankName: String = "",                  // نام بانک صادرکننده
    val amount: Long = 0,                       // مبلغ ضمانت‌نامه (ریال)
    val validUntil: LocalDate? = null,          // اعتبار تا
    
    @Enumerated(EnumType.STRING)
    var status: GuaranteeStatus = GuaranteeStatus.PENDING,
    
    // ========== اسناد ==========
    @Column(columnDefinition = "TEXT")
    val documentPath: String? = null,           // مسیر فایل ضمانت‌نامه
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    var activatedAt: LocalDateTime? = null,
    var releasedAt: LocalDateTime? = null,
    
    // ========== روابط ==========
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null
) {
    val projectId: Long?
        get() = project?.id
    
    val isExpired: Boolean
        get() = validUntil != null && LocalDate.now().isAfter(validUntil)
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is BankGuarantee) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
