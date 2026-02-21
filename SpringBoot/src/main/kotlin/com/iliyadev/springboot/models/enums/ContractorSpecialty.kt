package com.iliyadev.springboot.models.enums

/**
 * زیررشته‌های تخصصی برق
 * Electrical Engineering Specialties
 */
enum class ContractorSpecialty(val persianName: String, val icon: String) {
    WIRING("سیم‌کشی ساختمان", "🔌"),
    PANEL_INSTALLATION("نصب تابلو برق", "⚡"),
    INDUSTRIAL("برق صنعتی", "🏭"),
    LIGHTING("روشنایی و نورپردازی", "💡"),
    FIRE_ALARM("سیستم‌های اعلام حریق", "🔥"),
    CCTV("دوربین مداربسته", "📹"),
    INTERCOM("اینترکام و درب‌بازکن", "🚪"),
    ELEVATOR("برق آسانسور", "🛗"),
    UPS_BACKUP("UPS و برق اضطراری", "🔋"),
    SMART_HOME("سیستم‌های هوشمند (BMS)", "🏠"),
    HVAC_ELECTRICAL("نصب کولر و اسپلیت", "❄️"),
    APPLIANCE_REPAIR("تعمیر لوازم خانگی", "🔧"),
    AUTOMOTIVE("برق خودرو", "🚗"),
    SOLAR("انرژی خورشیدی", "☀️"),
    GROUNDING("ارتینگ و صاعقه‌گیر", "⛈️"),
    DESIGN("طراحی نقشه برق", "📐"),
    INSPECTION("بازرسی و تست برق", "🔍"),
    ENGINE_ROOM("برق موتورخانه", "⚙️"),
    MAINTENANCE("تعمیر و نگهداری", "🛠️"),
    AUTOMATION("PLC و اتوماسیون", "🤖");

    companion object {
        fun fromString(value: String): ContractorSpecialty? {
            return entries.find { it.name == value }
        }
        
        fun getAllSpecialties(): List<Map<String, String>> {
            return entries.map { 
                mapOf(
                    "code" to it.name,
                    "name" to it.persianName,
                    "icon" to it.icon
                )
            }
        }
    }
}
