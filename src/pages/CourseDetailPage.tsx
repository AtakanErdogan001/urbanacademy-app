import { useEffect, useState } from 'react';
import { Calendar, FileText, Video, ExternalLink, Clock, Plus, Edit, ArrowLeft, User } from 'lucide-react';
import { useAuth, canManageCourses } from '../contexts/AuthContext';
import { useNavigate } from '../components/Router';
import { courseService } from '../services/courseService';
import { assignmentService } from '../services/assignmentService';
import { Navbar } from '../components/layout/Navbar';

interface Props {
  courseId: string;
}

export function CourseDetailPage({ courseId }: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [courseStructure, setCourseStructure] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourseData();
  }, [courseId, profile]);

  const loadCourseData = async () => {
    if (!profile) return;
    try {
      const [structure, assignmentsData, enrolled] = await Promise.all([
        courseService.getCourseStructure(courseId),
        assignmentService.getAssignmentsForCourse(courseId),
        courseService.isEnrolled(profile.id, courseId)
      ]);
      setCourseStructure(structure);
      setAssignments(assignmentsData);
      setIsEnrolled(enrolled);
    } catch (error) {
      console.error('Error loading course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!profile) return;
    try {
      await courseService.enrollInCourse(profile.id, courseId);
      setIsEnrolled(true);
    } catch (error: any) {
      alert(error.message || 'Failed to enroll');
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

  if (!courseStructure) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-center text-slate-600">Course not found</p>
        </div>
      </div>
    );
  }

  const { course, modules, lessonsWithoutModule } = courseStructure;
  const canManage = canManageCourses(profile);

  const getLessonStatus = (lesson: any) => {
    if (!lesson.start_at) return { label: '', color: '' };
    const now = new Date();
    const start = new Date(lesson.start_at);
    const end = lesson.end_at ? new Date(lesson.end_at) : null;

    if (end && now >= start && now <= end) {
      return { label: 'Live', color: 'bg-red-100 text-red-700' };
    }
    if (now < start) {
      return { label: 'Upcoming', color: 'bg-blue-100 text-blue-700' };
    }
    return { label: 'Past', color: 'bg-slate-100 text-slate-600' };
  };

  const renderLesson = (lesson: any) => {
    const status = getLessonStatus(lesson);
    const isUpcoming = status.label === 'Upcoming';

    return (
      <div
        key={lesson.id}
        className="p-4 border border-slate-200 rounded-lg hover:border-emerald-600 hover:shadow-md transition-all"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-slate-900">{lesson.title}</h3>
              {status.label && (
                <span className={`px-2 py-0.5 text-xs font-medium rounded ${status.color}`}>
                  {status.label}
                </span>
              )}
              {lesson.recording_url && <Video className="w-4 h-4 text-emerald-600" />}
            </div>
            {lesson.description && <p className="text-sm text-slate-600 mb-2">{lesson.description}</p>}
            {lesson.start_at && (
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                <Calendar className="w-4 h-4" />
                {new Date(lesson.start_at).toLocaleString()}
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/courses/${courseId}/lessons/${lesson.id}`)}
                className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                View Lesson →
              </button>
              {canManage && (
                <button
                  onClick={() => navigate(`/courses/${courseId}/lessons/${lesson.id}`)}
                  className="text-sm text-slate-600 hover:text-slate-700 flex items-center gap-1"
                >
                  <Edit className="w-3 h-3" />
                  Edit
                </button>
              )}
              {isUpcoming && lesson.zoom_link && (
                <a
                  href={lesson.zoom_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Join Zoom
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/courses')}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium"
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            Profile
          </button>
        </div>

        <div className="bg-white rounded-xl p-8 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded uppercase">{course.level}</span>
              <h1 className="text-3xl font-bold text-slate-900 mt-3">{course.title}</h1>
              <p className="text-slate-600 mt-2">{course.description}</p>
            </div>
            {!isEnrolled && course.is_public && (
              <button onClick={handleEnroll} className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">
                Enroll Now
              </button>
            )}
          </div>
        </div>

        {(isEnrolled || canManage) && (
          <>
            <div className="bg-white rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900">Lessons</h2>
                {canManage && (
                  <button
                    onClick={() => navigate(`/courses/${courseId}/lessons/new`)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Lesson
                  </button>
                )}
              </div>

              {modules.length === 0 && lessonsWithoutModule.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No lessons yet</p>
              ) : (
                <div className="space-y-6">
                  {modules.map((module: any) => (
                    <div key={module.id}>
                      <h3 className="text-lg font-semibold text-slate-900 mb-3 pl-4 border-l-4 border-emerald-600">
                        {module.title}
                      </h3>
                      {module.lessons.length === 0 ? (
                        <p className="text-slate-500 text-sm pl-4 mb-4">No lessons in this module</p>
                      ) : (
                        <div className="space-y-3 mb-4">
                          {module.lessons.map(renderLesson)}
                        </div>
                      )}
                    </div>
                  ))}

                  {lessonsWithoutModule.length > 0 && (
                    <div>
                      {modules.length > 0 && (
                        <h3 className="text-lg font-semibold text-slate-900 mb-3">Other Lessons</h3>
                      )}
                      <div className="space-y-3">
                        {lessonsWithoutModule.map(renderLesson)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900">Assignments</h2>
                {canManage && (
                  <button
                    onClick={() => navigate(`/courses/${courseId}/assignments/new`)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Assignment
                  </button>
                )}
              </div>
              {assignments.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No assignments yet</p>
              ) : (
                <div className="space-y-4">
                  {assignments.map((assignment) => {
                    const isPastDue = assignment.due_at && new Date(assignment.due_at) < new Date();
                    return (
                      <button
                        key={assignment.id}
                        onClick={() => navigate(`/assignments/${assignment.id}`)}
                        className="w-full text-left p-4 border border-slate-200 rounded-lg hover:border-emerald-600 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900 mb-1">{assignment.title}</h3>
                            <p className="text-sm text-slate-600 mb-2 line-clamp-2">{assignment.description}</p>
                            {assignment.due_at && (
                              <div className={`flex items-center gap-2 text-sm ${isPastDue ? 'text-red-600' : 'text-slate-500'}`}>
                                <Clock className="w-4 h-4" />
                                Due: {new Date(assignment.due_at).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          <FileText className="w-5 h-5 text-emerald-600" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
