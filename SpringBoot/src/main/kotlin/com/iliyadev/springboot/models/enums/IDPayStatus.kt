package com.iliyadev.springboot.models.enums

enum class IDPayStatus {
    CREATED,    // ایجاد شده
    PENDING,    // در انتظار پرداخت
    PAID,       // پرداخت شده
    VERIFIED,   // تایید شده
    FAILED,     // ناموفق
    REFUNDED    // بازگشت داده شده
}
