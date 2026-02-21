package com.iliyadev.springboot.models.enums

/**
 * سطح زبان انگلیسی
 * English Language Level
 */
enum class EnglishLevel(val persianName: String) {
    BASIC("پایه"),
    CONVERSATIONAL("مکالمه"),
    NATIVE("لهجه بومی");

    companion object {
        fun fromString(value: String): EnglishLevel? {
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
