import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, PhoneCall, CalendarDays, Kanban as KanbanIcon, 
  Receipt, FolderOpen, BarChart3, Settings, ShieldAlert, 
  LayoutDashboard, LogOut, Landmark, HardDrive, BellRing,
  MapPin, HelpCircle, User as UserIcon, Crown, Activity,
  Search, Filter, Plus, ArrowUpRight, TrendingUp, DollarSign,
  Briefcase, CheckCircle, Clock, AlertCircle, Trash2, Calendar,
  Edit2, FileText, Download, ShieldCheck, Mail, Key, Sparkles,
  RefreshCw, Check, ArrowRight, UserPlus, Info, Phone, BadgeHelp, Eye, RotateCw
} from 'lucide-react';
import { 
  Property, Lead, Customer, SiteVisit, Deal, 
  Payment, Document, Notification, AuditLog, 
  TenantAgency, User, Role, SystemHealth, DealStage,
  PropertyType, PropertyStatus, LeadSource, LeadStage,
  PaymentStatus, PaymentType
} from './types';
import RoleSelectorHUD from './components/RoleSelectorHUD';
import Sidebar from './components/Sidebar';
import LeafletMap from './components/LeafletMap';
import KanbanBoard from './components/KanbanBoard';
import { DocPreviewModal } from './components/DocPreviewModal';
import { CustomerAlertModal } from './components/CustomerAlertModal';
import { SiteVisitCalendar } from './components/SiteVisitCalendar';
import { CommissionCalculator } from './components/CommissionCalculator';
import VirtualTourViewer from './components/VirtualTourViewer';

export default function App() {
  // ==========================================
  // CRM STATE MACHINE (Tenant Contexts)
  // ==========================================
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [authStep, setAuthStep] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  
  // Active Tenant & Role selectors (Synced with simulation HUD)
  const [currentRole, setCurrentRole] = useState<Role>('Agency Admin');
  const [currentAgency, setCurrentAgency] = useState<TenantAgency>({
    id: 'a001',
    name: 'Aero Heights Realtors',
    slug: 'aero-heights',
    logoUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200&auto=format&fit=crop',
    plan: 'Enterprise',
    status: 'Active',
    currency: 'INR'
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Core CRM Datasets
  const [agencies, setAgencies] = useState<TenantAgency[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);

  // Search, Filter & Input states
  const [propertySearch, setPropertySearch] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<string>('All');
  const [propertyStatusFilter, setPropertyStatusFilter] = useState<string>('All');
  const [leadStageFilter, setLeadStageFilter] = useState<string>('All');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  
  // Selected Property for Map Zoom
  const [selectedMapProperty, setSelectedMapProperty] = useState<Property | null>(null);

  // New states for real-time document preview, customer alerts, site visits calendar, and commission calculator
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<Document | null>(null);
  const [selectedAlertCustomer, setSelectedAlertCustomer] = useState<Customer | null>(null);
  const [visitViewMode, setVisitViewMode] = useState<'ledger' | 'calendar'>('calendar');
  const [agentPerformanceTab, setAgentPerformanceTab] = useState<'leaderboard' | 'calculator'>('leaderboard');
  const [isVirtualTourActive, setIsVirtualTourActive] = useState(false);
  const [showActivityFeed, setShowActivityFeed] = useState(true);

  // Forms Toggle/Modals
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [showAddLead, setShowAddLead] = useState(false);
  const [showScheduleVisit, setShowScheduleVisit] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showUploadDoc, setShowUploadDoc] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<string | null>(null);
  
  // Custom form inputs
  const [propForm, setPropForm] = useState({
    name: '', code: '', type: 'Apartment' as PropertyType, price: '', 
    address: '', city: 'Mumbai', state: 'Maharashtra', pincode: '',
    areaSize: '', bedrooms: '2', bathrooms: '2', parking: '1',
    description: '', ownerName: '', ownerPhone: '', ownerEmail: '', amenities: [] as string[]
  });

  const [leadForm, setLeadForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '',
    source: 'Website' as LeadSource, stage: 'New' as LeadStage, estimatedValue: '', notes: ''
  });

  const [visitForm, setVisitForm] = useState({
    leadId: '', propertyId: '', customerId: '', scheduledAt: '', notes: ''
  });

  const [paymentForm, setPaymentForm] = useState({
    dealId: '', amount: '', paymentType: 'Installment' as PaymentType, dueAt: ''
  });

  const [docForm, setDocForm] = useState({
    name: '', type: 'Contract' as any, customerName: '', propertyName: ''
  });

  const [feedbackInput, setFeedbackInput] = useState('');

  // Simulation controls state
  const [allAgenciesList, setAllAgenciesList] = useState<TenantAgency[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // ==========================================
  // DATA INTERACTORS & BACKEND SYNCERS
  // ==========================================

  // Automatically switch tab context when switching roles (RBAC safeguard)
  useEffect(() => {
    if (currentRole === 'Super Admin') {
      setActiveTab('sa-dashboard');
    } else if (currentRole === 'Customer') {
      setActiveTab('customer-listings');
    } else {
      setActiveTab('dashboard');
    }
    fetchTenantData();
  }, [currentRole, currentAgency.id]);

  // Sync state with local REST API
  const fetchTenantData = async () => {
    setIsSyncing(true);
    const headers = {
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole,
      'x-user-id': currentRole === 'Super Admin' ? 'u000' : 'u001'
    };

    try {
      // 1. Fetch properties
      const propsRes = await fetch('/api/properties', { headers });
      if (propsRes.ok) {
        const data = await propsRes.json();
        setProperties(data);
        if (data.length > 0) setSelectedMapProperty(data[0]);
      }

      // 2. Fetch leads
      const leadsRes = await fetch('/api/leads', { headers });
      if (leadsRes.ok) setLeads(await leadsRes.json());

      // 3. Fetch customers
      const custRes = await fetch('/api/customers', { headers });
      if (custRes.ok) setCustomers(await custRes.json());

      // 4. Fetch site visits
      const visitsRes = await fetch('/api/site-visits', { headers });
      if (visitsRes.ok) setSiteVisits(await visitsRes.json());

      // 5. Fetch deals
      const dealsRes = await fetch('/api/deals', { headers });
      if (dealsRes.ok) setDeals(await dealsRes.json());

      // 6. Fetch payments
      const payRes = await fetch('/api/payments', { headers });
      if (payRes.ok) setPayments(await payRes.json());

      // 7. Fetch documents
      const docsRes = await fetch('/api/documents', { headers });
      if (docsRes.ok) setDocuments(await docsRes.json());

      // 8. Fetch notifications
      const notifRes = await fetch('/api/notifications', { headers });
      if (notifRes.ok) setNotifications(await notifRes.json());

      // 9. Fetch audit logs
      const logsRes = await fetch('/api/audit-logs', { headers });
      if (logsRes.ok) setAuditLogs(await logsRes.json());

      // 10. Fetch all agencies (for Super Admin dashboard controls)
      const agenciesRes = await fetch('/api/superadmin/agencies', { headers });
      if (agenciesRes.ok) {
        const ags = await agenciesRes.json();
        setAllAgenciesList(ags);
        setAgencies(ags);
      }

      // 11. Fetch system health metrics
      const healthRes = await fetch('/api/superadmin/system-health', { headers });
      if (healthRes.ok) setSystemHealth(await healthRes.json());

    } catch (err) {
      console.warn("Rest API offline or compiling, utilizing high-fidelity mock fallback state.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Helper to re-query databases after inserts/mutations
  const handleMutationComplete = () => {
    fetchTenantData();
  };

  // ==========================================
  // MUTATION HANDLERS
  // ==========================================

  // 1. ADD PROPERTY
  const handleAddPropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers,
        body: JSON.stringify(propForm)
      });
      if (res.ok) {
        setShowAddProperty(false);
        // Clear form
        setPropForm({
          name: '', code: '', type: 'Apartment', price: '', 
          address: '', city: 'Mumbai', state: 'Maharashtra', pincode: '',
          areaSize: '', bedrooms: '2', bathrooms: '2', parking: '1',
          description: '', ownerName: '', ownerPhone: '', ownerEmail: '', amenities: []
        });
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 2. ADD LEAD
  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers,
        body: JSON.stringify(leadForm)
      });
      if (res.ok) {
        setShowAddLead(false);
        setLeadForm({
          customerName: '', customerEmail: '', customerPhone: '',
          source: 'Website', stage: 'New', estimatedValue: '', notes: ''
        });
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. UPDATE LEAD STAGE
  const handleUpdateLeadStage = async (leadId: string, nextStage: LeadStage) => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ stage: nextStage })
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // BULK LEAD ACTIONS
  const handleBulkAssignAgent = async (agentId: string, agentName: string) => {
    if (selectedLeadIds.length === 0) return;
    try {
      const res = await fetch(`/api/leads/bulk/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-agency-id': currentAgency.id,
          'x-user-role': currentRole
        },
        body: JSON.stringify({
          leadIds: selectedLeadIds,
          agentId,
          agentName
        })
      });
      if (res.ok) {
        setSelectedLeadIds([]);
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkStageChange = async (stage: LeadStage) => {
    if (selectedLeadIds.length === 0) return;
    try {
      const res = await fetch(`/api/leads/bulk/stage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-agency-id': currentAgency.id,
          'x-user-role': currentRole
        },
        body: JSON.stringify({
          leadIds: selectedLeadIds,
          stage
        })
      });
      if (res.ok) {
        setSelectedLeadIds([]);
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedLeadIds.length} leads in a bulk operation?`)) return;
    try {
      const res = await fetch(`/api/leads/bulk/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-agency-id': currentAgency.id,
          'x-user-role': currentRole
        },
        body: JSON.stringify({
          leadIds: selectedLeadIds
        })
      });
      if (res.ok) {
        setSelectedLeadIds([]);
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. KANBAN DEAL UPDATE
  const handleUpdateDealStage = async (dealId: string, nextStage: DealStage) => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ stage: nextStage })
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. SCHEDULE SITE VISIT
  const handleScheduleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch('/api/site-visits', {
        method: 'POST',
        headers,
        body: JSON.stringify(visitForm)
      });
      if (res.ok) {
        setShowScheduleVisit(false);
        setVisitForm({ leadId: '', propertyId: '', customerId: '', scheduledAt: '', notes: '' });
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. RECORD PAYMENT
  const handleAddPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...paymentForm,
          status: 'Paid',
          transactionId: 'TXN-' + Math.floor(100000000 + Math.random() * 900000000)
        })
      });
      if (res.ok) {
        setShowAddPayment(false);
        setPaymentForm({ dealId: '', amount: '', paymentType: 'Installment', dueAt: '' });
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 7. UPLOAD DOCUMENT
  const handleUploadDocSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers,
        body: JSON.stringify(docForm)
      });
      if (res.ok) {
        setShowUploadDoc(false);
        setDocForm({ name: '', type: 'Contract', customerName: '', propertyName: '' });
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8. WRITE SITE VISIT FEEDBACK
  const handleSaveFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showFeedbackModal) return;

    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch(`/api/site-visits/${showFeedbackModal}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ feedback: feedbackInput, status: 'Completed' })
      });
      if (res.ok) {
        setShowFeedbackModal(null);
        setFeedbackInput('');
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ELECTRONICALLY SIGN DOCUMENT
  const handleSignDocument = async (docId: string, signerName: string) => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };
    const doc = documents.find(d => d.id === docId);
    if (!doc) return;

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          version: doc.version + 1,
          uploadedByName: signerName,
          name: doc.name.endsWith('_Signed.pdf') ? doc.name : doc.name.replace('.pdf', '_Signed.pdf')
        })
      });
      if (res.ok) {
        const updatedDoc = await res.json();
        setSelectedPreviewDoc(updatedDoc);
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // SAVE CUSTOMER ALERT PREFERENCES
  const handleSaveAlerts = async (customerId: string, pref: any) => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };
    try {
      const res = await fetch(`/api/customers/${customerId}/alerts`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(pref)
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // RESCHEDULE SITE VISIT (DRAG AND DROP)
  const handleRescheduleVisit = async (visitId: string, targetDateStr: string) => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };
    try {
      const res = await fetch(`/api/site-visits/${visitId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          scheduledAt: targetDateStr,
          status: 'Rescheduled'
        })
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 9. SUPER ADMIN WORKSPACE WORKFLOWS (PLAN EDIT)
  const handleUpdateSubscriptionTier = async (agencyId: string, newPlan: 'Starter' | 'Growth' | 'Enterprise') => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch(`/api/superadmin/agencies/${agencyId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ plan: newPlan })
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSubscriptionStatus = async (agencyId: string, newStatus: 'Active' | 'Suspended') => {
    const headers = {
      'Content-Type': 'application/json',
      'x-agency-id': currentAgency.id,
      'x-user-role': currentRole
    };

    try {
      const res = await fetch(`/api/superadmin/agencies/${agencyId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        handleMutationComplete();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 10. REAL-TIME EXPORTER FOR CSV
  const handleExportDataAsCSV = (datasetName: 'leads' | 'properties' | 'payments' | 'audit') => {
    let headersArr: string[] = [];
    let rowsArr: string[][] = [];

    if (datasetName === 'leads') {
      headersArr = ['LeadID', 'Customer', 'Email', 'Source', 'Stage', 'Value', 'Score'];
      rowsArr = leads.map(l => [l.id, l.customerName, l.customerEmail, l.source, l.stage, l.estimatedValue.toString(), l.score.toString()]);
    } else if (datasetName === 'properties') {
      headersArr = ['PropertyCode', 'Name', 'Type', 'Price', 'City', 'AreaSize', 'Status'];
      rowsArr = properties.map(p => [p.code, p.name, p.type, p.price.toString(), p.city, p.areaSize.toString(), p.status]);
    } else if (datasetName === 'payments') {
      headersArr = ['PaymentID', 'Customer', 'Project', 'Amount', 'Status', 'Type', 'DueAt'];
      rowsArr = payments.map(p => [p.id, p.customerName, p.propertyName, p.amount.toString(), p.status, p.paymentType, p.dueAt]);
    } else {
      headersArr = ['LogID', 'User', 'Action', 'Details', 'IP', 'Timestamp'];
      rowsArr = auditLogs.map(a => [a.id, a.userName || 'System', a.action, a.details, a.ipAddress, a.createdAt]);
    }

    // Generate CSV String
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headersArr.join(','), ...rowsArr.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PropertyPilot_${datasetName}_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Demo user trigger to swap tenant agency manually
  const handleAgencySwap = (agencyId: string) => {
    const targetAgency = allAgenciesList.find(a => a.id === agencyId);
    if (targetAgency) {
      setCurrentAgency(targetAgency);
    }
  };

  // Real-time Aggregated Activity Logs
  const getAggregatedActivities = () => {
    const list: Array<{ id: string; type: 'audit' | 'system' | 'lead'; title: string; details: string; timestamp: string; user: string }> = [];
    
    // 1. Audit logs
    auditLogs.forEach(log => {
      list.push({
        id: 'log-' + log.id,
        type: 'audit',
        title: log.action,
        details: log.details,
        timestamp: log.createdAt,
        user: log.userName || 'System'
      });
    });

    // 2. Notifications (system/matching alerts)
    notifications.forEach(n => {
      list.push({
        id: 'notif-' + n.id,
        type: 'system',
        title: n.title,
        details: n.message,
        timestamp: n.createdAt,
        user: 'System'
      });
    });

    // 3. Lead state changes / activities
    leads.forEach(l => {
      if (Array.isArray(l.activities)) {
        l.activities.forEach(act => {
          list.push({
            id: 'lead-act-' + act.id,
            type: 'lead',
            title: act.title,
            details: `${l.customerName}: ${act.details}`,
            timestamp: act.timestamp,
            user: act.user || 'System'
          });
        });
      }
    });

    // Sort by timestamp descending
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 30);
  };

  // Indian Currency Formatting
  const formatINR = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // ==========================================
  // DEMO SIMULATED INITIAL WORKSPACE SEEDS
  // ==========================================
  useEffect(() => {
    fetchTenantData();
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0d16] font-sans">
      {/* Dynamic Workspace HUD Controller (Simulation purpose) */}
      <RoleSelectorHUD
        currentRole={currentRole}
        onRoleChange={(role) => setCurrentRole(role)}
        currentAgency={currentAgency}
        onAgencyChange={(agencyId) => handleAgencySwap(agencyId)}
        agencies={allAgenciesList.length > 0 ? allAgenciesList : [currentAgency]}
      />

      {/* Main navigation sidebar */}
      <Sidebar
        currentRole={currentRole}
        currentAgency={currentAgency}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={() => setIsAuthenticated(false)}
        notificationsCount={notifications.filter(n => !n.isRead).length}
      />

      {/* APP WORKSPACE MAIN FRAME */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 bg-[#0d1321]/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest px-2.5 py-1 bg-cyan-950 text-cyan-400 border border-cyan-500/20 rounded-full flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Live Sandbox Database
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Sync spinner */}
            {isSyncing && (
              <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
            )}

            {/* Profile summary badge */}
            <div className="flex items-center gap-2.5 pl-4 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 flex items-center justify-center font-bold text-black text-xs font-mono">
                {currentRole.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold text-slate-200">
                  {currentRole === 'Super Admin' ? 'Vikram Rathore' : 'Ananya Sharma'}
                </p>
                <p className="text-[9px] text-slate-400 font-mono">
                  Tenant-Slug: {currentAgency.slug}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE PANELS ROUTER */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ==========================================
              1. SAAS SUPER ADMIN ANALYTICS PORTAL
              ========================================== */}
          {activeTab === 'sa-dashboard' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                    <Landmark className="w-5.5 h-5.5 text-cyan-400" /> Platform Super Admin Controls
                  </h2>
                  <p className="text-xs text-slate-400">Comprehensive overview of system tenants, subscriptions, and database integrity</p>
                </div>
              </div>

              {/* Multi-tenant Metrics overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl glass-card flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Active Tenants (Agencies)</p>
                    <h3 className="text-2xl font-bold text-white mt-1 font-display">{agencies.length}</h3>
                    <p className="text-[10px] text-emerald-400 font-semibold mt-1">100% System Uptime</p>
                  </div>
                  <Building2 className="w-8 h-8 text-cyan-400/20" />
                </div>
                <div className="p-5 rounded-2xl glass-card flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Enterprise Subscription</p>
                    <h3 className="text-2xl font-bold text-cyan-400 mt-1 font-display">
                      {agencies.filter(a => a.plan === 'Enterprise').length}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1">Tied to custom SLAs</p>
                  </div>
                  <Crown className="w-8 h-8 text-cyan-400/20" />
                </div>
                <div className="p-5 rounded-2xl glass-card flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Registered CRM Users</p>
                    <h3 className="text-2xl font-bold text-white mt-1 font-display">8</h3>
                    <p className="text-[10px] text-cyan-400 font-semibold mt-1">+2 Signups this week</p>
                  </div>
                  <Users className="w-8 h-8 text-cyan-400/20" />
                </div>
                <div className="p-5 rounded-2xl glass-card flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Estimated Platform MRR</p>
                    <h3 className="text-2xl font-bold text-emerald-400 mt-1 font-display">₹5,40,000</h3>
                    <p className="text-[10px] text-slate-500 mt-1">Vercel & Supabase hosted</p>
                  </div>
                  <Receipt className="w-8 h-8 text-cyan-400/20" />
                </div>
              </div>

              {/* Subscriptions Management & Health */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Tenants subscription list */}
                <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                    <h3 className="text-xs font-mono text-slate-400 tracking-wider uppercase font-bold">
                      Tenant Agency Workspace Subscriptions
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {agencies.map((agency) => (
                      <div key={agency.id} className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={agency.logoUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200&auto=format&fit=crop"}
                            alt="Agency logo"
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-slate-800"
                          />
                          <div>
                            <p className="text-xs font-semibold text-slate-100">{agency.name}</p>
                            <p className="text-[9px] font-mono text-slate-400">ID: {agency.id} | Slug: {agency.slug}</p>
                          </div>
                        </div>

                        {/* Subscription toggles */}
                        <div className="flex items-center gap-2.5">
                          <div>
                            <select
                              value={agency.plan}
                              onChange={(e) => handleUpdateSubscriptionTier(agency.id, e.target.value as any)}
                              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 font-mono"
                            >
                              <option value="Starter">Starter</option>
                              <option value="Growth">Growth</option>
                              <option value="Enterprise">Enterprise</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleUpdateSubscriptionStatus(agency.id, agency.status === 'Active' ? 'Suspended' : 'Active')}
                              className={`px-2 py-1 rounded text-[10px] font-mono font-bold border transition ${
                                agency.status === 'Active'
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20 hover:bg-emerald-900/35'
                                  : 'bg-red-950/40 text-red-400 border-red-500/20 hover:bg-red-900/35'
                              }`}
                            >
                              {agency.status === 'Active' ? 'Active' : 'Suspended'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* System Health Status Indicator */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                  <h3 className="text-xs font-mono text-slate-400 tracking-wider uppercase font-bold flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-cyan-400 animate-pulse" /> Platform Health Metrics
                  </h3>

                  {systemHealth ? (
                    <div className="space-y-3.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                          <span>API INGRESS LATENCY</span>
                          <span className="text-cyan-400 font-bold">{systemHealth.apiResponseTime} ms</span>
                        </div>
                        <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${systemHealth.apiResponseTime}%` }}></div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                          <span>CPU LOAD SHARDS</span>
                          <span className="text-white font-bold">{systemHealth.cpuUsage.toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${systemHealth.cpuUsage}%` }}></div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                          <span>CONTAINER MEMORY ALLOC</span>
                          <span className="text-white font-bold">{systemHealth.memoryUsage.toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${systemHealth.memoryUsage}%` }}></div>
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-slate-850 grid grid-cols-2 gap-2 text-center">
                        <div className="p-2 rounded bg-slate-950/60 border border-slate-850">
                          <p className="text-[10px] font-mono text-slate-400">ACTIVE LOGS</p>
                          <p className="text-sm font-semibold text-white mt-1">{auditLogs.length}</p>
                        </div>
                        <div className="p-2 rounded bg-slate-950/60 border border-slate-850">
                          <p className="text-[10px] font-mono text-slate-400">DB POOL</p>
                          <p className="text-sm font-semibold text-white mt-1">{systemHealth.dbPoolConnections}/20</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-32 flex items-center justify-center text-slate-600 text-xs">
                      Initializing monitor probes...
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              2. REAL ESTATE AGENCY WORKSPACE DASHBOARD
              ========================================== */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col lg:flex-row gap-6 animate-slideup h-full min-h-0 overflow-hidden">
              {/* Left Column: Stats and Charts */}
              <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
              {/* Dynamic Welcome Message */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-display font-bold text-white">
                    Hello, Ananya Sharma! 👋
                  </h2>
                  <p className="text-xs text-slate-400">
                    Welcome back to <span className="font-semibold text-slate-200">{currentAgency.name}</span> portal dashboard.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowActivityFeed(!showActivityFeed)}
                    className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      showActivityFeed
                        ? 'bg-slate-900 border-cyan-500/20 text-cyan-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    {showActivityFeed ? 'Hide Feed' : 'Show Live Feed'}
                  </button>
                  <button
                    onClick={() => setShowAddProperty(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/30 text-xs font-semibold transition cursor-pointer"
                  >
                    + Add Listing
                  </button>
                  <button
                    onClick={() => setShowAddLead(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-bold transition shadow-md shadow-cyan-500/10 cursor-pointer"
                  >
                    + Add Lead
                  </button>
                </div>
              </div>

              {/* Main SaaS Dashboard Key-Value Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-4.5 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-850">
                  <p className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
                    Total Listings
                  </p>
                  <h3 className="text-2xl font-display font-bold text-white mt-1.5">{properties.length}</h3>
                  <p className="text-[10px] text-cyan-400 font-semibold mt-1">
                    {properties.filter(p => p.status === 'Available').length} Active listings
                  </p>
                </div>

                <div className="p-4.5 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-850">
                  <p className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
                    Active Leads
                  </p>
                  <h3 className="text-2xl font-display font-bold text-white mt-1.5">{leads.length}</h3>
                  <p className="text-[10px] text-cyan-400 font-semibold mt-1">
                    {leads.filter(l => l.score >= 80).length} High score inquiries
                  </p>
                </div>

                <div className="p-4.5 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-850">
                  <p className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
                    Customers
                  </p>
                  <h3 className="text-2xl font-display font-bold text-white mt-1.5">{customers.length}</h3>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-1">
                    {customers.filter(c => c.status === 'Active').length} Active profiles
                  </p>
                </div>

                <div className="p-4.5 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-850">
                  <p className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
                    Site Visits Today
                  </p>
                  <h3 className="text-2xl font-display font-bold text-white mt-1.5">{siteVisits.length}</h3>
                  <p className="text-[10px] text-cyan-400 font-semibold mt-1">
                    {siteVisits.filter(s => s.status === 'Scheduled').length} Scheduled tours
                  </p>
                </div>

                <div className="p-4.5 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-850">
                  <p className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
                    Est. MRR Revenue
                  </p>
                  <h3 className="text-2xl font-display font-bold text-emerald-400 mt-1.5">
                    {formatINR(deals.reduce((sum, d) => sum + d.totalDealValue, 0) / 100)}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">From billing agreements</p>
                </div>
              </div>

              {/* Dynamic Interactive SVG Charts Section (CRM funnels, agents, categories) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Lead Funnel Stage Distribution Chart */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                      Leads Pipeline Funnel Conversion
                    </h3>
                    <p className="text-[10px] text-slate-500">Distribution of leads across CRM stages</p>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    {['New', 'Contacted', 'Qualified', 'Site Visit Scheduled', 'Negotiation', 'Won'].map((stage) => {
                      const count = leads.filter(l => l.stage === stage || (stage === 'Won' && l.stage === 'Won')).length;
                      const maxCount = Math.max(...['New', 'Contacted', 'Qualified', 'Site Visit Scheduled', 'Negotiation', 'Won'].map(s => leads.filter(l => l.stage === s).length), 1);
                      const pct = (count / maxCount) * 100;

                      return (
                        <div key={stage} className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-300">
                            <span>{stage}</span>
                            <span>{count} lead{count !== 1 ? 's' : ''}</span>
                          </div>
                          <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 rounded-full transition-all duration-500" 
                              style={{ width: `${pct || 4}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Top Performing Agents Leaderboard & Calculator */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                        Sales Agent Performance
                      </h3>
                      <p className="text-[10px] text-slate-500">Sales conversions & commission tracking</p>
                    </div>
                    {/* Tiny toggle */}
                    <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-850">
                      <button
                        onClick={() => setAgentPerformanceTab('leaderboard')}
                        className={`px-2 py-1 rounded text-[9px] font-bold tracking-tight transition ${
                          agentPerformanceTab === 'leaderboard'
                            ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/10'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Leaderboard
                      </button>
                      <button
                        onClick={() => setAgentPerformanceTab('calculator')}
                        className={`px-2 py-1 rounded text-[9px] font-bold tracking-tight transition ${
                          agentPerformanceTab === 'calculator'
                            ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/10'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Calculator
                      </button>
                    </div>
                  </div>

                  {agentPerformanceTab === 'leaderboard' ? (
                    <div className="space-y-3.5">
                      {[
                        { name: 'Rahul Verma', role: 'Senior Consultant', sales: '₹1.53 Cr', score: '92', color: 'cyan' },
                        { name: 'Priya Patel', role: 'Builder Sales Specialist', sales: '₹68.0L', score: '85', color: 'emerald' },
                        { name: 'Neha Nair', role: 'Broker Lead Manager', sales: '₹0.00', score: '74', color: 'slate' }
                      ].map((ag, idx) => (
                        <div key={ag.name} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-900 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 text-[10px] flex items-center justify-center text-cyan-400 font-bold font-mono">
                              #{idx + 1}
                            </span>
                            <div>
                              <p className="font-semibold text-slate-100">{ag.name}</p>
                              <p className="text-[9px] text-slate-500">{ag.role}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-white font-mono">{ag.sales}</p>
                            <p className="text-[9px] text-cyan-400 font-semibold font-mono">Score: {ag.score}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <CommissionCalculator />
                  )}
                </div>

                {/* 3. Property Category distribution */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                      Property Listing Distribution
                    </h3>
                    <p className="text-[10px] text-slate-500">Category counts of listed assets</p>
                  </div>

                  <div className="h-44 flex items-center justify-center relative">
                    {/* SVG mini donut chart rendering */}
                    <svg className="w-36 h-36" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="3" />
                      {/* Segment 1: Apartment */}
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#06b6d4" strokeWidth="3" strokeDasharray="45 100" strokeDashoffset="25" />
                      {/* Segment 2: Villa */}
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="3" strokeDasharray="25 100" strokeDashoffset="80" />
                      {/* Segment 3: Commercial */}
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="3" strokeDasharray="30 100" strokeDashoffset="5" />
                    </svg>

                    <div className="absolute text-center">
                      <p className="text-lg font-bold text-white">{properties.length}</p>
                      <p className="text-[8px] text-slate-500 font-mono tracking-widest font-bold">TOTAL ASSETS</p>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono text-slate-400">
                    <div className="p-1 rounded bg-slate-950/40 border border-slate-900">
                      <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 mr-1"></span>
                      Apt: 45%
                    </div>
                    <div className="p-1 rounded bg-slate-950/40 border border-slate-900">
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 mr-1"></span>
                      Villa: 25%
                    </div>
                    <div className="p-1 rounded bg-slate-950/40 border border-slate-900">
                      <span className="inline-block w-2 h-2 rounded-full bg-amber-400 mr-1"></span>
                      Comm: 30%
                    </div>
                  </div>
                </div>
              </div>

              </div>

              {/* Real-time Activity Logs Side Panel */}
              {showActivityFeed && (
                <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-slate-800 bg-[#0d1321]/30 p-5 flex flex-col h-[calc(100vh-140px)] select-none">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                      </span>
                      <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                        Live Activity Logs
                      </h3>
                    </div>
                    <button 
                      onClick={() => setShowActivityFeed(false)}
                      className="text-[10px] text-slate-500 hover:text-slate-300 font-mono cursor-pointer"
                    >
                      Hide Feed
                    </button>
                  </div>

                  {/* Scrolled list of activities */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                    {getAggregatedActivities().length === 0 ? (
                      <p className="text-[11px] text-slate-500 font-mono text-center pt-8">No system actions registered yet.</p>
                    ) : (
                      getAggregatedActivities().map((act) => {
                        return (
                          <div key={act.id} className="p-3 rounded-xl bg-slate-950/40 border border-slate-900 space-y-1.5 hover:border-slate-800 transition">
                            <div className="flex items-center justify-between text-[9px] font-mono">
                              <span className={`px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                                act.type === 'audit' ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-900/30' :
                                act.type === 'system' ? 'bg-amber-950/60 text-amber-400 border border-amber-900/30' :
                                'bg-cyan-950/60 text-cyan-400 border border-cyan-900/30'
                              }`}>
                                {act.type === 'audit' ? 'Team' : act.type === 'system' ? 'Alert' : 'Lead'}
                              </span>
                              <span className="text-slate-500">
                                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <h4 className="text-xs font-semibold text-slate-200 line-clamp-1">{act.title}</h4>
                            <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{act.details}</p>
                            <p className="text-[8px] text-slate-500 font-mono">By: {act.user}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              3. PROPERTY PORTFOLIO MODULE
              ========================================== */}
          {activeTab === 'properties' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Property Portfolio List</h2>
                  <p className="text-xs text-slate-400">Search and filter through properties under active tenant workspace</p>
                </div>
                <button
                  onClick={() => setShowAddProperty(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Add New Property
                </button>
              </div>

              {/* Advanced search filter bar */}
              <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl bg-slate-900/30 border border-slate-800 text-xs">
                <div className="flex-1 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                  <Search className="w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by name, address, code, owner..."
                    value={propertySearch}
                    onChange={(e) => setPropertySearch(e.target.value)}
                    className="bg-transparent border-none text-white focus:outline-none w-full"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Type:</span>
                  <select
                    value={propertyTypeFilter}
                    onChange={(e) => setPropertyTypeFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300"
                  >
                    <option value="All">All Types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                    <option value="Farm Land">Farm Land</option>
                    <option value="Commercial Building">Commercial Building</option>
                    <option value="Office Space">Office Space</option>
                    <option value="Warehouse">Warehouse</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Status:</span>
                  <select
                    value={propertyStatusFilter}
                    onChange={(e) => setPropertyStatusFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                    <option value="Under Construction">Under Construction</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
                  <button
                    onClick={() => setIsVirtualTourActive(!isVirtualTourActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                      isVirtualTourActive
                        ? 'bg-cyan-950 border-cyan-500/30 text-cyan-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: isVirtualTourActive ? '4s' : '0s' }} />
                    360° Virtual Tours {isVirtualTourActive ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Two Column Layout: Map on top, Grid Below */}
              <div className="grid grid-cols-1 gap-6">
                
                {/* 1. Leaflet Interactive Map View */}
                <div>
                  <p className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest mb-2">
                    Leaflet Map / Geographical Marker pins
                  </p>
                  <LeafletMap
                    properties={properties}
                    selectedProperty={selectedMapProperty}
                    onSelectProperty={(prop) => setSelectedMapProperty(prop)}
                  />
                </div>

                {/* 2. Listings Grid */}
                <div className="space-y-4">
                  <p className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest">
                    Available Listings ({properties.length})
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {properties
                      .filter(p => {
                        const matchQuery = p.name.toLowerCase().includes(propertySearch.toLowerCase()) || 
                                           p.code.toLowerCase().includes(propertySearch.toLowerCase()) ||
                                           p.address.toLowerCase().includes(propertySearch.toLowerCase()) ||
                                           p.ownerName.toLowerCase().includes(propertySearch.toLowerCase());
                        const matchType = propertyTypeFilter === 'All' || p.type === propertyTypeFilter;
                        const matchStatus = propertyStatusFilter === 'All' || p.status === propertyStatusFilter;
                        return matchQuery && matchType && matchStatus;
                      })
                      .map((prop) => (
                        <div
                          key={prop.id}
                          onClick={() => setSelectedMapProperty(prop)}
                          className={`rounded-2xl overflow-hidden bg-slate-900/60 border hover:border-cyan-500/35 transition-all duration-300 flex flex-col justify-between cursor-pointer group ${
                            selectedMapProperty?.id === prop.id ? 'border-cyan-500 shadow-lg shadow-cyan-950/20' : 'border-slate-800'
                          }`}
                        >
                          {/* Image & Status Tag */}
                          {isVirtualTourActive && ['Apartment', 'Villa'].includes(prop.type) ? (
                            <div className="relative h-44" onClick={(e) => e.stopPropagation()}>
                              <VirtualTourViewer propertyName={prop.name} />
                            </div>
                          ) : (
                            <div className="relative h-44 overflow-hidden">
                              <img
                                src={prop.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=800&auto=format&fit=crop'}
                                alt="Property"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                              />
                              <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-black/80 border border-slate-700 uppercase tracking-wider text-cyan-400">
                                {prop.code}
                              </span>
                              <span className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                                prop.status === 'Available' ? 'bg-emerald-950 text-emerald-400' :
                                prop.status === 'Reserved' ? 'bg-amber-950 text-amber-400' :
                                prop.status === 'Sold' ? 'bg-slate-950 text-slate-400' : 'bg-cyan-950 text-cyan-400'
                              }`}>
                                {prop.status}
                              </span>
                            </div>
                          )}

                          {/* Details */}
                          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <p className="text-[10px] font-mono text-cyan-400 font-semibold">{prop.type}</p>
                              <h4 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition line-clamp-1">
                                {prop.name}
                              </h4>
                              <p className="text-[11px] text-slate-400 line-clamp-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-500 shrink-0" /> {prop.address}, {prop.city}
                              </p>
                            </div>

                            {/* BHK specs */}
                            <div className="grid grid-cols-3 gap-2.5 py-2.5 border-y border-slate-950/60 text-center text-[10px] font-mono text-slate-400">
                              <div>
                                <p className="font-semibold text-white">{prop.bedrooms} BHK</p>
                                <p className="text-[9px] text-slate-500">Bedrooms</p>
                              </div>
                              <div>
                                <p className="font-semibold text-white">{prop.bathrooms} Bath</p>
                                <p className="text-[9px] text-slate-500">Bathrooms</p>
                              </div>
                              <div>
                                <p className="font-semibold text-white">{prop.areaSize} SF</p>
                                <p className="text-[9px] text-slate-500">Area size</p>
                              </div>
                            </div>

                            {/* Action & Price */}
                            <div className="pt-2 flex items-center justify-between text-xs">
                              <div>
                                <p className="text-[9px] font-mono text-slate-500">VALUATION</p>
                                <p className="font-bold text-white text-md font-mono">{formatINR(prop.price)}</p>
                              </div>
                              <span className="text-[9px] text-cyan-400 hover:underline flex items-center gap-1 font-mono">
                                Map Focus <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              4. LEADS CRM STAGE MANAGEMENT MODULE
              ========================================== */}
          {activeTab === 'leads' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Leads CRM Pipeline</h2>
                  <p className="text-xs text-slate-400">Track scores, estimated values, and assign stages to CRM incoming records</p>
                </div>
                <button
                  onClick={() => setShowAddLead(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Add New Lead
                </button>
              </div>

              {/* Filter tools */}
              <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl bg-slate-900/30 border border-slate-800 text-xs">
                <div className="flex-1 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                  <Search className="w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search leads by customer email or phone..."
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="bg-transparent border-none text-white focus:outline-none w-full"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono">Stage:</span>
                  <select
                    value={leadStageFilter}
                    onChange={(e) => setLeadStageFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300"
                  >
                    <option value="All">All Stages</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                    <option value="Negotiation">Negotiation</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
              </div>

              {/* Leads Table */}
              <div className="rounded-2xl border border-slate-800 bg-[#0d1321]/40 overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#0e1423] text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-850">
                    <tr>
                      <th className="p-4 w-12 text-center">
                        <input 
                          type="checkbox"
                          className="rounded border-slate-800 text-cyan-500 focus:ring-cyan-500 bg-slate-950 w-4 h-4 cursor-pointer"
                          checked={
                            (() => {
                              const visibleLeads = leads.filter(l => {
                                const matchQ = l.customerName.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
                                               l.customerEmail.toLowerCase().includes(globalSearchQuery.toLowerCase());
                                const matchS = leadStageFilter === 'All' || l.stage === leadStageFilter;
                                return matchQ && matchS;
                              });
                              return visibleLeads.length > 0 && visibleLeads.every(l => selectedLeadIds.includes(l.id));
                            })()
                          }
                          onChange={(e) => {
                            const visibleLeads = leads.filter(l => {
                              const matchQ = l.customerName.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
                                             l.customerEmail.toLowerCase().includes(globalSearchQuery.toLowerCase());
                              const matchS = leadStageFilter === 'All' || l.stage === leadStageFilter;
                              return matchQ && matchS;
                            });
                            if (e.target.checked) {
                              const visibleIds = visibleLeads.map(l => l.id);
                              setSelectedLeadIds(prev => Array.from(new Set([...prev, ...visibleIds])));
                            } else {
                              const visibleIds = visibleLeads.map(l => l.id);
                              setSelectedLeadIds(prev => prev.filter(id => !visibleIds.includes(id)));
                            }
                          }}
                        />
                      </th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Assigned Agent</th>
                      <th className="p-4">Source</th>
                      <th className="p-4">Lead Score</th>
                      <th className="p-4">Est. Deal Value</th>
                      <th className="p-4">Pipeline Stage</th>
                      <th className="p-4 text-center">Export / Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {leads
                      .filter(l => {
                        const matchQ = l.customerName.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
                                       l.customerEmail.toLowerCase().includes(globalSearchQuery.toLowerCase());
                        const matchS = leadStageFilter === 'All' || l.stage === leadStageFilter;
                        return matchQ && matchS;
                      })
                      .map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-950/20 transition-all">
                          <td className="p-4 w-12 text-center">
                            <input 
                              type="checkbox"
                              className="rounded border-slate-800 text-cyan-500 focus:ring-cyan-500 bg-slate-950 w-4 h-4 cursor-pointer"
                              checked={selectedLeadIds.includes(lead.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedLeadIds(prev => [...prev, lead.id]);
                                } else {
                                  setSelectedLeadIds(prev => prev.filter(id => id !== lead.id));
                                }
                              }}
                            />
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-semibold text-slate-200">{lead.customerName}</p>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{lead.customerEmail}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{lead.customerPhone}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300">
                              <UserIcon className="w-3.5 h-3.5 text-cyan-400" />
                              {lead.assignedToName || 'Unassigned'}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-[10px] text-slate-300">
                              {lead.source}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                lead.score >= 80 ? 'bg-emerald-950 text-emerald-400' :
                                lead.score >= 50 ? 'bg-cyan-950 text-cyan-400' : 'bg-red-950 text-red-400'
                              }`}>
                                {lead.score}
                              </span>
                              <span className="text-[9px] text-slate-500 font-mono">/ 100</span>
                            </div>
                          </td>
                          <td className="p-4 font-bold text-white font-mono">
                            {formatINR(lead.estimatedValue)}
                          </td>
                          <td className="p-4">
                            <select
                              value={lead.stage}
                              onChange={(e) => handleUpdateLeadStage(lead.id, e.target.value as LeadStage)}
                              className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-[11px] text-cyan-300 font-medium cursor-pointer"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Qualified">Qualified</option>
                              <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                              <option value="Negotiation">Negotiation</option>
                              <option value="Won">Won</option>
                              <option value="Lost">Lost</option>
                            </select>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleExportDataAsCSV('leads')}
                              className="p-1.5 rounded hover:bg-slate-950 text-slate-400 hover:text-white"
                              title="Export CSV"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Floating Action Bar for Bulk Lead Actions */}
              {selectedLeadIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl px-6 py-4 flex flex-col md:flex-row items-center gap-4 z-50 text-xs animate-slideup">
                  <div className="flex items-center gap-2 border-r border-slate-800 pr-4 shrink-0">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                    <span className="font-mono text-cyan-400 font-bold">{selectedLeadIds.length}</span>
                    <span className="text-slate-300 font-medium">Leads Selected</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Change Stage dropdown */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 font-mono text-[10px]">STAGE:</span>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleBulkStageChange(e.target.value as LeadStage);
                            e.target.value = '';
                          }
                        }}
                        className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200 text-xs cursor-pointer"
                      >
                        <option value="">Choose Stage...</option>
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>

                    {/* Assign Agent dropdown */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 font-mono text-[10px]">AGENT:</span>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            const [agentId, agentName] = e.target.value.split('|');
                            handleBulkAssignAgent(agentId, agentName);
                            e.target.value = '';
                          }
                        }}
                        className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200 text-xs cursor-pointer"
                      >
                        <option value="">Assign Agent...</option>
                        <option value="u001|Ananya Sharma">Ananya Sharma</option>
                        <option value="u002|Rahul Verma">Rahul Verma</option>
                        <option value="u003|Priya Patel">Priya Patel</option>
                        <option value="u004|Neha Nair">Neha Nair</option>
                      </select>
                    </div>

                    {/* Bulk Delete */}
                    <button
                      onClick={handleBulkDelete}
                      className="px-3 py-1 rounded bg-red-950 hover:bg-red-900 border border-red-500/20 text-red-400 font-semibold transition cursor-pointer"
                    >
                      Delete Selected
                    </button>

                    {/* Clear selection */}
                    <button
                      onClick={() => setSelectedLeadIds([])}
                      className="px-2.5 py-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              5. CUSTOMERS MANAGEMENT DIRECTORY
              ========================================== */}
          {activeTab === 'customers' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Customer Profiles Directory</h2>
                  <p className="text-xs text-slate-400">View KYC logs, communication timeline, and property preferences</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {customers.map((cust) => (
                  <div key={cust.id} className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-950 flex items-center justify-center font-bold text-cyan-400 text-xs">
                          {cust.firstName[0]}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-white">{cust.firstName} {cust.lastName || ''}</h4>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[9px] font-mono font-bold uppercase">
                            {cust.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs font-mono text-slate-300">
                      <p className="flex justify-between">
                        <span className="text-slate-500">Email:</span>
                        <span>{cust.email}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-slate-500">Phone:</span>
                        <span>{cust.phone}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-slate-500">Registered:</span>
                        <span>{new Date(cust.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-900 text-[11px] leading-relaxed text-slate-400">
                      <p className="font-semibold text-slate-300 mb-1">Preferences / Staff Notes:</p>
                      {cust.notes || "No notes registered yet."}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-900 justify-end">
                      <button
                        onClick={() => setSelectedAlertCustomer(cust)}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-500/20 hover:bg-cyan-950 text-[10px] text-cyan-400 font-bold flex items-center gap-1.5 transition"
                      >
                        <BellRing className="w-3.5 h-3.5 text-cyan-400" /> Alert Preferences
                      </button>
                      <button
                        onClick={() => {
                          setDocForm({
                            name: `KYC_${cust.firstName}_PAN.pdf`,
                            type: 'Customer KYC',
                            customerName: `${cust.firstName} ${cust.lastName || ''}`.trim(),
                            propertyName: 'Primary ID Lock'
                          });
                          setShowUploadDoc(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-semibold"
                      >
                        + Upload KYC Document
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================
              6. SITE VISIT TOURS SCHEDULER (CALENDAR MATRIX)
              ========================================== */}
          {activeTab === 'visits' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Site Visits & Tours Scheduler</h2>
                  <p className="text-xs text-slate-400">Manage customer coordinates and schedule physical property inspections</p>
                </div>
                <button
                  onClick={() => setShowScheduleVisit(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Schedule Site Visit
                </button>
              </div>

              {/* View Switcher Tabs */}
              <div className="flex items-center justify-between p-1 bg-slate-950 rounded-xl border border-slate-850 max-w-sm">
                <button
                  onClick={() => setVisitViewMode('calendar')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                    visitViewMode === 'calendar'
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  📅 Visual Calendar Mode
                </button>
                <button
                  onClick={() => setVisitViewMode('ledger')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                    visitViewMode === 'ledger'
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  📋 Cards Grid Ledger
                </button>
              </div>

              {visitViewMode === 'calendar' ? (
                <div className="bg-slate-950/30 p-1 rounded-2xl border border-slate-850/60 overflow-hidden">
                  <SiteVisitCalendar visits={siteVisits} onRescheduleVisit={handleRescheduleVisit} />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {siteVisits.map((visit) => (
                    <div key={visit.id} className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                            visit.status === 'Scheduled' ? 'bg-cyan-950 text-cyan-400' :
                            visit.status === 'Completed' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                          }`}>
                            {visit.status}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">ID: {visit.id}</span>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-100">{visit.customerName}</h4>
                        <p className="text-xs text-cyan-300 font-medium">{visit.propertyName}</p>
                      </div>

                      <div className="py-2.5 border-y border-slate-950/60 text-[11px] font-mono text-slate-400 space-y-1">
                        <p className="flex justify-between">
                          <span>Scheduled:</span>
                          <span className="text-white">{new Date(visit.scheduledAt).toLocaleString()}</span>
                        </p>
                        <p className="flex justify-between">
                          <span>Assigned Agent:</span>
                          <span className="text-white">{visit.assignedToAgentName}</span>
                        </p>
                        {visit.gpsLocation && (
                          <p className="flex justify-between">
                            <span>GPS Coordinates:</span>
                            <span className="text-cyan-400">{visit.gpsLocation}</span>
                          </p>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400 leading-normal italic">
                        " {visit.notes || "No visit comments registered yet."} "
                      </p>

                      {visit.feedback && (
                        <div className="p-3 rounded-lg bg-emerald-950/10 border border-emerald-500/20 text-[11px] text-emerald-400 leading-normal">
                          <b>Feedback Logged:</b> {visit.feedback}
                        </div>
                      )}

                      {visit.status === 'Scheduled' && (
                        <div className="pt-2">
                          <button
                            onClick={() => setShowFeedbackModal(visit.id)}
                            className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold transition text-center"
                          >
                            Complete Tour & Log Feedback
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              7. INTERACTIVE KANBAN DEAL PIPELINE BOARD
              ========================================== */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6 animate-slideup">
              <KanbanBoard
                deals={deals}
                onUpdateDealStage={handleUpdateDealStage}
                onAddDeal={(d) => {
                  // Simulate Deal addition via local/remote database
                  const mockAgencyId = currentAgency.id;
                  const newDeal: Deal = {
                    id: 'd_added_' + Math.floor(Math.random() * 100000),
                    agencyId: mockAgencyId,
                    leadId: 'l001',
                    customerName: d.customerName || 'Direct Booking',
                    propertyId: 'p001',
                    propertyName: d.propertyName || 'Imperial Blue Residency',
                    propertyPrice: d.totalDealValue || 10000000,
                    stage: d.stage || 'Lead',
                    bookingAmount: d.bookingAmount || 500000,
                    totalDealValue: d.totalDealValue || 10000000,
                    commissionRate: 2.0,
                    commissionEarned: (d.totalDealValue || 10000000) * 0.02,
                    estimatedClosureDate: d.estimatedClosureDate || '2026-07-30',
                    createdAt: new Date().toISOString()
                  };
                  setDeals(prev => [...prev, newDeal]);
                  // Also log this in Express!
                  fetch('/api/payments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-agency-id': currentAgency.id },
                    body: JSON.stringify({
                      amount: newDeal.bookingAmount,
                      paymentType: 'Booking Amount',
                      status: 'Paid',
                      customerName: newDeal.customerName,
                      propertyName: newDeal.propertyName
                    })
                  }).then(() => fetchTenantData());
                }}
              />
            </div>
          )}

          {/* ==========================================
              8. PAYMENTS FINANCIAL LEDGER MODULE
              ========================================== */}
          {activeTab === 'payments' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Financial Payments Ledger</h2>
                  <p className="text-xs text-slate-400">Track installments, bookings, and overdue invoices in Indian Formatting (₹)</p>
                </div>
                <button
                  onClick={() => setShowAddPayment(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Log Payment Receipt
                </button>
              </div>

              {/* Payments Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-850">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Received (Paid)</p>
                  <h4 className="text-xl font-bold font-mono text-emerald-400 mt-1">
                    {formatINR(payments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0))}
                  </h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-850">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Outstanding (Pending)</p>
                  <h4 className="text-xl font-bold font-mono text-white mt-1">
                    {formatINR(payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0))}
                  </h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-850">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Partial Recs</p>
                  <h4 className="text-xl font-bold font-mono text-amber-400 mt-1">
                    {formatINR(payments.filter(p => p.status === 'Partial').reduce((sum, p) => sum + p.amount, 0))}
                  </h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-850">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Overdue</p>
                  <h4 className="text-xl font-bold font-mono text-red-400 mt-1">
                    {formatINR(payments.filter(p => p.status === 'Overdue').reduce((sum, p) => sum + p.amount, 0))}
                  </h4>
                </div>
              </div>

              {/* Payments Table */}
              <div className="rounded-2xl border border-slate-800 bg-[#0d1321]/40 overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#0e1423] text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-850">
                    <tr>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Property Project</th>
                      <th className="p-4">Payment Type</th>
                      <th className="p-4 font-mono text-right">Amount (₹)</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Due / Paid Date</th>
                      <th className="p-4 font-mono">Txn Reference ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 font-sans">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-950/25 transition">
                        <td className="p-4 font-semibold text-slate-200">{p.customerName}</td>
                        <td className="p-4 text-cyan-300">{p.propertyName}</td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">{p.paymentType}</td>
                        <td className="p-4 font-bold text-white font-mono text-right text-sm">
                          {formatINR(p.amount)}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            p.status === 'Paid' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' :
                            p.status === 'Pending' ? 'bg-amber-950 text-amber-400 border border-amber-500/20' :
                            p.status === 'Overdue' ? 'bg-red-950 text-red-400 border border-red-500/20' : 'bg-cyan-950 text-cyan-400'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">
                          {p.status === 'Paid' && p.paidAt 
                            ? `Paid: ${new Date(p.paidAt).toLocaleDateString()}` 
                            : `Due: ${p.dueAt}`}
                        </td>
                        <td className="p-4 font-mono text-slate-400 text-[10px]">
                          {p.transactionId || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==========================================
              9. SECURE DOCUMENT LOCKER MODULE
              ========================================== */}
          {activeTab === 'documents' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Secure Document Locker</h2>
                  <p className="text-xs text-slate-400">Upload sales deeds, receipts, customer agreements and track dynamic versioning</p>
                </div>
                <button
                  onClick={() => setShowUploadDoc(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Upload Document
                </button>
              </div>

              {/* Documents grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-4.5 rounded-2xl bg-[#0e1423] border border-slate-800/80 hover:border-cyan-500/30 transition-all flex flex-col justify-between h-48">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-850 cursor-pointer" onClick={() => setSelectedPreviewDoc(doc)}>
                          <FileText className="w-5 h-5 text-cyan-400" />
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 font-bold uppercase">
                          v{doc.version}.0
                        </span>
                      </div>
                      <div>
                        <h4 
                          onClick={() => setSelectedPreviewDoc(doc)}
                          className="text-xs font-bold text-slate-200 line-clamp-1 hover:underline cursor-pointer hover:text-cyan-400 transition" 
                          title={doc.name}
                        >
                          {doc.name}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">{doc.type}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-950 flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>{(doc.size / 1000000).toFixed(1)} MB</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedPreviewDoc(doc)}
                          className="px-2 py-1 rounded bg-cyan-950/40 border border-cyan-500/20 text-[9px] font-sans font-bold text-cyan-400 hover:bg-cyan-900/60 transition uppercase flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" /> Preview & Sign
                        </button>
                        <button
                          onClick={() => {
                            const link = document.createElement("a");
                            link.setAttribute("href", "data:text/plain;charset=utf-8,PropertyPilot Secure KYC Contract Agreement");
                            link.setAttribute("download", doc.name);
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                          className="p-1 rounded bg-slate-950 text-slate-400 hover:text-white border border-slate-900"
                          title="Download Template File"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================
              10. ANALYTICS & CSV/EXCEL REPORTS GENERATOR
              ========================================== */}
          {activeTab === 'reports' && (
            <div className="space-y-6 animate-slideup">
              <div>
                <h2 className="text-lg font-display font-semibold text-white">Reports & Real-Time Data Export</h2>
                <p className="text-xs text-slate-400">Generate, compile, and instantly download financial accounts, active leads, or workspace audit logs</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { title: 'Leads CSV Master Export', desc: 'Complete demographics, stages, scoring metrics, and assigned managers.', action: 'leads', icon: PhoneCall },
                  { title: 'Properties Valuation Report', desc: 'All assets, pricing bounds, city registries, and status values.', action: 'properties', icon: Building2 },
                  { title: 'Invoices & Payments Ledger', desc: 'Financial transaction IDs, installments ledger, and overdue dues.', action: 'payments', icon: Receipt },
                  { title: 'Tenant Operations Audit Trail', desc: 'Complete logs of IP addresses, action states, and user edits.', action: 'audit', icon: ShieldAlert }
                ].map((rep) => {
                  const Icon = rep.icon;
                  return (
                    <div key={rep.title} className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col justify-between h-48">
                      <div className="space-y-2">
                        <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/20 w-fit">
                          <Icon className="w-4 h-4 text-cyan-400" />
                        </div>
                        <h4 className="text-xs font-bold text-slate-100">{rep.title}</h4>
                        <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">{rep.desc}</p>
                      </div>

                      <button
                        onClick={() => handleExportDataAsCSV(rep.action as any)}
                        className="w-full py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/30 text-[11px] font-mono text-cyan-300 font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download CSV Export File
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==========================================
              11. SYSTEM AUDIT TRAILS (TENANT SPECIFIC)
              ========================================== */}
          {activeTab === 'sa-audit' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">System Logs & Integrity Trail</h2>
                  <p className="text-xs text-slate-400">Complete immutable logs of events, actions, and credentials operations</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1321]/40 overflow-hidden text-xs">
                <div className="p-4 bg-slate-900/30 border-b border-slate-850 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>AUDIT SYSTEM ACTIVE</span>
                  <span className="text-emerald-400 animate-pulse">● IMMUTABLE SHARDS</span>
                </div>

                <div className="divide-y divide-slate-850 font-mono text-[11px] max-h-[450px] overflow-y-auto">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 hover:bg-slate-950/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-300">
                      <div className="flex items-start gap-3">
                        <span className="text-cyan-400 shrink-0">[{log.action}]</span>
                        <div>
                          <p className="text-slate-200">{log.details}</p>
                          <p className="text-[9px] text-slate-500 mt-0.5">Executor: {log.userName || 'System'} | IP: {log.ipAddress}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 text-right shrink-0">
                        {new Date(log.createdAt).toISOString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              12. CUSTOMER WORKSPACE HOMES EXPLORER
              ========================================== */}
          {activeTab === 'customer-listings' && (
            <div className="space-y-6 animate-slideup">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-cyan-400">PropertyPilot Homes Finder</h2>
                  <p className="text-xs text-slate-400">Search premium villas, apartments, and plot lands cataloged by realtors</p>
                </div>
                <div>
                  <button
                    onClick={() => setIsVirtualTourActive(!isVirtualTourActive)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                      isVirtualTourActive
                        ? 'bg-cyan-950 border-cyan-500/30 text-cyan-400 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: isVirtualTourActive ? '4s' : '0s' }} />
                    360° Virtual Tours {isVirtualTourActive ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Map */}
              <LeafletMap
                properties={properties}
                selectedProperty={selectedMapProperty}
                onSelectProperty={(p) => setSelectedMapProperty(p)}
              />

              {/* Properties Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {properties.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
                    {isVirtualTourActive && ['Apartment', 'Villa'].includes(p.type) ? (
                      <div className="h-36 overflow-hidden rounded-xl">
                        <VirtualTourViewer propertyName={p.name} />
                      </div>
                    ) : (
                      <img src={p.images[0]} referrerPolicy="no-referrer" className="w-full h-36 object-cover rounded-xl animate-fadein" />
                    )}
                    <div>
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 font-mono text-[9px] font-bold">{p.code}</span>
                      <h4 className="text-xs font-bold text-slate-200 mt-1">{p.name}</h4>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">Value: {formatINR(p.price)}</p>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setVisitForm({
                            leadId: '',
                            propertyId: p.id,
                            customerId: 'c003',
                            scheduledAt: new Date(Date.now() + 86400000).toISOString().split('T')[0] + 'T10:00',
                            notes: `Customer self-registered interest in exploring ${p.name}`
                          });
                          setShowScheduleVisit(true);
                        }}
                        className="w-full py-1 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-[11px] font-bold transition text-center"
                      >
                        Request Physical Tour Visit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================
              13. AGENCY BRANDING SETTINGS MODULE
              ========================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-slideup">
              <div>
                <h2 className="text-lg font-display font-semibold text-white">Agency Core Settings</h2>
                <p className="text-xs text-slate-400">Configure corporate branding identity, email servers, and user access lists</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                
                {/* 1. Company profile config */}
                <div className="p-5 rounded-2xl bg-[#0e1423] border border-slate-800 space-y-4">
                  <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                    Corporate branding & labels
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Realty Corporate Name</label>
                      <input
                        type="text"
                        value={currentAgency.name}
                        onChange={(e) => setCurrentAgency(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">Corporate Currency</label>
                        <input
                          type="text"
                          value="INR (₹)"
                          disabled
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">Active SLA Plan</label>
                        <input
                          type="text"
                          value={currentAgency.plan}
                          disabled
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-cyan-400 font-bold font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. SMTP servers details */}
                <div className="p-5 rounded-2xl bg-[#0e1423] border border-slate-800 space-y-4">
                  <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Mail className="w-4 h-4 text-cyan-400" /> Resend SMTP email relay setup
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Relay Host Address</label>
                      <input
                        type="text"
                        placeholder="smtp.resend.com"
                        disabled
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Verified Sender Name</label>
                      <input
                        type="text"
                        placeholder={`${currentAgency.name} CRM`}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* ==========================================
          MODALS & FORM DRAWERS (CRUD WORKFLOWS)
          ========================================== */}

      {/* 1. ADD PROPERTY MODAL */}
      {showAddProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <Building2 className="w-5 h-5 text-cyan-400" /> Add New Property Listing
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Publish a premium real estate asset listing to active agency catalog index.
            </p>

            <form onSubmit={handleAddPropertySubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Property Name</label>
                  <input
                    type="text" required placeholder="e.g. Bandra Seafront 3BHK"
                    value={propForm.name} onChange={(e) => setPropForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Unique Code</label>
                  <input
                    type="text" required placeholder="e.g. PROP-AH-201"
                    value={propForm.code} onChange={(e) => setPropForm(prev => ({ ...prev, code: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Property Type</label>
                  <select
                    value={propForm.type} onChange={(e) => setPropForm(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                    <option value="Farm Land">Farm Land</option>
                    <option value="Commercial Building">Commercial Building</option>
                    <option value="Office Space">Office Space</option>
                    <option value="Warehouse">Warehouse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Price (₹ INR)</label>
                  <input
                    type="number" required placeholder="e.g. 25000000"
                    value={propForm.price} onChange={(e) => setPropForm(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Area (Sq Ft)</label>
                  <input
                    type="number" required placeholder="e.g. 1800"
                    value={propForm.areaSize} onChange={(e) => setPropForm(prev => ({ ...prev, areaSize: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Bedrooms</label>
                  <input
                    type="number" value={propForm.bedrooms} onChange={(e) => setPropForm(prev => ({ ...prev, bedrooms: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Bathrooms</label>
                  <input
                    type="number" value={propForm.bathrooms} onChange={(e) => setPropForm(prev => ({ ...prev, bathrooms: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Parking Slots</label>
                  <input
                    type="number" value={propForm.parking} onChange={(e) => setPropForm(prev => ({ ...prev, parking: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Property Address</label>
                <input
                  type="text" required placeholder="Road No 12, Whitefield Enclave"
                  value={propForm.address} onChange={(e) => setPropForm(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Owner Name</label>
                  <input
                    type="text" placeholder="Ramesh Patel"
                    value={propForm.ownerName} onChange={(e) => setPropForm(prev => ({ ...prev, ownerName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Owner Phone</label>
                  <input
                    type="text" placeholder="+91 9999988888"
                    value={propForm.ownerPhone} onChange={(e) => setPropForm(prev => ({ ...prev, ownerPhone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Description</label>
                <textarea
                  rows={2} placeholder="Enter premium marketing specs for the brochure..."
                  value={propForm.description} onChange={(e) => setPropForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowAddProperty(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-semibold transition text-xs"
                >
                  Publish Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD LEAD MODAL */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <PhoneCall className="w-5 h-5 text-cyan-400" /> Register Inbound CRM Lead
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Add a customer inquiry profile and start mapping deals on Kanban.
            </p>

            <form onSubmit={handleAddLeadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Customer Full Name</label>
                <input
                  type="text" required placeholder="e.g. Ramesh Deshmukh"
                  value={leadForm.customerName} onChange={(e) => setLeadForm(prev => ({ ...prev, customerName: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Customer Email</label>
                  <input
                    type="email" required placeholder="ramesh@gmail.com"
                    value={leadForm.customerEmail} onChange={(e) => setLeadForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Customer Phone</label>
                  <input
                    type="text" required placeholder="+919876543210"
                    value={leadForm.customerPhone} onChange={(e) => setLeadForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Lead Source</label>
                  <select
                    value={leadForm.source} onChange={(e) => setLeadForm(prev => ({ ...prev, source: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                  >
                    <option value="Website">Website</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Google Ads">Google Ads</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Referral">Referral</option>
                    <option value="Walk-In">Walk-In</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Est. Budget (₹ INR)</label>
                  <input
                    type="number" required placeholder="e.g. 15000000"
                    value={leadForm.estimatedValue} onChange={(e) => setLeadForm(prev => ({ ...prev, estimatedValue: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowAddLead(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-semibold transition text-xs"
                >
                  Save Inbound Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. SCHEDULE SITE VISIT */}
      {showScheduleVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <CalendarDays className="w-5 h-5 text-cyan-400" /> Book Physical Property Tour
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Schedule site visit logistics, assign an agent advisor, and send GPS codes.
            </p>

            <form onSubmit={handleScheduleVisitSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Select Customer Account</label>
                <select
                  value={visitForm.customerId}
                  onChange={(e) => setVisitForm(prev => ({ ...prev, customerId: e.target.value }))}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName || ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Select Property Project</label>
                <select
                  value={visitForm.propertyId}
                  onChange={(e) => setVisitForm(prev => ({ ...prev, propertyId: e.target.value }))}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                >
                  <option value="">-- Choose Listing --</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={visitForm.scheduledAt}
                  onChange={(e) => setVisitForm(prev => ({ ...prev, scheduledAt: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Route notes / Security logs</label>
                <input
                  type="text"
                  placeholder="Need Vastu feedback or direct driver gate permissions"
                  value={visitForm.notes}
                  onChange={(e) => setVisitForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowScheduleVisit(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-semibold transition text-xs"
                >
                  Schedule Tour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. LOG VISIT FEEDBACK MODAL */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-slideup">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-1">
              <CheckCircle className="w-5 h-5 text-emerald-400" /> Log Tour Inspection Feedback
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter customer thoughts on pricing, building architecture, and next follow-up action steps.
            </p>

            <form onSubmit={handleSaveFeedbackSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Feedback Comments</label>
                <textarea
                  required
                  rows={3}
                  placeholder="The client liked the kitchen sizing but is concerned about tower view block. Negotiation possible."
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowFeedbackModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-bold transition text-xs"
                >
                  Log Completed Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. UPLOAD DOCUMENT MODAL */}
      {showUploadDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-slideup">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <FolderOpen className="w-5 h-5 text-cyan-400" /> Upload Document Locker File
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Encrypt and save customer receipts, agreements, or builder contracts.
            </p>

            <form onSubmit={handleUploadDocSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Document Name / Title</label>
                <input
                  type="text" required placeholder="e.g. Pancard_Suresh_Gupta.pdf"
                  value={docForm.name} onChange={(e) => setDocForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Document Type</label>
                  <select
                    value={docForm.type} onChange={(e) => setDocForm(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                  >
                    <option value="Customer KYC">Customer KYC</option>
                    <option value="Sale Agreement">Sale Agreement</option>
                    <option value="Property Document">Property Document</option>
                    <option value="Receipt">Receipt</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Customer / Project link</label>
                  <input
                    type="text" required placeholder="e.g. Suresh Gupta"
                    value={docForm.customerName} onChange={(e) => setDocForm(prev => ({ ...prev, customerName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 border border-dashed border-slate-800 rounded-xl bg-slate-950/40 text-center text-slate-500 cursor-pointer hover:border-cyan-500/20 transition">
                <p>Drag and drop your PDF here, or click to browse</p>
                <p className="text-[10px] font-mono text-slate-600 mt-1">Maximum upload size: 10MB</p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowUploadDoc(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-semibold transition text-xs"
                >
                  Save File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. LOG PAYMENT MODAL */}
      {showAddPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-slideup">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <Receipt className="w-5 h-5 text-cyan-400" /> Log Transaction Receipt
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Publish booking amounts or installment transactions to active accounts ledgers.
            </p>

            <form onSubmit={handleAddPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Select Deal Pipeline</label>
                <select
                  value={paymentForm.dealId}
                  onChange={(e) => {
                    const matched = deals.find(d => d.id === e.target.value);
                    setPaymentForm(prev => ({
                      ...prev,
                      dealId: e.target.value,
                      amount: matched ? (matched.bookingAmount).toString() : ''
                    }));
                  }}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                >
                  <option value="">-- Choose Pipeline --</option>
                  {deals.map(d => (
                    <option key={d.id} value={d.id}>{d.customerName} - {d.propertyName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Payment Type</label>
                  <select
                    value={paymentForm.paymentType}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentType: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
                  >
                    <option value="Booking Amount">Booking Amount</option>
                    <option value="Advance Payment">Advance Payment</option>
                    <option value="Installment">Installment</option>
                    <option value="Final Settlement">Final Settlement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Amount (₹ INR)</label>
                  <input
                    type="number" required placeholder="e.g. 500000"
                    value={paymentForm.amount} onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button" onClick={() => setShowAddPayment(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-bold transition text-xs"
                >
                  Log Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. SECURE ELECTRONIC SIGNATURE & DOCUMENT PREVIEW OVERLAY */}
      {selectedPreviewDoc && (
        <DocPreviewModal
          document={selectedPreviewDoc}
          onClose={() => setSelectedPreviewDoc(null)}
          onSign={handleSignDocument}
        />
      )}

      {/* 8. CUSTOMER ALERT PREFERENCES CONFIGURATION PANEL */}
      {selectedAlertCustomer && (
        <CustomerAlertModal
          customer={selectedAlertCustomer}
          properties={properties}
          onClose={() => setSelectedAlertCustomer(null)}
          onSaveAlerts={handleSaveAlerts}
        />
      )}

    </div>
  );
}
