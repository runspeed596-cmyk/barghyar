package com.iliyadev.springboot.controllers.locations

import com.fasterxml.jackson.module.kotlin.readValue
import com.iliyadev.springboot.models.locations.City
import com.iliyadev.springboot.models.locations.Province
import com.iliyadev.springboot.services.locations.CityService
import com.iliyadev.springboot.services.locations.ProvinceService
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/locations")
@CrossOrigin
class LocationController {
    
    @Autowired
    private lateinit var provinceService: ProvinceService
    
    @Autowired
    private lateinit var cityService: CityService
    
    // لیست همه استان‌ها
    @GetMapping("/provinces")
    fun getAllProvinces(): ServiceResponse<Province> {
        return try {
            val data = provinceService.getAll()
            ServiceResponse(data, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // جزئیات استان
    @GetMapping("/provinces/{id}")
    fun getProvinceById(@PathVariable id: Long): ServiceResponse<Province> {
        return try {
            val data = provinceService.getById(id)
            if (data != null) {
                ServiceResponse(listOf(data), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "استان یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // شهرهای یک استان
    @GetMapping("/provinces/{id}/cities")
    fun getCitiesByProvince(@PathVariable id: Long): ServiceResponse<City> {
        return try {
            val data = cityService.getByProvince(id)
            ServiceResponse(data, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // لیست همه شهرها
    @GetMapping("/cities")
    fun getAllCities(): ServiceResponse<City> {
        return try {
            val data = cityService.getAll()
            ServiceResponse(data, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // جستجوی شهر
    @GetMapping("/cities/search")
    fun searchCities(@RequestParam name: String): ServiceResponse<City> {
        return try {
            val data = cityService.search(name)
            ServiceResponse(data, HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // بارگذاری مجدد همه شهرها از فایل JSON (برای آپدیت دیتابیس)
    @PostMapping("/refresh")
    fun refreshCities(): ServiceResponse<Map<String, Any>> {
        return try {
            // خواندن از فایل JSON
            val resource = org.springframework.core.io.ClassPathResource("iran_cities.json")
            val mapper = com.fasterxml.jackson.module.kotlin.jacksonObjectMapper()
            val provincesData: List<com.iliyadev.springboot.config.ProvinceData> = mapper.readValue(resource.inputStream)
            
            var newProvinces = 0
            var newCities = 0
            val debugInfo = mutableListOf<String>()
            
            // گرفتن لیست استان‌های موجود - با normalize کردن اسم (حذف فاصله‌ها)
            val existingProvinces = provinceService.getAll()
            
            // تابع برای پیدا کردن استان با اسم مشابه
            fun findProvince(name: String): Province? {
                val normalizedName = name.replace(" ", "").replace("‌", "") // حذف فاصله و نیم‌فاصله
                return existingProvinces.find { 
                    it.name.replace(" ", "").replace("‌", "") == normalizedName 
                }
            }
            
            provincesData.forEach { provinceData ->
                // چک کردن آیا استان وجود داره یا نه (با fuzzy matching)
                val province = findProvince(provinceData.province) 
                    ?: run {
                        newProvinces++
                        try {
                            provinceService.create(Province(name = provinceData.province))
                        } catch (e: Exception) {
                            // اگه خطای duplicate داد، دوباره سرچ کن
                            findProvince(provinceData.province) 
                                ?: throw e
                        }
                    }
                
                // گرفتن شهرهای موجود در این استان
                val existingCities = cityService.getByProvince(province.id).map { it.name.trim() }.toSet()
                val citiesInJson = provinceData.cities.size
                
                // اضافه کردن شهرهای جدید که وجود ندارن
                var addedForProvince = 0
                provinceData.cities.forEach { cityName ->
                    val trimmedName = cityName.trim()
                    if (trimmedName !in existingCities) {
                        try {
                            cityService.create(City(name = trimmedName, province = province))
                            newCities++
                            addedForProvince++
                        } catch (e: Exception) {
                            // اگه شهر تکراری بود رد میشیم
                        }
                    }
                }
                
                // لاگ برای دیباگ
                if (addedForProvince > 0 || existingCities.size != citiesInJson) {
                    debugInfo.add("${province.name}: existing=${existingCities.size}, json=$citiesInJson, added=$addedForProvince")
                }
            }
            
            // تعداد کل شهرها بعد از آپدیت
            val totalCities = cityService.getAll().size
            
            ServiceResponse(
                listOf(mapOf(
                    "newProvinces" to newProvinces, 
                    "newCities" to newCities, 
                    "totalCities" to totalCities,
                    "debug" to debugInfo
                )), 
                HttpStatus.OK,
                "شهرها آپدیت شدند: $newProvinces استان جدید و $newCities شهر جدید اضافه شد. تعداد کل شهرها: $totalCities"
            )
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = "خطا در بارگذاری: ${e.message}")
        }
    }
    
    // چک کردن تعداد شهرهای هر استان
    @GetMapping("/stats")
    fun getStats(): ServiceResponse<Map<String, Any>> {
        return try {
            val provinces = provinceService.getAll()
            val stats = provinces.map { province ->
                mapOf(
                    "name" to province.name,
                    "cityCount" to cityService.getByProvince(province.id).size
                )
            }
            ServiceResponse(
                listOf(mapOf("provinces" to stats, "totalProvinces" to provinces.size, "totalCities" to cityService.getAll().size)),
                HttpStatus.OK
            )
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
