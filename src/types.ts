// PropertyPilot Shared TypeScript Definitions

export type Role = 'Super Admin' | 'Agency Admin' | 'Sales Manager' | 'Real Estate Agent' | 'Customer';

export interface TenantAgency {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  status: 'Active' | 'Suspended' | 'Trial_Expired';
  currency: string;
}

export interface User {
  id: string;
  agencyId: string;
  email: string;
  firstName: string;
  lastName?: string;
  role: Role;
  phone?: string;
  status: 'Pending' | 'Active' | 'Suspended';
  emailVerified: boolean;
}

export type PropertyType = 'Apartment' | 'Villa' | 'Plot' | 'Farm Land' | 'Commercial Building' | 'Office Space' | 'Warehouse';

export type PropertyStatus = 'Available' | 'Reserved' | 'Sold' | 'Under Construction';

export interface Property {
  id: string;
  agencyId: string;
  name: string;
  code: string;
  type: PropertyType;
  price: number;
  address: string;
  city: string;
  state: string;
  pincode: string;
  areaSize: number; // Sq Ft
  bedrooms: number;
  bathrooms: number;
  parking: number;
  amenities: string[];
  description: string;
  images: string[];
  status: PropertyStatus;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  createdAt: string;
}

export type LeadSource = 'Website' | 'Facebook' | 'Instagram' | 'Google Ads' | 'WhatsApp' | 'Referral' | 'Walk-In';

export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Site Visit Scheduled' | 'Negotiation' | 'Won' | 'Lost';

export interface Lead {
  id: string;
  agencyId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  source: LeadSource;
  stage: LeadStage;
  score: number; // 0 - 100
  estimatedValue: number;
  assignedToUserId?: string;
  assignedToName?: string;
  notes: string[];
  activities: Activity[];
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'note' | 'stage_change' | 'site_visit' | 'payment' | 'email' | 'call';
  title: string;
  details?: string;
  timestamp: string;
  user: string;
}

export interface AlertPreference {
  minPrice: number;
  maxPrice: number;
  propertyType: string; // 'All' or PropertyType
  minAreaSize: number;
  isActive: boolean;
}

export interface Customer {
  id: string;
  agencyId: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  notes?: string;
  interestedPropertyIds: string[];
  visitHistoryIds: string[];
  purchaseHistoryIds: string[];
  alertPreference?: AlertPreference;
  createdAt: string;
}

export type SiteVisitStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled';

export interface SiteVisit {
  id: string;
  agencyId: string;
  leadId?: string;
  propertyId: string;
  propertyName: string;
  customerId: string;
  customerName: string;
  scheduledAt: string;
  assignedToAgentId?: string;
  assignedToAgentName?: string;
  gpsLocation?: string; // "Lat, Lng"
  status: SiteVisitStatus;
  notes?: string;
  feedback?: string;
}

export type DealStage = 'Lead' | 'Qualified' | 'Site Visit' | 'Negotiation' | 'Documentation' | 'Payment' | 'Closed';

export interface Deal {
  id: string;
  agencyId: string;
  leadId: string;
  customerName: string;
  propertyId: string;
  propertyName: string;
  propertyPrice: number;
  stage: DealStage;
  bookingAmount: number;
  totalDealValue: number;
  commissionRate: number; // %
  commissionEarned: number;
  estimatedClosureDate: string;
  createdAt: string;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Partial' | 'Overdue';
export type PaymentType = 'Booking Amount' | 'Advance Payment' | 'Installment' | 'Final Settlement';

export interface Payment {
  id: string;
  agencyId: string;
  dealId: string;
  customerName: string;
  propertyName: string;
  amount: number;
  status: PaymentStatus;
  paymentType: PaymentType;
  transactionId?: string;
  paidAt?: string;
  dueAt: string;
  createdAt: string;
}

export interface Document {
  id: string;
  agencyId: string;
  name: string;
  type: 'Sale Agreement' | 'Property Document' | 'Customer KYC' | 'Receipt' | 'Contract';
  fileUrl: string;
  size: number; // in bytes
  uploadedByUserId?: string;
  uploadedByName?: string;
  customerId?: string;
  customerName?: string;
  propertyId?: string;
  propertyName?: string;
  version: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  type: 'LEAD_ASSIGNED' | 'SITE_VISIT' | 'FOLLOW_UP' | 'PAYMENT_DUE' | 'DEAL_CLOSED' | 'SYSTEM';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  agencyId?: string;
  userId?: string;
  userName?: string;
  action: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

export interface SystemHealth {
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeSessions: number;
  dbPoolConnections: number;
  apiResponseTime: number; // ms
}
