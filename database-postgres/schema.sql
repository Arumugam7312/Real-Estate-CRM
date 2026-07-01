-- PropertyPilot Database Schema
-- Designed for PostgreSQL / Supabase
-- Supports multi-tenancy (agency isolation), RBAC, dynamic properties, CRM, and financial tracking

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. AGENCIES (TENANTS)
CREATE TABLE agencies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url VARCHAR(512),
    plan VARCHAR(50) DEFAULT 'Growth' CHECK (plan IN ('Starter', 'Growth', 'Enterprise')),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Trial_Expired')),
    currency VARCHAR(10) DEFAULT 'INR',
    email_sender_name VARCHAR(100),
    email_sender_address VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for slug search
CREATE INDEX idx_agencies_slug ON agencies(slug);

-- 2. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL CHECK (role IN ('Super Admin', 'Agency Admin', 'Sales Manager', 'Real Estate Agent', 'Customer')),
    phone VARCHAR(20),
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Suspended')),
    email_verified BOOLEAN DEFAULT FALSE,
    refresh_token VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT idx_users_agency_email UNIQUE (agency_id, email)
);

-- Index for user lookup
CREATE INDEX idx_users_agency_id ON users(agency_id);
CREATE INDEX idx_users_email ON users(email);

-- 3. PROPERTIES
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('Apartment', 'Villa', 'Plot', 'Farm Land', 'Commercial Building', 'Office Space', 'Warehouse')),
    price DECIMAL(15, 2) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    area_size DECIMAL(10, 2) NOT NULL, -- in square feet
    bedrooms INTEGER DEFAULT 0,
    bathrooms INTEGER DEFAULT 0,
    parking INTEGER DEFAULT 0,
    amenities TEXT[] DEFAULT '{}', -- Array of strings: ['Pool', 'Gym', 'Security', etc.]
    description TEXT,
    images VARCHAR(512)[] DEFAULT '{}', -- Array of image URLs
    documents VARCHAR(512)[] DEFAULT '{}', -- Array of doc URLs
    status VARCHAR(50) DEFAULT 'Available' CHECK (status IN ('Available', 'Reserved', 'Sold', 'Under Construction')),
    owner_name VARCHAR(150),
    owner_phone VARCHAR(20),
    owner_email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT idx_properties_agency_code UNIQUE (agency_id, code)
);

CREATE INDEX idx_properties_agency ON properties(agency_id);
CREATE INDEX idx_properties_status ON properties(status);

-- 4. CUSTOMERS
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Blocked')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT idx_customers_agency_email UNIQUE (agency_id, email)
);

CREATE INDEX idx_customers_agency ON customers(agency_id);

-- 5. LEADS
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    source VARCHAR(50) NOT NULL CHECK (source IN ('Website', 'Facebook', 'Instagram', 'Google Ads', 'WhatsApp', 'Referral', 'Walk-In')),
    stage VARCHAR(50) NOT NULL CHECK (stage IN ('New', 'Contacted', 'Qualified', 'Site Visit Scheduled', 'Negotiation', 'Won', 'Lost')),
    score INTEGER DEFAULT 50 CHECK (score >= 0 AND score <= 100),
    estimated_value DECIMAL(15, 2),
    assigned_to_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_leads_agency ON leads(agency_id);
CREATE INDEX idx_leads_assigned ON leads(assigned_to_user_id);
CREATE INDEX idx_leads_stage ON leads(stage);

-- 6. SITE VISITS
CREATE TABLE site_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    assigned_to_agent_id UUID REFERENCES users(id) ON DELETE SET NULL,
    gps_location VARCHAR(100), -- "Latitude, Longitude"
    status VARCHAR(50) DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Cancelled', 'Rescheduled')),
    notes TEXT,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_visits_agency ON site_visits(agency_id);
CREATE INDEX idx_visits_date ON site_visits(scheduled_at);

-- 7. DEALS (PIPELINE)
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    stage VARCHAR(50) NOT NULL CHECK (stage IN ('Lead', 'Qualified', 'Site Visit', 'Negotiation', 'Documentation', 'Payment', 'Closed')),
    booking_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    total_deal_value DECIMAL(15, 2) NOT NULL,
    commission_rate DECIMAL(5, 2) DEFAULT 2.00, -- percentage
    commission_earned DECIMAL(15, 2) GENERATED ALWAYS AS (total_deal_value * (commission_rate / 100.0)) STORED,
    estimated_closure_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_deals_agency ON deals(agency_id);
CREATE INDEX idx_deals_stage ON deals(stage);

-- 8. PAYMENTS
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
    amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Partial', 'Overdue')),
    payment_type VARCHAR(50) NOT NULL CHECK (payment_type IN ('Booking Amount', 'Advance Payment', 'Installment', 'Final Settlement')),
    transaction_id VARCHAR(100),
    paid_at TIMESTAMP WITH TIME ZONE,
    due_at DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_agency ON payments(agency_id);
CREATE INDEX idx_payments_deal ON payments(deal_id);

-- 9. DOCUMENTS
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- e.g., 'KYC', 'Agreement', 'Receipt', 'Contract'
    file_url VARCHAR(512) NOT NULL,
    size INTEGER, -- in bytes
    uploaded_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_agency ON documents(agency_id);

-- 10. NOTIFICATIONS
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    type VARCHAR(50) CHECK (type IN ('LEAD_ASSIGNED', 'SITE_VISIT', 'FOLLOW_UP', 'PAYMENT_DUE', 'DEAL_CLOSED', 'SYSTEM')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- 11. AUDIT LOGS
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID REFERENCES agencies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- e.g., 'LOGIN', 'CREATE_PROPERTY', 'UPDATE_LEAD_STAGE'
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_agency ON activity_logs(agency_id);
