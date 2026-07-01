package com.propertypilot.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

// 1. AGENCY ENTITY
@Entity
@Table(name = "agencies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Agency {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(unique = true, nullable = false)
    private String slug;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(nullable = false)
    private String plan = "Growth"; // Starter, Growth, Enterprise

    @Column(nullable = false)
    private String status = "Active"; // Active, Suspended, Trial_Expired

    @Column(nullable = false)
    private String currency = "INR";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
}

// 2. USER ENTITY
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @NotNull
    @Column(name = "agency_id", nullable = false)
    private UUID agencyId;

    @NotBlank
    @Email
    @Column(nullable = false)
    private String email;

    @NotBlank
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @NotBlank
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @NotBlank
    @Column(nullable = false)
    private String role; // Super Admin, Agency Admin, Sales Manager, Real Estate Agent, Customer

    private String phone;

    private String status = "Active"; // Pending, Active, Suspended

    @Column(name = "email_verified")
    private boolean emailVerified = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}

// 3. PROPERTY ENTITY
@Entity
@Table(name = "properties")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Property {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @NotNull
    @Column(name = "agency_id", nullable = false)
    private UUID agencyId;

    @NotBlank
    private String name;

    @NotBlank
    @Column(nullable = false)
    private String code;

    @NotBlank
    @Column(nullable = false)
    private String type; // Apartment, Villa, Plot, Farm Land, Commercial Building, Office Space, Warehouse

    @NotNull
    @Column(nullable = false)
    private BigDecimal price;

    @NotBlank
    private String address;

    @NotBlank
    private String city;

    @NotBlank
    private String state;

    @NotBlank
    private String pincode;

    @NotNull
    @Column(name = "area_size")
    private BigDecimal areaSize;

    private int bedrooms = 0;
    private int bathrooms = 0;
    private int parking = 0;

    @Column(columnDefinition = "text[]")
    private String[] amenities;

    private String description;

    @Column(columnDefinition = "text[]")
    private String[] images;

    private String status = "Available"; // Available, Reserved, Sold, Under Construction

    @Column(name = "owner_name")
    private String ownerName;

    @Column(name = "owner_phone")
    private String ownerPhone;

    @Column(name = "owner_email")
    private String ownerEmail;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}

// 4. LEAD ENTITY
@Entity
@Table(name = "leads")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Lead {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @NotNull
    @Column(name = "agency_id", nullable = false)
    private UUID agencyId;

    @NotNull
    @Column(name = "customer_id", nullable = false)
    private UUID customerId;

    @NotBlank
    private String source; // Website, Facebook, Instagram, Google Ads, WhatsApp, Referral, Walk-In

    @NotBlank
    private String stage; // New, Contacted, Qualified, Site Visit Scheduled, Negotiation, Won, Lost

    private int score = 50;

    @Column(name = "estimated_value")
    private BigDecimal estimatedValue;

    @Column(name = "assigned_to_user_id")
    private UUID assignedToUserId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
