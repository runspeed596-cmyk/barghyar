package com.iliyadev.springboot.models.dtos.projects

import com.iliyadev.springboot.models.enums.ReportType

data class CreateProgressReportRequest(
    val title: String,
    val content: String,
    val percentComplete: Int,
    val attachments: List<String>? = null, // URLs
    val reportType: ReportType = ReportType.DAILY,
    val reportDate: String? = null,       // ISO Date String
    val periodStartDate: String? = null,  // ISO Date String
    val periodEndDate: String? = null     // ISO Date String
)
