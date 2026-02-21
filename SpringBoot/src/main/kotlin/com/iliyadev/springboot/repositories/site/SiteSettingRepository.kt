package com.iliyadev.springboot.repositories.site

import com.iliyadev.springboot.models.site.SiteSetting
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface SiteSettingRepository : JpaRepository<SiteSetting, String> {
}
