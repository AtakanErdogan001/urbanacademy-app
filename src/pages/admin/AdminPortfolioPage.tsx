import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Briefcase, ExternalLink } from 'lucide-react';
import { useNavigate } from '../../components/Router';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/AdminLayout';

export function AdminPortfolioPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const { error } = await supabase
        .from('portfolio_items')
        .delete()
        .eq('id', projectId);

      if (error) throw error;
      await loadProjects();
    } catch (error: any) {
      alert(error.message || 'Failed to delete project');
    }
  };

  const handleToggleVisibility = async (projectId: string, currentVisibility: boolean) => {
    try {
      const { error } = await supabase
        .from('portfolio_items')
        .update({ is_featured: !currentVisibility })
        .eq('id', projectId);

      if (error) throw error;
      await loadProjects();
    } catch (error: any) {
      alert(error.message || 'Failed to update visibility');
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Portfolio">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Manage Portfolio" subtitle="Showcase your best work">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/portfolio/new')}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">No portfolio projects yet</p>
          <button
            onClick={() => navigate('/admin/portfolio/new')}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Add Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow">
              {project.image_url && (
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-slate-900">{project.title}</h3>
                  <button
                    onClick={() => handleToggleVisibility(project.id, project.is_featured)}
                    className={`px-2 py-1 text-xs rounded ${
                      project.is_featured
                        ? 'bg-green-100 text-green-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {project.is_featured ? 'Featured' : 'Hidden'}
                  </button>
                </div>
                <p className="text-sm text-slate-600 mb-3 line-clamp-2">{project.description}</p>
                {project.tags && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {project.tags.map((tag: string, i: number) => (
                      <span key={i} className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <div className="flex gap-2">
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700"
                        title="View project"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/admin/portfolio/${project.id}/edit`)}
                      className="text-emerald-600 hover:text-emerald-700"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="text-red-600 hover:text-red-700"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
