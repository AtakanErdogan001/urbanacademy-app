import { useEffect, useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from '../components/Router';
import { lessonService } from '../services/lessonService';
import { courseService } from '../services/courseService';
import { Navbar } from '../components/layout/Navbar';

interface Props {
  courseId: string;
  lessonId?: string;
}

export function LessonFormPage({ courseId, lessonId }: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [modules, setModules] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    module_id: '',
    start_at: '',
    end_at: '',
    zoom_link: '',
    recording_url: ''
  });

  useEffect(() => {
    loadData();
  }, [courseId, lessonId]);

  const loadData = async () => {
    try {
      const modulesData = await courseService.getCourseModules(courseId);
      setModules(modulesData);

      if (lessonId) {
        const lessonData = await lessonService.getLessonById(lessonId);
        if (lessonData) {
          setFormData({
            title: lessonData.title || '',
            description: lessonData.description || '',
            module_id: lessonData.module_id || '',
            start_at: lessonData.start_at ? new Date(lessonData.start_at).toISOString().slice(0, 16) : '',
            end_at: lessonData.end_at ? new Date(lessonData.end_at).toISOString().slice(0, 16) : '',
            zoom_link: lessonData.zoom_link || '',
            recording_url: lessonData.recording_url || ''
          });
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const lessonData = {
        course_id: courseId,
        title: formData.title,
        description: formData.description,
        module_id: formData.module_id || null,
        start_at: formData.start_at || null,
        end_at: formData.end_at || null,
        zoom_link: formData.zoom_link || null,
        recording_url: formData.recording_url || null,
        created_by: profile?.id || null
      };

      if (lessonId) {
        await lessonService.updateLesson(lessonId, lessonData);
      } else {
        await lessonService.createLesson(lessonData as any);
      }

      navigate(`/courses/${courseId}`);
    } catch (error: any) {
      alert(error.message || 'Failed to save lesson');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(`/courses/${courseId}`)}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="text-2xl font-bold text-slate-900">
            {lessonId ? 'Edit Lesson' : 'Create New Lesson'}
          </h1>
        </div>

        <div className="bg-white rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Lesson Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Introduction to GIS"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Brief description of what will be covered..."
              />
            </div>

            {modules.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Module (Optional)</label>
                <select
                  value={formData.module_id}
                  onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="">No module</option>
                  {modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {module.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Start Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.start_at}
                  onChange={(e) => setFormData({ ...formData, start_at: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">End Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.end_at}
                  onChange={(e) => setFormData({ ...formData, end_at: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Zoom Meeting Link</label>
              <input
                type="url"
                value={formData.zoom_link}
                onChange={(e) => setFormData({ ...formData, zoom_link: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="https://zoom.us/j/..."
              />
              <p className="text-xs text-slate-500 mt-1">Students will see this link before the session starts</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Recording URL</label>
              <input
                type="url"
                value={formData.recording_url}
                onChange={(e) => setFormData({ ...formData, recording_url: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="https://..."
              />
              <p className="text-xs text-slate-500 mt-1">Add this after the session is recorded</p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : lessonId ? 'Update Lesson' : 'Create Lesson'}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/courses/${courseId}`)}
                className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
