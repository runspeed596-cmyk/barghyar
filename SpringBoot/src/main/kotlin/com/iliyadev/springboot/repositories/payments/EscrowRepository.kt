package com.iliyadev.springboot.repositories.payments

import com.iliyadev.springboot.models.enums.EscrowStatus
import com.iliyadev.springboot.models.payments.Escrow
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.util.Optional

@Repository
interface EscrowRepository : JpaRepository<Escrow, Long> {
    
    // Find by project ID using relationship path
    @Query("SELECT e FROM Escrow e WHERE e.project.id = :projectId")
    fun findByProjectId(@Param("projectId") projectId: Long): Optional<Escrow>
    
    // Find by status
    fun findByStatus(status: EscrowStatus): List<Escrow>
    
    // Check if project has escrow
    @Query("SELECT CASE WHEN COUNT(e) > 0 THEN true ELSE false END FROM Escrow e WHERE e.project.id = :projectId")
    fun existsByProjectId(@Param("projectId") projectId: Long): Boolean
}

