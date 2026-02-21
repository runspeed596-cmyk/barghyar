package com.iliyadev.springboot.models.enums

/**
 * تعهد هفتگی مورد نیاز
 * Required Weekly Commitment
 */
enum class WeeklyCommitment(val persianName: String) {
    MORE_THAN_30_HOURS("بیشتر از ۳۰ ساعت/هفته"),
    LESS_THAN_30_HOURS("کمتر از ۳۰ ساعت/هفته"),
    UNKNOWN("هنوز نمیدانم"),
    NO_PREFERENCE("فرقی نمیکند");

    companion object {
        fun fromString(value: String): WeeklyCommitment? {
            return entries.find { it.name == value }
        }
        
        fun getAllCommitments(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
