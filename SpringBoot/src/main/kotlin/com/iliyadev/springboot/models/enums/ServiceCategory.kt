package com.iliyadev.springboot.models.enums

enum class ServiceCategory(val persianName: String) {
    ELECTRICAL_INSTALLATION("نصب تأسیسات برقی"),
    ELECTRICAL_DESIGN("طراحی سیستم برق"),
    REPAIR_MAINTENANCE("تعمیرات و نگهداری"),
    CONSULTING("مشاوره فنی"),
    LIGHTING_SYSTEMS("سیستم‌های روشنایی"),
    ELECTRICAL_PANELS("تابلوها و زیرساخت"),
    INDUSTRIAL_ELECTRICAL("برق صنعتی"),
    RESIDENTIAL_ELECTRICAL("برق ساختمان"),
    SMART_SYSTEMS("سیستم‌های هوشمند"),
    SECURITY_SYSTEMS("سیستم‌های حفاظتی و دوربین"),
    FIRE_ALARM("اعلام و اطفاء حریق"),
    NETWORK_PASSIVE("شبکه و پسیو"),
    UPS_STABILIZERS("یوپی‌اس و استابلایزر"),
    ELEVATOR_ESCALATOR("آسانسور و پله برقی"),
    EARTHING_PROTECTION("ارتینگ و حفاظت"),
    INDUSTRIAL_AUTOMATION("اتوماسیون صنعتی (PLC)"),
    BMS("هوشمندسازی ساختمان (BMS)"),
    RENEWABLE_ENERGY("انرژی‌های تجدیدپذیر (خورشیدی)"),
    ELECTRICAL_TRAINING("آموزش و تدریس"),
    OTHER("سایر خدمات");
}
