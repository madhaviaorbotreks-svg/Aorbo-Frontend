
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CalendarIcon, ChevronDownIcon } from "./Icons";
type DatePickerMode = 'monthly' | 'yearly' | 'custom';

interface DatePickerProps {
  onDateRangeChange: (range: { start: Date; end: Date }) => void;
}

const formatDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const DatePicker: React.FC<DatePickerProps> = ({ onDateRangeChange }) => {
  const [mode, setMode] = useState<DatePickerMode>('monthly');
  const [currentDate, setCurrentDate] = useState(new Date());

  // State for custom calendar
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(new Date());

  // Calculate current month bounds for initial state
  const initialStart = new Date();
  initialStart.setDate(1);
  initialStart.setHours(0, 0, 0, 0);

  const initialEnd = new Date(initialStart);
  initialEnd.setMonth(initialEnd.getMonth() + 1);
  initialEnd.setDate(0);
  initialEnd.setHours(23, 59, 59, 999);

  const [startDate, setStartDate] = useState<Date | null>(initialStart);
  const [endDate, setEndDate] = useState<Date | null>(initialEnd);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Propagate date range changes
  useEffect(() => {
    let start: Date | null = null;
    let end: Date | null = null;

    if (mode === 'monthly') {
      start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    } else if (mode === 'yearly') {
      start = new Date(currentDate.getFullYear(), 0, 1);
      end = new Date(currentDate.getFullYear(), 11, 31);
    } else if (mode === 'custom') {
      start = startDate;
      end = endDate;
    }

    if (start && end) {
      const rangeStart = new Date(start);
      rangeStart.setHours(0, 0, 0, 0);

      const rangeEnd = new Date(end);
      rangeEnd.setHours(23, 59, 59, 999);

      onDateRangeChange({ start: rangeStart, end: rangeEnd });
    }
  }, [mode, currentDate, startDate, endDate, onDateRangeChange]);

  // Click outside to close calendar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleModeChange = (newMode: DatePickerMode) => {
    setMode(newMode);
    if (newMode !== 'custom') {
      setCalendarOpen(false);
    }
  };

  const handleDateChange = (direction: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (mode === 'monthly') {
        newDate.setMonth(prev.getMonth() + direction);
      } else {
        newDate.setFullYear(prev.getFullYear() + direction);
      }
      return newDate;
    });
  };

  const handleDayClick = (day: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
    } else {
      if (day.getTime() === startDate.getTime()) {
        setStartDate(null);
        return;
      }
      if (day < startDate) {
        setEndDate(startDate);
        setStartDate(day);
      } else {
        setEndDate(day);
      }
    }
  };

  const handleMonthNav = (direction: number) => {
    setDisplayMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };

  const renderCalendar = () => {
    const year = displayMonth.getFullYear();
    const month = displayMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10"></div>);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate = new Date(year, month, i);
      const isStart = startDate && dayDate.toDateString() === startDate.toDateString();
      const isEnd = endDate && dayDate.toDateString() === endDate.toDateString();
      const isInRange = startDate && endDate && dayDate > startDate && dayDate < endDate;
      const isHovering = hoverDate && startDate && !endDate &&
        ((dayDate > startDate && dayDate <= hoverDate) || (dayDate < startDate && dayDate >= hoverDate));

      days.push(
        <button
          key={i}
          onClick={() => handleDayClick(dayDate)}
          onMouseEnter={() => setHoverDate(dayDate)}
          onMouseLeave={() => setHoverDate(null)}
          className={`h-10 w-10 text-[11px] font-bold flex items-center justify-center transition-all relative z-10 rounded-lg
            ${isStart || isEnd ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'text-gray-300 hover:bg-gray-800'} 
            ${isInRange || isHovering ? 'bg-cyan-500/20 text-cyan-300' : ''} 
          `}
        >
          {i}
        </button>
      );
    }

    return (
      <div
        ref={calendarRef}
        className="absolute top-full left-0 mt-4 bg-[#0a0c10] border border-gray-800/80 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-6 z-[9999] w-[340px] animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => handleMonthNav(-1)} className="text-gray-500 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800">
            <span className="text-sm font-bold">←</span>
          </button>
          <span className="font-black text-[10px] text-white uppercase tracking-[0.2em]">
            {displayMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => handleMonthNav(1)} className="text-gray-500 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800">
            <span className="text-sm font-bold">→</span>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-4">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="text-center text-[9px] font-black text-gray-600 tracking-[0.2em] pb-3">
              {day}
            </div>
          ))}
          {days}
        </div>

        <div className="mt-8 pt-5 border-t border-gray-800/60 flex justify-between items-center">
          <div className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em]">
            Selected Range
          </div>
          <button
            onClick={() => { setStartDate(null); setEndDate(null); }}
            className="text-[10px] text-[#ff433d] font-black uppercase tracking-[0.15em] hover:brightness-125 transition-all"
          >
            CLEAR
          </button>
        </div>
      </div>
    );
  };

  const ToggleButton = ({ currentMode, mode, children, onClick }: { currentMode: DatePickerMode, mode: DatePickerMode, children?: React.ReactNode, onClick: (mode: DatePickerMode) => void }) => (
    <button
      onClick={() => onClick(mode)}
      className={`px-6 py-2.5 text-[10px] font-black transition-all duration-300 rounded-xl tracking-[0.1em] uppercase ${currentMode === mode
        ? 'bg-cyan-500 text-white shadow-xl shadow-cyan-500/20'
        : 'text-gray-500 hover:text-gray-300'
        }`}
    >
      {children}
    </button>
  );

  const displayString = useMemo(() => {
    if (mode === 'monthly') return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (mode === 'yearly') return currentDate.getFullYear().toString();
    if (startDate && endDate) return `${formatDate(startDate)} - ${formatDate(endDate)}`;
    if (startDate) return formatDate(startDate);
    return 'Select Date Range';
  }, [mode, currentDate, startDate, endDate]);

  return (
    <div className="flex flex-col lg:flex-row items-center gap-6">
      {/* Mode Switcher */}
      <div className="flex items-center p-1.5 bg-gray-950/40 border border-gray-800/60 rounded-2xl backdrop-blur-md">
        <ToggleButton currentMode={mode} mode="monthly" onClick={handleModeChange}>Monthly</ToggleButton>
        <ToggleButton currentMode={mode} mode="yearly" onClick={handleModeChange}>Yearly</ToggleButton>
        <ToggleButton currentMode={mode} mode="custom" onClick={handleModeChange}>Custom</ToggleButton>
      </div>

      {/* Date Display & Nav */}
      <div className="relative">
        <div className="flex items-center bg-gray-950/40 border border-gray-800/60 rounded-2xl overflow-hidden backdrop-blur-md shadow-inner">
          {mode !== 'custom' ? (
            <>
              <button
                onClick={() => handleDateChange(-1)}
                className="px-5 py-3 text-gray-500 hover:text-white hover:bg-gray-800/60 transition-all border-r border-gray-800/60"
              >
                ←
              </button>
              <div className="px-8 py-3 min-w-[180px] text-center">
                <span className="text-[10px] font-black text-white uppercase tracking-[0.15em]">{displayString}</span>
              </div>
              <button
                onClick={() => handleDateChange(1)}
                className="px-5 py-3 text-gray-500 hover:text-white hover:bg-gray-800/60 transition-all border-l border-gray-800/60"
              >
                →
              </button>
            </>
          ) : (
            <button
              onClick={() => setCalendarOpen(!isCalendarOpen)}
              className={`flex items-center space-x-4 px-8 py-3 transition-all hover:bg-gray-800/40 ${isCalendarOpen ? 'bg-gray-800/40' : ''}`}
            >
              <CalendarIcon />
              <span className="text-[10px] font-black text-white uppercase tracking-[0.15em] whitespace-nowrap">{displayString}</span>
              <ChevronDownIcon />
            </button>
          )}
        </div>

        {isCalendarOpen && mode === 'custom' && renderCalendar()}
      </div>
    </div>
  );
};

export default DatePicker;
