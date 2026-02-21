package com.iliyadev.springboot.controllers.site

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.models.site.BlogCategory
import com.iliyadev.springboot.models.site.BlogComment
import com.iliyadev.springboot.models.site.BlogPost
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.services.site.BlogService
import com.iliyadev.springboot.utils.ServiceResponse
import com.iliyadev.springboot.utils.UserUtil
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import jakarta.servlet.http.HttpServletRequest

@RestController
@RequestMapping("api/blog")
@CrossOrigin
class BlogController(
    private val service: BlogService,
    private val userService: UserService,
    private val jwtUtil: JwtTokenUtils
) {

    // ========== POSTS ==========

    @GetMapping
    fun getPosts(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int,
        @RequestParam(required = false) search: String?,
        @RequestParam(required = false) category: String?
    ): ServiceResponse<Page<BlogPost>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "publishedAt"))
            val data = if (!category.isNullOrEmpty()) {
                service.getPostsByCategory(category, pageable)
            } else if (!search.isNullOrEmpty()) {
                service.searchPosts(search, pageable)
            } else {
                service.getPublishedPosts(pageable)
            }
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @GetMapping("/{idOrSlug}")
    fun getPost(@PathVariable idOrSlug: String): ServiceResponse<BlogPost> {
        return try {
            val post = if (idOrSlug.toLongOrNull() != null) {
                service.getPostById(idOrSlug.toLong())
            } else {
                service.getPostBySlug(idOrSlug)
            }
            
            if (post != null) {
                ServiceResponse(listOf(post), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Post not found")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @GetMapping("/{id}/related")
    fun getRelatedPosts(@PathVariable id: Long): ServiceResponse<List<BlogPost>> {
        return try {
            val post = service.getPostById(id) ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "Post not found")
            val categoryId = post.category?.id ?: return ServiceResponse(listOf(), HttpStatus.OK)
            val data = service.getRelatedPosts(id, categoryId)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // ========== CATEGORIES ==========

    @GetMapping("/categories")
    fun getCategories(): ServiceResponse<List<BlogCategory>> {
        return try {
            val data = service.getAllCategories()
            ServiceResponse(listOf(data), HttpStatus.OK) // Pass List<List<T>> structure required by ServiceResponse
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    // ========== COMMENTS ==========

    @GetMapping("/{id}/comments")
    fun getComments(@PathVariable id: Long): ServiceResponse<List<BlogComment>> {
        return try {
            val data = service.getCommentsForPost(id)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @PostMapping("/{id}/comments")
    fun addComment(
        @PathVariable id: Long,
        @RequestBody body: Map<String, String>,
        request: HttpServletRequest
    ): ServiceResponse<BlogComment> {
        return try {
            val username = UserUtil.getCurrentUsername(jwtUtil, request) ?: throw com.iliyadev.springboot.utils.exceptions.JwtTokenException("please set bearer token")
            val user = userService.getByUsername(username) ?: return ServiceResponse(status = HttpStatus.UNAUTHORIZED, message = "Unauthorized")
            
            val content = body["content"] ?: return ServiceResponse(status = HttpStatus.BAD_REQUEST, message = "Content required")
            
            val comment = service.addComment(user, id, content)
            ServiceResponse(listOf(comment), HttpStatus.CREATED)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}