import React, { useState } from 'react';
import { User, SystemNotification, SystemModule } from '../../types';
import { getNotifications, markNotificationsRead, markNotificationAsRead } from '../../services/storage';
import { X, CheckCheck, ExternalLink, ShieldAlert, Calendar, Award, Home, Megaphone, Info, MessageSquareQuote } from 'lucide-react';

interface NotificationModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onNavigateModule: (module: SystemModule) => void;
  onOpenFeedbackModal?: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  user,
  isOpen,
  onClose,
  onNavigateModule,
  onOpenFeedbackModal,
}) => {
  const [notifications, setNotifications] = useState<SystemNotification[]>(() =>
    getNotifications(user.studentId || user.id, user.role)
  );

  if (!isOpen) return null;

  const handleMarkAllRead = () => {
    markNotificationsRead(user.studentId || user.id, user.role);
    setNotifications(getNotifications(user.studentId || user.id, user.role));
  };

  const handleNotificationClick = (n: SystemNotification) => {
    markNotificationAsRead(n.id);
    setNotifications(getNotifications(user.studentId || user.id, user.role));
    onClose();

    const isFeedbackNotif =
      n.linkModule === 'student_feedbacks' ||
      n.linkModule === 'submit_feedback' ||
      n.title.toLowerCase().includes('feedback') ||
      n.message.toLowerCase().includes('feedback');

    if (isFeedbackNotif) {
      if (user.role === 'ADMIN') {
        if (onOpenFeedbackModal) {
          onOpenFeedbackModal();
        } else if (n.linkModule) {
          onNavigateModule(n.linkModule as SystemModule);
        }
      } else {
        onNavigateModule('submit_feedback');
      }
      return;
    }

    if (n.linkModule) {
      onNavigateModule(n.linkModule as SystemModule);
    } else {
      switch (n.type) {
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
  };

  const getIcon = (n: SystemNotification) => {
    const isFeedbackNotif =
      n.linkModule === 'student_feedbacks' ||
      n.linkModule === 'submit_feedback' ||
      n.title.toLowerCase().includes('feedback') ||
      n.message.toLowerCase().includes('feedback');

    if (isFeedbackNotif) {
      return <MessageSquareQuote className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
    }

    switch (n.type) {
      case 'SAFETY':
        return <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />;
      case 'APPOINTMENT':
        return <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'SCHOLARSHIP':
        return <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'DORM':
        return <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'ANNOUNCEMENT':
        return <Megaphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Info className="w-4 h-4 text-slate-600 dark:text-slate-400" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">System Notifications</h3>
            <span
              className={`px-2.5 py-0.5 font-bold text-[10px] rounded-full transition-colors ${
                unreadCount > 0
                  ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {unreadCount > 0 ? `${unreadCount} Unread` : 'All Read'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
              </button>
            )}
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="max-h-96 overflow-y-auto space-y-2.5 custom-scrollbar p-1">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs font-medium">
              No notifications at this time.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 group relative overflow-hidden ${
                  n.isRead
                    ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-slate-900 dark:text-white hover:bg-blue-100/70 dark:hover:bg-blue-950/70 shadow-2xs'
                }`}
              >
                {/* Unread Pill Ribbon Bar */}
                {!n.isRead && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600 dark:bg-blue-400" />
                )}

                <div className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-700 shadow-2xs shrink-0 mt-0.5 ml-1">
                  {getIcon(n)}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold ${!n.isRead ? 'text-blue-950 dark:text-blue-200 font-extrabold' : 'text-slate-700 dark:text-slate-300'}`}>
                      {n.title}
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono shrink-0">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] font-bold text-blue-700 dark:text-blue-400 group-hover:underline flex items-center gap-1 pt-1">
                    {n.linkModule === 'student_feedbacks' || n.title.toLowerCase().includes('feedback') || n.message.toLowerCase().includes('feedback')
                      ? 'Open Student Feedbacks List'
                      : 'Open Module'}{' '}
                    <ExternalLink className="w-3 h-3" />
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="py-2 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
