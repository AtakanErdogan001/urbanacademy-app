import { useEffect, useState } from 'react';
import { Plus, FileText, Clock } from 'lucide-react';
import { useNavigate } from '../../components/Router';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/AdminLayout';

export function AdminAssignmentsPage() {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const { data, error } = await supabase
        .from('assignments')
        .select(`
          *,
          courses (
            title
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAssignments(data || []);
    } catch (error) {
      console.error('Error loading assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Assignments">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="All Assignments" subtitle="View and manage all assignments across courses">
      {assignments.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">No assignments yet</p>
          <p className="text-sm text-slate-500">Create assignments from within course pages</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {assignments.map((assignment) => {
                const isPastDue = assignment.due_at && new Date(assignment.due_at) < new Date();
                return (
                  <tr key={assignment.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-slate-900">{assignment.title}</div>
                        <div className="text-sm text-slate-500 line-clamp-1">{assignment.description}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {assignment.courses?.title}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {assignment.due_at ? (
                        <div className={`flex items-center gap-2 ${isPastDue ? 'text-red-600' : 'text-slate-600'}`}>
                          <Clock className="w-4 h-4" />
                          {new Date(assignment.due_at).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-slate-400">No due date</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {isPastDue ? (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">Past Due</span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <button
                        onClick={() => navigate(`/assignments/${assignment.id}`)}
                        className="text-emerald-600 hover:text-emerald-900"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
