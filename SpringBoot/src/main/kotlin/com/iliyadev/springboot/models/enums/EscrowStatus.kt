package com.iliyadev.springboot.models.enums

enum class EscrowStatus {
    PENDING,    // در انتظار شارژ
    FUNDED,     // شارژ شده
    RELEASED,   // آزاد شده
    DISPUTED,   // اختلاف
    REFUNDED    // بازگشت داده شده
}
