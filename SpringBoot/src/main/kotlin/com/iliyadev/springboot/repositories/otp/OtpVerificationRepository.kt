package com.iliyadev.springboot.repositories.otp

import com.iliyadev.springboot.models.otp.OtpVerification
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDateTime

@Repository
interface OtpVerificationRepository : JpaRepository<OtpVerification, Long> {
    
    /**
     * یافتن آخرین OTP معتبر برای یک شماره تلفن
     */
    fun findTopByPhoneAndIsUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
        phone: String,
        now: LocalDateTime
    ): OtpVerification?
    
    /**
     * یافتن همه OTP های منقضی نشده برای یک شماره
     */
    fun findAllByPhoneAndIsUsedFalseAndExpiresAtAfter(
        phone: String,
        now: LocalDateTime
    ): List<OtpVerification>
    
    /**
     * حذف OTP های قدیمی‌تر از یک تاریخ
     */
    fun deleteAllByExpiresAtBefore(date: LocalDateTime)
}
