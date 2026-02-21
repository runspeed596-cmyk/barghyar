package com.iliyadev.springboot.models.site

import jakarta.persistence.*

@Entity
@Table(name = "blog_categories")
data class BlogCategory(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(nullable = false, unique = true)
    var name: String = "",

    @Column(nullable = false, unique = true)
    var slug: String = "",

    var description: String? = null
)
