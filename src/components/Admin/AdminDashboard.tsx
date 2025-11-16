import { useEffect, useState } from 'react';
import { Users, BookOpen, FileText, Activity, Plus, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from '../Router';
import { supabase } from '../../lib/supabase';

interface Stats {
  totalUsers: number;
  totalCourses: number;
  totalAssignments: number;
  totalSubmissions: number;
}

interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user_id: string;
  profiles: { name: string } | null;
}

export function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalCourses: 0, totalAssignments: 0, totalSubmissions: 0 });
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.role === 'admin' || profile?.role === 'instructor') {
      loadDashboardData();
    }
  }, [profile]);

  const loadDashboardData = async () => {
    try {
      const [usersRes, coursesRes, assignmentsRes, submissionsRes, activitiesRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('courses').select('id', { count: 'exact', head: true }),
        supabase.from('assignments').select('id', { count: 'exact', head: true }),
        supabase.from('submissions').select('id', { count: 'exact', head: true }),
        supabase.from('activity_logs').select('*, profiles(name)').order('timestamp', { ascending: false }).limit(10)
      ]);

      setStats({
        totalUsers: usersRes.count || 0,
        totalCourses: coursesRes.count || 0,
        totalAssignments: assignmentsRes.count || 0,
        totalSubmissions: submissionsRes.count || 0
      });

      if (activitiesRes.data) setActivities(activitiesRes.data as any);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <span className="text-xl font-bold text-slate-900">Admin Dashboard</span>
              <div className="flex space-x-4">
                <button
                  onClick={() => navigate('/admin')}
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Overview
                </button>
                <button
                  onClick={() => navigate('/admin/courses')}
                  className="text-slate-600 hover:text-slate-900"
                >
                  Courses
                </button>
                <button
                  onClick={() => navigate('/admin/users')}
                  className="text-slate-600 hover:text-slate-900"
                >
                  Users
                </button>
                <button
                  onClick={() => navigate('/admin/portfolio')}
                  className="text-slate-600 hover:text-slate-900"
                >
                  Portfolio
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">{profile?.name}</span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
                {profile?.role}
              </span>
              <button
                onClick={handleSignOut}
                className="p-2 text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome, {profile?.name}</h1>
          <p className="text-slate-600">Manage your academy from here</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-600" />
              <span className="text-3xl font-bold text-slate-900">{stats.totalUsers}</span>
            </div>
            <p className="text-slate-600">Total Users</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-emerald-600" />
              <span className="text-3xl font-bold text-slate-900">{stats.totalCourses}</span>
            </div>
            <p className="text-slate-600">Total Courses</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-orange-600" />
              <span className="text-3xl font-bold text-slate-900">{stats.totalAssignments}</span>
            </div>
            <p className="text-slate-600">Assignments</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-8 h-8 text-purple-600" />
              <span className="text-3xl font-bold text-slate-900">{stats.totalSubmissions}</span>
            </div>
            <p className="text-slate-600">Submissions</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/admin/courses/new')}
                className="p-4 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors text-left"
              >
                <Plus className="w-6 h-6 text-emerald-600 mb-2" />
                <div className="text-sm font-medium text-slate-900">Create Course</div>
                <div className="text-xs text-slate-600">Add a new course</div>
              </button>
              <button
                onClick={() => navigate('/admin/portfolio/new')}
                className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left"
              >
                <Plus className="w-6 h-6 text-blue-600 mb-2" />
                <div className="text-sm font-medium text-slate-900">Add Portfolio</div>
                <div className="text-xs text-slate-600">Showcase your work</div>
              </button>
              <button
                onClick={() => navigate('/admin/users')}
                className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left"
              >
                <Users className="w-6 h-6 text-purple-600 mb-2" />
                <div className="text-sm font-medium text-slate-900">Manage Users</div>
                <div className="text-xs text-slate-600">View all users</div>
              </button>
              <button
                onClick={() => navigate('/admin/assignments')}
                className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors text-left"
              >
                <FileText className="w-6 h-6 text-orange-600 mb-2" />
                <div className="text-sm font-medium text-slate-900">Grade Assignments</div>
                <div className="text-xs text-slate-600">Review submissions</div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
            {activities.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No recent activity</p>
            ) : (
              <div className="space-y-3">
                {activities.map(activity => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="p-2 bg-slate-200 rounded-full">
                      <Activity className="w-4 h-4 text-slate-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-900">
                        <span className="font-medium">{activity.profiles?.name || 'Unknown'}</span>
                        {' '}{activity.action}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(activity.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
