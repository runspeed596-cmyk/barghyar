package com.iliyadev.springboot.repositories.projects

import com.iliyadev.springboot.models.enums.ContractorSpecialty
import com.iliyadev.springboot.models.enums.ProjectStatus
import com.iliyadev.springboot.models.enums.ServiceCategory
import com.iliyadev.springboot.models.projects.Project
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface ProjectRepository : JpaRepository<Project, Long> {
    
    // Find by client
    @Query("SELECT p FROM Project p WHERE p.client.id = :clientId")
    fun findByClientId(@Param("clientId") clientId: Long, pageable: Pageable): Page<Project>
    
    // Find by contractor
    @Query("SELECT p FROM Project p WHERE p.contractor.id = :contractorId")
    fun findByContractorId(@Param("contractorId") contractorId: Long, pageable: Pageable): Page<Project>
    
    // Find by status
    fun findByStatus(status: ProjectStatus, pageable: Pageable): Page<Project>
    
    // Find by category
    fun findByCategory(category: ServiceCategory, pageable: Pageable): Page<Project>
    
    // Find open projects with visibility filter (for Public vs Registered check)
    fun findByStatusInAndVisibility(statuses: List<ProjectStatus>, visibility: com.iliyadev.springboot.models.enums.ProjectVisibility, pageable: Pageable): Page<Project>
    
    fun findByStatusInAndVisibilityIn(statuses: List<ProjectStatus>, visibilities: List<com.iliyadev.springboot.models.enums.ProjectVisibility>, pageable: Pageable): Page<Project>
    
    fun findByStatusIn(statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    
    // Find urgent projects
    fun findByIsUrgentTrueAndStatus(status: ProjectStatus, pageable: Pageable): Page<Project>
    
    // Search by title or description
    // Search by title, description, or requirements
    @Query("SELECT p FROM Project p WHERE " +
           "(LOWER(CAST(p.title AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string)) OR " +
           "LOWER(CAST(p.description AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string)) OR " +
           "LOWER(CAST(p.requirements AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string)) OR " +
           "LOWER(CAST(p.specialRequirements AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string))) AND " +
           "p.status = :status")
    fun searchProjects(@Param("query") query: String, @Param("status") status: ProjectStatus, pageable: Pageable): Page<Project>
    
    // Count by status
    fun countByStatus(status: ProjectStatus): Long
    
    // Count by client
    @Query("SELECT COUNT(p) FROM Project p WHERE p.client.id = :clientId")
    fun countByClientId(@Param("clientId") clientId: Long): Long

    @Query("SELECT COUNT(p) FROM Project p WHERE p.client.id = :clientId AND p.status = :status")
    fun countByClientIdAndStatus(@Param("clientId") clientId: Long, @Param("status") status: ProjectStatus): Long
    
    @Query("SELECT COUNT(p) FROM Project p WHERE p.contractor.id = :contractorId AND p.status = :status")
    fun countByContractorIdAndStatus(@Param("contractorId") contractorId: Long, @Param("status") status: ProjectStatus): Long
    
    // Find featured projects
    fun findByIsFeaturedTrueAndStatus(status: ProjectStatus, pageable: Pageable): Page<Project>
    // Find by location
    fun findByProvinceAndStatusIn(province: String, statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    fun findByProjectCityAndStatusIn(projectCity: String, statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    fun findByProvinceAndProjectCityAndStatusIn(province: String, projectCity: String, statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    // Admin Search
    @Query("SELECT p FROM Project p WHERE " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:search IS NULL OR LOWER(CAST(p.title AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)) OR LOWER(CAST(p.description AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)) OR LOWER(CAST(p.client.fullName AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)))")
    fun adminSearchProjects(@Param("status") status: ProjectStatus?, @Param("search") search: String?, pageable: Pageable): Page<Project>
    
    // ========== Specialty-based queries ==========
    
    // Find by specialty
    fun findBySpecialtyAndStatusIn(specialty: ContractorSpecialty, statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    
    // Count by specialty and status
    @Query("SELECT COUNT(p) FROM Project p WHERE p.specialty = :specialty AND p.status IN :statuses")
    fun countBySpecialtyAndStatusIn(@Param("specialty") specialty: ContractorSpecialty, @Param("statuses") statuses: List<ProjectStatus>): Long
    
    // Find recent projects by specialty (for avatars)
    @Query("SELECT p FROM Project p WHERE p.specialty = :specialty AND p.status IN :statuses ORDER BY p.createdAt DESC")
    fun findRecentBySpecialtyAndStatusIn(
        @Param("specialty") specialty: ContractorSpecialty, 
        @Param("statuses") statuses: List<ProjectStatus>,
        pageable: Pageable
    ): List<Project>
    
    // Find projects by visibility
    fun findByVisibilityAndStatusIn(visibility: com.iliyadev.springboot.models.enums.ProjectVisibility, statuses: List<ProjectStatus>, pageable: Pageable): Page<Project>
    
    // Find private projects for invited contractor
    @Query("SELECT p FROM Project p WHERE p.isPrivate = true AND p.invitedContractorIds LIKE CONCAT('%', :contractorId, '%') AND p.status IN :statuses")
    fun findPrivateProjectsForContractor(
        @Param("contractorId") contractorId: String,
        @Param("statuses") statuses: List<ProjectStatus>,
        pageable: Pageable
    ): Page<Project>

    // Advanced Public Search
    @Query("SELECT p FROM Project p WHERE " +
           "(:query IS NULL OR LOWER(CAST(p.title AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string)) OR LOWER(CAST(p.description AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string)) OR LOWER(CAST(p.requirements AS string)) LIKE LOWER(CAST(CONCAT('%', :query, '%') AS string))) AND " +
           "(:category IS NULL OR p.category = :category) AND " +
           "(:specialty IS NULL OR p.specialty = :specialty) AND " +
           "(:city IS NULL OR p.projectCity = :city) AND " +
           "(:minPrice IS NULL OR ( " +
           "    (p.paymentType = 'HOURLY' AND COALESCE(p.hourlyRateMax, p.hourlyRateMin) >= :minPrice) OR " +
           "    (p.paymentType != 'HOURLY' AND COALESCE(p.budgetMax, p.budgetMin) >= :minPrice) " +
           ")) AND " +
           "(:maxPrice IS NULL OR ( " +
           "    (p.paymentType = 'HOURLY' AND COALESCE(p.hourlyRateMin, p.hourlyRateMax) <= :maxPrice) OR " +
           "    (p.paymentType != 'HOURLY' AND COALESCE(p.budgetMin, p.budgetMax) <= :maxPrice) " +
           ")) AND " +
           "(:paymentTypes IS NULL OR p.paymentType IN :paymentTypes) AND " +
           "(:statuses IS NULL OR p.status IN :statuses) AND " +
           "(p.visibility IN :visibilities)")
    fun advancedSearchQuery(
        @Param("query") query: String?,
        @Param("category") category: ServiceCategory?,
        @Param("specialty") specialty: ContractorSpecialty?,
        @Param("city") city: String?,
        @Param("minPrice") minPrice: Long?,
        @Param("maxPrice") maxPrice: Long?,
        @Param("paymentTypes") paymentTypes: List<com.iliyadev.springboot.models.enums.PaymentType>?,
        @Param("statuses") statuses: List<ProjectStatus>?,
        @Param("visibilities") visibilities: List<com.iliyadev.springboot.models.enums.ProjectVisibility>,
        pageable: Pageable
    ): Page<Project>
}

