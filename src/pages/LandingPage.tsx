import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Github, Linkedin, MapPin } from 'lucide-react';
import { useNavigate } from '../components/Router';
import { courseService } from '../services/courseService';
import { portfolioService } from '../services/portfolioService';

export function LandingPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [coursesData, portfolioData] = await Promise.all([
      courseService.getPublicCourses(),
      portfolioService.getPublicPortfolioItems()
    ]);
    setCourses(coursesData.slice(0, 6));
    setPortfolio(portfolioData.filter(p => p.is_featured).slice(0, 3));
  };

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
              <button onClick={() => navigate('/portfolio')} className="text-slate-600 hover:text-slate-900">Portfolio</button>
              <button onClick={() => navigate('/courses')} className="text-slate-600 hover:text-slate-900">Courses</button>
              <button onClick={() => navigate('/login')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Login</button>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Urban Data & GIS Academy</h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Master the art of geospatial analysis, data visualization, and modern web development.
            Learn from industry experience in urban planning and GIS technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/courses')} className="px-8 py-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all hover:scale-105 flex items-center justify-center gap-2 text-lg font-medium">
              View Courses
              <ArrowRight className="w-5 h-5" />
            </button>
            <button onClick={() => navigate('/portfolio')} className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-300 rounded-lg hover:border-emerald-600 transition-all hover:scale-105 flex items-center justify-center gap-2 text-lg font-medium">
              View Portfolio
            </button>
          </div>
        </div>
      </section>

      {portfolio.length > 0 && (
        <section className="py-20 bg-slate-50">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Featured Work</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {portfolio.map((item) => (
                <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 border border-slate-200">
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600">{item.description}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Featured Courses</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course.id} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-600 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-600 uppercase">{course.level}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{course.title}</h3>
                  <p className="text-slate-600 text-sm mb-4">{course.description}</p>
                  <button onClick={() => navigate('/login')} className="text-emerald-600 hover:text-emerald-700 font-medium text-sm">Learn More →</button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20 bg-emerald-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Start Learning?</h2>
          <p className="text-xl text-emerald-100 mb-8">Join the academy and master geospatial technologies with hands-on projects.</p>
          <button onClick={() => navigate('/login')} className="px-8 py-4 bg-white text-emerald-600 rounded-lg hover:bg-emerald-50 transition-all hover:scale-105 text-lg font-medium">
            Get Started
          </button>
        </div>
      </section>
    </div>
  );
}
