package com.iliyadev.springboot.models.site

import com.iliyadev.springboot.models.customers.User
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "blog_comments")
data class BlogComment(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    var post: BlogPost? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    var user: User? = null,

    @Column(columnDefinition = "TEXT", nullable = false)
    var content: String = "",

    var isApproved: Boolean = false,

    val createdAt: LocalDateTime = LocalDateTime.now()
)
