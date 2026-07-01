# PropertyPilot Backend - Java Spring Boot

This is the enterprise-grade, multi-tenant backend for **PropertyPilot Real Estate CRM**. It is designed with robust tenant isolation, role-based security filters, JWT session management, JPA repositories, and REST architectural practices.

## Technologies Used
- **Java 17 / 21**
- **Spring Boot 3.x**
- **Spring Security** (JWT-based, stateless auth)
- **Spring Data JPA**
- **PostgreSQL Database Driver**
- **Lombok** (Code reduction)
- **Maven** (Dependency manager)

## Features Included
1. **Multi-Tenancy Isolation**: Custom tenant filters mapping each HTTP request to an active `agency_id` derived from JWT claims.
2. **Role-Based Access Control (RBAC)**: Custom Spring Security authorities (`ROLE_SUPER_ADMIN`, `ROLE_AGENCY_ADMIN`, `ROLE_SALES_MANAGER`, `ROLE_AGENT`, `ROLE_CUSTOMER`).
3. **Stateless JWT Auth**: Dynamic generation, verification, and refresh token validation.
4. **Normalized Database Relations**: Integrated with JPA cascades for property, customer, leads, deals, payments, and audit logging.

## Directory Structure
The production-ready Java code can be found in `src/main/java/com/propertypilot/`:
- `model/`: Entity mappings (Agencies, Users, Properties, Leads, Customers, Deals, Payments)
- `repository/`: Spring Data JPA interfaces with Tenant Queries
- `security/`: JwtTokenProvider, JwtAuthenticationFilter, WebSecurityConfig, PasswordConfig
- `controller/`: REST APIs for Auth, Properties, Leads, Deals, Payments, Super Admin controls
- `service/`: Domain business logic and multi-tenant isolation contexts

## How to Run Locally

### 1. Requirements
- JDK 17 or higher
- Maven 3.8+
- PostgreSQL running locally or on Supabase

### 2. Configure environment variables (application.yml)
Create `/backend-springboot/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:propertypilot}
    username: ${DB_USER:postgres}
    password: ${DB_PASSWORD:password}
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect

jwt:
  secret: ${JWT_SECRET:MySuperSecretSignatureKeyWithAtLeast256BitsPropertyPilotSaaSPortals1234}
  expirationMs: 86400000 # 24 Hours
  refreshExpirationMs: 604800000 # 7 Days
```

### 3. Build & Run
```bash
mvn clean install
mvn spring-boot:run
```
The server will boot on `http://localhost:8080`.
