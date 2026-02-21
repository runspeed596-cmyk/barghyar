package com.iliyadev.springboot.services.payments

import com.iliyadev.springboot.models.enums.EscrowStatus
import com.iliyadev.springboot.models.enums.IDPayStatus
import com.iliyadev.springboot.models.payments.Escrow
import com.iliyadev.springboot.models.payments.IDPayCreateResponse
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.repositories.payments.EscrowRepository
import com.iliyadev.springboot.repositories.payments.IDPayTransactionRepository
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

/**
 * Escrow Service
 * 
 * Manages secure payment holding for projects.
 * Internal platform logic - orchestrates IDPay for actual money movement.
 */
@Service
class EscrowService(
    private val escrowRepository: EscrowRepository,
    private val idPayService: IDPayService,
    private val transactionRepository: IDPayTransactionRepository
) {
    private val logger = LoggerFactory.getLogger(EscrowService::class.java)
    
    /**
     * Create escrow record for a project
     * (Internal logic - no IDPay call)
     */
    @Transactional
    fun createEscrow(project: Project, amount: Long): Escrow {
        logger.info("Creating escrow for project ${project.id}, amount=$amount")
        
        if (escrowRepository.existsByProjectId(project.id)) {
            throw IllegalStateException("Escrow already exists for project ${project.id}")
        }
        
        val escrow = Escrow(
            amount = amount,
            status = EscrowStatus.PENDING,
            project = project
        )
        
        return escrowRepository.save(escrow)
    }
    
    /**
     * Initiate escrow funding via IDPay
     * (🔗 IDPay API Call)
     * 
     * @return Payment link to redirect client
     */
    fun initiateEscrowFunding(
        escrowId: Long,
        payerName: String,
        payerPhone: String?,
        payerEmail: String?,
        payerId: Long
    ): IDPayCreateResponse {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        if (escrow.status != EscrowStatus.PENDING) {
            throw IllegalStateException("Escrow is not in PENDING status")
        }
        
        val orderId = idPayService.generateOrderId("ESC", escrowId)
        val description = "شارژ امانت پروژه: ${escrow.projectTitle ?: escrow.projectId}"
        
        return idPayService.createTransaction(
            orderId = orderId,
            amount = escrow.amount,
            description = description,
            payerName = payerName,
            payerPhone = payerPhone,
            payerEmail = payerEmail,
            escrowId = escrowId,
            payerId = payerId
        )
    }
    
    /**
     * Mark escrow as funded after successful payment verification
     * (Internal logic)
     */
    @Transactional
    fun markAsFunded(escrowId: Long) {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        val updatedEscrow = escrow.copy(
            status = EscrowStatus.FUNDED,
            fundedAt = LocalDateTime.now()
        )
        escrowRepository.save(updatedEscrow)
        
        logger.info("Escrow $escrowId marked as FUNDED")
    }
    
    /**
     * Release escrow to contractor
     * (Internal logic - transfers to contractor wallet)
     */
    @Transactional
    fun releaseEscrow(escrowId: Long) {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        if (escrow.status != EscrowStatus.FUNDED) {
            throw IllegalStateException("Escrow must be FUNDED to release")
        }
        
        // TODO: Transfer to contractor wallet/bank account
        
        val updatedEscrow = escrow.copy(
            status = EscrowStatus.RELEASED,
            releasedAt = LocalDateTime.now()
        )
        escrowRepository.save(updatedEscrow)
        
        logger.info("Escrow $escrowId RELEASED")
    }
    
    /**
     * Flag escrow as disputed
     * (Internal logic)
     */
    @Transactional
    fun disputeEscrow(escrowId: Long, reason: String) {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        val updatedEscrow = escrow.copy(status = EscrowStatus.DISPUTED)
        escrowRepository.save(updatedEscrow)
        
        logger.warn("Escrow $escrowId DISPUTED: $reason")
    }
    
    /**
     * Refund escrow to client
     * (Internal logic)
     */
    @Transactional
    fun refundEscrow(escrowId: Long) {
        val escrow = escrowRepository.findById(escrowId)
            .orElseThrow { IllegalArgumentException("Escrow not found: $escrowId") }
        
        if (escrow.status != EscrowStatus.FUNDED && escrow.status != EscrowStatus.DISPUTED) {
            throw IllegalStateException("Escrow must be FUNDED or DISPUTED to refund")
        }
        
        // TODO: Initiate refund to client
        
        val updatedEscrow = escrow.copy(status = EscrowStatus.REFUNDED)
        escrowRepository.save(updatedEscrow)
        
        logger.info("Escrow $escrowId REFUNDED")
    }
    
    /**
     * Check if escrow payment was verified
     */
    fun isEscrowPaymentVerified(escrowId: Long): Boolean {
        val transactions = transactionRepository.findByEscrowId(escrowId)
        return transactions.any { it.status == IDPayStatus.VERIFIED }
    }
    
    fun getEscrowByProject(projectId: Long): Escrow? {
        return escrowRepository.findByProjectId(projectId).orElse(null)
    }
}
