package com.iliyadev.springboot.models.enums

enum class ProjectStatus {
    DRAFT,          // پیش‌نویس
    OPEN,           // باز برای پیشنهاد
    BIDDING,        // در حال مناقصه
    IN_PROGRESS,    // در حال اجرا
    ON_HOLD,        // متوقف
    COMPLETED,      // تکمیل شده
    CANCELLED       // لغو شده
}
