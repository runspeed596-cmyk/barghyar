package com.iliyadev.springboot.models.payments

import com.iliyadev.springboot.models.enums.InstallmentStatus
import com.iliyadev.springboot.models.projects.Project
import jakarta.persistence.*
import java.time.LocalDate
import java.time.LocalDateTime

@Entity
@Table(name = "installments")
data class Installment(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val milestoneNumber: Int = 1,               // شماره قسط
    val amount: Long = 0,                       // مبلغ قسط (ریال)
    val dueDate: LocalDate? = null,             // سررسید
    
    @Enumerated(EnumType.STRING)
    var status: InstallmentStatus = InstallmentStatus.PENDING,
    
    var paidAt: LocalDateTime? = null,          // تاریخ پرداخت
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null
) {
    val projectId: Long?
        get() = project?.id
    
    val isOverdue: Boolean
        get() = status == InstallmentStatus.PENDING && 
                dueDate != null && 
                LocalDate.now().isAfter(dueDate)
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Installment) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
