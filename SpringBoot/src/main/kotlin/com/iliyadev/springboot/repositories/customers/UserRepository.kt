package com.iliyadev.springboot.repositories.customers

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.UserType
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface UserRepository: JpaRepository<User, Long> {
    fun findFirstByUsernameAndPassword(username: String, password: String): User?
    fun findFirstByUsername(username: String): User?
    fun findFirstByPhone(phone: String): User?
    fun findFirstByNationalId(nationalId: String): User?
    fun findFirstByNationalIdAndPassword(nationalId: String, password: String): User?
    fun findFirstByEmail(email: String): User?
    
    // Count users by type
    fun countByUserType(userType: UserType): Long
    
    // Find users by type with pagination
    fun findByUserType(userType: UserType, pageable: Pageable): Page<User>
    
    // Search users by name and type
    // Generic Search
    @Query("SELECT u FROM User u WHERE " +
           "(:userType IS NULL OR u.userType = :userType) AND " +
           "(:search IS NULL OR LOWER(CAST(u.fullName AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)) OR LOWER(CAST(u.username AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)) OR u.phone LIKE CAST(CONCAT('%', :search, '%') AS string))")
    fun searchUsers(userType: UserType?, search: String?, pageable: Pageable): Page<User>
    
    // Find all users by type (no pagination)
    fun findAllByUserType(userType: UserType): List<User>
}

