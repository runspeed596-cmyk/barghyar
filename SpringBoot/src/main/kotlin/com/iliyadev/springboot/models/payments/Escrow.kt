package com.iliyadev.springboot.models.payments

import com.iliyadev.springboot.models.enums.EscrowStatus
import com.iliyadev.springboot.models.projects.Project
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "escrows")
data class Escrow(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val amount: Long = 0,                       // مبلغ امانی (ریال)
    
    @Enumerated(EnumType.STRING)
    var status: EscrowStatus = EscrowStatus.PENDING,
    
    var fundedAt: LocalDateTime? = null,        // تاریخ شارژ
    var releasedAt: LocalDateTime? = null,      // تاریخ آزادسازی
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    // ========== روابط ==========
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null
) {
    val projectId: Long?
        get() = project?.id
    
    val projectTitle: String?
        get() = project?.title
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Escrow) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
