package com.iliyadev.springboot.controllers.contractors

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.ContractorSpecialty
import com.iliyadev.springboot.models.enums.UserType
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.projects.ReviewRepository
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.cache.annotation.Cacheable
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

/**
 * Contractors Controller
 * Lists and searches contractors (electricians)
 */
@RestController
@RequestMapping("/api/contractors")
@CrossOrigin
class ContractorsController(
    private val userRepository: UserRepository,
    private val reviewRepository: ReviewRepository
) {
    
    /**
     * Get all specialties with stats
     * GET /api/contractors/specialties
     */
    @GetMapping("/specialties")
    fun getSpecialties(): ResponseEntity<List<SpecialtyDto>> {
        val allContractors = userRepository.findAllByUserType(UserType.CONTRACTOR)
        val allReviews = reviewRepository.findAll() // Pre-fetch all reviews to avoid N+1 queries
        
        val specialties = ContractorSpecialty.entries.map { specialty ->
            // Find contractors with this specialty
            val contractorsInSpecialty = allContractors.filter { user ->
                user.specialties?.split(",")?.map { it.trim() }?.contains(specialty.name) == true
            }
            
            // Get top 3 profile images
            val topProfileImages = contractorsInSpecialty
                .filter { it.profileImage != null && it.isProfileComplete }
                .take(3)
                .map { it.profileImage!! }
            
            // Calculate REAL average rating
            val relevantReviews = allReviews.filter { review -> 
                contractorsInSpecialty.any { it.id == review.targetUser.id } 
            }
            
            val avgRating = if (relevantReviews.isNotEmpty()) {
                relevantReviews.map { it.rating }.average()
            } else {
                0.0
            }
            
            SpecialtyDto(
                code = specialty.name,
                name = specialty.persianName,
                icon = specialty.icon,
                contractorCount = contractorsInSpecialty.size,
                profileImages = topProfileImages,
                averageRating = String.format("%.1f", avgRating).toDouble()
            )
        }
        
        return ResponseEntity.ok(specialties)
    }
    
    /**
     * Get all contractors with pagination
     * GET /api/contractors
     */
    @GetMapping
    @Cacheable("contractors")
    fun getContractors(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int,
        @RequestParam(required = false) search: String?,
        @RequestParam(required = false) specialty: String?
    ): ResponseEntity<Page<ContractorDto>> {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"))
        
        val users = if (search.isNullOrBlank()) {
            userRepository.findByUserType(UserType.CONTRACTOR, pageable)
        } else {
            userRepository.searchUsers(UserType.CONTRACTOR, search, pageable)
        }
        
        // Filter by specialty if provided
        val filteredContent = if (!specialty.isNullOrBlank()) {
            users.content.filter { user ->
                user.specialties?.split(",")?.map { it.trim() }?.contains(specialty) == true
            }
        } else {
            users.content
        }
        
        // Fetch ratings
        val userIds = filteredContent.map { it.id }
        val reviews = if (userIds.isNotEmpty()) reviewRepository.findByTargetUserIdIn(userIds) else emptyList()
        val ratingsMap = reviews.groupBy { it.targetUser.id }
        
        val dtos = filteredContent.map { user ->
            val userReviews = ratingsMap[user.id] ?: emptyList()
            val avgRating = if (userReviews.isNotEmpty()) userReviews.map { it.rating }.average() else 0.0
            
            ContractorDto(
                id = user.id,
                username = user.username,
                fullName = user.fullName,
                profileImage = user.profileImage,
                phone = user.phone,
                email = user.email,
                bio = user.bio,
                skills = user.skills,
                experience = user.experience,
                hourlyRate = user.hourlyRate,
                specialties = user.specialties,
                cityName = user.cityName,
                province = user.province,
                isProfileComplete = user.isProfileComplete,
                averageRating = String.format("%.1f", avgRating).toDouble(),
                reviewCount = userReviews.size
            )
        }
        
        // Create a new Page with filtered content
        val resultPage = org.springframework.data.domain.PageImpl(
            dtos,
            pageable,
            users.totalElements
        )
        
        return ResponseEntity.ok(resultPage)
    }
    
    /**
     * Get contractors by specialty
     * GET /api/contractors/by-specialty/{specialty}
     */
    @GetMapping("/by-specialty/{specialty}")
    fun getContractorsBySpecialty(
        @PathVariable specialty: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "12") size: Int
    ): ResponseEntity<SpecialtyContractorsResponse> {
        val specialtyEnum = ContractorSpecialty.fromString(specialty)
            ?: return ResponseEntity.badRequest().build()
        
        val allContractors = userRepository.findAllByUserType(UserType.CONTRACTOR)
        
        // Filter by specialty
        val contractorsInSpecialty = allContractors.filter { user ->
            user.specialties?.split(",")?.map { it.trim() }?.contains(specialty) == true &&
            user.isProfileComplete
        }
        
        // Paginate manually
        val startIndex = page * size
        val endIndex = minOf(startIndex + size, contractorsInSpecialty.size)
        val pagedContractors = if (startIndex < contractorsInSpecialty.size) {
            contractorsInSpecialty.subList(startIndex, endIndex)
        } else {
            emptyList()
        }
        
        // Calculate relevant reviews for valid rating calculation
        val relevantReviews = reviewRepository.findAll().filter { review ->
            contractorsInSpecialty.any { it.id == review.targetUser.id }
        }

        val dtos = pagedContractors.map { user ->
            // Calculate rating for this user
            val userReviews = relevantReviews.filter { it.targetUser.id == user.id }
            val rating = if (userReviews.isNotEmpty()) userReviews.map { it.rating }.average() else 0.0
            
            ContractorDto(
                id = user.id,
                username = user.username,
                fullName = user.fullName,
                profileImage = user.profileImage,
                phone = user.phone,
                email = user.email,
                bio = user.bio,
                skills = user.skills,
                experience = user.experience,
                hourlyRate = user.hourlyRate,
                specialties = user.specialties,
                cityName = user.cityName,
                province = user.province,
                isProfileComplete = user.isProfileComplete,
                averageRating = String.format("%.1f", rating).toDouble(),
                reviewCount = userReviews.size
            )
        }
        
        // Calculate average rating for the whole specialty
        val avgRating = if (relevantReviews.isNotEmpty()) {
            relevantReviews.map { it.rating }.average()
        } else {
            0.0
        }
        
        return ResponseEntity.ok(SpecialtyContractorsResponse(
            specialty = SpecialtyInfo(
                code = specialtyEnum.name,
                name = specialtyEnum.persianName,
                icon = specialtyEnum.icon
            ),
            contractors = dtos,
            totalCount = contractorsInSpecialty.size,
            reviewCount = relevantReviews.size,
            averageRating = String.format("%.1f", avgRating).toDouble(),
            currentPage = page,
            totalPages = (contractorsInSpecialty.size + size - 1) / size
        ))
    }
    
    /**
     * Get contractor by ID
     * GET /api/contractors/{id}
     */
    @GetMapping("/{id}")
    @Cacheable(value = ["contractors"], key = "#id")
    fun getContractor(@PathVariable id: Long): ResponseEntity<ContractorDto> {
        val user = userRepository.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()
        
        if (user.userType != UserType.CONTRACTOR) {
            return ResponseEntity.notFound().build()
        }
        
        val rating = reviewRepository.getAverageRatingForUser(id) ?: 0.0
        val reviewCount = reviewRepository.countByTargetUserId(id)
        
        return ResponseEntity.ok(ContractorDto(
            id = user.id,
            username = user.username,
            fullName = user.fullName,
            profileImage = user.profileImage,
            phone = user.phone,
            email = user.email,
            bio = user.bio,
            skills = user.skills,
            experience = user.experience,
            hourlyRate = user.hourlyRate,
            specialties = user.specialties,
            cityName = user.cityName,
            province = user.province,
            isProfileComplete = user.isProfileComplete,
            averageRating = String.format("%.1f", rating).toDouble(),
            reviewCount = reviewCount.toInt()
        ))
    }
}

/**
 * Specialty DTO for listing specialties
 */
data class SpecialtyDto(
    val code: String,
    val name: String,
    val icon: String,
    val contractorCount: Int,
    val profileImages: List<String>,
    val averageRating: Double
)

/**
 * Specialty Info
 */
data class SpecialtyInfo(
    val code: String,
    val name: String,
    val icon: String
)

/**
 * Response for contractors by specialty
 */
data class SpecialtyContractorsResponse(
    val specialty: SpecialtyInfo,
    val contractors: List<ContractorDto>,
    val totalCount: Int,
    val reviewCount: Int,
    val averageRating: Double,
    val currentPage: Int,
    val totalPages: Int
)

/**
 * Contractor DTO - public info only
 */
data class ContractorDto(
    val id: Long,
    val username: String,
    val fullName: String?,
    val profileImage: String?,
    val phone: String?,
    val email: String?,
    val bio: String?,
    val skills: String?,
    val experience: String?,
    val hourlyRate: Long? = null,
    val specialties: String? = null,
    val cityName: String? = null,
    val province: String? = null,
    val isProfileComplete: Boolean = false,
    val averageRating: Double = 0.0,
    val reviewCount: Int = 0
)
