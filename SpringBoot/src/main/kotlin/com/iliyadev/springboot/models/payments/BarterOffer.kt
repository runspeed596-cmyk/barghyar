package com.iliyadev.springboot.models.payments

import com.iliyadev.springboot.models.enums.BarterStatus
import com.iliyadev.springboot.models.enums.BarterType
import com.iliyadev.springboot.models.projects.Project
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "barter_offers")
data class BarterOffer(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    @Enumerated(EnumType.STRING)
    val offerType: BarterType = BarterType.PROPERTY,
    
    @Column(columnDefinition = "TEXT")
    val description: String = "",               // توضیحات پیشنهاد
    
    val estimatedValue: Long = 0,               // ارزش تخمینی (ریال)
    
    @Enumerated(EnumType.STRING)
    var status: BarterStatus = BarterStatus.PROPOSED,
    
    // ========== اسناد ==========
    @Column(columnDefinition = "TEXT")
    val documents: String? = null,              // اسناد مالکیت و غیره (JSON)
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    var acceptedAt: LocalDateTime? = null,
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null
) {
    val projectId: Long?
        get() = project?.id
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is BarterOffer) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
