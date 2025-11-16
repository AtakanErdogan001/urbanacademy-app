import { supabase } from '../lib/supabase';

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  submitted_at: string;
  file_url: string | null;
  repo_link: string | null;
  self_checklist: any;
  comment: string;
}

export const submissionService = {
  async getSubmissionsForAssignment(assignmentId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*, profiles(name, email)')
      .eq('assignment_id', assignmentId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getMySubmissions(userId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*, assignments(title, due_at, courses(title))')
      .eq('student_id', userId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getSubmissionById(id: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*, profiles(name, email), assignments(title, rubric, courses(title))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getMySubmissionForAssignment(userId: string, assignmentId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('student_id', userId)
      .eq('assignment_id', assignmentId)
      .maybeSingle();

    if (error) throw error;
    return data as Submission | null;
  },

  async createSubmission(input: {
    assignment_id: string;
    student_id: string;
    file_url?: string;
    repo_link?: string;
    self_checklist?: any;
    comment?: string;
  }) {
    const { data, error } = await supabase
      .from('submissions')
      .insert([{
        ...input,
        self_checklist: input.self_checklist || {},
        comment: input.comment || ''
      }])
      .select()
      .single();

    if (error) throw error;
    return data as Submission;
  },

  async updateSubmission(id: string, updates: Partial<Submission>) {
    const { data, error } = await supabase
      .from('submissions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Submission;
  }
};
