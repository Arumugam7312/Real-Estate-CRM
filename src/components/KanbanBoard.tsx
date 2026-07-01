import React, { useState } from 'react';
import { 
  DollarSign, ArrowLeft, ArrowRight, TrendingUp, Calendar, 
  ChevronRight, Sparkles, User, Building, Award, Plus, Coins 
} from 'lucide-react';
import { Deal, DealStage } from '../types';

interface KanbanBoardProps {
  deals: Deal[];
  onUpdateDealStage: (dealId: string, nextStage: DealStage) => void;
  onAddDeal?: (deal: Partial<Deal>) => void;
}

export default function KanbanBoard({
  deals,
  onUpdateDealStage,
  onAddDeal,
}: KanbanBoardProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDealCustomer, setNewDealCustomer] = useState('');
  const [newDealValue, setNewDealValue] = useState('');
  const [newDealProperty, setNewDealProperty] = useState('');
  const [newDealStage, setNewDealStage] = useState<DealStage>('Lead');

  const stages: DealStage[] = [
    'Lead',
    'Qualified',
    'Site Visit',
    'Negotiation',
    'Documentation',
    'Payment',
    'Closed',
  ];

  // Map stage colors for column top indicators
  const getStageColor = (stage: DealStage) => {
    switch (stage) {
      case 'Lead': return 'border-t-2 border-t-slate-500 bg-slate-500/10 text-slate-300';
      case 'Qualified': return 'border-t-2 border-t-blue-500 bg-blue-500/10 text-blue-300';
      case 'Site Visit': return 'border-t-2 border-t-purple-500 bg-purple-500/10 text-purple-300';
      case 'Negotiation': return 'border-t-2 border-t-amber-500 bg-amber-500/10 text-amber-300';
      case 'Documentation': return 'border-t-2 border-t-indigo-500 bg-indigo-500/10 text-indigo-300';
      case 'Payment': return 'border-t-2 border-t-pink-500 bg-pink-500/10 text-pink-300';
      case 'Closed': return 'border-t-2 border-t-emerald-500 bg-emerald-500/10 text-emerald-300';
      default: return 'border-t-2 border-t-slate-500';
    }
  };

  const getStageTextClass = (stage: DealStage) => {
    switch (stage) {
      case 'Lead': return 'text-slate-400';
      case 'Qualified': return 'text-blue-400';
      case 'Site Visit': return 'text-purple-400';
      case 'Negotiation': return 'text-amber-400';
      case 'Documentation': return 'text-indigo-400';
      case 'Payment': return 'text-pink-400';
      case 'Closed': return 'text-emerald-400';
      default: return 'text-slate-400';
    }
  };

  // Indian currency formatting helper (₹ format: e.g. 10,00,000)
  const formatIndianCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Calculate high-level pipeline stats
  const totalPipelineValue = deals.reduce((acc, deal) => acc + deal.totalDealValue, 0);
  const totalCommissions = deals.reduce((acc, deal) => acc + deal.commissionEarned, 0);
  const wonDealsCount = deals.filter(d => d.stage === 'Closed').length;

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealCustomer || !newDealValue || !newDealProperty) return;

    if (onAddDeal) {
      onAddDeal({
        customerName: newDealCustomer,
        propertyName: newDealProperty,
        totalDealValue: Number(newDealValue),
        bookingAmount: Number(newDealValue) * 0.05,
        stage: newDealStage,
        commissionRate: 2.0,
        commissionEarned: Number(newDealValue) * 0.02,
        estimatedClosureDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      });
    }

    // Reset
    setNewDealCustomer('');
    setNewDealValue('');
    setNewDealProperty('');
    setShowAddModal(false);
  };

  return (
    <div id="deals-kanban-board" className="space-y-6">
      {/* Kanban Stat Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
              REVENUE FORECAST
            </p>
            <h3 className="text-xl font-display font-bold text-white mt-1">
              {formatIndianCurrency(totalPipelineValue)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Aggregated pipeline values</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
              ESTIMATED COMMISSIONS
            </p>
            <h3 className="text-xl font-display font-bold text-cyan-400 mt-1">
              {formatIndianCurrency(totalCommissions)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Average rate: 2.2% commission</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Coins className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
              CLOSED / WON DEALS
            </p>
            <h3 className="text-xl font-display font-bold text-white mt-1">
              {wonDealsCount} <span className="text-xs text-slate-400 font-normal">of {deals.length} deals</span>
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Conversions: {((wonDealsCount / (deals.length || 1)) * 100).toFixed(0)}% rate
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <Award className="w-5 h-5 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Pipeline Toolbar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-display font-semibold text-white">Deal Stages & Progression</h2>
          <p className="text-xs text-slate-400">Track purchase stages and progress conversions seamlessly</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Custom Deal
        </button>
      </div>

      {/* Columns Container */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter(d => d.stage === stage);
          const stageTotal = stageDeals.reduce((sum, d) => sum + d.totalDealValue, 0);

          return (
            <div key={stage} className="min-w-[200px] flex flex-col rounded-2xl bg-slate-950/40 border border-slate-900 overflow-hidden">
              {/* Column Header */}
              <div className={`p-3 border-b border-slate-900 flex flex-col gap-1 ${getStageColor(stage)}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold font-display truncate pr-1">{stage}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-900/60 font-semibold">
                    {stageDeals.length}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-medium text-slate-400 truncate">
                  ₹{(stageTotal / 100000).toFixed(1)} Lakhs
                </span>
              </div>

              {/* Cards wrapper */}
              <div className="flex-1 p-2 space-y-2.5 overflow-y-auto max-h-[480px]">
                {stageDeals.length === 0 ? (
                  <div className="h-20 flex items-center justify-center border border-dashed border-slate-900 rounded-xl text-[10px] text-slate-600">
                    Empty Stage
                  </div>
                ) : (
                  stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="p-3 rounded-xl bg-[#0e1423] border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300 relative group"
                    >
                      {/* Customer Info */}
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-[11px] font-semibold text-slate-200 truncate max-w-[130px]">
                            {deal.customerName}
                          </p>
                          <p className="text-[9px] text-slate-400 truncate max-w-[130px] flex items-center gap-1 mt-0.5">
                            <Building className="w-3 h-3 text-cyan-500 shrink-0" /> {deal.propertyName}
                          </p>
                        </div>
                      </div>

                      {/* Values */}
                      <div className="mt-2.5 pt-2 border-t border-slate-900 flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-500 font-mono">Deal Value:</span>
                          <span className="text-slate-200 font-semibold">{formatIndianCurrency(deal.totalDealValue)}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-500 font-mono">Commission:</span>
                          <span className="text-cyan-400 font-semibold font-mono">+{formatIndianCurrency(deal.commissionEarned)}</span>
                        </div>
                      </div>

                      {/* Close Date */}
                      <div className="mt-2.5 flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                        <Calendar className="w-3 h-3 text-cyan-500" />
                        <span>Est: {deal.estimatedClosureDate}</span>
                      </div>

                      {/* Manual Progression Arrows (Simulating Drag Stage Transitions) */}
                      <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between">
                        {stages.indexOf(stage) > 0 ? (
                          <button
                            onClick={() => onUpdateDealStage(deal.id, stages[stages.indexOf(stage) - 1])}
                            className="p-1 rounded bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-900 transition"
                            title="Move Back"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                        ) : <div className="w-5" />}

                        <span className="text-[9px] font-mono uppercase text-cyan-400/80 tracking-widest font-semibold px-1 py-0.5 bg-cyan-950/40 rounded">
                          Move Deal
                        </span>

                        {stages.indexOf(stage) < stages.length - 1 ? (
                          <button
                            onClick={() => onUpdateDealStage(deal.id, stages[stages.indexOf(stage) + 1])}
                            className="p-1 rounded bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-900 transition"
                            title="Move Forward"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : <div className="w-5" />}
                      </div>

                      {/* Full Dropdown Overlay for instant moving */}
                      <div className="mt-2 flex items-center gap-1">
                        <span className="text-[8px] font-mono text-slate-500">Stage:</span>
                        <select
                          value={stage}
                          onChange={(e) => onUpdateDealStage(deal.id, e.target.value as DealStage)}
                          className="text-[9px] bg-slate-950 border border-slate-850 rounded px-1 text-slate-300 w-full font-sans cursor-pointer focus:outline-none"
                        >
                          {stages.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD DEAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-md font-display font-bold text-white flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-cyan-400" /> Create Deal Pipeline Record
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Add a new CRM purchase opportunity with booking details, projected closure dates, and commission configurations.
            </p>

            <form onSubmit={handleCreateDeal} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Customer / Lead Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Mahindra"
                  value={newDealCustomer}
                  onChange={(e) => setNewDealCustomer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Interested Project / Property</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Palms Villa 14"
                  value={newDealProperty}
                  onChange={(e) => setNewDealProperty(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Deal Value (₹ INR)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 15000000"
                    value={newDealValue}
                    onChange={(e) => setNewDealValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Pipeline Stage</label>
                  <select
                    value={newDealStage}
                    onChange={(e) => setNewDealStage(e.target.value as DealStage)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    {stages.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-950 transition text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black font-semibold transition text-xs"
                >
                  Create Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
