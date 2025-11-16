import { useEffect, useState } from 'react';
import { Github, Linkedin, BookOpen, MapPin, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from './Router';

interface PortfolioItem {
  id: string;
  type: 'github' | 'linkedin' | 'article' | 'project';
  title: string;
  description: string;
  url: string;
  date: string;
  tags: string[];
  is_featured: boolean;
}

const iconMap = {
  github: Github,
  linkedin: Linkedin,
  article: BookOpen,
  project: MapPin,
};

export function LandingPage() {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    const { data, error } = await supabase
      .from('portfolio_items')
      .select('*')
      .order('order_index', { ascending: true })
      .order('date', { ascending: false });

    if (!error && data) {
      setPortfolioItems(data as PortfolioItem[]);
    }
  };

  const filteredItems = filter === 'all'
    ? portfolioItems
    : portfolioItems.filter(item => item.type === filter);

  const featuredItems = portfolioItems.filter(item => item.is_featured).slice(0, 3);

  const allTags = Array.from(
    new Set(portfolioItems.flatMap(item => item.tags || []))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <MapPin className="w-8 h-8 text-emerald-600" />
              <span className="text-xl font-bold text-slate-900">Atakan Erdoğan</span>
            </div>
            <div className="flex items-center space-x-6">
              <a href="#about" className="text-slate-600 hover:text-slate-900 transition-colors">About</a>
              <a href="#portfolio" className="text-slate-600 hover:text-slate-900 transition-colors">Portfolio</a>
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Urban Data & GIS Academy
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Master the art of geospatial analysis, data visualization, and modern web development.
            Learn from industry experience in urban planning and GIS technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all hover:scale-105 flex items-center justify-center gap-2 text-lg font-medium"
            >
              Join the Training
              <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="#portfolio"
              className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-300 rounded-lg hover:border-emerald-600 transition-all hover:scale-105 flex items-center justify-center gap-2 text-lg font-medium"
            >
              View Portfolio
            </a>
          </div>
        </div>
      </section>

      <section id="about" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">About Me</h2>
              <p className="text-lg text-slate-600 mb-4">
                Urban planner and GIS specialist with expertise in spatial data analysis,
                web development, and teaching modern geospatial technologies.
              </p>
              <p className="text-lg text-slate-600 mb-6">
                I combine technical skills with practical urban planning experience to help
                students build real-world applications using PostgreSQL/PostGIS, JavaScript,
                and modern mapping frameworks.
              </p>
              <div className="flex gap-4">
                <a href="#" className="p-3 bg-slate-100 rounded-lg hover:bg-emerald-100 transition-colors">
                  <Github className="w-6 h-6 text-slate-700" />
                </a>
                <a href="#" className="p-3 bg-slate-100 rounded-lg hover:bg-emerald-100 transition-colors">
                  <Linkedin className="w-6 h-6 text-slate-700" />
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-emerald-50 p-6 rounded-xl">
                <div className="text-3xl font-bold text-emerald-600 mb-2">10+</div>
                <div className="text-slate-600">Years Experience</div>
              </div>
              <div className="bg-blue-50 p-6 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 mb-2">500+</div>
                <div className="text-slate-600">Students Trained</div>
              </div>
              <div className="bg-purple-50 p-6 rounded-xl">
                <div className="text-3xl font-bold text-purple-600 mb-2">50+</div>
                <div className="text-slate-600">Projects Completed</div>
              </div>
              <div className="bg-orange-50 p-6 rounded-xl">
                <div className="text-3xl font-bold text-orange-600 mb-2">20+</div>
                <div className="text-slate-600">Workshops Given</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {featuredItems.length > 0 && (
        <section className="py-20 bg-slate-50">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Featured Work</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {featuredItems.map((item) => {
                const Icon = iconMap[item.type];
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white p-6 rounded-xl shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 border border-slate-200"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Icon className="w-5 h-5 text-emerald-600" />
                      </div>
                      <span className="text-sm font-medium text-emerald-600 uppercase">{item.type}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-slate-600 mb-4">{item.description}</p>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {item.tags.map((tag, idx) => (
                          <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section id="portfolio" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-slate-900 mb-8 text-center">Portfolio</h2>

          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('github')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'github'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              GitHub Projects
            </button>
            <button
              onClick={() => setFilter('project')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'project'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Projects
            </button>
            <button
              onClick={() => setFilter('article')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'article'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Articles
            </button>
            <button
              onClick={() => setFilter('linkedin')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'linkedin'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              LinkedIn Posts
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const Icon = iconMap[item.type];
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-600 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Icon className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm text-slate-500">
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {item.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 bg-emerald-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Start Learning?</h2>
          <p className="text-xl text-emerald-100 mb-8">
            Join the academy and master geospatial technologies with hands-on projects and expert guidance.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 bg-white text-emerald-600 rounded-lg hover:bg-emerald-50 transition-all hover:scale-105 text-lg font-medium inline-flex items-center gap-2"
          >
            Apply to Program
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <MapPin className="w-6 h-6 text-emerald-400" />
              <span className="text-lg font-bold">Atakan Erdoğan</span>
            </div>
            <div className="text-slate-400 text-sm">
              Urban Data & GIS Academy
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
