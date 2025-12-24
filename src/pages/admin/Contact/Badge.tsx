
import React from 'react';
import { Priority, TicketStatus, AgentStatus, LogAction } from '../../../../types';
import { ShieldAlert, CheckCircle2, AlertCircle, Clock, Timer, Ban, UserCheck, LogOut, Key, Wrench, Activity, Landmark } from 'lucide-react';

interface BadgeProps {
  type: 'priority' | 'status' | 'agent' | 'log' | 'trek';
  value: string;
}

const getColors = (type: string, value: string) => {
  if (type === 'priority') {
    switch (value) {
      case Priority.High: return { css: 'bg-rose-100 text-rose-700 font-bold border-rose-200', icon: <ShieldAlert size={10}/> };
      case Priority.Medium: return { css: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: <AlertCircle size={10}/> };
      case Priority.Low: return { css: 'bg-slate-100 text-slate-500 border-slate-200', icon: <Clock size={10}/> };
    }
  }
  if (type === 'status') {
    switch (value) {
      case TicketStatus.ResolvedByTech: return { css: 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-[0_0_10px_rgba(79,70,229,0.1)] px-2 py-0.5 font-black uppercase tracking-tighter', icon: <Wrench size={10}/> };
      case TicketStatus.ResolvedByAccounts: return { css: 'bg-amber-50 text-amber-700 border-amber-200 shadow-[0_0_10px_rgba(217,119,6,0.1)] px-2 py-0.5 font-black uppercase tracking-tighter', icon: <Landmark size={10}/> };
      case TicketStatus.Escalated: return { css: 'bg-rose-100 text-rose-600 border-rose-300 shadow-md px-3 py-1 font-black scale-105 animate-[pulse_2s_infinite]', icon: <Activity size={10}/> };
      case TicketStatus.Resolved: return { css: 'bg-emerald-50 text-emerald-500 border-emerald-100 scale-90 px-1.5 py-0 opacity-70', icon: <CheckCircle2 size={8}/> };
      case TicketStatus.Open: return { css: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Timer size={10}/> };
      case TicketStatus.InProgress: return { css: 'bg-sky-100 text-sky-700 border-sky-200', icon: <Clock size={10}/> };
    }
  }
  if (type === 'trek') {
    switch(value) {
      case 'Completed': return { css: 'bg-emerald-100 text-emerald-700 border-emerald-200 px-1 py-0 scale-90', icon: <CheckCircle2 size={8}/> };
      case 'Ongoing': return { css: 'bg-blue-100 text-blue-700 border-blue-200 px-1 py-0 scale-90', icon: <Activity size={8}/> };
      case 'Upcoming': return { css: 'bg-amber-50 text-amber-600 border-amber-100 px-1 py-0 scale-90', icon: <Clock size={8}/> };
      default: return { css: 'bg-slate-100 text-slate-600 border-slate-200 px-1 py-0 scale-90', icon: null };
    }
  }
  if (type === 'agent') {
    switch (value) {
      case AgentStatus.Active: return { css: 'text-emerald-600', icon: <UserCheck size={12}/> };
      case AgentStatus.Offline: return { css: 'text-slate-400', icon: <Clock size={12}/> };
      case AgentStatus.OnHold: return { css: 'text-amber-600', icon: <Clock size={12}/> };
      case AgentStatus.Suspended: return { css: 'text-rose-600', icon: <Ban size={12}/> };
    }
  }
  if (type === 'log') {
    switch (value) {
      case LogAction.AutoLogout: return { css: 'text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100', icon: <LogOut size={10}/> };
      case LogAction.Warning: return { css: 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100', icon: <AlertCircle size={10}/> };
      case LogAction.Login: return { css: 'text-emerald-600', icon: <Key size={10}/> };
      case LogAction.Logout: return { css: 'text-slate-500', icon: <LogOut size={10}/> };
    }
  }
  return { css: 'bg-gray-100 text-gray-800 border-gray-200', icon: null };
};

export const Badge: React.FC<BadgeProps> = ({ type, value }) => {
  const { css, icon } = getColors(type, value);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] uppercase font-black tracking-widest border transition-all ${css}`}>
      {icon}
      {value}
    </span>
  );
};
