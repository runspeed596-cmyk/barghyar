package com.iliyadev.springboot.models.enums

/**
 * نوع پیمانکار ترجیحی
 * Preferred Contractor Type
 */
enum class PreferredContractorType(val persianName: String) {
    INDEPENDENT("مستقل"),
    WORK_WITH_CONTRACTORS_INDEPENDENT("کار با برقکاران به صورت مستقل"),
    CORPORATE("شرکتی"),
    WORK_WITH_CONTRACTORS_CORPORATE("کار با برقکاران از طریق شرکت");

    companion object {
        fun fromString(value: String): PreferredContractorType? {
            return entries.find { it.name == value }
        }
        
        fun getAllTypes(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName
                )
            }
        }
    }
}
