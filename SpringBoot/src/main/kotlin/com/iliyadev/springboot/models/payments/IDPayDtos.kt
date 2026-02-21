package com.iliyadev.springboot.models.payments

/**
 * IDPay API v1.1 Data Transfer Objects
 * 
 * Documentation: https://idpay.ir/web-service/v1.1/
 */

// ========== Create Transaction ==========

/**
 * Request to create a new transaction
 * POST https://api.idpay.ir/v1.1/payment
 */
data class IDPayCreateRequest(
    val order_id: String,       // شناسه سفارش (الزامی)
    val amount: Long,           // مبلغ به ریال (الزامی)
    val name: String? = null,   // نام پرداخت‌کننده (اختیاری)
    val phone: String? = null,  // تلفن پرداخت‌کننده (اختیاری)
    val mail: String? = null,   // ایمیل پرداخت‌کننده (اختیاری)
    val desc: String? = null,   // توضیحات (اختیاری)
    val callback: String        // آدرس بازگشت (الزامی)
)

/**
 * Response from create transaction
 * Status 201 Created
 */
data class IDPayCreateResponse(
    val id: String,             // شناسه تراکنش - ذخیره کنید!
    val link: String            // لینک درگاه پرداخت
)

// ========== Verify Transaction ==========

/**
 * Request to verify a transaction
 * POST https://api.idpay.ir/v1.1/payment/verify
 */
data class IDPayVerifyRequest(
    val id: String,             // شناسه تراکنش از پاسخ ایجاد
    val order_id: String        // شناسه سفارش اصلی
)

/**
 * Response from verify transaction
 * Status 200 OK
 */
data class IDPayVerifyResponse(
    val status: Int,            // وضعیت: 100=تایید شده، 101=قبلا تایید شده
    val track_id: String,       // کد پیگیری IDPay
    val id: String,             // شناسه تراکنش
    val order_id: String,       // شناسه سفارش
    val amount: Long,           // مبلغ پرداخت شده
    val date: Long,             // تاریخ تراکنش (timestamp)
    val payment: PaymentDetails? = null,
    val verify: VerifyDetails? = null
)

data class PaymentDetails(
    val track_id: String,       // کد پیگیری بانک
    val amount: Long,           // مبلغ
    val card_no: String,        // شماره کارت ماسک شده: 123456******1234
    val hashed_card_no: String, // هش شماره کارت
    val date: Long              // تاریخ پرداخت (timestamp)
)

data class VerifyDetails(
    val date: Long              // تاریخ تایید (timestamp)
)

// ========== Inquiry Transaction ==========

/**
 * Request to check transaction status
 * POST https://api.idpay.ir/v1.1/payment/inquiry
 */
data class IDPayInquiryRequest(
    val id: String,             // شناسه تراکنش
    val order_id: String        // شناسه سفارش
)

/**
 * Response from inquiry (same structure as verify)
 */
typealias IDPayInquiryResponse = IDPayVerifyResponse

// ========== Callback ==========

/**
 * Callback data sent by IDPay to your callback URL
 * Can be POST (form) or GET (query string)
 */
data class IDPayCallbackDto(
    val status: Int,            // وضعیت تراکنش
    val track_id: String,       // کد پیگیری
    val id: String,             // شناسه تراکنش
    val order_id: String,       // شناسه سفارش
    val amount: Long,           // مبلغ
    val card_no: String? = null,// شماره کارت ماسک شده
    val hashed_card_no: String? = null,
    val date: Long              // تاریخ (timestamp)
)

// ========== Error Response ==========

/**
 * Error response from IDPay API
 * Status 406 Not Acceptable
 */
data class IDPayErrorResponse(
    val error_code: Int,
    val error_message: String
)

// ========== Transaction Status Codes ==========

object IDPayStatusCodes {
    const val PAYMENT_NOT_MADE = 1          // پرداخت انجام نشده
    const val PAYMENT_FAILED = 2            // پرداخت ناموفق
    const val ERROR_OCCURRED = 3            // خطا رخ داده
    const val BLOCKED = 4                   // مسدود شده
    const val RETURNED_TO_PAYER = 5         // برگشت به پرداخت‌کننده
    const val SYSTEM_REFUND = 6             // برگشت خورده سیستمی
    const val PAYMENT_CANCELLED = 7         // انصراف از پرداخت
    const val REDIRECTED_TO_GATEWAY = 8     // به درگاه منتقل شد
    const val AWAITING_VERIFICATION = 10    // در انتظار تایید
    const val VERIFIED = 100                // پرداخت تایید شده ✅
    const val ALREADY_VERIFIED = 101        // پرداخت قبلا تایید شده
    const val DEPOSITED = 200               // به دریافت‌کننده واریز شد
}
