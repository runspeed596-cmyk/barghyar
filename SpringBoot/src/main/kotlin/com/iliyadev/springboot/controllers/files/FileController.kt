package com.iliyadev.springboot.controllers.files

import com.iliyadev.springboot.services.files.StorageService
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import org.springframework.web.servlet.support.ServletUriComponentsBuilder

@RestController
@RequestMapping("api/files")
@CrossOrigin
class FileController {

    @Autowired
    private lateinit var storageService: StorageService

    @PostMapping("/upload")
    fun uploadFile(@RequestParam("file") file: MultipartFile): ServiceResponse<Map<String, String>> {
        return try {
            val filename = storageService.store(file)
            
            // Build public URL
            val fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/uploads/")
                .path(filename)
                .toUriString()
                
            // Also return a relative path if needed, but absolute URL is better for editor
            ServiceResponse(
                listOf(mapOf("url" to fileDownloadUri, "filename" to filename)), 
                HttpStatus.OK
            )
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Upload failed")
        }
    }
}
