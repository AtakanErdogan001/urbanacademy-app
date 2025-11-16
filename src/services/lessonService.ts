import { supabase } from '../lib/supabase';

export interface Lesson {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  description: string;
  start_at: string | null;
  end_at: string | null;
  zoom_link: string | null;
  recording_url: string | null;
  created_by: string | null;
  created_at: string;
}

export const lessonService = {
  async getLessonById(lessonId: string) {
    const { data, error } = await supabase
      .from('lessons')
      .select('*, courses(title)')
      .eq('id', lessonId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getLessonMaterials(lessonId: string) {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getUpcomingLessons(userId: string, daysAhead: number = 7) {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + daysAhead);

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('course_id')
      .eq('user_id', userId);

    if (!enrollments || enrollments.length === 0) return [];

    const courseIds = enrollments.map(e => e.course_id);

    const { data, error } = await supabase
      .from('lessons')
      .select('*, courses(title)')
      .in('course_id', courseIds)
      .gte('start_at', now.toISOString())
      .lte('start_at', future.toISOString())
      .order('start_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createLesson(lesson: Omit<Lesson, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('lessons')
      .insert([lesson])
      .select()
      .single();

    if (error) throw error;
    return data as Lesson;
  },

  async updateLesson(lessonId: string, updates: Partial<Lesson>) {
    const { data, error } = await supabase
      .from('lessons')
      .update(updates)
      .eq('id', lessonId)
      .select()
      .single();

    if (error) throw error;
    return data as Lesson;
  },

  async addMaterial(material: { lesson_id: string; type: string; title: string; url: string; description?: string }) {
    const { data, error } = await supabase
      .from('materials')
      .insert([material])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteLesson(lessonId: string) {
    const { error } = await supabase
      .from('lessons')
      .delete()
      .eq('id', lessonId);

    if (error) throw error;
  },

  async deleteMaterial(materialId: string) {
    const { error } = await supabase
      .from('materials')
      .delete()
      .eq('id', materialId);

    if (error) throw error;
  },

  async getLessonsForCourse(courseId: string) {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('start_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }
};
