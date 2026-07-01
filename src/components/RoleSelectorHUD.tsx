import React, { useState } from 'react';
import { Shield, Shuffle, UserCheck, HelpCircle, Layers, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { Role, TenantAgency } from '../types';

interface RoleSelectorHUDProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  currentAgency: TenantAgency;
  onAgencyChange: (agencyId: string) => void;
  agencies: TenantAgency[];
}

export default function RoleSelectorHUD({
  currentRole,
  onRoleChange,
  currentAgency,
  onAgencyChange,
  agencies,
}: RoleSelectorHUDProps) {
  const [isOpen, setIsOpen] = useState(false);

  const roles: Role[] = [
    'Super Admin',
    'Agency Admin',
    'Sales Manager',
    'Real Estate Agent',
    'Customer',
  ];

  return (
    <div id="role-selector-hud" className="fixed bottom-4 right-4 z-50 max-w-sm w-80 animate-slideup">
      {/* HUD Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-cyan-950/85 border border-cyan-500/30 text-cyan-200 shadow-lg shadow-cyan-950/40 backdrop-blur-md hover:bg-cyan-900 transition-all duration-300"
      >
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400 animate-pulse" />
          <div className="text-left">
            <p className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider font-semibold">
              Tenant & Role Simulator
            </p>
            <p className="text-xs font-medium text-white">
              {currentAgency.name} • <span className="text-cyan-300">{currentRole}</span>
            </p>
          </div>
        </div>
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>

      {/* Expanded Controls Card */}
      {isOpen && (
        <div className="mt-2 rounded-2xl bg-slate-900/95 border border-slate-800 p-4 shadow-2xl backdrop-blur-lg animate-slideup text-sm">
          <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-800">
            <Shuffle className="w-4 h-4 text-cyan-400" />
            <span className="font-display font-medium text-white text-xs uppercase tracking-wider">
              Control Center
            </span>
          </div>

          {/* Tenant Selector */}
          <div className="space-y-1.5 mb-4">
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" /> Select Tenant Agency
            </label>
            <div className="grid grid-cols-1 gap-1">
              {agencies.map((agency) => {
                const isSelected = agency.id === currentAgency.id;
                return (
                  <button
                    key={agency.id}
                    onClick={() => {
                      onAgencyChange(agency.id);
                      // Auto adjustment for Super Admin vs others
                      if (currentRole === 'Super Admin' && agency.id !== 'a001') {
                        // Keep superadmin status, it is platform wide
                      }
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs text-left border transition-all ${
                      isSelected
                        ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200'
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div>
                      <p className="font-medium text-slate-100">{agency.name}</p>
                      <p className="text-[9px] text-slate-400 font-mono">
                        Slug: {agency.slug} | Plan: {agency.plan}
                      </p>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Access Control */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" /> Select Active RBAC Role
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {roles.map((role) => {
                const isSelected = role === currentRole;
                return (
                  <button
                    key={role}
                    onClick={() => onRoleChange(role)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all text-left border ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-900 to-slate-900 border-cyan-500/40 text-cyan-200 shadow-md shadow-cyan-950/20'
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3.5 pt-2.5 border-t border-slate-800 flex items-start gap-2 text-[10px] text-slate-400">
            <HelpCircle className="w-4 h-4 text-cyan-500 shrink-0" />
            <p className="leading-normal font-sans">
              PropertyPilot restricts listings, leads, customers, and reports strictly by <b className="text-slate-300">Tenant Workspace</b>. Changing roles switches the active user authority and menu features dynamically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
