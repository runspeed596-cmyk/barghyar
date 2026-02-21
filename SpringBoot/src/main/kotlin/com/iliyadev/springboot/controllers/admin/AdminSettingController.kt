package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.site.SiteSetting
import com.iliyadev.springboot.repositories.site.SiteSettingRepository
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/admin/settings")
@CrossOrigin
class AdminSettingController {

    @Autowired
    private lateinit var repository: SiteSettingRepository

    @GetMapping
    fun getAll(): ServiceResponse<List<SiteSetting>> {
        return try {
            val data = repository.findAll()
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }

    @PostMapping
    fun saveAll(@RequestBody settings: List<SiteSetting>): ServiceResponse<Boolean> {
        return try {
            repository.saveAll(settings)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
