import React, { useState } from 'react';
import { Calculator, Percent, Coins, Landmark, ShieldAlert, Sparkles, Sliders } from 'lucide-react';

export function CommissionCalculator() {
  const [dealType, setDealType] = useState<'Apartment' | 'Villa' | 'Commercial' | 'Plot'>('Apartment');
  const [dealValue, setDealValue] = useState<number>(15000000); // 1.5 Cr
  const [commissionRate, setCommissionRate] = useState<number>(2.5); // 2.5%
  const [agentSplit, setAgentSplit] = useState<number>(65); // 65% agent, 35% agency
  const [applyTds, setApplyTds] = useState<boolean>(true); // 1% TDS standard

  // Preset helpers for indian real estate bounds
  const presets = [
    { label: '50 L', value: 5000000 },
    { label: '1.5 Cr', value: 15000000 },
    { label: '3.0 Cr', value: 30000000 },
    { label: '5.0 Cr', value: 50000000 }
  ];

  // Dynamic calculations
  const totalCommission = (dealValue * commissionRate) / 100;
  const agentEarnings = (totalCommission * agentSplit) / 100;
  const agencyEarnings = totalCommission - agentEarnings;
  const tdsDeduction = applyTds ? (agentEarnings * 1) / 100 : 0;
  const netPayout = agentEarnings - tdsDeduction;

  // Formatting helpers
  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-4 animate-slideup text-xs">
      
      {/* Input Controls */}
      <div className="space-y-3.5">
        
        {/* Deal Type Selection */}
        <div className="space-y-1">
          <span className="text-[9px] font-mono uppercase text-slate-500 block">Property Deal Classification</span>
          <div className="grid grid-cols-4 gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-850">
            {(['Apartment', 'Villa', 'Commercial', 'Plot'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setDealType(type);
                  // Dynamic default commissions based on real-estate standards
                  if (type === 'Apartment') setCommissionRate(2.0);
                  if (type === 'Villa') setCommissionRate(3.0);
                  if (type === 'Commercial') setCommissionRate(4.0);
                  if (type === 'Plot') setCommissionRate(1.5);
                }}
                className={`py-1 rounded text-[9px] font-bold tracking-tight transition ${
                  dealType === type 
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Deal Value Input with presets */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Estimated Transaction Value</label>
            <span className="text-cyan-400 font-mono font-bold">{formatINR(dealValue)}</span>
          </div>
          <div className="relative">
            <input
              type="number"
              value={dealValue}
              onChange={(e) => setDealValue(Number(e.target.value))}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 text-white text-xs"
              required
            />
          </div>
          <div className="flex gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDealValue(p.value)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono transition border ${
                  dealValue === p.value 
                    ? 'bg-slate-900 text-white border-cyan-500/30' 
                    : 'bg-slate-950/40 text-slate-500 border-slate-900 hover:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Commission Rate % slider */}
        <div className="space-y-1 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
          <div className="flex justify-between items-center text-[10px]">
            <span className="font-mono text-slate-400">COMMISSION RATE:</span>
            <span className="text-emerald-400 font-bold font-mono">{commissionRate.toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="8.0"
            step="0.1"
            value={commissionRate}
            onChange={(e) => setCommissionRate(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer h-1 bg-slate-850 rounded"
          />
        </div>

        {/* Agent vs Agency Split slider */}
        <div className="space-y-1 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
          <div className="flex justify-between items-center text-[10px]">
            <span className="font-mono text-slate-400">AGENT RETENTION SHARE:</span>
            <span className="text-cyan-400 font-bold font-mono">{agentSplit}% agent / {100 - agentSplit}% agency</span>
          </div>
          <input
            type="range"
            min="30"
            max="100"
            step="5"
            value={agentSplit}
            onChange={(e) => setAgentSplit(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer h-1 bg-slate-850 rounded"
          />
        </div>

        {/* TDS withholding toggle */}
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/40 border border-slate-900">
          <span className="text-[10px] text-slate-400 font-mono">DEDUCT STANDARD 1% TDS</span>
          <label className="relative inline-flex items-center cursor-pointer select-noneScale">
            <input 
              type="checkbox" 
              checked={applyTds} 
              onChange={(e) => setApplyTds(e.target.checked)}
              className="sr-only peer" 
            />
            <div className="w-8 h-4.5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-500 after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-black"></div>
          </label>
        </div>

      </div>

      {/* CALCULATOR LEDGER OUTPUTS */}
      <div className="pt-2 border-t border-slate-850 space-y-2">
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 space-y-2.5">
          
          <div className="flex justify-between items-center text-[11px] border-b border-slate-900 pb-1.5 text-slate-400">
            <span>Total Commission Pool ({commissionRate}%):</span>
            <span className="font-mono font-bold text-slate-200">{formatINR(totalCommission)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 text-[10px]">
            <div className="space-y-0.5">
              <span className="text-slate-500 font-mono">AGENCY SHARE ({100 - agentSplit}%):</span>
              <p className="font-bold text-slate-300 font-mono">{formatINR(agencyEarnings)}</p>
            </div>
            <div className="space-y-0.5 text-right">
              <span className="text-slate-500 font-mono">GROSS AGENT ({agentSplit}%):</span>
              <p className="font-bold text-slate-300 font-mono">{formatINR(agentEarnings)}</p>
            </div>
          </div>

          {applyTds && (
            <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-900/60 pt-1.5">
              <span className="flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-amber-500" /> 1% RERA TDS Withholding:
              </span>
              <span className="font-mono">{formatINR(tdsDeduction)}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 mt-1 font-sans">
            <span className="font-bold flex items-center gap-1">
              <Coins className="w-4 h-4 text-emerald-400" /> NET AGENT TAKE-HOME:
            </span>
            <span className="font-mono font-extrabold text-sm">{formatINR(netPayout)}</span>
          </div>

        </div>

        <div className="flex items-center gap-1 text-[9px] text-slate-500 font-mono leading-normal">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>Rates are aligned with standard RERA guidelines for brokerages.</span>
        </div>
      </div>

    </div>
  );
}
