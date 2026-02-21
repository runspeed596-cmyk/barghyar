package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.users.Bookmark
import com.iliyadev.springboot.repositories.users.BookmarkRepository
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/admin/bookmarks")
@CrossOrigin
class AdminBookmarkController {
    
    @Autowired
    private lateinit var repository: BookmarkRepository
    
    // لیست همه نشان‌شده‌ها با صفحه‌بندی
    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "10") pageSize: Int
    ): ServiceResponse<Page<Bookmark>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
            val data = repository.findAll(pageable)
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // حذف نشان‌شده
    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ServiceResponse<Boolean> {
        return try {
            if (!repository.existsById(id)) {
                return ServiceResponse(status = HttpStatus.NOT_FOUND, message = "نشان‌شده یافت نشد")
            }
            repository.deleteById(id)
            ServiceResponse(listOf(true), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
    
    // تعداد کل نشان‌شده‌ها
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
