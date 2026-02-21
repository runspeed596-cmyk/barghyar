package com.iliyadev.springboot.models.enums

/**
 * تناوب ارسال گزارش پیشرفت
 * Progress Report Frequency
 */
enum class ProgressReportFrequency(val persianName: String) {
    DAILY("روزانه"),
    WEEKLY("هفتگی"),
    MONTHLY("ماهانه");

    companion object {
        fun fromString(value: String): ProgressReportFrequency? {
            return entries.find { it.name == value }
        }
        
        fun getAllFrequencies(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
