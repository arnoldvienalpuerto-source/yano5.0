import React from 'react';
import { User, SystemModule } from '../../types';
import { Modal } from './Modal';
import { getNotifications, markNotificationsRead } from '../../services/storage';
import { Bell, CheckCheck, ShieldAlert, Calendar, Award, Home, Megaphone, Info } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onNavigateModule?: (module: SystemModule) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose, user, onNavigateModule }) => {
  const notifications = getNotifications(user.studentId || user.id, user.role);

  const handleMarkAllRead = () => {
    markNotificationsRead(user.studentId || user.id, user.role);
    window.dispatchEvent(new Event('osas_storage_updated'));
  };

  const handleNotificationClick = (notif: any) => {
    markNotificationsRead(user.studentId || user.id, user.role);
    window.dispatchEvent(new Event('osas_storage_updated'));
    onClose();
    if (onNavigateModule) {
      if (notif.linkModule) {
        onNavigateModule(notif.linkModule as SystemModule);
      } else {
        switch (notif.type) {
          case 'SAFETY':
            onNavigateModule('safety_reports');
            break;
          case 'APPOINTMENT':
            onNavigateModule('appointments');
            break;
          case 'SCHOLARSHIP':
            onNavigateModule('scholarship');
            break;
          case 'DORM':
            onNavigateModule('dormitory');
            break;
          case 'ANNOUNCEMENT':
            onNavigateModule('announcements');
            break;
          default:
            onNavigateModule('dashboard');
        }
      }
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'SAFETY':
        return <ShieldAlert className="w-4 h-4 text-red-600" />;
      case 'APPOINTMENT':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      case 'SCHOLARSHIP':
        return <Award className="w-4 h-4 text-amber-600" />;
      case 'DORM':
        return <Home className="w-4 h-4 text-emerald-600" />;
      case 'ANNOUNCEMENT':
        return <Megaphone className="w-4 h-4 text-purple-600" />;
      default:
        return <Info className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="System Notifications" subtitle="Incoming activity alerts & transactions" maxWidth="md">
      <div className="space-y-4">
        {notifications.length > 0 && (
          <div className="flex justify-end">
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <CheckCheck className="w-4 h-4" /> Mark all as read
            </button>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Bell className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-medium">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer hover:border-blue-300 ${
                  notif.isRead
                    ? 'bg-slate-50/80 border-slate-200/60 text-slate-600 hover:bg-slate-100'
                    : 'bg-blue-50/50 border-blue-200 text-slate-900 font-medium hover:bg-blue-100/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-2xs border border-slate-200 shrink-0">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{notif.title}</h4>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
