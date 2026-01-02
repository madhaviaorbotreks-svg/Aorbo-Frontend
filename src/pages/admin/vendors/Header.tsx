import React, { useState } from 'react';
import { BellIcon, UserCircleIcon } from './icons/Icons';
import type { Notification } from '../../../Type/performanceTypes';

export const Header: React.FC = () => {
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([
        { id: '1', title: 'Low Credibility Alert', message: 'Vendor "Wilderness Ways" credibility score dropped to 1.5', time: '10 min ago', type: 'alert', isRead: false },
        { id: '2', title: 'New Dispute', message: 'Dispute filed against "Summit Seekers"', time: '1 hour ago', type: 'alert', isRead: false },
        { id: '3', title: 'Target Reached', message: 'Monthly revenue target exceeded by 15%', time: '3 hours ago', type: 'success', isRead: true },
        { id: '4', title: 'System Update', message: 'Platform maintenance scheduled for Sunday', time: '1 day ago', type: 'info', isRead: true },
    ]);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const toggleNotifications = () => {
        setIsNotificationsOpen(!isNotificationsOpen);
    };

    const markAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }

    return (
        <header className="flex items-center justify-between py-2">
            <div className="bg-indigo-600 text-white px-4 py-3 rounded-lg shadow-md min-w-[280px]">
                <h1 className="text-xl font-bold tracking-tight">
                    Vendor Performance Overview
                </h1>
            </div>
            
            <div className="flex items-center space-x-6 relative">
                <div className="relative">
                    <button 
                        onClick={toggleNotifications}
                        className="p-2.5 rounded-full bg-white hover:bg-slate-50 text-indigo-600 shadow-sm border border-slate-200 transition-colors relative"
                    >
                        <BellIcon className="h-6 w-6" />
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 h-3 w-3 bg-rose-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {isNotificationsOpen && (
                        <>
                            <div 
                                className="fixed inset-0 z-40" 
                                onClick={() => setIsNotificationsOpen(false)}
                            ></div>
                            <div className="absolute right-0 top-full mt-3 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                                <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-slate-50/50">
                                    <h3 className="font-bold text-indigo-900">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button onClick={markAsRead} className="text-xs text-indigo-600 hover:underline font-semibold">Mark all read</button>
                                    )}
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.map(note => (
                                        <div key={note.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${note.isRead ? 'opacity-70' : 'bg-indigo-50/30'}`}>
                                            <div className="flex justify-between items-start">
                                                <h4 className={`text-sm font-bold ${note.type === 'alert' ? 'text-rose-600' : note.type === 'success' ? 'text-emerald-600' : 'text-indigo-600'}`}>
                                                    {note.title}
                                                </h4>
                                                <span className="text-xs text-slate-400">{note.time}</span>
                                            </div>
                                            <p className="text-xs text-slate-600 mt-1">{note.message}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-2 text-center border-t border-slate-100 bg-slate-50">
                                    <button className="text-xs font-medium text-indigo-500 hover:text-indigo-700">View All History</button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex items-center space-x-3 pl-6 border-l border-slate-200">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-800">Admin User</p>
                        <p className="text-[11px] text-indigo-600 font-bold uppercase tracking-wider">Super Admin</p>
                    </div>
                    <div className="h-10 w-10 rounded-full border-2 border-indigo-200 p-0.5 shadow-sm overflow-hidden cursor-pointer hover:border-indigo-400 transition-colors">
                        <div className="h-full w-full rounded-full bg-slate-100 flex items-center justify-center">
                             <UserCircleIcon className="h-8 w-8 text-indigo-500" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};