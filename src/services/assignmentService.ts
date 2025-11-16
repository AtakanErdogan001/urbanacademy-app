import { supabase } from '../lib/supabase';

export interface Assignment {
  id: string;
  course_id: string;
  lesson_id: string | null;
  title: string;
  description: string;
  due_at: string | null;
  rubric: any;
  created_at: string;
}

export const assignmentService = {
  async getAssignmentsForCourse(courseId: string) {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .eq('course_id', courseId)
      .order('due_at', { ascending: true });

    if (error) throw error;
    return data as Assignment[];
  },

  async getAssignmentById(assignmentId: string) {
    const { data, error } = await supabase
      .from('assignments')
      .select('*, courses(title)')
      .eq('id', assignmentId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getUpcomingAssignments(userId: string, daysAhead: number = 7) {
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
      .from('assignments')
      .select('*, courses(title)')
      .in('course_id', courseIds)
      .gte('due_at', now.toISOString())
      .lte('due_at', future.toISOString())
      .order('due_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createAssignment(assignment: Omit<Assignment, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('assignments')
      .insert([assignment])
      .select()
      .single();

    if (error) throw error;
    return data as Assignment;
  },

  async updateAssignment(assignmentId: string, updates: Partial<Assignment>) {
    const { data, error } = await supabase
      .from('assignments')
      .update(updates)
      .eq('id', assignmentId)
      .select()
      .single();

    if (error) throw error;
    return data as Assignment;
  },

  async deleteAssignment(assignmentId: string) {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', assignmentId);

    if (error) throw error;
  }
};
