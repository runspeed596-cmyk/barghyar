package com.iliyadev.springboot.utils

import com.iliyadev.springboot.config.JwtTokenUtils.JwtTokenUtils
import com.iliyadev.springboot.utils.exceptions.JwtTokenException
import jakarta.servlet.http.HttpServletRequest
import java.util.Locale
import kotlin.text.substring
import kotlin.text.trim

class UserUtil {
    companion object {
        fun getCurrentUsername(jwtUtil: JwtTokenUtils,request: HttpServletRequest): String? {
            try {
                val header = request.getHeader("Authorization")
                if (header == null || !header.trim().lowercase(Locale.getDefault()).startsWith("bearer ")) {
                    return null
                }
                val token = header.substring(7).trim()
                if (token.equals("undefined", ignoreCase = true) || token.equals("null", ignoreCase = true) || token.isBlank()) {
                    return null
                }
                return jwtUtil.getUsernameFromToken(token)
            } catch (e: Exception) {
                return null
            }
        }
    }
}