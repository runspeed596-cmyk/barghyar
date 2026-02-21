package com.iliyadev.springboot.models.site

import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Column

@Entity
data class SiteSetting(
    @Id
    val keyName: String = "",
    
    @Column(length = 2000)
    val value: String = ""
)
