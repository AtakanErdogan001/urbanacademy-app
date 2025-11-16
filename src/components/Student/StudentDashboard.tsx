import { useEffect, useState } from 'react';
import { BookOpen, Calendar, FileText, Bell, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from '../Router';
import { supabase } from '../../lib/supabase';

interface Course {
  id: string;
  title: string;
  description: string;
  level: string;
}

interface Lesson {
  id: string;
  title: string;
  start_at: string;
  course_id: string;
  courses: { title: string };
}

interface Assignment {
  id: string;
  title: string;
  due_at: string;
  course_id: string;
  courses: { title: string };
}

interface Notification {
  id: string;
  type: string;
  payload: any;
  is_read: boolean;
  created_at: string;
}

export function StudentDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [upcomingLessons, setUpcomingLessons] = useState<Lesson[]>([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState<Assignment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      loadDashboardData();
    }
  }, [profile]);

  const loadDashboardData = async () => {
    try {
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id, courses(*)')
        .eq('user_id', profile!.id);

      if (enrollments) {
        setCourses(enrollments.map(e => e.courses as any));
        const courseIds = enrollments.map(e => e.course_id);

        const now = new Date().toISOString();
        const { data: lessons } = await supabase
          .from('lessons')
          .select('*, courses(title)')
          .in('course_id', courseIds)
          .gte('start_at', now)
          .order('start_at', { ascending: true })
          .limit(5);

        if (lessons) setUpcomingLessons(lessons as any);

        const { data: assignments } = await supabase
          .from('assignments')
          .select('*, courses(title)')
          .in('course_id', courseIds)
          .gte('due_at', now)
          .order('due_at', { ascending: true })
          .limit(5);

        if (assignments) setUpcomingAssignments(assignments as any);
      }

      const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile!.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (notifs) setNotifications(notifs);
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

  const unreadCount = notifications.filter(n => !n.is_read).length;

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
              <span className="text-xl font-bold text-slate-900">Urban Data Academy</span>
              <div className="flex space-x-4">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/courses')}
                  className="text-slate-600 hover:text-slate-900"
                >
                  My Courses
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-slate-600 hover:text-slate-900">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-sm font-medium text-slate-900">{profile?.name}</span>
              </div>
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
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome back, {profile?.name}!</h1>
          <p className="text-slate-600">Here's what's happening with your courses</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-emerald-600" />
              <span className="text-3xl font-bold text-slate-900">{courses.length}</span>
            </div>
            <p className="text-slate-600">Active Courses</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-8 h-8 text-blue-600" />
              <span className="text-3xl font-bold text-slate-900">{upcomingLessons.length}</span>
            </div>
            <p className="text-slate-600">Upcoming Lessons</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-orange-600" />
              <span className="text-3xl font-bold text-slate-900">{upcomingAssignments.length}</span>
            </div>
            <p className="text-slate-600">Pending Assignments</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Upcoming Lessons</h2>
            {upcomingLessons.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No upcoming lessons</p>
            ) : (
              <div className="space-y-4">
                {upcomingLessons.map(lesson => (
                  <div key={lesson.id} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900">{lesson.title}</h3>
                      <p className="text-sm text-slate-600">{lesson.courses.title}</p>
                      <p className="text-sm text-slate-500 mt-1">
                        {new Date(lesson.start_at).toLocaleString('en-US', {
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

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Upcoming Assignments</h2>
            {upcomingAssignments.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No pending assignments</p>
            ) : (
              <div className="space-y-4">
                {upcomingAssignments.map(assignment => (
                  <div key={assignment.id} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <FileText className="w-5 h-5 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900">{assignment.title}</h3>
                      <p className="text-sm text-slate-600">{assignment.courses.title}</p>
                      <p className="text-sm text-orange-600 mt-1">
                        Due {new Date(assignment.due_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">My Courses</h2>
          {courses.length === 0 ? (
            <p className="text-slate-500 text-center py-8">You are not enrolled in any courses yet</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map(course => (
                <button
                  key={course.id}
                  onClick={() => navigate(`/course/${course.id}`)}
                  className="text-left p-4 border border-slate-200 rounded-lg hover:border-emerald-600 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-600 uppercase">{course.level}</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">{course.title}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{course.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
