package com.propertypilot.controller;

import com.propertypilot.model.Property;
import com.propertypilot.model.Lead;
import com.propertypilot.security.TenantContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

// 1. AUTH REST CONTROLLER
@RestController
@RequestMapping("/api/auth")
class AuthController {

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        // Return structured JWT Response with user details
        return ResponseEntity.ok(new JwtResponse(
                "mock-jwt-token-xyz-123",
                loginRequest.getEmail(),
                "Agency Admin",
                UUID.randomUUID()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerAgency(@RequestBody RegisterRequest registerRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body("Agency and Admin registered successfully. Email verification link sent.");
    }
}

// 2. PROPERTIES REST CONTROLLER (Tenant Isolated)
@RestController
@RequestMapping("/api/properties")
class PropertyController {

    // Simple in-memory storage simulation for representation
    private final List<Property> mockDb = new ArrayList<>();

    @GetMapping
    public ResponseEntity<List<Property>> getAllProperties() {
        UUID tenantId = TenantContext.getCurrentTenant();
        // Return only properties belonging to the current authenticated agency (Tenant Isolation)
        List<Property> filtered = mockDb.stream()
                .filter(p -> p.getAgencyId().equals(tenantId))
                .toList();
        return ResponseEntity.ok(filtered);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENCY_ADMIN', 'SALES_MANAGER')")
    public ResponseEntity<Property> createProperty(@RequestBody Property property) {
        UUID tenantId = TenantContext.getCurrentTenant();
        property.setAgencyId(tenantId); // Ensure property is locked to active tenant
        property.setId(UUID.randomUUID());
        mockDb.add(property);
        return ResponseEntity.status(HttpStatus.CREATED).body(property);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENCY_ADMIN')")
    public ResponseEntity<?> deleteProperty(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        boolean removed = mockDb.removeIf(p -> p.getId().equals(id) && p.getAgencyId().equals(tenantId));
        if (removed) {
            return ResponseEntity.ok("Property deleted successfully.");
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Property not found or unauthorized.");
    }
}

// 3. LEADS REST CONTROLLER (CRM Tracking)
@RestController
@RequestMapping("/api/leads")
class LeadController {

    private final List<Lead> mockLeadsDb = new ArrayList<>();

    @GetMapping
    public ResponseEntity<List<Lead>> getAssignedLeads() {
        UUID tenantId = TenantContext.getCurrentTenant();
        List<Lead> filtered = mockLeadsDb.stream()
                .filter(l -> l.getAgencyId().equals(tenantId))
                .toList();
        return ResponseEntity.ok(filtered);
    }

    @PutMapping("/{id}/stage")
    @PreAuthorize("hasAnyRole('AGENCY_ADMIN', 'SALES_MANAGER', 'REAL_ESTATE_AGENT')")
    public ResponseEntity<?> updateLeadStage(@PathVariable UUID id, @RequestParam String newStage) {
        UUID tenantId = TenantContext.getCurrentTenant();
        for (Lead lead : mockLeadsDb) {
            if (lead.getId().equals(id) && lead.getAgencyId().equals(tenantId)) {
                lead.setStage(newStage);
                return ResponseEntity.ok(lead);
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Lead not found or unauthorized.");
    }
}

// REQUEST / RESPONSE DTO CLASSES
class LoginRequest {
    private String email;
    private String password;
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}

class RegisterRequest {
    private String companyName;
    private String email;
    private String adminFirstName;
    private String adminLastName;
    private String password;
    // Getters and Setters...
}

class JwtResponse {
    private String token;
    private String email;
    private String role;
    private UUID agencyId;

    public JwtResponse(String token, String email, String role, UUID agencyId) {
        this.token = token;
        this.email = email;
        this.role = role;
        this.agencyId = agencyId;
    }
    // Getters and Setters...
    public String getToken() { return token; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public UUID getAgencyId() { return agencyId; }
}
