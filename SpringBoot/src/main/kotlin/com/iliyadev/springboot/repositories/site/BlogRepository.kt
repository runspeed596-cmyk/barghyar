package com.iliyadev.springboot.repositories.site

import com.iliyadev.springboot.models.site.BlogCategory
import com.iliyadev.springboot.models.site.BlogComment
import com.iliyadev.springboot.models.site.BlogPost
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface BlogCategoryRepository : JpaRepository<BlogCategory, Long> {
    fun findBySlug(slug: String): BlogCategory?
}

@Repository
interface BlogPostRepository : JpaRepository<BlogPost, Long> {
    fun findBySlug(slug: String): BlogPost?
    
    // Public published posts
    fun findByIsPublishedTrue(pageable: Pageable): Page<BlogPost>
    
    // By category
    fun findByCategoryAndIsPublishedTrue(category: BlogCategory, pageable: Pageable): Page<BlogPost>

    // Search
    @Query("SELECT p FROM BlogPost p WHERE p.isPublished = true AND (LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.summary) LIKE LOWER(CONCAT('%', :search, '%')))")
    fun searchPublished(search: String, pageable: Pageable): Page<BlogPost>
    
    // Admin Search
    @Query("SELECT p FROM BlogPost p WHERE (:search IS NULL OR LOWER(CAST(p.title AS string)) LIKE LOWER(CAST(CONCAT('%', :search, '%') AS string)))")
    fun adminSearch(search: String?, pageable: Pageable): Page<BlogPost>
}

@Repository
interface BlogCommentRepository : JpaRepository<BlogComment, Long> {
    fun findByPostIdAndIsApprovedTrueOrderByCreatedAtDesc(postId: Long): List<BlogComment>
    fun findByPostIdOrderByCreatedAtDesc(postId: Long): List<BlogComment> // For admin
}