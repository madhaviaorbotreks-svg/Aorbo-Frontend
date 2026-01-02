import React, { useState, useMemo } from 'react';
import { XMarkIcon } from './icons/Icons';

interface DatePickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (range: { startDate: Date | null, endDate: Date | null }) => void;
}

const ChevronLeftIcon: React.FC<{className?: string}> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);

const ChevronRightIcon: React.FC<{className?: string}> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
);


// FIX: Completed the component implementation by adding a return statement with JSX, which resolves the 'is not assignable to type FC' error.
export const DatePickerModal: React.FC<DatePickerModalProps> = ({ isOpen, onClose, onApply }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const isSameDay = (d1: Date | null, d2: Date | null): boolean => {
        if (!d1 || !d2) return false;
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate();
    };

    const handleDateClick = (day: Date) => {
        // If a start date is selected and the user clicks it again, clear selection.
        if (startDate && !endDate && isSameDay(day, startDate)) {
            setStartDate(null);
            setEndDate(null);
        // If no date is selected, or a full range is selected, start a new selection.
        } else if (!startDate || (startDate && endDate)) {
            setStartDate(day);
            setEndDate(null);
        // If a start date is selected, complete the range.
        } else {
            if (day < startDate) {
                setEndDate(startDate);
                setStartDate(day);
            } else {
                setEndDate(day);
            }
        }
    };

    const handleClear = () => {
        setStartDate(null);
        setEndDate(null);
    };

    const handleApplyClick = () => {
        onApply({ startDate, endDate });
    };

    // FIX: Replaced the potentially problematic 'new Date(year, month)' constructor with a safer 'setMonth' method to resolve the 'Argument of type 'Date' is not assignable to parameter of type 'number'' error.
    const handlePrevMonth = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() - 1);
            return newDate;
        });
    };
    
    const handleNextMonth = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + 1);
            return newDate;
        });
    };

    const calendarGrid = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        const startDayOfWeek = firstDayOfMonth.getDay();

        const grid: (Date | null)[] = [];

        // Days from previous month
        const lastDayOfPrevMonth = new Date(year, month, 0).getDate();
        for (let i = startDayOfWeek; i > 0; i--) {
            grid.push(new Date(year, month - 1, lastDayOfPrevMonth - i + 1));
        }

        // Days of current month
        for (let i = 1; i <= daysInMonth; i++) {
            grid.push(new Date(year, month, i));
        }

        // Days from next month
        const remainingCells = 42 - grid.length; // 6 rows * 7 days
        for (let i = 1; i <= remainingCells; i++) {
            grid.push(new Date(year, month + 1, i));
        }

        return grid;
    }, [currentDate]);

    if (!isOpen) {
        return null;
    }
    
    const today = new Date();

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-slate-200">
                    <h2 className="text-lg font-bold text-slate-900">Select Date Range</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><XMarkIcon className="h-6 w-6"/></button>
                </header>
                <main className="p-4">
                    <div className="flex items-center justify-between mb-4">
                        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-slate-100"><ChevronLeftIcon className="h-5 w-5"/></button>
                        <span className="font-semibold text-slate-800">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-slate-100"><ChevronRightIcon className="h-5 w-5"/></button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 mb-2">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendarGrid.map((day, index) => {
                            if (!day) return <div key={index} />;

                            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                            const isToday = isSameDay(day, today);
                            const isStartDate = isSameDay(day, startDate);
                            const isEndDate = isSameDay(day, endDate);
                            const isInRange = startDate && endDate && day > startDate && day < endDate;

                            let classes = 'w-10 h-10 flex items-center justify-center rounded-full text-sm cursor-pointer transition-colors ';
                            if (!isCurrentMonth) {
                                classes += 'text-slate-300 pointer-events-none';
                            } else {
                                 classes += 'hover:bg-slate-100 ';
                            }
                            if(isToday) classes += 'font-bold text-blue-600 ';

                            if(isStartDate || isEndDate) {
                                classes += 'bg-blue-600 text-white font-bold ';
                            } else if (isInRange) {
                                classes += 'bg-blue-100 text-blue-800 ';
                            }

                            return (
                                <button key={index} onClick={() => handleDateClick(day)} className={classes}>
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>
                </main>
                 <footer className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                    <div className="text-sm">
                        <p className="text-slate-500">Start: <span className="font-medium text-slate-800">{startDate ? startDate.toLocaleDateString() : 'None'}</span></p>
                        <p className="text-slate-500">End: <span className="font-medium text-slate-800">{endDate ? endDate.toLocaleDateString() : 'None'}</span></p>
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={handleClear} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50">
                            Clear
                        </button>
                        <button onClick={handleApplyClick} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">
                            Apply
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};
