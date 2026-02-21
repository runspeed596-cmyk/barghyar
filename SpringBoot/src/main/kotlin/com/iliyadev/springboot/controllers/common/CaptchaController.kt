package com.iliyadev.springboot.controllers.common

import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.*
import java.awt.Color
import java.awt.Font
import java.awt.RenderingHints
import java.awt.image.BufferedImage
import java.io.ByteArrayOutputStream
import java.util.*
import java.util.concurrent.ConcurrentHashMap
import javax.imageio.ImageIO

@RestController
@RequestMapping("api/captcha")
@CrossOrigin
class CaptchaController {

    // Simple in-memory cache for captcha codes: UUID -> Code
    // In production, use Redis or a proper Cache with expiration
    companion object {
        val captchaCache = ConcurrentHashMap<String, CaptchaEntry>()
        
        data class CaptchaEntry(val code: String, val expiryTime: Long)
    }

    @GetMapping("/generate")
    fun generateCaptcha(): ServiceResponse<Map<String, String>> {
        try {
            val width = 160
            val height = 60
            val bufferedImage = BufferedImage(width, height, BufferedImage.TYPE_INT_RGB)
            val g2d = bufferedImage.createGraphics()

            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON)
            g2d.color = Color(245, 245, 245) // Off-white background
            g2d.fillRect(0, 0, width, height)

            val font = Font("Arial", Font.BOLD, 30)
            g2d.font = font

            // Generate Random Code
            val random = Random()
            val codeLength = 5
            val chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZ" // Removed confusing chars like I, 0, O
            val codeBuilder = StringBuilder()
            
            for (i in 0 until codeLength) {
                val charIndex = random.nextInt(chars.length)
                val charToDraw = chars[charIndex]
                codeBuilder.append(charToDraw)
                
                // Draw character with rotation
                val angle = random.nextInt(40) - 20
                val x = 20 + i * 25
                val y = 35 + random.nextInt(10)
                
                val transform = g2d.transform
                g2d.rotate(Math.toRadians(angle.toDouble()), x.toDouble(), y.toDouble())
                g2d.color = Color(20 + random.nextInt(100), 20 + random.nextInt(100), 20 + random.nextInt(100))
                g2d.drawString(charToDraw.toString(), x, y)
                g2d.transform = transform
            }

            // Add lines for noise
            for (i in 0 until 10) {
                 g2d.color = Color(200, 200, 200)
                 val x1 = random.nextInt(width)
                 val y1 = random.nextInt(height)
                 val x2 = random.nextInt(width)
                 val y2 = random.nextInt(height)
                 g2d.drawLine(x1, y1, x2, y2)
            }

            g2d.dispose()

            // Save to byte array
            val baos = ByteArrayOutputStream()
            ImageIO.write(bufferedImage, "png", baos)
            val imageBytes = baos.toByteArray()
            val base64Image = Base64.getEncoder().encodeToString(imageBytes)

            // Store in Cache - Expire in 5 minutes
            val uuid = UUID.randomUUID().toString()
            val expiry = System.currentTimeMillis() + (5 * 60 * 1000)
            captchaCache[uuid] = CaptchaEntry(codeBuilder.toString(), expiry)
            
            // Clean up old entries
            cleanupCache()

            return ServiceResponse(
                listOf(mapOf(
                    "captchaId" to uuid,
                    "image" to "data:image/png;base64,$base64Image"
                )),
                HttpStatus.OK
            )

        } catch (e: Exception) {
            return ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "Error generating captcha")
        }
    }
    
    private fun cleanupCache() {
        if (captchaCache.size > 1000) {
             val now = System.currentTimeMillis()
             captchaCache.keys.removeIf { key -> (captchaCache[key]?.expiryTime ?: 0) < now }
        }
    }
}
