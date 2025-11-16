import { useEffect, useState } from 'react';
import { CheckCircle, Upload, FileText, Clock } from 'lucide-react';
import { useAuth, canManageCourses } from '../contexts/AuthContext';
import { useNavigate } from '../components/Router';
import { assignmentService } from '../services/assignmentService';
import { submissionService } from '../services/submissionService';
import { gradeService } from '../services/gradeService';
import { Navbar } from '../components/layout/Navbar';

interface Props {
  assignmentId: string;
}

export function AssignmentDetailPage({ assignmentId }: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState<any>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [grade, setGrade] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ repo_link: '', file_url: '', comment: '', self_checklist: {} });
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [gradeForm, setGradeForm] = useState({ total_score: 0, feedback_text: '', teacher_checklist: {} });

  useEffect(() => {
    loadData();
  }, [assignmentId, profile]);

  const loadData = async () => {
    if (!profile) return;
    try {
      const assignmentData = await assignmentService.getAssignmentById(assignmentId);
      setAssignment(assignmentData);

      if (canManageCourses(profile)) {
        const subs = await submissionService.getSubmissionsForAssignment(assignmentId);
        setSubmissions(subs);
      } else {
        const mySub = await submissionService.getMySubmissionForAssignment(profile.id, assignmentId);
        if (mySub) {
          setSubmission(mySub);
          const gradeData = await gradeService.getGradeForSubmission(mySub.id);
          setGrade(gradeData);
        }
      }
    } catch (error) {
      console.error('Error loading assignment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || submitting) return;
    setSubmitting(true);
    try {
      await submissionService.createSubmission({
        assignment_id: assignmentId,
        student_id: profile.id,
        ...formData
      });
      await loadData();
      setFormData({ repo_link: '', file_url: '', comment: '', self_checklist: {} });
    } catch (error: any) {
      alert(error.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGrade = async (submissionId: string) => {
    if (!profile) return;
    try {
      await gradeService.gradeSubmission({
        submission_id: submissionId,
        graded_by: profile.id,
        ...gradeForm
      });
      setGradingSubmissionId(null);
      setGradeForm({ total_score: 0, feedback_text: '', teacher_checklist: {} });
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to grade');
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

  if (!assignment) return <div className="min-h-screen bg-slate-50"><Navbar /><p className="text-center py-8">Assignment not found</p></div>;

  const isPastDue = assignment.due_at && new Date(assignment.due_at) < new Date();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate(`/courses/${assignment.course_id}`)} className="text-emerald-600 hover:text-emerald-700 mb-4">
          ← Back to Course
        </button>

        <div className="bg-white rounded-xl p-8 mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">{assignment.title}</h1>
          <p className="text-slate-600 mb-4">{assignment.description}</p>
          {assignment.due_at && (
            <div className={`flex items-center gap-2 ${isPastDue ? 'text-red-600' : 'text-slate-600'}`}>
              <Clock className="w-5 h-5" />
              <span className="font-medium">Due: {new Date(assignment.due_at).toLocaleString()}</span>
            </div>
          )}
        </div>

        {canManageCourses(profile) ? (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Submissions ({submissions.length})</h2>
            {submissions.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No submissions yet</p>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub) => (
                  <div key={sub.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-slate-900">{sub.profiles?.name}</h3>
                        <p className="text-sm text-slate-500">Submitted: {new Date(sub.submitted_at).toLocaleString()}</p>
                      </div>
                      {gradingSubmissionId === sub.id ? (
                        <button onClick={() => setGradingSubmissionId(null)} className="text-sm text-slate-600">Cancel</button>
                      ) : (
                        <button onClick={() => setGradingSubmissionId(sub.id)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm">
                          Grade
                        </button>
                      )}
                    </div>
                    {sub.repo_link && <p className="text-sm text-slate-600 mb-1">Repo: <a href={sub.repo_link} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">{sub.repo_link}</a></p>}
                    {sub.file_url && <p className="text-sm text-slate-600 mb-1">File: <a href={sub.file_url} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">{sub.file_url}</a></p>}
                    {sub.comment && <p className="text-sm text-slate-600">Comment: {sub.comment}</p>}

                    {gradingSubmissionId === sub.id && (
                      <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <input type="number" value={gradeForm.total_score} onChange={(e) => setGradeForm({ ...gradeForm, total_score: parseFloat(e.target.value) })} className="w-full px-4 py-2 border rounded-lg mb-3" placeholder="Score (0-100)" />
                        <textarea value={gradeForm.feedback_text} onChange={(e) => setGradeForm({ ...gradeForm, feedback_text: e.target.value })} rows={4} className="w-full px-4 py-2 border rounded-lg mb-3" placeholder="Feedback..."></textarea>
                        <button onClick={() => handleGrade(sub.id)} className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                          Save Grade
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6">
            {grade ? (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span className="font-semibold text-emerald-900">Graded</span>
                </div>
                <p className="text-2xl font-bold text-emerald-900 mb-2">Score: {grade.total_score}</p>
                {grade.feedback_text && <p className="text-slate-700"><strong>Feedback:</strong> {grade.feedback_text}</p>}
              </div>
            ) : submission ? (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-semibold text-blue-900 mb-2">Submission Received</p>
                <p className="text-sm text-blue-700">Waiting for grade...</p>
              </div>
            ) : null}

            {!submission && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Submit Assignment</h2>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Repository Link (GitHub, etc.)</label>
                  <input type="url" value={formData.repo_link} onChange={(e) => setFormData({ ...formData, repo_link: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">File URL (if any)</label>
                  <input type="url" value={formData.file_url} onChange={(e) => setFormData({ ...formData, file_url: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Comment</label>
                  <textarea value={formData.comment} onChange={(e) => setFormData({ ...formData, comment: e.target.value })} rows={4} className="w-full px-4 py-2 border border-slate-300 rounded-lg" placeholder="Add any notes..."></textarea>
                </div>
                <button type="submit" disabled={submitting || (!formData.repo_link && !formData.file_url)} className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium">
                  {submitting ? 'Submitting...' : 'Submit Assignment'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
