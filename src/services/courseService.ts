import { supabase } from '../lib/supabase';

export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  is_public: boolean;
  created_by: string | null;
  created_at: string;
}

export const courseService = {
  async getPublicCourses() {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Course[];
  },

  async getMyCourses(userId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .select('courses(*)')
      .eq('user_id', userId);

    if (error) throw error;
    return (data || []).map(e => e.courses) as Course[];
  },

  async getCourseById(courseId: string) {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .maybeSingle();

    if (error) throw error;
    return data as Course | null;
  },

  async getCourseModules(courseId: string) {
    const { data, error } = await supabase
      .from('course_modules')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getCourseLessons(courseId: string) {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('start_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async enrollInCourse(userId: string, courseId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .insert([{ user_id: userId, course_id: courseId, role_in_course: 'student' }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async isEnrolled(userId: string, courseId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  },

  async createCourse(course: Omit<Course, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('courses')
      .insert([course])
      .select()
      .single();

    if (error) throw error;
    return data as Course;
  },

  async updateCourse(courseId: string, updates: Partial<Course>) {
    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', courseId)
      .select()
      .single();

    if (error) throw error;
    return data as Course;
  },

  async getCourseStructure(courseId: string) {
    const course = await this.getCourseById(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    const modules = await this.getCourseModules(courseId);
    const lessons = await this.getCourseLessons(courseId);

    const lessonsGroupedByModule: Record<string, any[]> = {};
    const lessonsWithoutModule: any[] = [];

    lessons.forEach(lesson => {
      if (lesson.module_id) {
        if (!lessonsGroupedByModule[lesson.module_id]) {
          lessonsGroupedByModule[lesson.module_id] = [];
        }
        lessonsGroupedByModule[lesson.module_id].push(lesson);
      } else {
        lessonsWithoutModule.push(lesson);
      }
    });

    return {
      course,
      modules: modules.map(module => ({
        ...module,
        lessons: lessonsGroupedByModule[module.id] || []
      })),
      lessonsWithoutModule
    };
  }
};
