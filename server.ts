import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  Property, Lead, Customer, SiteVisit, Deal, 
  Payment, Document, Notification, AuditLog, 
  TenantAgency, User, Role, SystemHealth
} from "./src/types";

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // ==========================================
  // IN-MEMORY SEED DATABASES (Multi-Tenant)
  // ==========================================

  const agencies: TenantAgency[] = [
    {
      id: 'a001',
      name: 'Aero Heights Realtors',
      slug: 'aero-heights',
      logoUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200&auto=format&fit=crop',
      plan: 'Enterprise',
      status: 'Active',
      currency: 'INR'
    },
    {
      id: 'a002',
      name: 'Apex Realtors',
      slug: 'apex-realtors',
      logoUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=200&auto=format&fit=crop',
      plan: 'Growth',
      status: 'Active',
      currency: 'INR'
    },
    {
      id: 'a003',
      name: 'BlueSky Builders',
      slug: 'bluesky-builders',
      logoUrl: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=200&auto=format&fit=crop',
      plan: 'Starter',
      status: 'Active',
      currency: 'INR'
    }
  ];

  const users: User[] = [
    {
      id: 'u000',
      agencyId: 'a001',
      email: 'superadmin@propertypilot.com',
      firstName: 'Vikram',
      lastName: 'Rathore',
      role: 'Super Admin',
      phone: '+919999988888',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u001',
      agencyId: 'a001',
      email: 'admin@aeroheights.com',
      firstName: 'Ananya',
      lastName: 'Sharma',
      role: 'Agency Admin',
      phone: '+919876543210',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u002',
      agencyId: 'a001',
      email: 'manager@aeroheights.com',
      firstName: 'Rajesh',
      lastName: 'Kumar',
      role: 'Sales Manager',
      phone: '+919812345678',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u003',
      agencyId: 'a001',
      email: 'rahul.agent@aeroheights.com',
      firstName: 'Rahul',
      lastName: 'Verma',
      role: 'Real Estate Agent',
      phone: '+919898989898',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u004',
      agencyId: 'a001',
      email: 'priya.agent@aeroheights.com',
      firstName: 'Priya',
      lastName: 'Patel',
      role: 'Real Estate Agent',
      phone: '+919777777777',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u005',
      agencyId: 'a001',
      email: 'customer.ah@gmail.com',
      firstName: 'Siddharth',
      lastName: 'Mehta',
      role: 'Customer',
      phone: '+919555555555',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u011',
      agencyId: 'a002',
      email: 'admin@apexrealtors.in',
      firstName: 'Aditya',
      lastName: 'Joshi',
      role: 'Agency Admin',
      phone: '+919444444444',
      status: 'Active',
      emailVerified: true
    },
    {
      id: 'u012',
      agencyId: 'a002',
      email: 'neha.agent@apexrealtors.in',
      firstName: 'Neha',
      lastName: 'Nair',
      role: 'Real Estate Agent',
      phone: '+919333333333',
      status: 'Active',
      emailVerified: true
    }
  ];

  let properties: Property[] = [
    {
      id: 'p001',
      agencyId: 'a001',
      name: 'Imperial Blue 3BHK Residency',
      code: 'PROP-AH-101',
      type: 'Apartment',
      price: 24500000,
      address: '402, High Street, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
      areaSize: 1850,
      bedrooms: 3,
      bathrooms: 3,
      parking: 2,
      amenities: ['Swimming Pool', 'Gymnasium', '24/7 Security', 'Power Backup', 'Clubhouse'],
      description: 'High-end premium 3BHK flat in the heart of Bandra with gorgeous sea views and high quality luxury fittings.',
      images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop'],
      status: 'Available',
      ownerName: 'Ramesh Gupta',
      ownerPhone: '+919111122222',
      ownerEmail: 'ramesh@guptagroup.in',
      createdAt: new Date().toISOString()
    },
    {
      id: 'p002',
      agencyId: 'a001',
      name: 'The Royal Palms 4BHK Villa',
      code: 'PROP-AH-102',
      type: 'Villa',
      price: 68000000,
      address: 'Villa No 14, Royal Enclave, Whitefield',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560066',
      areaSize: 4200,
      bedrooms: 4,
      bathrooms: 5,
      parking: 3,
      amenities: ['Swimming Pool', 'Private Garden', 'Home Theatre Room', 'Gymnasium', 'Servant Quarter'],
      description: 'An exquisite, independent luxury villa featuring private landscaping, individual swimming pool, personal home theater, and premium Italian marble fixtures.',
      images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop'],
      status: 'Under Construction',
      ownerName: 'Aero Heights Corp',
      ownerPhone: '+919876543210',
      ownerEmail: 'ventures@aeroheights.com',
      createdAt: new Date().toISOString()
    },
    {
      id: 'p003',
      agencyId: 'a001',
      name: 'Nandi Hills Acres',
      code: 'PROP-AH-103',
      type: 'Farm Land',
      price: 12500000,
      address: 'Survey No 82, Nandi Valley Road',
      city: 'Chikkaballapur',
      state: 'Karnataka',
      pincode: '562101',
      areaSize: 43560,
      bedrooms: 0,
      bathrooms: 0,
      parking: 0,
      amenities: ['Water Connection', 'Fenced Boundary', 'Tar Road Access'],
      description: 'A highly fertile, fenced 1-acre farmland plot ideal for a country cottage, organic farming, or long term capital appreciation with clear documentation.',
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop'],
      status: 'Available',
      ownerName: 'Kiran Kumar',
      ownerPhone: '+919222233333',
      ownerEmail: 'kiran.nandi@outlook.com',
      createdAt: new Date().toISOString()
    },
    {
      id: 'p004',
      agencyId: 'a001',
      name: 'Commercial Tech Workspace',
      code: 'PROP-AH-104',
      type: 'Office Space',
      price: 85000000,
      address: '8th Floor, Signature Towers, Hitec City',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500081',
      areaSize: 8200,
      bedrooms: 0,
      bathrooms: 4,
      parking: 5,
      amenities: ['High-Speed Lifts', 'Server Room', 'Central AC', 'Fibre Internet', 'Cafeteria'],
      description: 'Grade-A office workspace equipped with modern infrastructure, dual-grid power backup, central cooling, and plug-and-play network capabilities.',
      images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop'],
      status: 'Reserved',
      ownerName: 'TechHub Properties',
      ownerPhone: '+919333344444',
      ownerEmail: 'leasing@techhub.com',
      createdAt: new Date().toISOString()
    }
  ];

  let customers: Customer[] = [
    {
      id: 'c001',
      agencyId: 'a001',
      firstName: 'Suresh',
      lastName: 'Menon',
      email: 'suresh.menon@yahoo.com',
      phone: '+919900112233',
      status: 'Active',
      notes: 'Looking for high-end properties in Whitefield. Likes modern amenities and private parking.',
      interestedPropertyIds: ['p002'],
      visitHistoryIds: ['v001'],
      purchaseHistoryIds: [],
      alertPreference: {
        minPrice: 10000000,
        maxPrice: 30000000,
        propertyType: 'Villa',
        minAreaSize: 1500,
        isActive: true
      },
      createdAt: new Date().toISOString()
    },
    {
      id: 'c002',
      agencyId: 'a001',
      firstName: 'Kavitha',
      lastName: 'Reddy',
      email: 'kavitha.r@gmail.com',
      phone: '+919888877777',
      status: 'Active',
      notes: 'Interested in investment land or commercial buildings with stable rental yields.',
      interestedPropertyIds: ['p004'],
      visitHistoryIds: [],
      purchaseHistoryIds: [],
      alertPreference: {
        minPrice: 30000000,
        maxPrice: 150000000,
        propertyType: 'Commercial Building',
        minAreaSize: 3000,
        isActive: true
      },
      createdAt: new Date().toISOString()
    },
    {
      id: 'c003',
      agencyId: 'a001',
      firstName: 'Siddharth',
      lastName: 'Mehta',
      email: 'customer.ah@gmail.com',
      phone: '+919555555555',
      status: 'Active',
      notes: 'Self-registered customer looking for premium apartments in Mumbai.',
      interestedPropertyIds: ['p001'],
      visitHistoryIds: [],
      purchaseHistoryIds: [],
      alertPreference: {
        minPrice: 5000000,
        maxPrice: 20000000,
        propertyType: 'Apartment',
        minAreaSize: 1000,
        isActive: true
      },
      createdAt: new Date().toISOString()
    }
  ];

  let leads: Lead[] = [
    {
      id: 'l001',
      agencyId: 'a001',
      customerId: 'c001',
      customerName: 'Suresh Menon',
      customerEmail: 'suresh.menon@yahoo.com',
      customerPhone: '+919900112233',
      source: 'Website',
      stage: 'Site Visit Scheduled',
      score: 85,
      estimatedValue: 68000000,
      assignedToUserId: 'u003',
      assignedToName: 'Rahul Verma',
      notes: ['Prefers Vastu compliance', 'Scheduled site visit for tomorrow morning.'],
      activities: [
        { id: 'act1', type: 'stage_change', title: 'Lead Status Changed', details: 'Moved from New to Contacted', timestamp: new Date().toISOString(), user: 'Rahul Verma' },
        { id: 'act2', type: 'site_visit', title: 'Site Visit Booked', details: 'Scheduled Royal Palms inspection', timestamp: new Date().toISOString(), user: 'Rahul Verma' }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: 'l002',
      agencyId: 'a001',
      customerId: 'c002',
      customerName: 'Kavitha Reddy',
      customerEmail: 'kavitha.r@gmail.com',
      customerPhone: '+919888877777',
      source: 'Google Ads',
      stage: 'Negotiation',
      score: 90,
      estimatedValue: 85000000,
      assignedToUserId: 'u003',
      assignedToName: 'Rahul Verma',
      notes: ['Wants 8% Cap Rate guarantee', 'Asking for discount on registry costs.'],
      activities: [
        { id: 'act3', type: 'stage_change', title: 'Stage Updated', details: 'Moved to Negotiation phase', timestamp: new Date().toISOString(), user: 'Rahul Verma' }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: 'l003',
      agencyId: 'a001',
      customerId: 'c003',
      customerName: 'Siddharth Mehta',
      customerEmail: 'customer.ah@gmail.com',
      customerPhone: '+919555555555',
      source: 'WhatsApp',
      stage: 'New',
      score: 55,
      estimatedValue: 24500000,
      assignedToUserId: 'u004',
      assignedToName: 'Priya Patel',
      notes: ['Interested in Imperial Blue residency.'],
      activities: [
        { id: 'act4', type: 'note', title: 'Self-Registered', details: 'Added via property info landing page form', timestamp: new Date().toISOString(), user: 'System' }
      ],
      createdAt: new Date().toISOString()
    }
  ];

  let siteVisits: SiteVisit[] = [
    {
      id: 'v001',
      agencyId: 'a001',
      leadId: 'l001',
      propertyId: 'p002',
      propertyName: 'The Royal Palms 4BHK Villa',
      customerId: 'c001',
      customerName: 'Suresh Menon',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      assignedToAgentId: 'u003',
      assignedToAgentName: 'Rahul Verma',
      gpsLocation: '12.9716, 77.5946',
      status: 'Scheduled',
      notes: 'Suresh wants to inspect structural build, masonry, wiring paths, and check overall privacy layout.'
    }
  ];

  let deals: Deal[] = [
    {
      id: 'd001',
      agencyId: 'a001',
      leadId: 'l002',
      customerName: 'Kavitha Reddy',
      propertyId: 'p004',
      propertyName: 'Commercial Tech Workspace',
      propertyPrice: 85000000,
      stage: 'Documentation',
      bookingAmount: 5000000,
      totalDealValue: 85000000,
      commissionRate: 2.5,
      commissionEarned: 2125000,
      estimatedClosureDate: '2026-07-15',
      createdAt: new Date().toISOString()
    },
    {
      id: 'd002',
      agencyId: 'a001',
      leadId: 'l001',
      customerName: 'Suresh Menon',
      propertyId: 'p002',
      propertyName: 'The Royal Palms 4BHK Villa',
      propertyPrice: 68000000,
      stage: 'Site Visit',
      bookingAmount: 1500000,
      totalDealValue: 68000000,
      commissionRate: 2.0,
      commissionEarned: 1360000,
      estimatedClosureDate: '2026-08-30',
      createdAt: new Date().toISOString()
    }
  ];

  let payments: Payment[] = [
    {
      id: 'm001',
      agencyId: 'a001',
      dealId: 'd001',
      customerName: 'Kavitha Reddy',
      propertyName: 'Commercial Tech Workspace',
      amount: 5000000,
      status: 'Paid',
      paymentType: 'Booking Amount',
      transactionId: 'TXN-9817263541',
      paidAt: new Date(Date.now() - 259200000).toISOString(), // 3 Days ago
      dueAt: '2026-06-25',
      createdAt: new Date().toISOString()
    },
    {
      id: 'm002',
      agencyId: 'a001',
      dealId: 'd001',
      customerName: 'Kavitha Reddy',
      propertyName: 'Commercial Tech Workspace',
      amount: 10000000,
      status: 'Pending',
      paymentType: 'Advance Payment',
      dueAt: '2026-07-20',
      createdAt: new Date().toISOString()
    }
  ];

  let documents: Document[] = [
    {
      id: 'doc001',
      agencyId: 'a001',
      name: 'Sale_Agreement_Draft_Bandra.pdf',
      type: 'Sale Agreement',
      fileUrl: '#',
      size: 4500000,
      uploadedByUserId: 'u001',
      uploadedByName: 'Ananya Sharma',
      customerId: 'c003',
      customerName: 'Siddharth Mehta',
      propertyId: 'p001',
      propertyName: 'Imperial Blue 3BHK Residency',
      version: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: 'doc002',
      agencyId: 'a001',
      name: 'KYC_Kavitha_Reddy_PAN.pdf',
      type: 'Customer KYC',
      fileUrl: '#',
      size: 1200000,
      uploadedByUserId: 'u002',
      uploadedByName: 'Rajesh Kumar',
      customerId: 'c002',
      customerName: 'Kavitha Reddy',
      version: 1,
      createdAt: new Date().toISOString()
    }
  ];

  let notifications: Notification[] = [
    {
      id: 'n001',
      userId: 'u003',
      title: 'New Lead Assigned',
      message: 'A high quality lead Siddharth Mehta has registered interest in Imperial Blue and has been assigned to you.',
      isRead: false,
      type: 'LEAD_ASSIGNED',
      createdAt: new Date().toISOString()
    },
    {
      id: 'n002',
      userId: 'u003',
      title: 'Site Visit Reminder',
      message: 'You have a scheduled site visit with Suresh Menon at The Royal Palms tomorrow at 10:00 AM.',
      isRead: false,
      type: 'SITE_VISIT',
      createdAt: new Date().toISOString()
    }
  ];

  let auditLogs: AuditLog[] = [
    {
      id: 'log001',
      agencyId: 'a001',
      userId: 'u001',
      userName: 'Ananya Sharma',
      action: 'LOGIN',
      details: 'Agency Admin successfully logged in from Mumbai Chrome browser',
      ipAddress: '103.220.44.11',
      createdAt: new Date().toISOString()
    },
    {
      id: 'log002',
      agencyId: 'a001',
      userId: 'u001',
      userName: 'Ananya Sharma',
      action: 'CREATE_PROPERTY',
      details: 'Created property IMPERIAL-AH-101 (Imperial Blue Residency)',
      ipAddress: '103.220.44.11',
      createdAt: new Date().toISOString()
    }
  ];

  // ==========================================
  // MIDDLEWARES / TENANT ISOLATION HELPERS
  // ==========================================

  // For high-fidelity mockup demo, we will read headers of active agency / role.
  // In real Spring Boot JWT it reads JWT claims. Here we capture requests and look at agency-id or user-id.
  const getTenantContext = (req: express.Request) => {
    // Falls back to agencyId 'a001' (Aero Heights) if not provided
    const agencyId = (req.headers['x-agency-id'] as string) || 'a001';
    const userId = (req.headers['x-user-id'] as string) || 'u001';
    const userRole = (req.headers['x-user-role'] as string) as Role || 'Agency Admin';
    return { agencyId, userId, userRole };
  };

  // ==========================================
  // REST API ROUTING
  // ==========================================

  // 1. AUTH & CONFIG API
  app.post("/api/auth/login", (req, res) => {
    const { email, password, requestedRole, requestedAgencyId } = req.body;
    
    // Support multi-tenant demo routing
    let matchedUser = users.find(u => u.email === email);
    if (requestedRole && requestedAgencyId) {
      // Demo helper: swap user context
      const swap = users.find(u => u.role === requestedRole && u.agencyId === requestedAgencyId);
      if (swap) matchedUser = swap;
    }

    if (!matchedUser) {
      // Create user context dynamically if switching around
      if (requestedRole) {
        matchedUser = {
          id: 'u_dynamic_' + Math.floor(Math.random() * 1000),
          agencyId: requestedAgencyId || 'a001',
          email: email || `${requestedRole.toLowerCase().replace(/ /g, '')}@example.com`,
          firstName: email ? email.split('@')[0] : requestedRole,
          role: requestedRole,
          status: 'Active',
          emailVerified: true
        };
        users.push(matchedUser);
      } else {
        return res.status(401).json({ message: "Invalid email or password." });
      }
    }

    const agency = agencies.find(a => a.id === matchedUser!.agencyId) || agencies[0];

    res.json({
      token: "propertypilot_jwt_token_sample_xyz",
      user: matchedUser,
      agency: agency,
      allAgencies: agencies,
      allRoles: ['Super Admin', 'Agency Admin', 'Sales Manager', 'Real Estate Agent', 'Customer']
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { companyName, slug, email, firstName, lastName, phone, plan } = req.body;

    if (!companyName || !email) {
      return res.status(400).json({ message: "Company name and admin email are required." });
    }

    const generatedAgencyId = 'a' + Math.floor(Math.random() * 100000);
    const newAgency: TenantAgency = {
      id: generatedAgencyId,
      name: companyName,
      slug: slug || companyName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      logoUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=200&auto=format&fit=crop',
      plan: plan || 'Growth',
      status: 'Active',
      currency: 'INR'
    };

    const generatedUserId = 'u' + Math.floor(Math.random() * 100000);
    const newUser: User = {
      id: generatedUserId,
      agencyId: generatedAgencyId,
      email: email,
      firstName: firstName || 'Admin',
      lastName: lastName || '',
      role: 'Agency Admin',
      phone: phone || '',
      status: 'Active',
      emailVerified: false // Triggers email verification simulation
    };

    agencies.push(newAgency);
    users.push(newUser);

    // Create a few default properties and customers for newly registered agency to prevent blanks
    properties.push({
      id: 'p_new_' + Math.floor(Math.random() * 1000),
      agencyId: generatedAgencyId,
      name: 'Emerald Woods Elite 2BHK',
      code: 'PROP-ELITE-1',
      type: 'Apartment',
      price: 11000000,
      address: 'Suite 102, MG Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      areaSize: 1200,
      bedrooms: 2,
      bathrooms: 2,
      parking: 1,
      amenities: ['Gymnasium', '24/7 Security'],
      description: 'Splendid apartment designed with spacious rooms, optimal natural lighting, and close proximity to public transits.',
      images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop'],
      status: 'Available',
      ownerName: 'Sunita Deshmukh',
      ownerPhone: '+919833445566',
      ownerEmail: 'sunita.d@gmail.com',
      createdAt: new Date().toISOString()
    });

    res.status(201).json({
      message: "Agency registered successfully. Registration verification code sent to " + email,
      agency: newAgency,
      user: newUser
    });
  });

  // 2. PROPERTIES API (Tenant Isolated)
  app.get("/api/properties", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const tenantProperties = properties.filter(p => p.agencyId === agencyId);
    res.json(tenantProperties);
  });

  app.post("/api/properties", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const body = req.body;

    const newProperty: Property = {
      id: 'p' + Math.floor(Math.random() * 100000),
      agencyId,
      name: body.name || 'Unnamed Property',
      code: body.code || 'PROP-' + Math.floor(Math.random() * 1000),
      type: body.type || 'Apartment',
      price: Number(body.price) || 5000000,
      address: body.address || 'Sample Address',
      city: body.city || 'Mumbai',
      state: body.state || 'Maharashtra',
      pincode: body.pincode || '400001',
      areaSize: Number(body.areaSize) || 1000,
      bedrooms: Number(body.bedrooms) || 0,
      bathrooms: Number(body.bathrooms) || 0,
      parking: Number(body.parking) || 0,
      amenities: Array.isArray(body.amenities) ? body.amenities : [],
      description: body.description || '',
      images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=800&auto=format&fit=crop'],
      status: body.status || 'Available',
      ownerName: body.ownerName || 'Self Owned',
      ownerPhone: body.ownerPhone || '',
      ownerEmail: body.ownerEmail || '',
      createdAt: new Date().toISOString()
    };

    properties.push(newProperty);

    // Evaluate Real-time alerts matching for customers in same agency
    customers.forEach(cust => {
      if (cust.agencyId === agencyId && cust.alertPreference && cust.alertPreference.isActive) {
        const pref = cust.alertPreference;
        const typeMatch = pref.propertyType === 'All' || pref.propertyType === newProperty.type;
        const priceMatch = newProperty.price >= pref.minPrice && newProperty.price <= pref.maxPrice;
        const areaMatch = newProperty.areaSize >= pref.minAreaSize;

        if (typeMatch && priceMatch && areaMatch) {
          notifications.unshift({
            id: 'n' + Math.floor(Math.random() * 100000),
            userId: 'u001', // Default CRM Agent
            title: `🎯 Property Match: ${cust.firstName} ${cust.lastName}`,
            message: `New property "${newProperty.name}" (${newProperty.code}) at ₹${(newProperty.price/100000).toFixed(0)}L matches alert criteria for customer ${cust.firstName} ${cust.lastName}.`,
            isRead: false,
            type: 'SYSTEM',
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    // Append to audit logs
    auditLogs.unshift({
      id: 'log' + Math.floor(Math.random() * 100000),
      agencyId,
      userId,
      userName: users.find(u => u.id === userId)?.firstName || 'Admin',
      action: 'CREATE_PROPERTY',
      details: `Created property ${newProperty.code} (${newProperty.name})`,
      ipAddress: '127.0.0.1',
      createdAt: new Date().toISOString()
    });

    res.status(201).json(newProperty);
  });

  app.put("/api/properties/:id", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { id } = req.params;
    const index = properties.findIndex(p => p.id === id && p.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Property not found or unauthorized." });
    }

    properties[index] = {
      ...properties[index],
      ...req.body,
      id, // enforce
      agencyId // enforce
    };

    res.json(properties[index]);
  });

  app.delete("/api/properties/:id", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const { id } = req.params;
    const index = properties.findIndex(p => p.id === id && p.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Property not found or unauthorized." });
    }

    const deletedProperty = properties[index];
    properties.splice(index, 1);

    // Audit Log
    auditLogs.unshift({
      id: 'log' + Math.floor(Math.random() * 100000),
      agencyId,
      userId,
      userName: users.find(u => u.id === userId)?.firstName || 'Admin',
      action: 'DELETE_PROPERTY',
      details: `Deleted property ${deletedProperty.code} (${deletedProperty.name})`,
      ipAddress: '127.0.0.1',
      createdAt: new Date().toISOString()
    });

    res.json({ message: "Property deleted successfully." });
  });

  // 3. LEADS API
  app.get("/api/leads", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const tenantLeads = leads.filter(l => l.agencyId === agencyId);
    res.json(tenantLeads);
  });

  app.post("/api/leads", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const body = req.body;

    // Check customer
    let customer = customers.find(c => c.id === body.customerId && c.agencyId === agencyId);
    if (!customer && body.customerName) {
      // Create customer dynamically
      customer = {
        id: 'c' + Math.floor(Math.random() * 100000),
        agencyId,
        firstName: body.customerName.split(' ')[0],
        lastName: body.customerName.split(' ').slice(1).join(' ') || '',
        email: body.customerEmail || 'demo@example.com',
        phone: body.customerPhone || '+919999900000',
        status: 'Active',
        interestedPropertyIds: [],
        visitHistoryIds: [],
        purchaseHistoryIds: [],
        createdAt: new Date().toISOString()
      };
      customers.push(customer);
    }

    const assignedAgent = users.find(u => u.id === body.assignedToUserId && u.agencyId === agencyId) || users.find(u => u.role === 'Real Estate Agent' && u.agencyId === agencyId);

    const newLead: Lead = {
      id: 'l' + Math.floor(Math.random() * 100000),
      agencyId,
      customerId: customer ? customer.id : 'c001',
      customerName: customer ? `${customer.firstName} ${customer.lastName || ''}`.trim() : body.customerName,
      customerEmail: customer ? customer.email : body.customerEmail,
      customerPhone: customer ? customer.phone : body.customerPhone,
      source: body.source || 'Website',
      stage: body.stage || 'New',
      score: body.score || 50,
      estimatedValue: Number(body.estimatedValue) || 10000000,
      assignedToUserId: assignedAgent ? assignedAgent.id : undefined,
      assignedToName: assignedAgent ? `${assignedAgent.firstName} ${assignedAgent.lastName || ''}`.trim() : undefined,
      notes: body.notes ? [body.notes] : [],
      activities: [
        { id: 'act_' + Math.floor(Math.random() * 100000), type: 'stage_change', title: 'Lead Generated', details: `Source: ${body.source || 'Website'}`, timestamp: new Date().toISOString(), user: 'System' }
      ],
      createdAt: new Date().toISOString()
    };

    leads.push(newLead);

    // Create Notification
    if (assignedAgent) {
      notifications.unshift({
        id: 'n' + Math.floor(Math.random() * 100000),
        userId: assignedAgent.id,
        title: 'New Lead Assigned',
        message: `Lead ${newLead.customerName} (value: ₹${newLead.estimatedValue.toLocaleString('en-IN')}) is assigned to you.`,
        isRead: false,
        type: 'LEAD_ASSIGNED',
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json(newLead);
  });

  // BULK ASSIGN AGENT FOR SELECTED LEADS
  app.put("/api/leads/bulk/assign", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { leadIds, agentId, agentName } = req.body;
    if (!Array.isArray(leadIds) || !agentId) {
      return res.status(400).json({ message: "Invalid payload." });
    }
    
    leads.forEach(l => {
      if (leadIds.includes(l.id) && l.agencyId === agencyId) {
        l.assignedToUserId = agentId;
        l.assignedToName = agentName;
        l.activities.unshift({
          id: 'act_' + Math.floor(Math.random() * 100000),
          type: 'stage_change',
          title: 'Bulk Assigned Agent',
          details: `Lead assigned to ${agentName} in a bulk operation.`,
          timestamp: new Date().toISOString(),
          user: 'System'
        });
      }
    });
    
    res.json({ message: "Leads successfully reassigned." });
  });

  // BULK CHANGE STAGE FOR SELECTED LEADS
  app.put("/api/leads/bulk/stage", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { leadIds, stage } = req.body;
    if (!Array.isArray(leadIds) || !stage) {
      return res.status(400).json({ message: "Invalid payload." });
    }
    
    leads.forEach(l => {
      if (leadIds.includes(l.id) && l.agencyId === agencyId) {
        l.stage = stage;
        // Adjust score as well
        let scoreMultiplier = 15;
        if (stage === 'Won') scoreMultiplier = 100;
        else if (stage === 'Lost') scoreMultiplier = 0;
        else if (stage === 'Negotiation') scoreMultiplier = 90;
        else if (stage === 'Site Visit Scheduled') scoreMultiplier = 75;
        else if (stage === 'Qualified') scoreMultiplier = 60;
        else if (stage === 'Contacted') scoreMultiplier = 35;
        l.score = scoreMultiplier;
        
        l.activities.unshift({
          id: 'act_' + Math.floor(Math.random() * 100000),
          type: 'stage_change',
          title: 'Bulk Stage Changed',
          details: `Lead pipeline stage updated to ${stage} in a bulk operation.`,
          timestamp: new Date().toISOString(),
          user: 'System'
        });
      }
    });
    
    res.json({ message: "Leads stages successfully updated." });
  });

  // BULK DELETE SELECTED LEADS
  app.post("/api/leads/bulk/delete", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { leadIds } = req.body;
    if (!Array.isArray(leadIds)) {
      return res.status(400).json({ message: "Invalid payload." });
    }
    
    leads = leads.filter(l => !(leadIds.includes(l.id) && l.agencyId === agencyId));
    res.json({ message: "Leads successfully deleted." });
  });

  app.put("/api/leads/:id", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const { id } = req.params;
    const index = leads.findIndex(l => l.id === id && l.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Lead not found." });
    }

    const oldLead = leads[index];
    const userObj = users.find(u => u.id === userId);
    const userName = userObj ? `${userObj.firstName} ${userObj.lastName || ''}`.trim() : 'Agent';

    // Activity tracking if stage changes
    const updatedActivities = [...oldLead.activities];
    if (req.body.stage && req.body.stage !== oldLead.stage) {
      updatedActivities.unshift({
        id: 'act_' + Math.floor(Math.random() * 100000),
        type: 'stage_change',
        title: 'Stage Transition',
        details: `Stage updated from ${oldLead.stage} to ${req.body.stage}`,
        timestamp: new Date().toISOString(),
        user: userName
      });

      // Update lead score based on advancement
      let scoreMultiplier = 15;
      if (req.body.stage === 'Won') scoreMultiplier = 100;
      else if (req.body.stage === 'Lost') scoreMultiplier = 0;
      else if (req.body.stage === 'Negotiation') scoreMultiplier = 90;
      else if (req.body.stage === 'Site Visit Scheduled') scoreMultiplier = 75;
      else if (req.body.stage === 'Qualified') scoreMultiplier = 60;
      else if (req.body.stage === 'Contacted') scoreMultiplier = 35;
      req.body.score = scoreMultiplier;

      // Also automatically synchronize dynamic Deals pipeline!
      // If moved to "Qualified", "Site Visit", "Negotiation", "Won", map to Deal stages
      const activeProperty = properties.find(p => p.agencyId === agencyId) || properties[0];
      const existingDealIndex = deals.findIndex(d => d.leadId === id);

      if (existingDealIndex !== -1) {
        let dealStage: any = deals[existingDealIndex].stage;
        if (req.body.stage === 'Won') dealStage = 'Closed';
        else if (req.body.stage === 'Negotiation') dealStage = 'Negotiation';
        else if (req.body.stage === 'Site Visit Scheduled') dealStage = 'Site Visit';
        else if (req.body.stage === 'Qualified') dealStage = 'Qualified';

        deals[existingDealIndex] = {
          ...deals[existingDealIndex],
          stage: dealStage,
          totalDealValue: oldLead.estimatedValue
        };
      } else if (['Qualified', 'Site Visit Scheduled', 'Negotiation', 'Won'].includes(req.body.stage)) {
        let dealStage: any = 'Qualified';
        if (req.body.stage === 'Won') dealStage = 'Closed';
        else if (req.body.stage === 'Negotiation') dealStage = 'Negotiation';
        else if (req.body.stage === 'Site Visit Scheduled') dealStage = 'Site Visit';

        deals.push({
          id: 'd_auto_' + Math.floor(Math.random() * 100000),
          agencyId,
          leadId: id,
          customerName: oldLead.customerName,
          propertyId: activeProperty?.id || 'p001',
          propertyName: activeProperty?.name || 'Assigned Project',
          propertyPrice: activeProperty?.price || 10000000,
          stage: dealStage,
          bookingAmount: oldLead.estimatedValue * 0.05,
          totalDealValue: oldLead.estimatedValue,
          commissionRate: 2.0,
          commissionEarned: oldLead.estimatedValue * 0.02,
          estimatedClosureDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          createdAt: new Date().toISOString()
        });
      }
    }

    leads[index] = {
      ...oldLead,
      ...req.body,
      id, // enforce
      agencyId, // enforce
      activities: updatedActivities
    };

    res.json(leads[index]);
  });

  app.post("/api/leads/:id/notes", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const { id } = req.params;
    const { note } = req.body;

    const lead = leads.find(l => l.id === id && l.agencyId === agencyId);
    if (!lead) return res.status(404).json({ message: "Lead not found." });

    const userObj = users.find(u => u.id === userId);
    const userName = userObj ? `${userObj.firstName} ${userObj.lastName || ''}`.trim() : 'Agent';

    lead.notes.unshift(note);
    lead.activities.unshift({
      id: 'act_' + Math.floor(Math.random() * 100000),
      type: 'note',
      title: 'Note Added',
      details: note,
      timestamp: new Date().toISOString(),
      user: userName
    });

    res.json(lead);
  });

  // 4. CUSTOMERS API
  app.get("/api/customers", (req, res) => {
    const { agencyId } = getTenantContext(req);
    res.json(customers.filter(c => c.agencyId === agencyId));
  });

  app.post("/api/customers", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const body = req.body;

    const newCustomer: Customer = {
      id: 'c' + Math.floor(Math.random() * 100000),
      agencyId,
      firstName: body.firstName || 'Client',
      lastName: body.lastName || '',
      email: body.email || 'client@example.com',
      phone: body.phone || '+919000000000',
      status: body.status || 'Active',
      notes: body.notes || '',
      interestedPropertyIds: Array.isArray(body.interestedPropertyIds) ? body.interestedPropertyIds : [],
      visitHistoryIds: [],
      purchaseHistoryIds: [],
      createdAt: new Date().toISOString()
    };

    customers.push(newCustomer);
    res.status(201).json(newCustomer);
  });

  app.put("/api/customers/:id/alerts", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { id } = req.params;
    const index = customers.findIndex(c => c.id === id && c.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Customer not found or unauthorized." });
    }

    customers[index].alertPreference = {
      minPrice: Number(req.body.minPrice) || 0,
      maxPrice: Number(req.body.maxPrice) || 1000000000,
      propertyType: req.body.propertyType || 'All',
      minAreaSize: Number(req.body.minAreaSize) || 0,
      isActive: req.body.isActive !== false
    };

    res.json(customers[index]);
  });

  // 5. SITE VISITS API
  app.get("/api/site-visits", (req, res) => {
    const { agencyId } = getTenantContext(req);
    res.json(siteVisits.filter(s => s.agencyId === agencyId));
  });

  app.post("/api/site-visits", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const body = req.body;

    const prop = properties.find(p => p.id === body.propertyId && p.agencyId === agencyId) || properties[0];
    const cust = customers.find(c => c.id === body.customerId && c.agencyId === agencyId) || customers[0];
    const agent = users.find(u => u.id === body.assignedToAgentId && u.agencyId === agencyId) || users.find(u => u.role === 'Real Estate Agent' && u.agencyId === agencyId);

    const newVisit: SiteVisit = {
      id: 'v' + Math.floor(Math.random() * 100000),
      agencyId,
      leadId: body.leadId,
      propertyId: prop.id,
      propertyName: prop.name,
      customerId: cust.id,
      customerName: `${cust.firstName} ${cust.lastName || ''}`.trim(),
      scheduledAt: body.scheduledAt || new Date(Date.now() + 86400000).toISOString(),
      assignedToAgentId: agent?.id,
      assignedToAgentName: agent ? `${agent.firstName} ${agent.lastName || ''}`.trim() : 'Rahul Verma',
      gpsLocation: body.gpsLocation || '19.0760, 72.8777',
      status: body.status || 'Scheduled',
      notes: body.notes || ''
    };

    siteVisits.push(newVisit);

    // Update customer logs
    cust.visitHistoryIds.push(newVisit.id);

    // Generate notification for agent
    if (agent) {
      notifications.unshift({
        id: 'n' + Math.floor(Math.random() * 100000),
        userId: agent.id,
        title: 'New Site Visit Scheduled',
        message: `You have been scheduled to take ${newVisit.customerName} to ${newVisit.propertyName} on ${new Date(newVisit.scheduledAt).toLocaleDateString()}.`,
        isRead: false,
        type: 'SITE_VISIT',
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json(newVisit);
  });

  app.put("/api/site-visits/:id", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { id } = req.params;
    const index = siteVisits.findIndex(s => s.id === id && s.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Site visit not found." });
    }

    siteVisits[index] = {
      ...siteVisits[index],
      ...req.body,
      id,
      agencyId
    };

    res.json(siteVisits[index]);
  });

  // 6. DEALS PIPELINE API
  app.get("/api/deals", (req, res) => {
    const { agencyId } = getTenantContext(req);
    res.json(deals.filter(d => d.agencyId === agencyId));
  });

  app.put("/api/deals/:id", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const { id } = req.params;
    const index = deals.findIndex(d => d.id === id && d.agencyId === agencyId);

    if (index === -1) return res.status(404).json({ message: "Deal not found." });

    const updatedDeal = {
      ...deals[index],
      ...req.body,
      id,
      agencyId
    };

    // Auto update commission
    updatedDeal.commissionEarned = updatedDeal.totalDealValue * (updatedDeal.commissionRate / 100);

    // If deal is closed, trigger a system notification and potential payment due
    if (req.body.stage === 'Closed' && deals[index].stage !== 'Closed') {
      notifications.unshift({
        id: 'n' + Math.floor(Math.random() * 100000),
        userId,
        title: 'Deal Won & Closed! 🎉',
        message: `Deal for ${updatedDeal.propertyName} with ${updatedDeal.customerName} has been Closed! Revenue earned: ₹${updatedDeal.totalDealValue.toLocaleString('en-IN')}`,
        isRead: false,
        type: 'DEAL_CLOSED',
        createdAt: new Date().toISOString()
      });

      // Auto create final installment ledger record
      payments.push({
        id: 'pay_auto_' + Math.floor(Math.random() * 100000),
        agencyId,
        dealId: id,
        customerName: updatedDeal.customerName,
        propertyName: updatedDeal.propertyName,
        amount: updatedDeal.totalDealValue - updatedDeal.bookingAmount,
        status: 'Pending',
        paymentType: 'Final Settlement',
        dueAt: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      });
    }

    deals[index] = updatedDeal;
    res.json(updatedDeal);
  });

  // 7. PAYMENTS LEDGER API
  app.get("/api/payments", (req, res) => {
    const { agencyId } = getTenantContext(req);
    res.json(payments.filter(p => p.agencyId === agencyId));
  });

  app.post("/api/payments", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const body = req.body;

    const newPayment: Payment = {
      id: 'pay_' + Math.floor(Math.random() * 100000),
      agencyId,
      dealId: body.dealId || 'd001',
      customerName: body.customerName || 'Kavitha Reddy',
      propertyName: body.propertyName || 'Imperial Blue Residency',
      amount: Number(body.amount) || 100000,
      status: body.status || 'Pending',
      paymentType: body.paymentType || 'Installment',
      transactionId: body.transactionId || undefined,
      paidAt: body.status === 'Paid' ? new Date().toISOString() : undefined,
      dueAt: body.dueAt || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    payments.push(newPayment);
    res.status(201).json(newPayment);
  });

  // 8. DOCUMENT LOCKER API
  app.get("/api/documents", (req, res) => {
    const { agencyId } = getTenantContext(req);
    res.json(documents.filter(d => d.agencyId === agencyId));
  });

  app.post("/api/documents", (req, res) => {
    const { agencyId, userId } = getTenantContext(req);
    const body = req.body;
    const userObj = users.find(u => u.id === userId);

    const newDoc: Document = {
      id: 'doc_' + Math.floor(Math.random() * 100000),
      agencyId,
      name: body.name || 'Untitled_Document.pdf',
      type: body.type || 'Contract',
      fileUrl: '#',
      size: body.size || 2400000,
      uploadedByUserId: userId,
      uploadedByName: userObj ? `${userObj.firstName} ${userObj.lastName || ''}`.trim() : 'Staff Member',
      customerName: body.customerName || 'General Document',
      propertyName: body.propertyName || 'Global Listing',
      version: 1,
      createdAt: new Date().toISOString()
    };

    documents.push(newDoc);
    res.status(201).json(newDoc);
  });

  app.put("/api/documents/:id", (req, res) => {
    const { agencyId } = getTenantContext(req);
    const { id } = req.params;
    const index = documents.findIndex(d => d.id === id && d.agencyId === agencyId);

    if (index === -1) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }

    documents[index] = {
      ...documents[index],
      ...req.body,
      id,
      agencyId
    };

    res.json(documents[index]);
  });

  // 9. NOTIFICATIONS API
  app.get("/api/notifications", (req, res) => {
    const { userId } = getTenantContext(req);
    // Return all notifications belonging to the user
    res.json(notifications.filter(n => n.userId === userId));
  });

  app.post("/api/notifications/read", (req, res) => {
    const { userId } = getTenantContext(req);
    notifications.forEach(n => {
      if (n.userId === userId) n.isRead = true;
    });
    res.json({ message: "All marked as read" });
  });

  // 10. SYSTEM AUDIT TIMELINE
  app.get("/api/audit-logs", (req, res) => {
    const { agencyId, userRole } = getTenantContext(req);
    if (userRole === 'Super Admin') {
      // Super admin views platform wide logs
      return res.json(auditLogs);
    }
    res.json(auditLogs.filter(l => l.agencyId === agencyId));
  });

  // 11. SUPER ADMIN WORKSPACE CONTROL API
  app.get("/api/superadmin/agencies", (req, res) => {
    res.json(agencies);
  });

  app.put("/api/superadmin/agencies/:id", (req, res) => {
    const { id } = req.params;
    const index = agencies.findIndex(a => a.id === id);
    if (index === -1) return res.status(404).json({ message: "Agency not found." });

    agencies[index] = {
      ...agencies[index],
      ...req.body,
      id // locked
    };
    res.json(agencies[index]);
  });

  app.get("/api/superadmin/system-health", (req, res) => {
    // Generate 30 days history for Recharts visualization
    const history = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dayStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      // Construct realistic wave values with a bit of noise
      const latency = Math.round(35 + Math.sin(i / 2) * 8 + Math.random() * 6);
      const dbConnections = Math.max(2, Math.round(7 + Math.cos(i / 3) * 3 + Math.random() * 2));
      history.push({
        day: dayStr,
        latency,
        dbConnections
      });
    }

    // Return mock metrics for our dashboard
    const health = {
      cpuUsage: 14.5 + Math.random() * 5,
      memoryUsage: 62.1 + Math.random() * 3,
      diskUsage: 38.4,
      activeSessions: users.length + 15,
      dbPoolConnections: 8 + Math.floor(Math.random() * 4),
      apiResponseTime: 42 + Math.floor(Math.random() * 10),
      history
    };
    res.json(health);
  });

  // ==========================================
  // SPA / ASSETS SERVER MANAGEMENT
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
