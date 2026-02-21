package com.iliyadev.springboot.services.users

import com.iliyadev.springboot.models.customers.User
import com.iliyadev.springboot.models.projects.Project
import com.iliyadev.springboot.models.users.Bookmark
import com.iliyadev.springboot.repositories.users.BookmarkRepository
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class BookmarkService {
    
    @Autowired
    private lateinit var repository: BookmarkRepository
    
    // دریافت نشان‌شده‌های کاربر
    fun getByUser(userId: Long, pageIndex: Int, pageSize: Int): Page<Bookmark> {
        return repository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(pageIndex, pageSize))
    }
    
    // افزودن به نشان‌شده‌ها
    fun add(user: User, project: Project): Bookmark? {
        if (repository.existsByUserIdAndProjectId(user.id, project.id)) {
            return null // قبلاً نشان شده
        }
        return repository.save(Bookmark(user = user, project = project))
    }
    
    // حذف از نشان‌شده‌ها
    @Transactional
    fun remove(userId: Long, projectId: Long): Boolean {
        if (!repository.existsByUserIdAndProjectId(userId, projectId)) {
            return false
        }
        repository.deleteByUserIdAndProjectId(userId, projectId)
        return true
    }
    
    // بررسی نشان‌شده بودن
    fun isBookmarked(userId: Long, projectId: Long): Boolean {
        return repository.existsByUserIdAndProjectId(userId, projectId)
    }
}
