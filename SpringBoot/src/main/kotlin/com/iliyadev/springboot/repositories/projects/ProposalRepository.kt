package com.iliyadev.springboot.repositories.projects

import com.iliyadev.springboot.models.enums.ProposalStatus
import com.iliyadev.springboot.models.projects.Proposal
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface ProposalRepository : JpaRepository<Proposal, Long> {
    
    // Find by project
    @Query("SELECT p FROM Proposal p WHERE p.project.id = :projectId")
    fun findByProjectId(@Param("projectId") projectId: Long, pageable: Pageable): Page<Proposal>

    // Find all by project (for deletion etc)
    @Query("SELECT p FROM Proposal p WHERE p.project.id = :projectId")
    fun findAllByProjectId(@Param("projectId") projectId: Long): List<Proposal>
    
    // Find by contractor
    @Query("SELECT p FROM Proposal p WHERE p.contractor.id = :contractorId")
    fun findByContractorId(@Param("contractorId") contractorId: Long, pageable: Pageable): Page<Proposal>
    
    // Find by project and status
    @Query("SELECT p FROM Proposal p WHERE p.project.id = :projectId AND p.status = :status")
    fun findByProjectIdAndStatus(@Param("projectId") projectId: Long, @Param("status") status: ProposalStatus): List<Proposal>
    
    // Find by contractor and status
    @Query("SELECT p FROM Proposal p WHERE p.contractor.id = :contractorId AND p.status = :status")
    fun findByContractorIdAndStatus(@Param("contractorId") contractorId: Long, @Param("status") status: ProposalStatus, pageable: Pageable): Page<Proposal>
    
    // Check if contractor already submitted proposal for project
    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END FROM Proposal p WHERE p.project.id = :projectId AND p.contractor.id = :contractorId")
    fun existsByProjectIdAndContractorId(@Param("projectId") projectId: Long, @Param("contractorId") contractorId: Long): Boolean
    
    // Count proposals for project
    @Query("SELECT COUNT(p) FROM Proposal p WHERE p.project.id = :projectId")
    fun countByProjectId(@Param("projectId") projectId: Long): Long
    
    // Count accepted proposals for contractor
    @Query("SELECT COUNT(p) FROM Proposal p WHERE p.contractor.id = :contractorId AND p.status = :status")
    fun countByContractorIdAndStatus(@Param("contractorId") contractorId: Long, @Param("status") status: ProposalStatus): Long
    
    // Find proposals received by client (via projects)
    @Query("SELECT p FROM Proposal p WHERE p.project.client.id = :clientId ORDER BY p.submittedAt DESC")
    fun findByProjectClientId(@Param("clientId") clientId: Long, pageable: Pageable): Page<Proposal>
}

