package com.iliyadev.springboot.services.site

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.site.BlogCategory
import com.iliyadev.springboot.models.site.BlogComment
import com.iliyadev.springboot.models.site.BlogPost
import com.iliyadev.springboot.repositories.site.BlogCategoryRepository
import com.iliyadev.springboot.repositories.site.BlogCommentRepository
import com.iliyadev.springboot.repositories.site.BlogPostRepository
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class BlogService {

    @Autowired
    private lateinit var postRepository: BlogPostRepository

    @Autowired
    private lateinit var categoryRepository: BlogCategoryRepository

    @Autowired
    private lateinit var commentRepository: BlogCommentRepository

    // ========== POSTS ==========

    fun getPublishedPosts(pageable: Pageable): Page<BlogPost> {
        return postRepository.findByIsPublishedTrue(pageable)
    }

    fun getPostBySlug(slug: String): BlogPost? {
        val post = postRepository.findBySlug(slug)
        if (post != null && post.isPublished) {
            post.viewCount++
            postRepository.save(post)
            return post
        }
        return null
    }

    fun getPostById(id: Long): BlogPost? {
        val post = postRepository.findById(id).orElse(null)
        if (post != null && post.isPublished) {
            post.viewCount++
            postRepository.save(post)
            return post
        }
        return null
    }

    fun searchPosts(search: String, pageable: Pageable): Page<BlogPost> {
        return postRepository.searchPublished(search, pageable)
    }
    
    fun getRelatedPosts(postId: Long, categoryId: Long): List<BlogPost> {
        val category = categoryRepository.findById(categoryId).orElse(null) ?: return emptyList()
        val pageable = org.springframework.data.domain.PageRequest.of(0, 3, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "publishedAt"))
        val page = postRepository.findByCategoryAndIsPublishedTrue(category, pageable)
        return page.content.filter { it.id != postId }
    }
    
    fun getPostsByCategory(categorySlug: String, pageable: Pageable): Page<BlogPost> {
        val category = categoryRepository.findBySlug(categorySlug) ?: return Page.empty()
        return postRepository.findByCategoryAndIsPublishedTrue(category, pageable)
    }

    // ========== ADMIN POSTS ==========

    fun adminGetPosts(search: String?, pageable: Pageable): Page<BlogPost> {
        return postRepository.adminSearch(search, pageable)
    }

    fun adminGetPost(id: Long): BlogPost? {
        return postRepository.findById(id).orElse(null)
    }

    fun createPost(post: BlogPost): BlogPost {
        if (post.slug.isEmpty()) {
            post.slug = post.title.lowercase().replace(" ", "-")
        }
        if (post.isPublished && post.publishedAt == null) {
            post.publishedAt = LocalDateTime.now()
        }
        return postRepository.save(post)
    }

    fun updatePost(id: Long, data: BlogPost): BlogPost {
        val existing = postRepository.findById(id).orElseThrow { Exception("Post not found") }
        existing.apply {
            title = data.title
            slug = data.slug.ifEmpty { title.lowercase().replace(" ", "-") }
            summary = data.summary
            content = data.content
            coverImage = data.coverImage
            category = data.category
            tags = data.tags
            isPublished = data.isPublished
            if (isPublished && publishedAt == null) {
                publishedAt = LocalDateTime.now()
            }
            updatedAt = LocalDateTime.now()
        }
        return postRepository.save(existing)
    }

    fun deletePost(id: Long) {
        postRepository.deleteById(id)
    }

    // ========== CATEGORIES ==========

    fun getAllCategories(): List<BlogCategory> {
        return categoryRepository.findAll()
    }

    fun createCategory(category: BlogCategory): BlogCategory {
        return categoryRepository.save(category)
    }
    
    fun deleteCategory(id: Long) {
        categoryRepository.deleteById(id)
    }

    // ========== COMMENTS ==========

    fun getCommentsForPost(postId: Long): List<BlogComment> {
        return commentRepository.findByPostIdAndIsApprovedTrueOrderByCreatedAtDesc(postId)
    }

    fun addComment(user: User, postId: Long, content: String): BlogComment {
        val post = postRepository.findById(postId).orElseThrow { Exception("Post not found") }
        val comment = BlogComment(
            post = post,
            user = user,
            content = content,
            isApproved = true // Auto-approve for now
        )
        return commentRepository.save(comment)
    }
    
    // Admin comments
    fun adminGetComments(postId: Long): List<BlogComment> {
        return commentRepository.findByPostIdOrderByCreatedAtDesc(postId)
    }
    
    fun adminApproveComment(commentId: Long, isApproved: Boolean): BlogComment {
        val comment = commentRepository.findById(commentId).orElseThrow { Exception("Comment not found") }
        comment.isApproved = isApproved
        return commentRepository.save(comment)
    }
    
    fun adminDeleteComment(commentId: Long) {
        commentRepository.deleteById(commentId)
    }
}