
import React from 'react';
import { Notification, NotificationType } from '../../../Type/SupportDashboardTypes';
import { formatDistanceToNow } from 'date-fns';
import { BellIcon, ExclamationCircleIcon, CheckCircleIcon, ArrowRightCircleIcon } from './icons';

interface NotificationDropdownProps {
  notifications: Notification[];
  onViewTicket: (ticketId: string) => void;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (notificationId: string) => void;
}

const NotificationIcon: React.FC<{ type: NotificationType }> = ({ type }) => {
    switch (type) {
        case NotificationType.Warning:
            return <ExclamationCircleIcon className="w-5 h-5 text-amber-500" />;
        case NotificationType.Error:
            return <ExclamationCircleIcon className="w-5 h-5 text-rose-500" />;
        case NotificationType.Info:
            return <ArrowRightCircleIcon className="w-5 h-5 text-sky-500" />;
        case NotificationType.Success:
            return <CheckCircleIcon className="w-5 h-5 text-emerald-500" />;
        default:
            return <BellIcon className="w-5 h-5 text-slate-500" />;
    }
};

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ notifications, onViewTicket, onMarkAllAsRead, onMarkAsRead }) => {
  // STRICT REQUIREMENT: Only show the 8 most recent notifications total
  const recentNotifications = notifications.slice(0, 8);

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden animate-fadeIn ring-1 ring-black ring-opacity-5">
      <div className="px-4 py-3 flex justify-between items-center border-b bg-slate-50">
        <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
        {notifications.length > 0 && (
            <button onClick={onMarkAllAsRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                Mark all read
            </button>
        )}
      </div>
      
      {/* 
         Height Logic: 
         Each notification item is approx 72px tall.
         To show 3 items visibly and scroll for the rest: 3 * 72px = ~216px.
         Setting max-h to 230px allows viewing 3 full items plus a hint of the 4th to encourage scrolling.
      */}
      <div className="max-h-[230px] overflow-y-auto custom-scrollbar">
        {recentNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-slate-400">
            <BellIcon className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm font-medium">No new notifications</p>
          </div>
        ) : (
          recentNotifications.map(n => (
            <button
              key={n.id}
              onClick={() => {
                onViewTicket(n.ticketId);
                if (!n.read) onMarkAsRead(n.id);
              }}
              className={`w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors flex items-start gap-3 group ${!n.read ? 'bg-indigo-50/60' : 'bg-white'}`}
            >
              <div className="flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <NotificationIcon type={n.type} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs leading-5 ${!n.read ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}`}>
                    {n.message}
                </p>
                <p className="text-[10px] text-slate-400 mt-1 font-medium">
                    {formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}
                </p>
              </div>
              {!n.read && (
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0 animate-pulse"></div>
              )}
            </button>
          ))
        )}
      </div>
      
      {/* Footer if there are more notifications in the buffer that were cut off by the slice(0,8) logic, though UI limits to 8 total as per request */}
      {notifications.length > 8 && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-center">
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">
                  Showing recent {recentNotifications.length}
              </p>
          </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
