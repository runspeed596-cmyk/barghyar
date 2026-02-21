package com.iliyadev.springboot.services.otp

import com.iliyadev.springboot.models.otp.OtpVerification
import com.iliyadev.springboot.repositories.otp.OtpVerificationRepository
import com.iliyadev.springboot.services.najva.NajvaService
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Service
import org.slf4j.LoggerFactory
import java.time.LocalDateTime
import kotlin.random.Random

/**
 * سرویس مدیریت کدهای OTP
 * تولید، ارسال و تایید کدهای یکبار مصرف
 */
@Service
class OtpService {
    
    private val logger = LoggerFactory.getLogger(OtpService::class.java)
    
    @Autowired
    private lateinit var otpRepository: OtpVerificationRepository
    
    @Autowired
    private lateinit var najvaService: NajvaService
    
    companion object {
        const val OTP_LENGTH = 6
        const val OTP_EXPIRY_MINUTES = 5L
        const val OTP_TYPE_LOGIN = "LOGIN"
        const val OTP_TYPE_REGISTER = "REGISTER"
    }
    
    /**
     * تولید کد OTP 6 رقمی
     */
    fun generateOtpCode(): String {
        return (1..OTP_LENGTH)
            .map { Random.nextInt(0, 10) }
            .joinToString("")
    }
    
    /**
     * ایجاد و ذخیره OTP جدید
     * 
     * @param phone شماره تلفن
     * @param otpType نوع OTP (LOGIN یا REGISTER)
     * @return کد OTP تولید شده
     */
    fun createOtp(phone: String, otpType: String = OTP_TYPE_LOGIN): String {
        val code = generateOtpCode()
        val expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)
        
        val otp = OtpVerification(
            phone = phone,
            code = code,
            expiresAt = expiresAt,
            otpType = otpType
        )
        
        otpRepository.save(otp)
        logger.info("Created OTP for phone: $phone, type: $otpType, expires at: $expiresAt")
        
        return code
    }
    
    /**
     * ارسال OTP به شماره تلفن
     * 
     * @param phone شماره تلفن
     * @param otpType نوع OTP
     * @return true اگر ارسال موفق بود
     */
    fun sendOtp(phone: String, otpType: String = OTP_TYPE_LOGIN): Boolean {
        val code = createOtp(phone, otpType)
        return najvaService.sendOtp(phone, code)
    }
    
    /**
     * تایید کد OTP
     * 
     * @param phone شماره تلفن
     * @param code کد وارد شده توسط کاربر
     * @return true اگر کد معتبر بود
     */
    fun verifyOtp(phone: String, code: String): Boolean {
        val otp = otpRepository.findTopByPhoneAndIsUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
            phone,
            LocalDateTime.now()
        )
        
        if (otp == null) {
            logger.warn("No valid OTP found for phone: $phone")
            return false
        }
        
        if (otp.code != code) {
            logger.warn("Invalid OTP code for phone: $phone")
            return false
        }
        
        // علامت‌گذاری به عنوان استفاده شده
        otp.isUsed = true
        otpRepository.save(otp)
        
        logger.info("OTP verified successfully for phone: $phone")
        return true
    }
    
    /**
     * بررسی وجود OTP معتبر برای یک شماره
     */
    fun hasValidOtp(phone: String): Boolean {
        val otp = otpRepository.findTopByPhoneAndIsUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
            phone,
            LocalDateTime.now()
        )
        return otp != null
    }
    
    /**
     * پاکسازی OTP های منقضی شده (می‌توان با Scheduler اجرا کرد)
     */
    fun cleanupExpiredOtps() {
        val cutoff = LocalDateTime.now().minusDays(1)
        otpRepository.deleteAllByExpiresAtBefore(cutoff)
        logger.info("Cleaned up expired OTPs")
    }
}
