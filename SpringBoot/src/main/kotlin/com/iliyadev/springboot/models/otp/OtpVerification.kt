package com.iliyadev.springboot.models.otp

import jakarta.persistence.*
import java.time.LocalDateTime

/**
 * Entity برای ذخیره کدهای OTP
 * کدها بعد از استفاده یا انقضا غیرفعال می‌شوند
 */
@Entity
@Table(name = "otp_verifications")
data class OtpVerification(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(nullable = false)
    val phone: String = "",
    
    @Column(nullable = false)
    val code: String = "",
    
    @Column(nullable = false)
    val expiresAt: LocalDateTime = LocalDateTime.now(),
    
    @Column(nullable = false)
    var isUsed: Boolean = false,
    
    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    // نوع OTP: LOGIN یا REGISTER
    @Column(nullable = false)
    val otpType: String = "LOGIN"
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is OtpVerification) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
}
