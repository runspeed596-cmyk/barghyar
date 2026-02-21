package com.iliyadev.springboot.models.enums

enum class GuaranteeStatus {
    PENDING,    // در انتظار
    ACTIVE,     // فعال
    CLAIMED,    // استفاده شده
    RELEASED,   // آزاد شده
    EXPIRED     // منقضی شده
}
