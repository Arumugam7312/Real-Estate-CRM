-- PropertyPilot Sample Seed Data
-- Run this after schema.sql to populate initial database records

-- 1. SEED AGENCIES (TENANTS)
INSERT INTO agencies (id, name, slug, logo_url, plan, status, currency, email_sender_name, email_sender_address) VALUES
('a0000000-0000-0000-0000-000000000001', 'Aero Heights Realtors', 'aero-heights', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200&auto=format&fit=crop', 'Enterprise', 'Active', 'INR', 'Aero Heights CRM', 'noreply@aeroheights.com'),
('a0000000-0000-0000-0000-000000000002', 'Apex Realtors', 'apex-realtors', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=200&auto=format&fit=crop', 'Growth', 'Active', 'INR', 'Apex Listings', 'no-reply@apexrealtors.in'),
('a0000000-0000-0000-0000-000000000003', 'BlueSky Builders', 'bluesky-builders', 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=200&auto=format&fit=crop', 'Starter', 'Active', 'INR', 'BlueSky Sales', 'sales@blueskybuilders.com');

-- 2. SEED USERS WITH ROLES (Bcrypt-style hashes for documentation)
-- Password for everyone is 'Password123'
INSERT INTO users (id, agency_id, email, password_hash, first_name, last_name, role, phone, status, email_verified) VALUES
-- System Super Admin (tied to tenant 1 but is platform wide)
('u0000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000001', 'superadmin@propertypilot.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Vikram', 'Rathore', 'Super Admin', '+919999988888', 'Active', TRUE),

-- Aero Heights Users
('u0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'admin@aeroheights.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Ananya', 'Sharma', 'Agency Admin', '+919876543210', 'Active', TRUE),
('u0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'manager@aeroheights.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Rajesh', 'Kumar', 'Sales Manager', '+919812345678', 'Active', TRUE),
('u0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'rahul.agent@aeroheights.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Rahul', 'Verma', 'Real Estate Agent', '+919898989898', 'Active', TRUE),
('u0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'priya.agent@aeroheights.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Priya', 'Patel', 'Real Estate Agent', '+919777777777', 'Active', TRUE),
('u0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'customer.ah@gmail.com', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Siddharth', 'Mehta', 'Customer', '+919555555555', 'Active', TRUE),

-- Apex Realtors Users
('u0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000002', 'admin@apexrealtors.in', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Aditya', 'Joshi', 'Agency Admin', '+919444444444', 'Active', TRUE),
('u0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000002', 'neha.agent@apexrealtors.in', '$2a$10$T8Z7iVzN0tG.M.x3v6vGfevI2QYnB8oEqq/pLp/sXbFid7b9zKDeW', 'Neha', 'Nair', 'Real Estate Agent', '+919333333333', 'Active', TRUE);

-- 3. SEED PROPERTIES (Aero Heights Portfolio)
INSERT INTO properties (id, agency_id, name, code, type, price, address, city, state, pincode, area_size, bedrooms, bathrooms, parking, amenities, description, images, status, owner_name, owner_phone, owner_email) VALUES
('p0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Imperial Blue 3BHK Residency', 'PROP-AH-101', 'Apartment', 24500000.00, '402, High Street, Bandra West', 'Mumbai', 'Maharashtra', '400050', 1850.00, 3, 3, 2, '{"Swimming Pool", "Gymnasium", "24/7 Security", "Power Backup", "Clubhouse"}', 'High-end premium 3BHK flat in the heart of Bandra with gorgeous views and high quality luxury fittings.', '{"https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop"}', 'Available', 'Ramesh Gupta', '+919111122222', 'ramesh@guptagroup.in'),
('p0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'The Royal Palms 4BHK Villa', 'PROP-AH-102', 'Villa', 68000000.00, 'Villa No 14, Royal Enclave, Whitefield', 'Bangalore', 'Karnataka', '560066', 4200.00, 4, 5, 3, '{"Swimming Pool", "Private Garden", "Home Theatre Room", "Gymnasium", "Servant Quarter"}', 'An exquisite, independent luxury villa featuring private landscaping, swimming pool, personal home theater, and premium fixtures.', '{"https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop"}', 'Under Construction', 'Aero Heights Corp', '+919876543210', 'ventures@aeroheights.com'),
('p0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Nandi Hills Acres', 'PROP-AH-103', 'Farm Land', 12500000.00, 'Survey No 82, Nandi Valley Road', 'Chikkaballapur', 'Karnataka', '562101', 43560.00, 0, 0, 0, '{"Water Supply", "Fenced Boundary", "Tar Road Access"}', 'A highly fertile, fenced 1-acre farmland plot ideal for a country cottage, organic farming or long term capital appreciation.', '{"https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop"}', 'Available', 'Kiran Kumar', '+919222233333', 'kiran.nandi@outlook.com'),
('p0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Commercial Tech Workspace', 'PROP-AH-104', 'Office Space', 85000000.00, '8th Floor, Signature Towers, Hitec City', 'Hyderabad', 'Telangana', '500081', 8200.00, 0, 4, 5, '{"High-Speed Lifts", "Server Room", "Cafeteria", "Central AC", "Fibre Internet"}', 'Grade-A office workspace equipped with modern infrastructure, backup cooling, central cafeteria, and plug-and-play network capabilities.', '{"https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop"}', 'Reserved', 'TechHub Properties', '+919333344444', 'leasing@techhub.com');

-- 4. SEED CUSTOMERS
INSERT INTO customers (id, agency_id, first_name, last_name, email, phone, status, notes) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Suresh', 'Menon', 'suresh.menon@yahoo.com', '+919900112233', 'Active', 'Looking for high-end properties in Whitefield. Likes modern amenities and private parking.'),
('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Kavitha', 'Reddy', 'kavitha.r@gmail.com', '+919888877777', 'Active', 'Interested in investment land or commercial buildings with stable yields.'),
('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Siddharth', 'Mehta', 'customer.ah@gmail.com', '+919555555555', 'Active', 'Self-registered customer looking for premium apartments in Mumbai.');

-- 5. SEED LEADS
INSERT INTO leads (id, agency_id, customer_id, source, stage, score, estimated_value, assigned_to_user_id) VALUES
('l0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Website', 'Site Visit Scheduled', 85, 68000000.00, 'u0000000-0000-0000-0000-000000000003'),
('l0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Google Ads', 'Negotiation', 90, 85000000.00, 'u0000000-0000-0000-0000-000000000003'),
('l0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'WhatsApp', 'New', 55, 24500000.00, 'u0000000-0000-0000-0000-000000000004');

-- 6. SEED SITE VISITS
INSERT INTO site_visits (id, agency_id, lead_id, property_id, customer_id, scheduled_at, assigned_to_agent_id, gps_location, status, notes) VALUES
('s0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'l0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP + INTERVAL '1 DAY', 'u0000000-0000-0000-0000-000000000003', '12.9716, 77.5946', 'Scheduled', 'Suresh wants to inspect the foundation quality, materials used, and specific Vastu compliance details.');

-- 7. SEED DEALS (Aero Heights Pipeline)
INSERT INTO deals (id, agency_id, lead_id, property_id, stage, booking_amount, total_deal_value, commission_rate, estimated_closure_date) VALUES
('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'l0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000004', 'Documentation', 5000000.00, 85000000.00, 2.50, '2026-07-15'),
('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'l0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000002', 'Site Visit', 1500000.00, 68000000.00, 2.00, '2026-08-30');

-- 8. SEED PAYMENTS
INSERT INTO payments (id, agency_id, deal_id, amount, status, payment_type, transaction_id, paid_at, due_at) VALUES
('m0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 5000000.00, 'Paid', 'Booking Amount', 'TXN9817263541', CURRENT_TIMESTAMP - INTERVAL '3 DAY', '2026-06-25'),
('m0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 10000000.00, 'Pending', 'Advance Payment', NULL, NULL, '2026-07-20');

-- 9. SEED NOTIFICATIONS
INSERT INTO notifications (id, user_id, title, message, is_read, type) VALUES
('n0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000003', 'New Lead Assigned', 'A high quality lead Siddharth Mehta has been self-registered and assigned to you from Website.', FALSE, 'LEAD_ASSIGNED'),
('n0000000-0000-0000-0000-000000000002', 'u0000000-0000-0000-0000-000000000003', 'Upcoming Site Visit', 'Your scheduled site visit with Suresh Menon is set for tomorrow at 10:00 AM.', FALSE, 'SITE_VISIT');
