package com.iliyadev.springboot.repositories.payments

import com.iliyadev.springboot.models.enums.IDPayStatus
import com.iliyadev.springboot.models.payments.IDPayTransaction
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.util.Optional

@Repository
interface IDPayTransactionRepository : JpaRepository<IDPayTransaction, Long> {
    
    // Find by IDPay transaction ID
    fun findByIdpayId(idpayId: String): Optional<IDPayTransaction>
    
    // Find by order ID
    fun findByOrderId(orderId: String): Optional<IDPayTransaction>
    
    // Find by payer (using relationship path)
    @Query("SELECT t FROM IDPayTransaction t WHERE t.payer.id = :payerId")
    fun findByPayerId(@Param("payerId") payerId: Long, pageable: Pageable): Page<IDPayTransaction>
    
    // Find by escrow
    fun findByEscrowId(escrowId: Long): List<IDPayTransaction>
    
    // Find by installment
    fun findByInstallmentId(installmentId: Long): Optional<IDPayTransaction>
    
    // Find by status
    fun findByStatus(status: IDPayStatus, pageable: Pageable): Page<IDPayTransaction>
    
    // Check if order ID exists
    fun existsByOrderId(orderId: String): Boolean
}

