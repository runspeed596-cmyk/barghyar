package com.iliyadev.springboot.models.site

import com.iliyadev.springboot.models.customers.User
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "blog_posts")
data class BlogPost(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(nullable = false)
    var title: String = "",

    @Column(nullable = false, unique = true)
    var slug: String = "",

    @Column(columnDefinition = "TEXT")
    var summary: String? = null,

    @Column(columnDefinition = "TEXT", nullable = false)
    var content: String = "", // HTML content

    var coverImage: String? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "author_id")
    var author: User? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    var category: BlogCategory? = null,

    var tags: String? = null, // Comma separated tags

    var viewCount: Long = 0,

    @com.fasterxml.jackson.annotation.JsonProperty("isPublished")
    var isPublished: Boolean = false,

    val createdAt: LocalDateTime = LocalDateTime.now(),
    var publishedAt: LocalDateTime? = null,
    var updatedAt: LocalDateTime? = null
)
