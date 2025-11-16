import { useEffect, useState } from 'react';
import { Calendar, Video, ExternalLink, FileText, Plus, Trash2, Edit, ArrowLeft, User, Image, Code, Link as LinkIcon, FileVideo, Save, X } from 'lucide-react';
import { useAuth, canManageCourses, isAdmin } from '../contexts/AuthContext';
import { useNavigate } from '../components/Router';
import { lessonService } from '../services/lessonService';
import { materialService } from '../services/materialService';
import { Navbar } from '../components/layout/Navbar';

interface Props {
  lessonId: string;
}

export function LessonDetailPage({ lessonId }: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [showLessonEditor, setShowLessonEditor] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    title: '',
    url: '',
    type: 'pdf',
    description: ''
  });
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    start_at: '',
    end_at: '',
    zoom_link: '',
    recording_url: ''
  });

  useEffect(() => {
    loadData();
  }, [lessonId]);

  const loadData = async () => {
    try {
      const [lessonData, materialsData] = await Promise.all([
        lessonService.getLessonById(lessonId),
        materialService.getMaterialsForLesson(lessonId)
      ]);
      setLesson(lessonData);
      setMaterials(materialsData);

      if (lessonData) {
        setLessonForm({
          title: lessonData.title || '',
          description: lessonData.description || '',
          start_at: lessonData.start_at ? new Date(lessonData.start_at).toISOString().slice(0, 16) : '',
          end_at: lessonData.end_at ? new Date(lessonData.end_at).toISOString().slice(0, 16) : '',
          zoom_link: lessonData.zoom_link || '',
          recording_url: lessonData.recording_url || ''
        });
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await materialService.createMaterial({
        lesson_id: lessonId,
        title: materialForm.title,
        url: materialForm.url,
        type: materialForm.type as any,
        description: materialForm.description,
        created_by: profile?.id || null
      });
      setShowMaterialForm(false);
      setMaterialForm({ title: '', url: '', type: 'pdf', description: '' });
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to add material');
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm('Delete this material?')) return;
    try {
      await materialService.deleteMaterial(materialId);
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to delete material');
    }
  };

  const handleUpdateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await lessonService.updateLesson(lessonId, {
        title: lessonForm.title,
        description: lessonForm.description,
        start_at: lessonForm.start_at || null,
        end_at: lessonForm.end_at || null,
        zoom_link: lessonForm.zoom_link || null,
        recording_url: lessonForm.recording_url || null
      });
      setShowLessonEditor(false);
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to update lesson');
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-600" />;
      case 'image':
        return <Image className="w-5 h-5 text-blue-600" />;
      case 'video':
        return <FileVideo className="w-5 h-5 text-purple-600" />;
      case 'code':
        return <Code className="w-5 h-5 text-green-600" />;
      case 'link':
        return <LinkIcon className="w-5 h-5 text-emerald-600" />;
      default:
        return <FileText className="w-5 h-5 text-slate-600" />;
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

  if (!lesson) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-center text-slate-600">Lesson not found</p>
        </div>
      </div>
    );
  }

  const canManage = canManageCourses(profile);
  const canDelete = isAdmin(profile);
  const isPast = lesson.start_at && new Date(lesson.start_at) < new Date();
  const isUpcoming = lesson.start_at && new Date(lesson.start_at) > new Date();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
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
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{lesson.title}</h1>
              {lesson.courses && (
                <p className="text-sm text-slate-500 mb-4">Course: {lesson.courses.title}</p>
              )}
              <p className="text-slate-600 mb-6">{lesson.description}</p>

              {lesson.start_at && (
                <div className="flex items-center gap-2 text-slate-600 mb-4">
                  <Calendar className="w-5 h-5" />
                  <span>{new Date(lesson.start_at).toLocaleString()}</span>
                  {lesson.end_at && (
                    <span className="text-slate-500">- {new Date(lesson.end_at).toLocaleTimeString()}</span>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                {isUpcoming && lesson.zoom_link && (
                  <a
                    href={lesson.zoom_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Join Live Session
                  </a>
                )}

                {lesson.recording_url && (
                  <a
                    href={lesson.recording_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    <Video className="w-5 h-5" />
                    Watch Recording
                  </a>
                )}
              </div>
            </div>

            {canManage && (
              <button
                onClick={() => setShowLessonEditor(!showLessonEditor)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit Lesson
              </button>
            )}
          </div>

          {showLessonEditor && (
            <form onSubmit={handleUpdateLesson} className="mt-6 p-6 bg-slate-50 rounded-lg space-y-4">
              <h3 className="font-semibold text-slate-900 mb-4">Edit Lesson Details</h3>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={lessonForm.start_at}
                    onChange={(e) => setLessonForm({ ...lessonForm, start_at: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={lessonForm.end_at}
                    onChange={(e) => setLessonForm({ ...lessonForm, end_at: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Zoom Link</label>
                <input
                  type="url"
                  value={lessonForm.zoom_link}
                  onChange={(e) => setLessonForm({ ...lessonForm, zoom_link: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="https://zoom.us/j/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Recording URL</label>
                <input
                  type="url"
                  value={lessonForm.recording_url}
                  onChange={(e) => setLessonForm({ ...lessonForm, recording_url: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="https://..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowLessonEditor(false)}
                  className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="bg-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-900">Materials</h2>
            {canManage && (
              <button
                onClick={() => setShowMaterialForm(!showMaterialForm)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Material
              </button>
            )}
          </div>

          {showMaterialForm && (
            <form onSubmit={handleAddMaterial} className="mb-6 p-4 bg-slate-50 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Material Type</label>
                <select
                  value={materialForm.type}
                  onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="pdf">PDF Document</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="code">Code/Repository</option>
                  <option value="link">External Link</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={materialForm.title}
                  onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="Material title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">URL</label>
                <input
                  type="url"
                  required
                  value={materialForm.url}
                  onChange={(e) => setMaterialForm({ ...materialForm, url: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description (Optional)</label>
                <textarea
                  value={materialForm.description}
                  onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="Brief description..."
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                  Add Material
                </button>
                <button
                  type="button"
                  onClick={() => setShowMaterialForm(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {materials.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No materials yet</p>
          ) : (
            <div className="space-y-3">
              {materials.map((material) => (
                <div key={material.id} className="flex items-start justify-between p-4 border border-slate-200 rounded-lg hover:border-emerald-600 transition-colors group">
                  <div className="flex items-start gap-3 flex-1">
                    {getMaterialIcon(material.type)}
                    <div className="flex-1">
                      <a
                        href={material.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-slate-900 hover:text-emerald-600 flex items-center gap-2"
                      >
                        {material.title}
                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                      {material.description && (
                        <p className="text-sm text-slate-600 mt-1">{material.description}</p>
                      )}
                      <span className="inline-block mt-1 text-xs text-slate-500 uppercase">{material.type}</span>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteMaterial(material.id)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                      title="Delete material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
