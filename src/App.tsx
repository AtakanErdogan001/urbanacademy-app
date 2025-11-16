import { AuthProvider, useAuth, canManageCourses, isAdmin } from './contexts/AuthContext';
import { Router, useLocation } from './components/Router';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './components/Auth/LoginPage';
import { StudentDashboard } from './components/Student/StudentDashboard';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { PortfolioManager } from './components/Admin/PortfolioManager';
import { CourseListPage } from './pages/CourseListPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { AssignmentDetailPage } from './pages/AssignmentDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { LessonDetailPage } from './pages/LessonDetailPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import { CourseFormPage } from './pages/admin/CourseFormPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminPortfolioPage } from './pages/admin/AdminPortfolioPage';
import { PortfolioFormPage } from './pages/admin/PortfolioFormPage';
import { AdminAssignmentsPage } from './pages/admin/AdminAssignmentsPage';
import { LessonFormPage } from './pages/LessonFormPage';
import { AssignmentFormPage } from './pages/admin/AssignmentFormPage';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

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

  const publicPaths = ['/', '/login', '/portfolio'];
  const isPublicPath = publicPaths.includes(location);

  if (!user && !isPublicPath) {
    return <LoginPage />;
  }

  if (location === '/') {
    return <LandingPage />;
  }

  if (location === '/login') {
    return <LoginPage />;
  }

  if (location === '/courses') {
    return <CourseListPage />;
  }

  if (location.startsWith('/courses/') && location.endsWith('/assignments/new')) {
    if (profile && canManageCourses(profile)) {
      const courseId = location.split('/')[2];
      return <AssignmentFormPage courseId={courseId} />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location.startsWith('/courses/') && location.endsWith('/lessons/new')) {
    if (profile && canManageCourses(profile)) {
      const courseId = location.split('/')[2];
      return <LessonFormPage courseId={courseId} />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location.startsWith('/courses/') && location.includes('/lessons/')) {
    const lessonId = location.split('/')[4];
    return <LessonDetailPage lessonId={lessonId} />;
  }

  if (location.startsWith('/courses/')) {
    const courseId = location.split('/')[2];
    return <CourseDetailPage courseId={courseId} />;
  }

  if (location.startsWith('/assignments/')) {
    const assignmentId = location.split('/')[2];
    return <AssignmentDetailPage assignmentId={assignmentId} />;
  }

  if (location === '/dashboard') {
    if (profile && canManageCourses(profile)) {
      return <AdminDashboard />;
    }
    return <StudentDashboard />;
  }

  if (location === '/profile') {
    return <ProfilePage />;
  }

  if (location === '/admin') {
    if (profile && canManageCourses(profile)) {
      return <AdminDashboard />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/courses') {
    if (profile && canManageCourses(profile)) {
      return <AdminCoursesPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/courses/new') {
    if (profile && canManageCourses(profile)) {
      return <CourseFormPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location.startsWith('/admin/courses/') && location.endsWith('/edit')) {
    if (profile && canManageCourses(profile)) {
      const courseId = location.split('/')[3];
      return <CourseFormPage courseId={courseId} />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/users') {
    if (profile && isAdmin(profile)) {
      return <AdminUsersPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/portfolio') {
    if (profile && canManageCourses(profile)) {
      return <AdminPortfolioPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/portfolio/new') {
    if (profile && canManageCourses(profile)) {
      return <PortfolioFormPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location.startsWith('/admin/portfolio/') && location.endsWith('/edit')) {
    if (profile && canManageCourses(profile)) {
      const projectId = location.split('/')[3];
      return <PortfolioFormPage projectId={projectId} />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  if (location === '/admin/assignments') {
    if (profile && canManageCourses(profile)) {
      return <AdminAssignmentsPage />;
    }
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-600">Access denied</p>
    </div>;
  }

  return <LandingPage />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
