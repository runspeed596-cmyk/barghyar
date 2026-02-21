package com.iliyadev.springboot.config

import jakarta.servlet.*
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.core.Ordered
import org.springframework.core.annotation.Order
import org.springframework.stereotype.Component

/**
 * CORS Filter
 * 
 * This filter runs BEFORE the JWT filter to handle preflight OPTIONS requests
 * and add CORS headers to all responses.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class CorsFilter : Filter {
    
    override fun doFilter(request: ServletRequest, response: ServletResponse, chain: FilterChain) {
        val httpRequest = request as HttpServletRequest
        val httpResponse = response as HttpServletResponse
        
        // Add CORS headers - Allow the requesting origin
        val origin = httpRequest.getHeader("Origin")
        if (origin != null) {
            httpResponse.setHeader("Access-Control-Allow-Origin", origin)
        } else {
            // Fallback for browsers/tools that don't send Origin (though rare for CORS)
            httpResponse.setHeader("Access-Control-Allow-Origin", "*")
        }
        httpResponse.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS")
        httpResponse.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Requested-With, Accept, Origin, X-Visitor-Id")
        httpResponse.setHeader("Access-Control-Allow-Credentials", "true")
        httpResponse.setHeader("Access-Control-Max-Age", "3600")
        
        // Handle preflight (OPTIONS) requests
        if ("OPTIONS" == httpRequest.method) {
            httpResponse.status = HttpServletResponse.SC_OK
            return
        }
        
        chain.doFilter(request, response)
    }
    
    override fun init(filterConfig: FilterConfig?) {}
    override fun destroy() {}
}
