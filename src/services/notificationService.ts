import { supabase } from '../lib/supabase';

export interface Notification {
  id: string;
  user_id: string;
  type: 'class_reminder' | 'new_assignment' | 'assignment_due_soon' | 'graded';
  payload: any;
  is_read: boolean;
  created_at: string;
}

export const notificationService = {
  async getNotificationsForUser(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data as Notification[];
  },

  async getUnreadCount(userId: string) {
    const { count, error } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  },

  async markNotificationAsRead(id: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) throw error;
  },

  async markAllAsRead(userId: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
  },

  async createNotification(input: {
    user_id: string;
    type: Notification['type'];
    payload: any;
  }) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([input])
      .select()
      .single();

    if (error) throw error;
    return data as Notification;
  },

  async notifyNewAssignment(courseId: string, assignmentId: string) {
    const { data: assignment } = await supabase
      .from('assignments')
      .select('title')
      .eq('id', assignmentId)
      .maybeSingle();

    if (!assignment) return;

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('user_id')
      .eq('course_id', courseId);

    if (!enrollments || enrollments.length === 0) return;

    const notifications = enrollments.map(e => ({
      user_id: e.user_id,
      type: 'new_assignment' as const,
      payload: {
        assignment_id: assignmentId,
        course_id: courseId,
        assignment_title: assignment.title
      }
    }));

    await supabase.from('notifications').insert(notifications);
  },

  async notifyDueSoon(assignmentId: string, assignmentTitle: string, dueAt: string) {
    const { data: submissions } = await supabase
      .from('submissions')
      .select('student_id')
      .eq('assignment_id', assignmentId);

    const submittedStudents = new Set((submissions || []).map(s => s.student_id));

    const { data: assignment } = await supabase
      .from('assignments')
      .select('course_id')
      .eq('id', assignmentId)
      .maybeSingle();

    if (!assignment) return;

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('user_id')
      .eq('course_id', assignment.course_id);

    if (!enrollments) return;

    const studentsToNotify = enrollments.filter(e => !submittedStudents.has(e.user_id));

    const notifications = studentsToNotify.map(e => ({
      user_id: e.user_id,
      type: 'assignment_due_soon' as const,
      payload: {
        assignment_id: assignmentId,
        assignment_title: assignmentTitle,
        due_at: dueAt
      }
    }));

    if (notifications.length > 0) {
      await supabase.from('notifications').insert(notifications);
    }
  }
};
