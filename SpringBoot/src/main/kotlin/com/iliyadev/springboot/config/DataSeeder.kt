package com.iliyadev.springboot.config

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.enums.UserType
import com.iliyadev.springboot.models.locations.City
import com.iliyadev.springboot.models.locations.Province
import com.iliyadev.springboot.repositories.customers.UserRepository
import com.iliyadev.springboot.repositories.locations.CityRepository
import com.iliyadev.springboot.repositories.locations.ProvinceRepository
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.CommandLineRunner
import org.springframework.stereotype.Component

@Component
class DataSeeder : CommandLineRunner {
    
    @Autowired
    private lateinit var provinceRepository: ProvinceRepository
    
    @Autowired
    private lateinit var cityRepository: CityRepository
    
    @Autowired
    private lateinit var userRepository: UserRepository
    
    // Admin password from environment variable with secure default
    @Value("\${admin.default.password:#{null}}")
    private var adminPassword: String? = null
    
    override fun run(vararg args: String?) {
        seedAdminUser()
        seedProvinces()
    }
    
    // ایجاد کاربر ادمین
    private fun seedAdminUser() {
        // Only seed admin if password is provided via environment
        val password = adminPassword
        if (password.isNullOrBlank()) {
            println("⚠️ ADMIN_PASSWORD not set. Skipping admin user creation.")
            println("⚠️ Set ADMIN_PASSWORD environment variable and restart to create admin user.")
            return
        }
        
        var admin = userRepository.findFirstByUsername("admin")
        
        if (admin == null) {
            admin = User(
                username = "admin",
                password = "", // Will be set below
                isAdmin = true,
                userType = UserType.ADMIN,
                fullName = "مدیر سیستم",
                createdAt = java.time.LocalDateTime.now().toString()
            )
        }
        
        // Hash the password from environment variable
        admin.password = com.iliyadev.springboot.utils.SecurityUtil.encryptSHA256(password)
        admin.isAdmin = true
        userRepository.save(admin)
        
        println("✅ Admin user configured successfully")
    }
    
    private fun seedProvinces() {
        if (provinceRepository.count() > 0) return
        
        val provincesWithCities = mapOf(
            "تهران" to listOf("تهران", "شهریار", "کرج", "ورامین", "اسلامشهر", "ملارد"),
            "اصفهان" to listOf("اصفهان", "کاشان", "نجف‌آباد", "خمینی‌شهر"),
            "البرز" to listOf("کرج", "فردیس", "نظرآباد"),
            "خراسان رضوی" to listOf("مشهد", "نیشابور", "سبزوار", "تربت حیدریه"),
            "قزوین" to listOf("قزوین", "تاکستان", "آبیک"),
            "فارس" to listOf("شیراز", "مرودشت", "کازرون", "جهرم"),
            "خوزستان" to listOf("اهواز", "آبادان", "خرمشهر", "دزفول"),
            "گیلان" to listOf("رشت", "لاهیجان", "بندر انزلی", "آستارا"),
            "مازندران" to listOf("ساری", "بابل", "آمل", "قائم‌شهر"),
            "مرکزی" to listOf("اراک", "ساوه", "خمین"),
            "آذربایجان شرقی" to listOf("تبریز", "مراغه", "مرند"),
            "قم" to listOf("قم"),
            "کرمان" to listOf("کرمان", "رفسنجان", "جیرفت"),
            "یزد" to listOf("یزد", "میبد", "اردکان"),
            "سمنان" to listOf("سمنان", "شاهرود", "دامغان"),
            "هرمزگان" to listOf("بندرعباس", "قشم", "کیش"),
            "آذربایجان غربی" to listOf("ارومیه", "خوی", "مهاباد"),
            "کرمانشاه" to listOf("کرمانشاه", "اسلام‌آباد غرب"),
            "همدان" to listOf("همدان", "ملایر", "نهاوند"),
            "بوشهر" to listOf("بوشهر", "دشتستان"),
            "سیستان و بلوچستان" to listOf("زاهدان", "چابهار", "زابل"),
            "زنجان" to listOf("زنجان", "ابهر"),
            "گلستان" to listOf("گرگان", "گنبد کاووس"),
            "اردبیل" to listOf("اردبیل", "مشکین‌شهر"),
            "چهارمحال و بختیاری" to listOf("شهرکرد", "بروجن"),
            "لرستان" to listOf("خرم‌آباد", "بروجرد", "دورود"),
            "خراسان جنوبی" to listOf("بیرجند", "قائن"),
            "کردستان" to listOf("سنندج", "سقز", "مریوان"),
            "ایلام" to listOf("ایلام", "دهلران"),
            "خراسان شمالی" to listOf("بجنورد", "شیروان"),
            "کهگیلویه و بویراحمد" to listOf("یاسوج", "گچساران"),
            "خارج کشور" to listOf("دبی", "استانبول", "آنکارا", "لندن")
        )
        
        provincesWithCities.forEach { (provinceName, cities) ->
            val province = provinceRepository.save(Province(name = provinceName))
            cities.forEach { cityName ->
                cityRepository.save(City(name = cityName, province = province))
            }
        }
    }
}
