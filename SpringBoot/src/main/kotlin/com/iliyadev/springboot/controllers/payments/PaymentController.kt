package com.iliyadev.springboot.controllers.payments

import com.iliyadev.springboot.models.enums.EscrowStatus
import com.iliyadev.springboot.models.payments.IDPayCallbackDto
import com.iliyadev.springboot.models.payments.IDPayCreateResponse
import com.iliyadev.springboot.repositories.payments.EscrowRepository
import com.iliyadev.springboot.repositories.payments.IDPayTransactionRepository
import com.iliyadev.springboot.services.payments.EscrowService
import com.iliyadev.springboot.services.payments.IDPayService
import org.slf4j.LoggerFactory
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

/**
 * Payment Controller
 * 
 * Handles payment endpoints for IDPay integration
 * All endpoints marked with 🔗 call external IDPay API
 */
@RestController
@RequestMapping("/api/payments")
class PaymentController(
    private val idPayService: IDPayService,
    private val escrowService: EscrowService,
    private val escrowRepository: EscrowRepository,
    private val transactionRepository: IDPayTransactionRepository
) {
    private val logger = LoggerFactory.getLogger(PaymentController::class.java)
    
    /**
     * Initiate escrow payment 🔗 (IDPay API Call)
     * POST /api/payments/escrow/{escrowId}/pay
     */
    @PostMapping("/escrow/{escrowId}/pay")
    fun initiateEscrowPayment(
        @PathVariable escrowId: Long,
        @RequestBody request: EscrowPaymentRequest
    ): ResponseEntity<PaymentLinkResponse> {
        val response = escrowService.initiateEscrowFunding(
            escrowId = escrowId,
            payerName = request.payerName,
            payerPhone = request.payerPhone,
            payerEmail = request.payerEmail,
            payerId = request.payerId
        )
        
        return ResponseEntity.ok(PaymentLinkResponse(
            paymentLink = response.link,
            transactionId = response.id
        ))
    }
    
    /**
     * IDPay callback endpoint 🔗 (Receives IDPay Callback)
     * POST /api/payments/callback
     */
    @PostMapping("/callback")
    fun handleCallback(@RequestBody callback: IDPayCallbackDto): ResponseEntity<CallbackResponse> {
        logger.info("Received IDPay callback: id=${callback.id}, status=${callback.status}")
        
        val success = idPayService.handleCallback(callback)
        
        // If payment successful and linked to escrow, mark escrow as funded
        if (success) {
            transactionRepository.findByIdpayId(callback.id).ifPresent { transaction ->
                transaction.escrowId?.let { escrowId ->
                    escrowService.markAsFunded(escrowId)
                }
            }
        }
        
        return ResponseEntity.ok(CallbackResponse(
            success = success,
            message = if (success) "Payment verified" else "Payment failed"
        ))
    }
    
    /**
     * Check transaction status 🔗 (IDPay API Call)
     * GET /api/payments/transactions/{orderId}/status
     */
    @GetMapping("/transactions/{orderId}/status")
    fun checkTransactionStatus(@PathVariable orderId: String): ResponseEntity<TransactionStatusResponse> {
        val transaction = transactionRepository.findByOrderId(orderId)
            .orElseThrow { IllegalArgumentException("Transaction not found: $orderId") }
        
        val inquiry = idPayService.inquiryTransaction(transaction.idpayId, orderId)
        
        return ResponseEntity.ok(TransactionStatusResponse(
            orderId = orderId,
            idpayId = transaction.idpayId,
            amount = transaction.amount,
            status = inquiry.status,
            trackId = inquiry.track_id,
            cardNo = inquiry.payment?.card_no
        ))
    }
    
    /**
     * Get escrow status
     * GET /api/payments/escrow/{escrowId}
     */
    @GetMapping("/escrow/{escrowId}")
    fun getEscrowStatus(@PathVariable escrowId: Long): ResponseEntity<EscrowStatusResponse> {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        return ResponseEntity.ok(EscrowStatusResponse(
            escrowId = escrow.id,
            projectId = escrow.projectId,
            amount = escrow.amount,
            status = escrow.status.name,
            fundedAt = escrow.fundedAt?.toString(),
            releasedAt = escrow.releasedAt?.toString()
        ))
    }
    
    /**
     * Release escrow to contractor (Internal logic)
     * POST /api/payments/escrow/{escrowId}/release
     */
    @PostMapping("/escrow/{escrowId}/release")
    fun releaseEscrow(@PathVariable escrowId: Long): ResponseEntity<Map<String, String>> {
        escrowService.releaseEscrow(escrowId)
        return ResponseEntity.ok(mapOf("message" to "Escrow released successfully"))
    }
    
    /**
     * Flag escrow as disputed (Internal logic)
     * POST /api/payments/escrow/{escrowId}/dispute
     */
    @PostMapping("/escrow/{escrowId}/dispute")
    fun disputeEscrow(
        @PathVariable escrowId: Long,
        @RequestBody request: DisputeRequest
    ): ResponseEntity<Map<String, String>> {
        escrowService.disputeEscrow(escrowId, request.reason)
        return ResponseEntity.ok(mapOf("message" to "Escrow marked as disputed"))
    }
}

// ========== Request/Response DTOs ==========

data class EscrowPaymentRequest(
    val payerId: Long,
    val payerName: String,
    val payerPhone: String? = null,
    val payerEmail: String? = null
)

data class PaymentLinkResponse(
    val paymentLink: String,
    val transactionId: String
)

data class CallbackResponse(
    val success: Boolean,
    val message: String
)

data class TransactionStatusResponse(
    val orderId: String,
    val idpayId: String,
    val amount: Long,
    val status: Int,
    val trackId: String?,
    val cardNo: String?
)

data class EscrowStatusResponse(
    val escrowId: Long,
    val projectId: Long?,
    val amount: Long,
    val status: String,
    val fundedAt: String?,
    val releasedAt: String?
)

data class DisputeRequest(
    val reason: String
)
