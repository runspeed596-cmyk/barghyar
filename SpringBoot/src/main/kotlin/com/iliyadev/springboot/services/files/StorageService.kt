package com.iliyadev.springboot.services.files

import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import java.nio.file.StandardCopyOption
import java.util.*

@Service
class StorageService {

    private val rootLocation: Path = Paths.get("uploads")

    init {
        try {
            Files.createDirectories(rootLocation)
        } catch (e: Exception) {
            throw RuntimeException("Could not initialize storage", e)
        }
    }

    fun store(file: MultipartFile): String {
        try {
            if (file.isEmpty) {
                throw RuntimeException("Failed to store empty file.")
            }
            
            // Validate file type (simple check)
            val contentType = file.contentType
            if (contentType == null || !contentType.startsWith("image/")) {
                throw RuntimeException("Only image files are allowed.")
            }

            val originalFilename = file.originalFilename ?: "unknown.jpg"
            val extension = originalFilename.substringAfterLast('.', "")
            val filename = "${UUID.randomUUID()}.$extension"
            
            val destinationFile = this.rootLocation.resolve(
                Paths.get(filename)
            ).normalize().toAbsolutePath()

            if (!destinationFile.parent.equals(this.rootLocation.toAbsolutePath())) {
                // This is a security check
                throw RuntimeException("Cannot store file outside current directory.")
            }

            file.inputStream.use { inputStream ->
                Files.copy(inputStream, destinationFile, StandardCopyOption.REPLACE_EXISTING)
            }

            return filename
        } catch (e: Exception) {
            throw RuntimeException("Failed to store file.", e)
        }
    }
}
