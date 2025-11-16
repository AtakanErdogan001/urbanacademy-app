import { Bell, User, LogOut, Home, BookOpen, LayoutDashboard, Settings } from 'lucide-react';
import { useAuth, canManageCourses } from '../../contexts/AuthContext';
import { useNavigate } from '../Router';
import { useEffect, useState } from 'react';
import { notificationService } from '../../services/notificationService';

export function Navbar() {
  const { profile, signOut, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [profile]);

  const loadNotifications = async () => {
    if (!profile) return;
    const count = await notificationService.getUnreadCount(profile.id);
    setUnreadCount(count);

    if (showNotifications) {
      const notifs = await notificationService.getNotificationsForUser(profile.id);
      setNotifications(notifs);
    }
  };

  const handleNotificationClick = async () => {
    if (!profile) return;
    const notifs = await notificationService.getNotificationsForUser(profile.id);
    setNotifications(notifs);
    setShowNotifications(!showNotifications);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <button onClick={() => navigate('/')} className="text-xl font-bold text-slate-900">
              Urban Data Academy
            </button>
            <div className="flex space-x-1">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-3 py-2 text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => navigate('/courses')}
                className="px-3 py-2 text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Courses
              </button>
              {canManageCourses(profile) && (
                <button
                  onClick={() => navigate('/admin')}
                  className="px-3 py-2 text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Admin
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={handleNotificationClick}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 max-h-96 overflow-y-auto z-50">
                  <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={async () => {
                          if (profile) {
                            await notificationService.markAllAsRead(profile.id);
                            loadNotifications();
                          }
                        }}
                        className="text-xs text-emerald-600 hover:text-emerald-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-slate-500">No notifications</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-4 hover:bg-slate-50 cursor-pointer ${!notif.is_read ? 'bg-emerald-50' : ''}`}
                          onClick={async () => {
                            await notificationService.markNotificationAsRead(notif.id);
                            setShowNotifications(false);
                            loadNotifications();
                          }}
                        >
                          <p className="text-sm text-slate-900">{getNotificationMessage(notif)}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(notif.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center space-x-2 hover:bg-slate-100 rounded-lg p-2"
            >
              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm font-medium text-slate-900">{profile?.name}</span>
            </button>
            <button
              onClick={handleSignOut}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function getNotificationMessage(notif: any): string {
  switch (notif.type) {
    case 'new_assignment':
      return `New assignment: ${notif.payload.assignment_title}`;
    case 'assignment_due_soon':
      return `Assignment due soon: ${notif.payload.assignment_title}`;
    case 'graded':
      return `Your assignment was graded: ${notif.payload.assignment_title} - Score: ${notif.payload.score}`;
    case 'class_reminder':
      return `Class reminder: ${notif.payload.lesson_title}`;
    default:
      return 'New notification';
  }
}
