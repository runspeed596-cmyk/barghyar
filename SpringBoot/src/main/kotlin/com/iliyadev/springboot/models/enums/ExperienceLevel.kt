package com.iliyadev.springboot.models.enums

/**
 * سطح تجربه درخواستی برای پروژه
 * Required Experience Level for Project
 */
enum class ExperienceLevel(val persianName: String) {
    BEGINNER("مبتدی"),
    INTERMEDIATE("متوسط"),
    EXPERT("حرفه‌ای");

    companion object {
        fun fromString(value: String): ExperienceLevel? {
            return entries.find { it.name == value }
        }
        
        fun getAllLevels(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
