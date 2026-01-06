
import React, { useState, useRef, useEffect } from 'react';
import { User, Ticket, Notification } from '../../../Type/SupportDashboardTypes';
import { BellIcon, UserIcon, CogIcon } from './icons';
import NotificationDropdown from './NotificationDropdown';

interface HeaderProps {
  user: User;
  onSwitchUser: () => void;
  notifications: Notification[];
  unreadCount: number;
  onViewTicket: (ticket: Ticket) => void;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (notificationId: string) => void;
  tickets: Ticket[];
  onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onSwitchUser, notifications, unreadCount, onViewTicket, onMarkAllAsRead, onMarkAsRead, tickets, onOpenSettings }) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const handleViewTicketFromNotification = (ticketId: string) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (ticket) {
      onViewTicket(ticket);
      setIsNotificationsOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="bg-gradient-to-r from-violet-600 to-indigo-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-white font-bold text-xl tracking-tight flex items-center gap-2">
               <svg className="w-8 h-8 text-white opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               Support Dashboard
            </div>
          </div>
          <div className="flex items-center space-x-5">
             <div className="relative" ref={notificationRef}>
              <button onClick={() => setIsNotificationsOpen(prev => !prev)} className="relative p-1.5 rounded-full text-indigo-100 hover:text-white hover:bg-white/10 focus:outline-none transition-colors">
                <span className="sr-only">View notifications</span>
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                   <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white ring-2 ring-violet-600 shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 z-50">
                    <NotificationDropdown 
                    notifications={notifications}
                    onViewTicket={handleViewTicketFromNotification}
                    onMarkAllAsRead={onMarkAllAsRead}
                    onMarkAsRead={onMarkAsRead}
                    />
                </div>
              )}
            </div>
            
            <button onClick={onOpenSettings} className="p-1.5 rounded-full text-indigo-100 hover:text-white hover:bg-white/10 focus:outline-none transition-colors">
                <span className="sr-only">Open settings</span>
                <CogIcon className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-3 pl-4 border-l border-white/20">
                <div className="relative">
                    <UserIcon className="h-9 w-9 text-indigo-600 rounded-full bg-white p-1.5 shadow-sm" />
                    <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-violet-600" />
                </div>
                <div className="hidden md:block">
                    <div className="text-sm font-semibold text-white">{user.name}</div>
                    <div className="text-xs text-indigo-200">{user.role} &bull; {user.team}</div>
                </div>
            </div>
            <button
              onClick={onSwitchUser}
              className="ml-2 px-4 py-1.5 text-sm font-medium text-indigo-600 bg-white rounded-full hover:bg-indigo-50 shadow-sm transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
