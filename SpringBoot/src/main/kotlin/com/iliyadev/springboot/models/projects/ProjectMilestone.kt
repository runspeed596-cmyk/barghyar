package com.iliyadev.springboot.models.projects

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "project_milestones")
data class ProjectMilestone(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    val title: String = "",                     // عنوان مرحله
    
    @Column(columnDefinition = "TEXT")
    val description: String? = null,            // توضیحات
    
    val orderIndex: Int = 0,                    // ترتیب مرحله
    
    val dueDate: LocalDateTime? = null,         // موعد تحویل
    
    var isCompleted: Boolean = false,           // تکمیل شده
    var completedAt: LocalDateTime? = null,     // تاریخ تکمیل
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    val project: Project? = null
) {
    val projectId: Long?
        get() = project?.id
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is ProjectMilestone) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
