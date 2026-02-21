package com.iliyadev.springboot.models.payments

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.IDPayStatus
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "idpay_transactions")
data class IDPayTransaction(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,
    
    @Column(unique = true)
    val idpayId: String = "",                   // شناسه تراکنش از IDPay
    
    @Column(unique = true)
    val orderId: String = "",                   // شناسه سفارش داخلی
    
    val amount: Long = 0,                       // مبلغ (ریال)
    val description: String? = null,            // توضیحات پرداخت
    
    @Enumerated(EnumType.STRING)
    var status: IDPayStatus = IDPayStatus.CREATED,
    
    // ========== اطلاعات پرداخت ==========
    var trackId: String? = null,                // کد پیگیری IDPay
    var cardNo: String? = null,                 // شماره کارت (ماسک شده)
    var hashedCardNo: String? = null,           // هش شماره کارت
    
    val createdAt: LocalDateTime = LocalDateTime.now(),
    var paidAt: LocalDateTime? = null,
    var verifiedAt: LocalDateTime? = null,
    
    // ========== ارتباط با موجودیت‌های داخلی ==========
    val escrowId: Long? = null,                 // شناسه امانی (اگر برای امانی است)
    val installmentId: Long? = null,            // شناسه قسط (اگر برای قسط است)
    
    // ========== روابط ==========
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "payer_id")
    val payer: User? = null
) {
    val payerName: String?
        get() = payer?.fullName ?: payer?.username
    
    val payerId: Long?
        get() = payer?.id
    
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is IDPayTransaction) return false
        return id != 0L && id == other.id
    }

    override fun hashCode(): Int = javaClass.hashCode()
    
    override fun toString(): String {
        return "IDPayTransaction(id=$id, orderId='$orderId', amount=$amount, status=$status)"
    }
}
