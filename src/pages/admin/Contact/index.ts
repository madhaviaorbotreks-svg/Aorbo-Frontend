/**
 * Utility Functions - Pure Helper Functions
 * 
 * Centralized utility functions for formatting, masking, and data manipulation.
 * All functions are pure and side-effect free.
 */

import { AgentLog, Ticket } from '../../../../types';

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatTime = (dateString: string | number): string => {
  return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
};

/**
 * SECURITY: PII Masking
 * Prevents unauthorized exposure of sensitive user data.
 */
export const maskData = (value: string, type: 'email' | 'phone'): string => {
  if (!value) return "--";
  if (type === 'email') {
    const [name, domain] = value.split('@');
    return `${name.substring(0, 2)}***@${domain.substring(0, 3)}***`;
  }
  if (type === 'phone') {
    return value.replace(/.(?=.{4})/g, '*');
  }
  return value;
};

export const formatDuration = (seconds?: number): string => {
  if (seconds === undefined || seconds === 0) return "--";
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

/**
 * Check if duration exceeds performance threshold (5 minutes)
 */
export const isDurationAlert = (seconds?: number): boolean => {
  return (seconds || 0) > 300; // Threshold of 5 minutes
};

export const isWithinDateRange = (dateString: string, fromDate: string, toDate: string): boolean => {
  if (!fromDate && !toDate) return true;
  const d = new Date(dateString);
  d.setHours(0,0,0,0);
  if (fromDate) {
    const f = new Date(fromDate);
    f.setHours(0,0,0,0);
    if (d < f) return false;
  }
  if (toDate) {
    const t = new Date(toDate);
    t.setHours(0,0,0,0);
    if (d > t) return false;
  }
  return true;
};

export const groupTicketsByDay = (tickets: Ticket[]): Record<string, Ticket[]> => {
  const groups: Record<string, Ticket[]> = {};
  tickets.forEach(t => {
    const d = new Date(t.created_at);
    const key = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });
  return groups;
};

export const groupLogsByDay = (logs: AgentLog[]): Record<string, AgentLog[]> => {
  const groups: Record<string, AgentLog[]> = {};
  logs.forEach(log => {
    const key = formatDate(log.timestamp);
    if (!groups[key]) groups[key] = [];
    groups[key].push(log);
  });
  return groups;
};

/**
 * SECURITY: CSV Injection Protection
 * Escapes characters that trigger formula execution in spreadsheet software.
 */
export const downloadCSV = (data: any[], filename: string): void => {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const forbiddenChars = ['=', '+', '-', '@'];

  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(header => {
      let val = String(row[header] || '');
      // Escape formula triggers by prefixing with a single quote
      if (forbiddenChars.some(char => val.startsWith(char))) {
        val = `'${val}`;
      }
      return `"${val.replace(/"/g, '""')}"`;
    }).join(','))
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
