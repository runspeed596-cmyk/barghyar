package com.iliyadev.springboot.models.enums

/**
 * مدت زمان پیش‌بینی شده پروژه
 * Expected Project Duration
 */
enum class ProjectDuration(val persianName: String) {
    LESS_THAN_1_DAY("کمتر از ۱ روز"),
    LESS_THAN_1_WEEK("کمتر از ۱ هفته"),
    LESS_THAN_1_MONTH("کمتر از ۱ ماه"),
    ONE_TO_THREE_MONTHS("بین ۱ تا ۳ ماه"),
    THREE_TO_SIX_MONTHS("بین ۳ تا ۶ ماه"),
    MORE_THAN_SIX_MONTHS("بیشتر از ۶ ماه"),
    UNKNOWN("هنوز نمیدانم");

    companion object {
        fun fromString(value: String): ProjectDuration? {
            return entries.find { it.name == value }
        }
        
        fun getAllDurations(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
