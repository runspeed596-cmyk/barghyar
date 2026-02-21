package com.iliyadev.springboot.repositories.payments

import com.iliyadev.springboot.models.enums.InstallmentStatus
import com.iliyadev.springboot.models.payments.Installment
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface InstallmentRepository : JpaRepository<Installment, Long> {
    
    // Find by project
    @Query("SELECT i FROM Installment i WHERE i.project.id = :projectId ORDER BY i.milestoneNumber ASC")
    fun findByProjectIdOrderByMilestoneNumberAsc(@Param("projectId") projectId: Long): List<Installment>
    
    // Find by project and status
    @Query("SELECT i FROM Installment i WHERE i.project.id = :projectId AND i.status = :status")
    fun findByProjectIdAndStatus(@Param("projectId") projectId: Long, @Param("status") status: InstallmentStatus): List<Installment>
    
    // Find next pending installment
    @Query("SELECT i FROM Installment i WHERE i.project.id = :projectId AND i.status = :status ORDER BY i.milestoneNumber ASC")
    fun findFirstByProjectIdAndStatusOrderByMilestoneNumberAsc(
        @Param("projectId") projectId: Long, 
        @Param("status") status: InstallmentStatus
    ): List<Installment>
    
    // Count by project
    @Query("SELECT COUNT(i) FROM Installment i WHERE i.project.id = :projectId")
    fun countByProjectId(@Param("projectId") projectId: Long): Long
    
    // Count pending by project
    @Query("SELECT COUNT(i) FROM Installment i WHERE i.project.id = :projectId AND i.status = :status")
    fun countByProjectIdAndStatus(@Param("projectId") projectId: Long, @Param("status") status: InstallmentStatus): Long
}

