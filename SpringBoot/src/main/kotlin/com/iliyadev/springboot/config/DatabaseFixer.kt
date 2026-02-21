package com.iliyadev.springboot.config

import org.springframework.boot.CommandLineRunner
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component

@Component
class DatabaseFixer(private val jdbcTemplate: JdbcTemplate) : CommandLineRunner {

    override fun run(vararg args: String?) {
        try {
            // Drop valid check constraints that might be outdated
            jdbcTemplate.execute("ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_payment_type_check")
            jdbcTemplate.execute("ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_category_check")
            
            println("Database fixes applied: Dropped outdated check constraints.")
        } catch (e: Exception) {
            println("DatabaseFixer Warning: ${e.message}")
        }
    }
}
