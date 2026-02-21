package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.users.Resume
import com.iliyadev.springboot.repositories.users.ResumeRepository
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/admin/resumes")
@CrossOrigin
class AdminResumeController {
    
    @Autowired
    private lateinit var repository: ResumeRepository
    
    // لیست همه رزومه‌ها با صفحه‌بندی
    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int
    ): ServiceResponse<Page<Resume>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "uploadedAt"))
            val data = repository.findAll(pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // دریافت رزومه با شناسه
    @GetMapping("/{id}")
    fun getById(@PathVariable id: Long): ServiceResponse<Resume> {
        return try {
            val resume = repository.findById(id).orElse(null)
            if (resume != null) {
                ServiceResponse(listOf(resume), HttpStatus.OK)
            } else {
                ServiceResponse(status = HttpStatus.NOT_FOUND, message = "رزومه یافت نشد")
            }
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // حذف رزومه
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            val resume = repository.findById(id).orElse(null)
                ?: return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "رزومه یافت نشد")
            
            // حذف فایل فیزیکی
            try {
                val filePath = java.nio.file.Paths.get(resume.filePath ?: "")
                if (java.nio.file.Files.exists(filePath)) {
                    java.nio.file.Files.delete(filePath)
                }
            } catch (e: Exception) {
                // ادامه حتی اگر فایل حذف نشد
                println("Warning: Could not delete file: ${resume.filePath}")
            }
            
            repository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // تعداد کل رزومه‌ها
    @GetMapping("/count")
    fun count(): ServiceResponse<Long> {
        return try {
            val count = repository.count()
            ServiceResponse(listOf(count), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
