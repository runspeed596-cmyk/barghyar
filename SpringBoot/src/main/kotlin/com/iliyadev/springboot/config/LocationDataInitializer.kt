package com.iliyadev.springboot.config

import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.fasterxml.jackson.module.kotlin.readValue
import com.iliyadev.springboot.models.locations.City
import com.iliyadev.springboot.models.locations.Province
import com.iliyadev.springboot.repositories.locations.CityRepository
import com.iliyadev.springboot.repositories.locations.ProvinceRepository
import org.springframework.boot.CommandLineRunner
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.io.ClassPathResource

data class ProvinceData(
    val province: String,
    val cities: List<String>
)

@Configuration
class LocationDataInitializer(
    private val provinceRepository: ProvinceRepository,
    private val cityRepository: CityRepository
) {

    @Bean
    fun initLocations() = CommandLineRunner {
        if (provinceRepository.count() == 0L) {
            try {
                // Read cities from JSON file
                val resource = ClassPathResource("iran_cities.json")
                val mapper = jacksonObjectMapper()
                val provinces: List<ProvinceData> = mapper.readValue(resource.inputStream)
                
                var totalCities = 0
                provinces.forEach { provinceData ->
                    val province = provinceRepository.save(Province(name = provinceData.province))
                    provinceData.cities.forEach { cityName ->
                        cityRepository.save(City(name = cityName, province = province))
                        totalCities++
                    }
                }
                println("✅ Locations initialized: ${provinces.size} provinces and $totalCities cities loaded from iran_cities.json")
            } catch (e: Exception) {
                println("❌ Error loading cities from JSON: ${e.message}")
                // Fallback to minimal data
                initMinimalData()
            }
        } else {
            println("ℹ️ Locations already exist in database. Skipping initialization.")
        }
    }
    
    private fun initMinimalData() {
        val provinces = mapOf(
            "تهران" to listOf("تهران", "اسلام‌شهر", "شهریار", "کرج"),
            "خراسان رضوی" to listOf("مشهد", "نیشابور"),
            "اصفهان" to listOf("اصفهان", "کاشان"),
            "فارس" to listOf("شیراز")
        )

        provinces.forEach { (provinceName, cities) ->
            val province = provinceRepository.save(Province(name = provinceName))
            cities.forEach { cityName ->
                cityRepository.save(City(name = cityName, province = province))
            }
        }
        println("⚠️ Minimal locations initialized as fallback.")
    }
}
