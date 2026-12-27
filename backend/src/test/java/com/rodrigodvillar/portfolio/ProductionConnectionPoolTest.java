package com.rodrigodvillar.portfolio;

import com.zaxxer.hikari.HikariDataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "portfolio.cloudinary.cloud-name=test",
        "portfolio.cloudinary.api-key=test",
        "portfolio.cloudinary.api-secret=test",
        "portfolio.cloudinary.upload-preset=test",
        "portfolio.contact.resend-api-key=test",
        "portfolio.contact.to-email=owner@example.com",
        "portfolio.contact.from=contact@example.com",
        "portfolio.contact.turnstile-secret-key=test",
        "portfolio.contact.turnstile-allowed-hostnames=localhost",
        "portfolio.contact.daily-cap=40"
})
@ActiveProfiles("prod")
@AutoConfigureMockMvc
@Testcontainers
@DirtiesContext
class ProductionConnectionPoolTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    HikariDataSource dataSource;

    @Autowired
    MockMvc mvc;

    @Test
    void healthChecksLeaveTheIdlePoolEmptyUntilAnAdminSavesAProject() throws Exception {
        assertThat(dataSource.getMinimumIdle()).isZero();
        assertThat(dataSource.getIdleTimeout()).isEqualTo(60_000);
        assertThat(dataSource.getKeepaliveTime()).isZero();

        mvc.perform(get("/api/cv")).andExpect(status().isOk());
        var pool = dataSource.getHikariPoolMXBean();
        assertThat(pool.getTotalConnections()).isPositive();

        // Retire idle connections immediately to avoid waiting for the maintenance cycle in CI.
        pool.softEvictConnections();
        assertThat(pool.getTotalConnections()).isZero();

        mvc.perform(get("/api/health")).andExpect(status().isOk());
        mvc.perform(head("/api/health")).andExpect(status().isOk());
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
        assertThat(pool.getTotalConnections()).isZero();

        mvc.perform(post("/api/admin/projects").with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "slug": "after-idle",
                                  "title": {"es": "Proyecto", "en": "Project"},
                                  "summary": {"es": "Resumen", "en": "Summary"},
                                  "description": {"es": "Descripción", "en": "Description"},
                                  "techStack": ["Java"],
                                  "imageUrl": "https://example.com/image.png",
                                  "repoUrl": "https://example.com/repo",
                                  "featured": false, "published": true, "displayOrder": 1
                                }
                                """))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/projects/after-idle"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("after-idle"));
    }
}
