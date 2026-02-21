# ===========================================
# Spring Boot API - Pre-built JAR Dockerfile
# ===========================================
FROM docker.arvancloud.ir/eclipse-temurin:21-jre-alpine

WORKDIR /app

# Create a non-root user for security
RUN addgroup -S spring && adduser -S spring -G spring

# Create uploads directory and set permissions
RUN mkdir -p /app/uploads && chown -R spring:spring /app

USER spring:spring

# Copy pre-built jar (built locally on Windows)
COPY build/libs/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
