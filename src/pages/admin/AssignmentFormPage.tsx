import { useEffect, useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from '../../components/Router';
import { assignmentService } from '../../services/assignmentService';
import { courseService } from '../../services/courseService';
import { lessonService } from '../../services/lessonService';
import { notificationService } from '../../services/notificationService';
import { Navbar } from '../../components/layout/Navbar';

interface Props {
  courseId: string;
  assignmentId?: string;
}

export function AssignmentFormPage({ courseId, assignmentId }: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [lessons, setLessons] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lesson_id: '',
    due_at: '',
    rubric: [] as Array<{ criterion: string; points: number }>
  });
  const [newCriterion, setNewCriterion] = useState({ criterion: '', points: 0 });

  useEffect(() => {
    loadData();
  }, [courseId, assignmentId]);

  const loadData = async () => {
    try {
      const lessonsData = await lessonService.getLessonsForCourse(courseId);
      setLessons(lessonsData);

      if (assignmentId) {
        const assignmentData = await assignmentService.getAssignmentById(assignmentId);
        if (assignmentData) {
          setFormData({
            title: assignmentData.title || '',
            description: assignmentData.description || '',
            lesson_id: assignmentData.lesson_id || '',
            due_at: assignmentData.due_at ? new Date(assignmentData.due_at).toISOString().slice(0, 16) : '',
            rubric: assignmentData.rubric || []
          });
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const addRubricItem = () => {
    if (newCriterion.criterion && newCriterion.points > 0) {
      setFormData({
        ...formData,
        rubric: [...formData.rubric, { ...newCriterion }]
      });
      setNewCriterion({ criterion: '', points: 0 });
    }
  };

  const removeRubricItem = (index: number) => {
    setFormData({
      ...formData,
      rubric: formData.rubric.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const assignmentData = {
        course_id: courseId,
        title: formData.title,
        description: formData.description,
        lesson_id: formData.lesson_id || null,
        due_at: formData.due_at || null,
        rubric: formData.rubric
      };

      let assignmentResult;
      if (assignmentId) {
        assignmentResult = await assignmentService.updateAssignment(assignmentId, assignmentData);
      } else {
        assignmentResult = await assignmentService.createAssignment(assignmentData as any);

        await notificationService.notifyNewAssignment(courseId, assignmentResult.id);
      }

      navigate(`/courses/${courseId}`);
    } catch (error: any) {
      alert(error.message || 'Failed to save assignment');
    } finally {
      setLoading(false);
    }
  };

  const totalPoints = formData.rubric.reduce((sum, item) => sum + item.points, 0);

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
            {assignmentId ? 'Edit Assignment' : 'Create New Assignment'}
          </h1>
        </div>

        <div className="bg-white rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Assignment Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Final Project: GIS Analysis"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={6}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Detailed instructions for the assignment..."
              />
            </div>

            {lessons.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Associated Lesson (Optional)</label>
                <select
                  value={formData.lesson_id}
                  onChange={(e) => setFormData({ ...formData, lesson_id: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="">No specific lesson</option>
                  {lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Due Date & Time</label>
              <input
                type="datetime-local"
                value={formData.due_at}
                onChange={(e) => setFormData({ ...formData, due_at: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Grading Rubric</label>
              <div className="space-y-3 mb-3">
                {formData.rubric.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <span className="font-medium text-slate-900">{item.criterion}</span>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded font-medium">
                      {item.points} pts
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRubricItem(index)}
                      className="text-red-600 hover:text-red-700 px-2"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 p-3 bg-slate-50 rounded-lg">
                <input
                  type="text"
                  value={newCriterion.criterion}
                  onChange={(e) => setNewCriterion({ ...newCriterion, criterion: e.target.value })}
                  placeholder="Criterion (e.g., Code Quality)"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg"
                />
                <input
                  type="number"
                  value={newCriterion.points || ''}
                  onChange={(e) => setNewCriterion({ ...newCriterion, points: parseInt(e.target.value) || 0 })}
                  placeholder="Points"
                  className="w-24 px-4 py-2 border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={addRubricItem}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Add
                </button>
              </div>

              {formData.rubric.length > 0 && (
                <p className="text-sm text-slate-600 mt-2">
                  Total: <span className="font-semibold">{totalPoints} points</span>
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : assignmentId ? 'Update Assignment' : 'Create Assignment'}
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

        {!assignmentId && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> When you create this assignment, all enrolled students will receive a notification.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
