import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, MapPin, User, Building, Clock, Move, AlertCircle } from 'lucide-react';
import { SiteVisit } from '../types';

interface SiteVisitCalendarProps {
  visits: SiteVisit[];
  onRescheduleVisit: (visitId: string, newDateStr: string) => Promise<void>;
  onSelectVisit?: (visit: SiteVisit) => void;
}

export function SiteVisitCalendar({ visits, onRescheduleVisit, onSelectVisit }: SiteVisitCalendarProps) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date('2026-07-01')); // Center on July 2026 as per mock dataset
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const setToday = () => {
    setCurrentDate(new Date());
  };

  // Generate calendar days
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun, 6 = Sat
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const calendarDays: { dateStr: string; dayNum: number; isCurrentMonth: boolean; date: Date }[] = [];

  // Pad previous month days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const padDate = new Date(year, month - 1, dayNum);
    const dateStr = padDate.toISOString().split('T')[0];
    calendarDays.push({ dateStr, dayNum, isCurrentMonth: false, date: padDate });
  }

  // Current month days
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const curDate = new Date(year, month, i);
    const dateStr = curDate.toISOString().split('T')[0];
    calendarDays.push({ dateStr, dayNum: i, isCurrentMonth: true, date: curDate });
  }

  // Pad next month days to make calendar grids full rows of 7 (usually 42 boxes)
  const remainingSlots = 42 - calendarDays.length;
  for (let i = 1; i <= remainingSlots; i++) {
    const nextDate = new Date(year, month + 1, i);
    const dateStr = nextDate.toISOString().split('T')[0];
    calendarDays.push({ dateStr, dayNum: i, isCurrentMonth: false, date: nextDate });
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Match visits to specific dates
  const getVisitsForDate = (dateStr: string) => {
    return visits.filter(visit => {
      if (!visit.scheduledAt) return false;
      return visit.scheduledAt.split('T')[0] === dateStr;
    });
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, visitId: string) => {
    e.dataTransfer.setData('text/plain', visitId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    if (dragOverDay !== dateStr) {
      setDragOverDay(dateStr);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverDay(null);
  };

  const handleDrop = async (e: React.DragEvent, targetDateStr: string) => {
    e.preventDefault();
    setDragOverDay(null);
    const visitId = e.dataTransfer.getData('text/plain');
    if (!visitId) return;

    // Find the original visit and keep its hour/time if any, or assign standard 10:00 AM slot
    const originalVisit = visits.find(v => v.id === visitId);
    if (!originalVisit) return;

    let timePart = '10:00:00';
    if (originalVisit.scheduledAt.includes('T')) {
      timePart = originalVisit.scheduledAt.split('T')[1];
    }

    const newScheduledAt = `${targetDateStr}T${timePart}`;
    await onRescheduleVisit(visitId, newScheduledAt);
  };

  const monthLabel = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="p-5 rounded-2xl bg-[#0e1423] border border-slate-800 space-y-4 shadow-xl">
      
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-850">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-500/20">
            <Calendar className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              Tour Schedule Matrix
            </h3>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Drag cards to reschedule visits instantly</p>
          </div>
        </div>

        {/* Date navigations */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
          <button 
            onClick={prevMonth}
            className="p-1.5 rounded-lg bg-slate-950 text-slate-400 hover:text-white border border-slate-850 hover:bg-slate-900 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-xs font-bold text-slate-200 font-mono min-w-36 text-center bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-850">
            {monthLabel}
          </span>

          <button 
            onClick={nextMonth}
            className="p-1.5 rounded-lg bg-slate-950 text-slate-400 hover:text-white border border-slate-850 hover:bg-slate-900 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Drag instructions */}
      <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl flex items-center gap-2 text-[10px] text-cyan-400 font-mono">
        <Move className="w-4 h-4 shrink-0 stroke-[2.5]" />
        <span>TIPS: Hover and grab scheduled cards. Drop them on any day cell to trigger real-time agenda re-routing.</span>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px] border border-slate-850/80 rounded-xl overflow-hidden">
          
          {/* Weekday headers */}
          <div className="grid grid-cols-7 bg-slate-950/60 border-b border-slate-850 font-mono text-[10px] uppercase font-bold text-slate-400 text-center py-2.5">
            {weekdays.map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-7 bg-slate-950/20 divide-x divide-y divide-slate-850/80 border-t border-l border-slate-850/20">
            {calendarDays.map(({ dateStr, dayNum, isCurrentMonth, date }, idx) => {
              const dayVisits = getVisitsForDate(dateStr);
              const isOver = dragOverDay === dateStr;
              
              return (
                <div
                  key={`${dateStr}-${idx}`}
                  onDragOver={(e) => handleDragOver(e, dateStr)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, dateStr)}
                  className={`min-h-[105px] p-2 flex flex-col justify-between transition-colors relative group select-none ${
                    isCurrentMonth ? 'bg-[#0a0d17]/50 text-slate-200' : 'bg-slate-950/30 text-slate-600'
                  } ${isOver ? 'bg-cyan-950/30 border border-cyan-500/50 z-10' : ''}`}
                >
                  {/* Day number */}
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      isCurrentMonth ? 'text-slate-400 group-hover:text-cyan-400' : 'text-slate-600'
                    }`}>
                      {dayNum}
                    </span>
                    {dayVisits.length > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    )}
                  </div>

                  {/* Day Visits List */}
                  <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[75px] pr-0.5 scrollbar-thin">
                    {dayVisits.map(visit => (
                      <div
                        key={visit.id}
                        draggable="true"
                        onDragStart={(e) => handleDragStart(e, visit.id)}
                        onClick={() => onSelectVisit && onSelectVisit(visit)}
                        className={`p-1.5 rounded text-[10px] bg-slate-900 border border-slate-800 hover:border-cyan-500/40 cursor-grab active:cursor-grabbing transition-all space-y-1 relative group/card shadow ${
                          visit.status === 'Cancelled' ? 'opacity-40 border-slate-800 line-through' :
                          visit.status === 'Completed' ? 'border-emerald-500/20 bg-emerald-950/10' : 'border-slate-800'
                        }`}
                        title="Drag to reschedule"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-slate-200 truncate block font-sans" style={{ maxWidth: '65px' }}>
                            {visit.customerName}
                          </span>
                          <span className="text-[8px] font-mono text-cyan-400/80 bg-slate-950 px-1 rounded block">
                            {visit.scheduledAt.includes('T') ? visit.scheduledAt.split('T')[1].slice(0, 5) : '10:00'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-[8px] text-slate-400 truncate">
                          <Building className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                          <span className="truncate">{visit.propertyName}</span>
                        </div>
                        
                        {/* Status tag */}
                        <div className="flex items-center justify-between text-[7px] pt-1 border-t border-slate-850/60 font-mono uppercase">
                          <span className={
                            visit.status === 'Scheduled' ? 'text-cyan-400 font-bold' :
                            visit.status === 'Completed' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'
                          }>
                            {visit.status}
                          </span>
                          <Move className="w-2 h-2 text-slate-600 group-hover/card:text-cyan-400" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Indicator of matching day */}
                  {isOver && (
                    <div className="absolute inset-0 border-2 border-dashed border-cyan-500/50 rounded pointer-events-none flex items-center justify-center bg-cyan-950/20">
                      <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-wider">DROP HERE</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>

    </div>
  );
}
