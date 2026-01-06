import React, { useState, useMemo } from 'react';

interface DatePickerProps {
  initialDate: Date | null;
  onApply: (date: Date | null) => void;
  onClose: () => void;
}

const DatePicker: React.FC<DatePickerProps> = ({ initialDate, onApply, onClose }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate ? new Date(initialDate) : null);
  const [currentMonth, setCurrentMonth] = useState<Date>(initialDate || new Date());

  const daysInMonth = useMemo(() => {
    const date = new Date(currentMonth);
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    
    const startDate = new Date(Date.UTC(year, month, 1));
    const endDate = new Date(Date.UTC(year, month + 1, 0));
    
    const days = [];
    const startDayOfWeek = startDate.getUTCDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      const prevMonthDay = new Date(startDate);
      prevMonthDay.setUTCDate(prevMonthDay.getUTCDate() - (startDayOfWeek - i));
      days.push({ date: prevMonthDay, isCurrentMonth: false });
    }
    
    for (let i = 1; i <= endDate.getUTCDate(); i++) {
      days.push({ date: new Date(Date.UTC(year, month, i)), isCurrentMonth: true });
    }

    const endDayOfWeek = endDate.getUTCDay();
    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
        for (let i = 1; i <= remainingDays; i++) {
            const nextMonthDay = new Date(endDate);
            nextMonthDay.setUTCDate(endDate.getUTCDate() + i);
            days.push({ date: nextMonthDay, isCurrentMonth: false });
        }
    }
    
    return days;
  }, [currentMonth]);

  const handleDateClick = (date: Date) => {
    if (selectedDate && selectedDate.getTime() === date.getTime()) {
      setSelectedDate(null); // Clear selection if same date is clicked
    } else {
      setSelectedDate(date);
    }
  };

  const handleClear = () => {
    setSelectedDate(null);
  };
  
  const handleApply = () => {
    onApply(selectedDate);
    onClose();
  };

  const changeMonth = (offset: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setUTCMonth(newMonth.getUTCMonth() + offset);
    setCurrentMonth(newMonth);
  };

  const today = new Date();

  return (
    <div className="bg-white rounded-lg shadow-2xl p-4 w-80 border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <div className="font-semibold text-slate-800">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
        </div>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map(({ date, isCurrentMonth }) => {
          const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
          const isToday = date.getUTCFullYear() === today.getUTCFullYear() && date.getUTCMonth() === today.getUTCMonth() && date.getUTCDate() === today.getUTCDate();
          
          let classes = "w-10 h-10 flex items-center justify-center rounded-full cursor-pointer transition-colors text-sm ";
          if (isCurrentMonth) {
            classes += "hover:bg-blue-100 ";
            if (isSelected) {
              classes += "bg-blue-600 text-white font-semibold ";
            } else if (isToday) {
              classes += "bg-slate-200 text-slate-800 font-medium ";
            } else {
              classes += "text-slate-700 ";
            }
          } else {
            classes += "text-slate-300 ";
          }
          
          return (
            <div key={date.toISOString()} className={classes} onClick={() => handleDateClick(date)}>
              {date.getUTCDate()}
            </div>
          );
        })}
      </div>
      <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-slate-200">
        <button onClick={handleClear} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400">Clear</button>
        <button onClick={handleApply} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Apply</button>
      </div>
    </div>
  );
};

export default DatePicker;