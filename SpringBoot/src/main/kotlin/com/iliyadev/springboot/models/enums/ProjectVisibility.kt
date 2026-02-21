package com.iliyadev.springboot.models.enums

/**
 * تنظیمات قابلیت دیدن پروژه
 * Project Visibility Settings
 */
enum class ProjectVisibility(val persianName: String) {
    PUBLIC("هرکسی میتواند شما را پیدا کند و درخواست ارسال کند"),
    PLATFORM_USERS_ONLY("تنها کاربران ۲۲۰ میتوانند شما را پیدا کنند"),
    INVITED_ONLY("تنها برقکارانی که من دعوت کرده‌ام میتوانند این کار را پیدا کنند");

    companion object {
        fun fromString(value: String): ProjectVisibility? {
            return entries.find { it.name == value }
        }
        
        fun getAllVisibilities(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
