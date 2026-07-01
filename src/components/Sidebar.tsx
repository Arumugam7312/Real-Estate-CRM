import React from 'react';
import { 
  Building2, Users, PhoneCall, CalendarDays, Kanban, 
  Receipt, FolderOpen, BarChart3, Settings, ShieldAlert, 
  LayoutDashboard, LogOut, Landmark, HardDrive, BellRing,
  MapPin, HelpCircle, User, Crown, Activity
} from 'lucide-react';
import { Role, TenantAgency } from '../types';

interface SidebarProps {
  currentRole: Role;
  currentAgency: TenantAgency;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  notificationsCount: number;
}

export default function Sidebar({
  currentRole,
  currentAgency,
  activeTab,
  setActiveTab,
  onLogout,
  notificationsCount,
}: SidebarProps) {

  // Return list of available navigation options based on User Role
  const getNavItems = () => {
    switch (currentRole) {
      case 'Super Admin':
        return [
          { id: 'sa-dashboard', label: 'Platform Analytics', icon: Landmark },
          { id: 'sa-agencies', label: 'Manage Agencies', icon: Building2 },
          { id: 'sa-health', label: 'System Health', icon: Activity },
          { id: 'sa-audit', label: 'Global Logs', icon: ShieldAlert },
        ];
      case 'Agency Admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'properties', label: 'Properties Portfolio', icon: Building2 },
          { id: 'leads', label: 'Leads CRM', icon: PhoneCall },
          { id: 'customers', label: 'Customers List', icon: Users },
          { id: 'visits', label: 'Site Visits Tour', icon: CalendarDays },
          { id: 'pipeline', label: 'Deal Pipeline', icon: Kanban },
          { id: 'payments', label: 'Payments Ledger', icon: Receipt },
          { id: 'documents', label: 'Documents Locker', icon: FolderOpen },
          { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
          { id: 'settings', label: 'Agency Settings', icon: Settings },
        ];
      case 'Sales Manager':
        return [
          { id: 'dashboard', label: 'Manager Dashboard', icon: LayoutDashboard },
          { id: 'properties', label: 'Properties', icon: Building2 },
          { id: 'leads', label: 'Leads pipeline', icon: PhoneCall },
          { id: 'customers', label: 'Customers', icon: Users },
          { id: 'visits', label: 'Site Scheduler', icon: CalendarDays },
          { id: 'pipeline', label: 'Deal Kanban', icon: Kanban },
          { id: 'reports', label: 'Team Analytics', icon: BarChart3 },
        ];
      case 'Real Estate Agent':
        return [
          { id: 'dashboard', label: 'My Agent Dashboard', icon: LayoutDashboard },
          { id: 'properties', label: 'Browse Listings', icon: Building2 },
          { id: 'leads', label: 'My Assigned Leads', icon: PhoneCall },
          { id: 'customers', label: 'My Customers', icon: Users },
          { id: 'visits', label: 'My Site Visits', icon: CalendarDays },
          { id: 'pipeline', label: 'My Deals Pipeline', icon: Kanban },
          { id: 'documents', label: 'Agreement Locker', icon: FolderOpen },
        ];
      case 'Customer':
        return [
          { id: 'customer-listings', label: 'Explore Homes', icon: Building2 },
          { id: 'customer-visits', label: 'My Tour Visits', icon: CalendarDays },
          { id: 'customer-documents', label: 'My Agreements', icon: FolderOpen },
          { id: 'customer-notifications', label: 'My Alerts', icon: BellRing },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div id="app-sidebar" className="w-64 bg-[#0d1321] border-r border-slate-800 flex flex-col h-screen shrink-0 text-slate-300">
      {/* Platform Branding */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Building2 className="w-5 h-5 text-black" />
        </div>
        <div>
          <h1 className="font-display font-bold text-white text-md tracking-tight">PropertyPilot</h1>
          <p className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-semibold">
            SaaS Real Estate CRM
          </p>
        </div>
      </div>

      {/* Tenant / Profile Summary */}
      <div className="px-5 py-4 bg-slate-950/30 border-b border-slate-900/60 flex items-center gap-3">
        <img
          src={currentAgency.logoUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200&auto=format&fit=crop"}
          alt="Tenant Logo"
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-lg object-cover border border-slate-800"
        />
        <div className="overflow-hidden">
          <p className="text-xs font-semibold text-slate-200 truncate">{currentAgency.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-[10px] text-slate-400 font-medium capitalize truncate flex items-center gap-1">
              {currentRole === 'Super Admin' ? (
                <Crown className="w-3 h-3 text-cyan-400 inline" />
              ) : (
                <User className="w-3 h-3 text-slate-400 inline" />
              )}
              {currentRole}
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold mb-2">
          Workspace
        </p>
        {navItems.map((item) => {
          const isSelected = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-cyan-950/70 to-slate-900/55 border border-cyan-500/25 text-cyan-300 shadow-sm shadow-cyan-950/10'
                  : 'hover:bg-slate-900/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.id === 'customer-notifications' && notificationsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono bg-red-500/20 text-red-400 border border-red-500/30">
                  {notificationsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Navigation Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex flex-col gap-2">
        <div className="flex items-center justify-between text-slate-400 text-[10px] font-mono">
          <span>Ver: 1.2.0-GA</span>
          <span className="text-cyan-400">Cloud Host</span>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all text-left"
        >
          <LogOut className="w-4 h-4 text-red-400" />
          <span>Exit Workspace</span>
        </button>
      </div>
    </div>
  );
}
