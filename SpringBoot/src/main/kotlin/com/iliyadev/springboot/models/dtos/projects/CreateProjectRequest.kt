package com.iliyadev.springboot.models.dtos.projects

import com.iliyadev.springboot.models.enums.*

data class CreateProjectRequest(
    val title: String,
    val description: String,
    val category: ServiceCategory,
    val budgetMin: Long? = null,
    val budgetMax: Long? = null,
    val timeline: String? = null,
    val paymentType: PaymentType = PaymentType.NEGOTIABLE,
    val isUrgent: Boolean = false,
    val province: String? = null,
    val projectCity: String? = null,
    
    // Arrays sent as Lists from Frontend
    val screeningQuestions: List<String>? = null,
    val skills: List<String>? = null,
    val attachments: List<String>? = null, // URLs
    val invitedContractors: List<String>? = null, // Usernames
    val qualifications: List<String>? = null,

    // Project Details
    val specialty: ContractorSpecialty? = null,
    val experienceLevel: ExperienceLevel? = null,
    val projectDuration: ProjectDuration? = null,
    val weeklyCommitment: WeeklyCommitment? = null,
    val visibility: ProjectVisibility = ProjectVisibility.PUBLIC,
    val preferredContractorType: PreferredContractorType? = null,
    val requiredEnglishLevel: EnglishLevel? = null,
    val progressReportFrequency: ProgressReportFrequency? = null,
    val requiredJobSuccessRate: Int? = null,
    val hourlyRateMin: Long? = null,
    val hourlyRateMax: Long? = null,
    val projectType: ProjectType? = null,
    val freelancerCount: FreelancerCount? = null
)
