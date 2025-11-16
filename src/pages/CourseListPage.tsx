import { useEffect, useState } from 'react';
import { BookOpen, Users, Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from '../components/Router';
import { courseService } from '../services/courseService';
import { Navbar } from '../components/layout/Navbar';

export function CourseListPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      loadCourses();
    }
  }, [profile]);

  const loadCourses = async () => {
    if (!profile) return;
    try {
      const [my, all] = await Promise.all([
        courseService.getMyCourses(profile.id),
        courseService.getPublicCourses()
      ]);
      setMyCourses(my);
      setAllCourses(all);
      setEnrolledIds(new Set(my.map(c => c.id)));
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!profile || enrolling) return;
    setEnrolling(courseId);
    try {
      await courseService.enrollInCourse(profile.id, courseId);
      await loadCourses();
    } catch (error: any) {
      alert(error.message || 'Failed to enroll');
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Courses</h1>

        {myCourses.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">My Courses</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myCourses.map((course) => (
                <button
                  key={course.id}
                  onClick={() => navigate(`/courses/${course.id}`)}
                  className="bg-white p-6 rounded-xl border-2 border-emerald-600 hover:shadow-lg transition-all text-left"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                      <span className="text-xs font-medium text-emerald-600 uppercase">{course.level}</span>
                    </div>
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{course.title}</h3>
                  <p className="text-slate-600 text-sm line-clamp-2">{course.description}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">All Available Courses</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allCourses.map((course) => {
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <div
                  key={course.id}
                  className={`bg-white p-6 rounded-xl border hover:shadow-lg transition-all ${
                    isEnrolled ? 'border-emerald-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-600 uppercase">{course.level}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{course.title}</h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex gap-2">
                    {isEnrolled ? (
                      <button
                        onClick={() => navigate(`/courses/${course.id}`)}
                        className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium text-sm"
                      >
                        View Course
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrolling === course.id}
                          className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium text-sm"
                        >
                          {enrolling === course.id ? 'Enrolling...' : 'Enroll'}
                        </button>
                        <button
                          onClick={() => navigate(`/courses/${course.id}`)}
                          className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm"
                        >
                          Preview
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
