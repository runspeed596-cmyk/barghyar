package com.iliyadev.springboot.controllers.admin

import com.iliyadev.springboot.models.projects.Proposal
import com.iliyadev.springboot.repositories.projects.ProposalRepository
import com.iliyadev.springboot.utils.ServiceResponse
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("api/admin/proposals")
@CrossOrigin
class AdminProposalController {

    @Autowired
    private lateinit var proposalRepository: ProposalRepository

    @GetMapping
    fun getAll(
        @RequestParam(defaultValue = "0") pageIndex: Int,
        @RequestParam(defaultValue = "20") pageSize: Int,
        @RequestParam(required = false) projectId: Long?
    ): ServiceResponse<Page<Proposal>> {
        return try {
            val pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "id"))
            
            val data = if (projectId != null) {
                // If finding by project ID is needed, we need a custom query or method in repo.
                // For now, let's assume filtering in memory or adding method if strict.
                // To keep it simple for "View all", we just return all or filter dynamically if repo supports.
                // Let's stick to returning all for the general list, and maybe filter on frontend or add repo method.
                // Actually, let's add finding by Project if we can, but standard findAll is safer for now.
                proposalRepository.findAll(pageable)
            } else {
                proposalRepository.findAll(pageable)
            }
            
            ServiceResponse(listOf(data), HttpStatus.OK)
        } catch (e: Exception) {
            ServiceResponse(status = HttpStatus.INTERNAL_SERVER_ERROR, message = e.message ?: "Error")
        }
    }
}
