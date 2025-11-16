import { supabase } from '../lib/supabase';
import { notificationService } from './notificationService';

export interface Grade {
  id: string;
  submission_id: string;
  graded_by: string;
  graded_at: string;
  total_score: number;
  teacher_checklist: any;
  feedback_text: string;
}

export const gradeService = {
  async getGradesForAssignment(assignmentId: string) {
    const { data, error } = await supabase
      .from('grades')
      .select('*, submissions(student_id, profiles(name))')
      .eq('submissions.assignment_id', assignmentId)
      .order('graded_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getGradesForStudent(userId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*, grades(*), assignments(title, courses(title))')
      .eq('student_id', userId)
      .not('grades', 'is', null)
      .order('grades.graded_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getGradeForSubmission(submissionId: string) {
    const { data, error } = await supabase
      .from('grades')
      .select('*, profiles(name)')
      .eq('submission_id', submissionId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async gradeSubmission(input: {
    submission_id: string;
    graded_by: string;
    total_score: number;
    teacher_checklist?: any;
    feedback_text?: string;
  }) {
    const { data: submission } = await supabase
      .from('submissions')
      .select('student_id, assignment_id, assignments(title)')
      .eq('id', input.submission_id)
      .maybeSingle();

    const { data, error } = await supabase
      .from('grades')
      .insert([{
        ...input,
        teacher_checklist: input.teacher_checklist || {},
        feedback_text: input.feedback_text || ''
      }])
      .select()
      .single();

    if (error) throw error;

    if (submission) {
      await notificationService.createNotification({
        user_id: submission.student_id,
        type: 'graded',
        payload: {
          assignment_id: submission.assignment_id,
          assignment_title: submission.assignments?.title,
          submission_id: input.submission_id,
          score: input.total_score
        }
      });
    }

    return data as Grade;
  },

  async updateGrade(gradeId: string, updates: Partial<Grade>) {
    const { data, error } = await supabase
      .from('grades')
      .update(updates)
      .eq('id', gradeId)
      .select()
      .single();

    if (error) throw error;
    return data as Grade;
  },

  async calculateAverageGrade(userId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('grades(total_score)')
      .eq('student_id', userId)
      .not('grades', 'is', null);

    if (error) throw error;

    if (!data || data.length === 0) return 0;

    const scores = data
      .map(s => s.grades)
      .flat()
      .filter(g => g && typeof g.total_score === 'number')
      .map(g => g.total_score);

    if (scores.length === 0) return 0;

    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }
};
