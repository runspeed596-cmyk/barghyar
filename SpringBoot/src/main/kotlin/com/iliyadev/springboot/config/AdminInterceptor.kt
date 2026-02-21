package com.iliyadev.springboot.config

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.services.customers.UserService
import com.iliyadev.springboot.viewmodels.UserViewModel
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Component
import org.springframework.web.servlet.HandlerInterceptor

@Component
class AdminInterceptor : HandlerInterceptor {
    
    @Autowired
    private lateinit var jwtTokenUtil: JwtTokenUtils
    
    @Autowired
    private lateinit var userService: UserService
    
    override fun preHandle(
        request: HttpServletRequest,
        response: HttpServletResponse,
        handler: Any
    ): Boolean {
        // Allow OPTIONS requests for CORS
        if (request.method == "OPTIONS") {
            return true
        }
        
        // Get Authorization header
        val authHeader = request.getHeader("Authorization")
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "توکن احراز هویت الزامی است")
            return false
        }
        
        val token = authHeader.substring(7)
        
        try {
            // Validate JWT token
            val username = jwtTokenUtil.getUsernameFromToken(token)
            if (username.isNullOrEmpty()) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "توکن نامعتبر است")
                return false
            }
            
            // Check if token is expired
            if (jwtTokenUtil.isTokenExpired(token)) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "توکن منقضی شده است")
                return false
            }
            
            // Check if user exists
            val user = userService.getByUsername(username)
            if (user == null) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "کاربر یافت نشد")
                return false
            }
            
            // Check if user is admin
            if (!user.isAdmin) {
                sendError(response, HttpServletResponse.SC_FORBIDDEN, "شما دسترسی ادمین ندارید")
                return false
            }
            
            // Validate token with user info
            val userVM = UserViewModel(user)
            if (!jwtTokenUtil.validateToken(token, userVM)) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "توکن نامعتبر است")
                return false
            }
            
            // Token is valid and user is admin
            return true
            
        } catch (e: Exception) {
            sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "خطا در احراز هویت: ${e.message}")
            return false
        }
    }
    
    private fun sendError(response: HttpServletResponse, status: Int, message: String) {
        response.status = status
        response.contentType = "application/json;charset=UTF-8"
        response.characterEncoding = "UTF-8"
        response.writer.write("""{"status":"UNAUTHORIZED","message":"$message"}""")
    }
}
