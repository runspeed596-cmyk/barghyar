package com.iliyadev.springboot.models.enums

enum class ApplicationStatus {
    PENDING,    // دریافت شده توسط کارفرما
    REVIEWED,   // در حال بررسی
    ACCEPTED,   // تایید شده
    REJECTED,   // رد شده
    WITHDRAWN,  // انصراف داده شده
    JOB_CLOSED  // آگهی بسته شده
}
