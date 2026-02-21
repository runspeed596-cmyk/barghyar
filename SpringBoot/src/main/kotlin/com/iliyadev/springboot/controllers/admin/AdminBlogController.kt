package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.site.BlogPost
import com.iliyadev.springboot.repositories.site.BlogPostRepository
import com.iliyadev.springboot.services.site.BlogService
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.time.LocalDateTime

@RestController
@RequestMapping("api/admin/blog")
@CrossOrigin
class AdminBlogController {

    @Autowired
    private lateinit var blogService: BlogService
    
    @Autowired
    private lateinit var blogRepository: BlogPostRepository

    // List All Posts (Admin)
    @GetMapping("/posts")
    fun getAllPosts(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int,
        @RequestParam(required = false) search: String?
    ): ServiceResponse<Page<BlogPost>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
            val data = if (!search.isNullOrBlank()) {
                blogRepository.adminSearch(search, pageable)
            } else {
                blogRepository.findAll(pageable)
            }
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Create Post
    @PostMapping("/posts")
    fun createPost(@RequestBody post: BlogPost): ServiceResponse<BlogPost> {
        return try {
            val newPost = post.copy(
                createdAt = LocalDateTime.now(),
                publishedAt = if (post.isPublished) LocalDateTime.now() else null,
                viewCount = 0
            )
            // Slug generation logic could be here if needed, or handled by service
            if (newPost.slug.isEmpty()) {
                newPost.slug = newPost.title.replace(" ", "-").lowercase()
            }
            
            val saved = blogRepository.save(newPost)
            ServiceResponse(listOf(saved), HttpStatus.CREATED)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Update Post
    @PutMapping("/posts/{id}")
    fun updatePost(@PathVariable id: Long, @RequestBody post: BlogPost): ServiceResponse<BlogPost> {
        return try {
            val existing = blogRepository.findById(id).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Post not found")
            
            val updated = existing.copy(
                title = post.title,
                slug = if (post.slug.isNotEmpty()) post.slug else existing.slug,
                summary = post.summary,
                content = post.content,
                coverImage = post.coverImage,
                category = post.category,
                isPublished = post.isPublished,
                updatedAt = LocalDateTime.now(),
                publishedAt = if (post.isPublished && existing.publishedAt == null) LocalDateTime.now() else existing.publishedAt
            )
            
            val saved = blogRepository.save(updated)
            ServiceResponse(listOf(saved), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // Delete Post
    @DeleteMapping("/posts/{id}")
    fun deletePost(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            if (!blogRepository.existsById(id)) {
                return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Post not found")
            }
            blogRepository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    // ========== COMMENTS ==========

    // List All Comments
    @GetMapping("/comments")
    fun getAllComments(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int,
        @RequestParam(required = false) search: String?,
        @RequestParam(required = false) isApproved: Boolean?
    ): ServiceResponse<Page<com.iliyadev.springboot.models.site.BlogComment>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
            // Note: Assuming we might need to add a repository method for advanced filtering or just use a simple findAll for now
            // For now, let's use a simple findAll and filter in memory if needed, or add a repo method.
            // Let's use the repo instance directly since we autowired it in Service, but here we only have postRepo.
            // We need to inject CommentRepository here or use BlogService.
            
            // Let's add admin methods to BlogService and call them to keep controller clean
            // Actually, we can just inject BlogCommentRepository here directly
            val data = blogCommentRepository.findAll(pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @Autowired
    private lateinit var blogCommentRepository: com.iliyadev.springboot.repositories.site.BlogCommentRepository

    @PutMapping("/comments/{id}/approve")
    fun approveComment(@PathVariable id: Long, @RequestBody body: Map<String, Boolean>): ServiceResponse<com.iliyadev.springboot.models.site.BlogComment> {
        return try {
            val comment = blogCommentRepository.findById(id).orElseThrow { Exception("Comment not found") }
            comment.isApproved = body["isApproved"] ?: true
            val saved = blogCommentRepository.save(comment)
            ServiceResponse(listOf(saved), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @DeleteMapping("/comments/{id}")
    fun deleteComment(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            blogCommentRepository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
