package com.iliyadev.springboot.config.filters

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.utils.exceptions.JwtTokenException
import com.iliyadev.springboot.viewmodels.UserViewModel
import io.jsonwebtoken.ExpiredJwtException
import jakarta.servlet.Filter
import jakarta.servlet.FilterChain
import jakarta.servlet.ServletRequest
import jakarta.servlet.ServletResponse
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Component
import java.util.*
import kotlin.collections.ArrayList

@Component
class JwtRequestFilter : Filter {

    @Autowired
    private lateinit var jwtTokenUtil: JwtTokenUtils

    @Autowired
    private lateinit var userService: UserService

    private val excludeUrls = ArrayList<String>()

    private val excludeContainsUrls = ArrayList<String>()

    init {
        excludeUrls.add("/api/user/login")
        excludeUrls.add("/api/user/register")
        
        // OTP Authentication endpoints (no token required)
        excludeUrls.add("/api/user/check-phone")
        excludeUrls.add("/api/user/send-otp")
        excludeUrls.add("/api/user/verify-otp")
        excludeUrls.add("/api/user/register-with-otp")
        excludeUrls.add("/api/user/complete-registration")
        excludeUrls.add("/api/user/resend-otp")
        
        // Public endpoints that don't require authentication
        excludeContainsUrls.add("/api/jobs")      // Allow viewing jobs
        excludeContainsUrls.add("/api/categories") // Allow viewing categories
        excludeContainsUrls.add("/api/locations")  // Allow viewing cities/provinces
        excludeContainsUrls.add("/api/cooperation-types") 
        excludeContainsUrls.add("/api/resume/download") // Allow PDF download (token checked in controller)
        excludeContainsUrls.add("/api/admin")  // Admin endpoints use AdminInterceptor
        
        // Electrical marketplace public endpoints
        excludeContainsUrls.add("/api/projects")   // Allow viewing projects list
        excludeContainsUrls.add("/api/contractors") // Allow viewing contractors list
        excludeContainsUrls.add("/api/stats")       // Allow viewing stats
        excludeContainsUrls.add("/api/profiles")    // Allow viewing user profiles
        excludeContainsUrls.add("/api/blog")        // Allow viewing blog posts
        excludeContainsUrls.add("/api/captcha")     // Allow captcha generation
    }


    override fun doFilter(request: ServletRequest?, response: ServletResponse?, chain: FilterChain?) {
        try {
            val url = (request as HttpServletRequest).requestURI.lowercase(Locale.getDefault())
            if (excludeUrls.stream().anyMatch { x -> url == x.lowercase(Locale.getDefault()) } ||
                excludeContainsUrls.stream().anyMatch { x -> url.startsWith(x.lowercase(Locale.getDefault())) }) {
                chain!!.doFilter(request, response)
                return
            }
            val requestTokenHeader = request.getHeader("Authorization")
            if (requestTokenHeader == null || !requestTokenHeader.startsWith("Bearer "))
                throw JwtTokenException("request token header does not set")
            val token = requestTokenHeader.substring(7)
            val username: String = jwtTokenUtil.getUsernameFromToken(token)
                ?: throw JwtTokenException("username can not resolve")
            
            val user = userService.getByUsername(username)
            if (user == null) {
                (response as HttpServletResponse).sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not found")
                return
            }
            
            val userVM = UserViewModel(user)
            if (!jwtTokenUtil.validateToken(token, userVM))
                throw JwtTokenException("invalid token")
            chain!!.doFilter(request, response)
        } catch (ex: JwtTokenException) {
            (response as HttpServletResponse).sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized")
        } catch (ex: ExpiredJwtException) {
            (response as HttpServletResponse).sendError(HttpServletResponse.SC_EXPECTATION_FAILED, ex.message)
        } catch (ex: Exception) {
            (response as HttpServletResponse).sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, ex.message)
        }
    }
}