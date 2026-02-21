package com.iliyadev.springboot.models.enums

/**
 * نوع پیام در مکالمات
 */
enum class MessageType {
    TEXT,           // پیام متنی عادی
    PROPOSAL_CARD,  // کارت پیشنهاد (شامل قیمت، زمان، توضیحات)
    SYSTEM          // پیام سیستمی (مثل تغییر وضعیت پروژه)
}
