import React, { useState, useEffect } from 'react';
import { X, Bell, Sliders, Check, HelpCircle, Shield, Sparkles, Building } from 'lucide-react';
import { Customer, AlertPreference, Property } from '../types';

interface CustomerAlertModalProps {
  customer: Customer;
  properties: Property[];
  onClose: () => void;
  onSaveAlerts: (customerId: string, pref: AlertPreference) => Promise<void>;
}

export function CustomerAlertModal({ customer, properties, onClose, onSaveAlerts }: CustomerAlertModalProps) {
  const [minPrice, setMinPrice] = useState<number>(customer.alertPreference?.minPrice ?? 5000000);
  const [maxPrice, setMaxPrice] = useState<number>(customer.alertPreference?.maxPrice ?? 25000000);
  const [propertyType, setPropertyType] = useState<string>(customer.alertPreference?.propertyType ?? 'All');
  const [minAreaSize, setMinAreaSize] = useState<number>(customer.alertPreference?.minAreaSize ?? 1000);
  const [isActive, setIsActive] = useState<boolean>(customer.alertPreference?.isActive ?? true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [liveMatches, setLiveMatches] = useState<Property[]>([]);

  // Real-time instant matchmaker search inside the CRM inventory
  useEffect(() => {
    const matches = properties.filter(prop => {
      const typeMatch = propertyType === 'All' || prop.type === propertyType;
      const priceMatch = prop.price >= minPrice && prop.price <= maxPrice;
      const areaMatch = prop.areaSize >= minAreaSize;
      return typeMatch && priceMatch && areaMatch;
    });
    setLiveMatches(matches);
  }, [minPrice, maxPrice, propertyType, minAreaSize, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const pref: AlertPreference = {
      minPrice,
      maxPrice,
      propertyType,
      minAreaSize,
      isActive
    };

    try {
      await onSaveAlerts(customer.id, pref);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to format Rupees into standard Indian Lakhs/Crores display
  const formatRupee = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(1)} Cr`;
    }
    return `₹${(val / 100000).toFixed(0)} L`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadein">
      <div className="relative w-full max-w-xl bg-[#0b0f19] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-850 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-500/20">
              <Bell className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                Alert Preferences Desk
              </h3>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                Matchmaking criteria for <span className="text-slate-200 font-semibold">{customer.firstName} {customer.lastName || ''}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-950 text-slate-400 hover:text-white transition border border-slate-850 hover:bg-slate-900"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
          
          {/* Active status */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/40 border border-slate-850">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                Enable Instant Notifications
              </span>
              <p className="text-[10px] text-slate-500">Triggers immediate SMS, email, and agent console flags upon listing matches.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={isActive} 
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-850 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-black"></div>
            </label>
          </div>

          <div className="space-y-4 pt-1">
            
            {/* Property Type Dropdown */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Property Type filter</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3.5 py-2 text-xs text-white rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 transition"
              >
                <option value="All">All Types (Apartments, Villas, Commercial, Plots)</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Plot">Plot</option>
                <option value="Farm Land">Farm Land</option>
                <option value="Commercial Building">Commercial Building</option>
                <option value="Office Space">Office Space</option>
                <option value="Warehouse">Warehouse</option>
              </select>
            </div>

            {/* Price bounds */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Min Price (Budget)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(Number(e.target.value))}
                    className="w-full pl-3.5 pr-12 py-2 text-xs text-white rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 transition"
                    required
                  />
                  <span className="absolute right-3.5 top-2 text-[10px] font-mono font-bold text-slate-500">
                    {formatRupee(minPrice)}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Max Price (Ceiling)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full pl-3.5 pr-12 py-2 text-xs text-white rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 transition"
                    required
                  />
                  <span className="absolute right-3.5 top-2 text-[10px] font-mono font-bold text-slate-500">
                    {formatRupee(maxPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Price quick presets slider helper */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-850 space-y-2">
              <span className="text-[9px] font-mono uppercase text-slate-500 block">Interactive Price Gauge</span>
              <div className="flex justify-between items-center text-[11px] text-slate-300 font-mono">
                <span>{formatRupee(minPrice)}</span>
                <span className="text-cyan-400 font-bold">← RERA Match Scope →</span>
                <span>{formatRupee(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="1000000"
                max="200000000"
                step="500000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
              />
            </div>

            {/* Minimum Area Size (Sq Ft) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Minimum Area Size (Sq Ft)</label>
              <div className="relative">
                <input
                  type="number"
                  value={minAreaSize}
                  onChange={(e) => setMinAreaSize(Number(e.target.value))}
                  placeholder="e.g. 1200"
                  className="w-full pl-3.5 pr-14 py-2 text-xs text-white rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 transition"
                  required
                />
                <span className="absolute right-3.5 top-2 text-[10px] font-mono font-bold text-slate-500">
                  Sq Ft
                </span>
              </div>
            </div>

          </div>

          {/* REAL TIME MATCH SCANNER WIDGET */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> Live Matchmaker Scan
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                liveMatches.length > 0 ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20' : 'bg-slate-900 text-slate-500 border border-slate-800'
              }`}>
                {liveMatches.length} MATCHES FOUND
              </span>
            </div>

            {liveMatches.length > 0 ? (
              <div className="space-y-2 max-h-24 overflow-y-auto pr-1">
                {liveMatches.slice(0, 3).map(prop => (
                  <div key={prop.id} className="flex justify-between items-center text-[10px] p-2 bg-slate-900/60 border border-slate-850 rounded-lg">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      <div>
                        <span className="text-slate-200 font-medium font-sans">{prop.name}</span>
                        <span className="text-slate-500 font-mono ml-1 text-[9px]">({prop.type})</span>
                      </div>
                    </div>
                    <span className="font-mono text-cyan-400 font-semibold">{formatRupee(prop.price)}</span>
                  </div>
                ))}
                {liveMatches.length > 3 && (
                  <p className="text-center text-[9px] font-mono text-slate-500">+ {liveMatches.length - 3} other matching listings</p>
                )}
              </div>
            ) : (
              <div className="p-3 text-center rounded-lg border border-dashed border-slate-850 text-[10px] text-slate-500">
                No properties in current active listings meet these criteria. Alerts will trigger automatically when a matching property is added.
              </div>
            )}
          </div>

          {/* Footer Save Button */}
          <div className="pt-2 flex justify-end gap-3.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-850 text-black text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" /> Save Alert Criteria
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
