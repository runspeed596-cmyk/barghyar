package com.iliyadev.springboot.services.payments

import com.iliyadev.springboot.config.payment.IDPayConfig
import com.iliyadev.springboot.models.enums.IDPayStatus
import com.iliyadev.springboot.models.payments.*
import com.iliyadev.springboot.repositories.payments.IDPayTransactionRepository
import org.slf4j.LoggerFactory
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate
import java.time.LocalDateTime

/**
 * IDPay Payment Gateway Service
 * 
 * Handles all interactions with IDPay API v1.1
 * Documentation: https://idpay.ir/web-service/v1.1/
 */
@Service
class IDPayService(
    private val config: IDPayConfig,
    private val transactionRepository: IDPayTransactionRepository,
    private val restTemplate: RestTemplate
) {
    private val logger = LoggerFactory.getLogger(IDPayService::class.java)
    
    /**
     * Create a new payment transaction
     * POST https://api.idpay.ir/v1.1/payment
     * 
     * @return Payment link to redirect user
     */
    fun createTransaction(
        orderId: String,
        amount: Long,
        description: String,
        payerName: String? = null,
        payerPhone: String? = null,
        payerEmail: String? = null,
        escrowId: Long? = null,
        installmentId: Long? = null,
        payerId: Long? = null
    ): IDPayCreateResponse {
        logger.info("Creating IDPay transaction: orderId=$orderId, amount=$amount")
        
        val request = IDPayCreateRequest(
            order_id = orderId,
            amount = amount,
            name = payerName,
            phone = payerPhone,
            mail = payerEmail,
            desc = description,
            callback = config.callbackUrl
        )
        
        val headers = createHeaders()
        val entity = HttpEntity(request, headers)
        
        val response = restTemplate.postForObject(
            config.getPaymentUrl(),
            entity,
            IDPayCreateResponse::class.java
        ) ?: throw RuntimeException("IDPay create transaction failed: null response")
        
        // Save transaction record
        val transaction = IDPayTransaction(
            idpayId = response.id,
            orderId = orderId,
            amount = amount,
            description = description,
            status = IDPayStatus.CREATED,
            escrowId = escrowId,
            installmentId = installmentId
        )
        transactionRepository.save(transaction)
        
        logger.info("IDPay transaction created: id=${response.id}, link=${response.link}")
        return response
    }
    
    /**
     * Verify a payment transaction after callback
     * POST https://api.idpay.ir/v1.1/payment/verify
     * 
     * IMPORTANT: Must be called after receiving callback to confirm payment
     */
    fun verifyTransaction(idpayId: String, orderId: String): IDPayVerifyResponse {
        logger.info("Verifying IDPay transaction: id=$idpayId, orderId=$orderId")
        
        val request = IDPayVerifyRequest(
            id = idpayId,
            order_id = orderId
        )
        
        val headers = createHeaders()
        val entity = HttpEntity(request, headers)
        
        val response = restTemplate.postForObject(
            config.getVerifyUrl(),
            entity,
            IDPayVerifyResponse::class.java
        ) ?: throw RuntimeException("IDPay verify transaction failed: null response")
        
        // Update transaction record
        transactionRepository.findByIdpayId(idpayId).ifPresent { transaction ->
            val updatedTransaction = transaction.copy(
                status = if (response.status == IDPayStatusCodes.VERIFIED) 
                    IDPayStatus.VERIFIED else IDPayStatus.FAILED,
                trackId = response.track_id,
                cardNo = response.payment?.card_no,
                hashedCardNo = response.payment?.hashed_card_no,
                verifiedAt = LocalDateTime.now()
            )
            transactionRepository.save(updatedTransaction)
        }
        
        logger.info("IDPay transaction verified: status=${response.status}, trackId=${response.track_id}")
        return response
    }
    
    /**
     * Check transaction status
     * POST https://api.idpay.ir/v1.1/payment/inquiry
     */
    fun inquiryTransaction(idpayId: String, orderId: String): IDPayInquiryResponse {
        logger.info("Inquiring IDPay transaction: id=$idpayId, orderId=$orderId")
        
        val request = IDPayInquiryRequest(
            id = idpayId,
            order_id = orderId
        )
        
        val headers = createHeaders()
        val entity = HttpEntity(request, headers)
        
        val response = restTemplate.postForObject(
            config.getInquiryUrl(),
            entity,
            IDPayInquiryResponse::class.java
        ) ?: throw RuntimeException("IDPay inquiry failed: null response")
        
        logger.info("IDPay inquiry result: status=${response.status}")
        return response
    }
    
    /**
     * Handle callback from IDPay
     * Called when user returns from payment gateway
     */
    fun handleCallback(callback: IDPayCallbackDto): Boolean {
        logger.info("Handling IDPay callback: id=${callback.id}, status=${callback.status}")
        
        // Update transaction with callback data
        transactionRepository.findByIdpayId(callback.id).ifPresent { transaction ->
            val updatedTransaction = transaction.copy(
                status = when (callback.status) {
                    IDPayStatusCodes.AWAITING_VERIFICATION -> IDPayStatus.PAID
                    IDPayStatusCodes.VERIFIED, IDPayStatusCodes.ALREADY_VERIFIED -> IDPayStatus.VERIFIED
                    else -> IDPayStatus.FAILED
                },
                trackId = callback.track_id,
                cardNo = callback.card_no,
                hashedCardNo = callback.hashed_card_no,
                paidAt = LocalDateTime.now()
            )
            transactionRepository.save(updatedTransaction)
            
            // If status is awaiting verification, verify it
            if (callback.status == IDPayStatusCodes.AWAITING_VERIFICATION) {
                try {
                    verifyTransaction(callback.id, callback.order_id)
                } catch (e: Exception) {
                    logger.error("Failed to verify transaction: ${e.message}")
                }
            }
        }
        
        return callback.status == IDPayStatusCodes.AWAITING_VERIFICATION ||
               callback.status == IDPayStatusCodes.VERIFIED
    }
    
    /**
     * Generate unique order ID
     */
    fun generateOrderId(prefix: String, entityId: Long): String {
        val timestamp = System.currentTimeMillis()
        return "$prefix-$entityId-$timestamp"
    }
    
    private fun createHeaders(): HttpHeaders {
        return HttpHeaders().apply {
            contentType = MediaType.APPLICATION_JSON
            set("X-API-KEY", config.apiKey)
            if (config.sandbox) {
                set("X-SANDBOX", "1")
            }
        }
    }
}
