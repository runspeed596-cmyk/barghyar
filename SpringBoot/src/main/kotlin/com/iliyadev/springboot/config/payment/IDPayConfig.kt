package com.iliyadev.springboot.config.payment

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Configuration

/**
 * IDPay Payment Gateway Configuration
 * 
 * API Documentation: https://idpay.ir/web-service/v1.1/
 */
@Configuration
class IDPayConfig {
    
    @Value("\${idpay.api-key:}")
    lateinit var apiKey: String
    
    @Value("\${idpay.sandbox:true}")
    var sandbox: Boolean = true
    
    @Value("\${idpay.callback-url:}")
    lateinit var callbackUrl: String
    
    companion object {
        const val BASE_URL = "https://api.idpay.ir/v1.1"
        const val PAYMENT_ENDPOINT = "/payment"
        const val VERIFY_ENDPOINT = "/payment/verify"
        const val INQUIRY_ENDPOINT = "/payment/inquiry"
        
        // Response status codes
        const val STATUS_VERIFIED = 100
        const val STATUS_ALREADY_VERIFIED = 101
        const val STATUS_DEPOSITED = 200
    }
    
    fun getPaymentUrl(): String = "$BASE_URL$PAYMENT_ENDPOINT"
    fun getVerifyUrl(): String = "$BASE_URL$VERIFY_ENDPOINT"
    fun getInquiryUrl(): String = "$BASE_URL$INQUIRY_ENDPOINT"
}
