import { supabase } from '../lib/supabase';

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  timestamp: string;
}

export const activityService = {
  async logActivity(
    userId: string | null,
    action: string,
    entityType?: string,
    entityId?: string
  ) {
    const { error } = await supabase
      .from('activity_logs')
      .insert([{
        user_id: userId,
        action,
        entity_type: entityType || null,
        entity_id: entityId || null
      }]);

    if (error) console.error('Failed to log activity:', error);
  },

  async getRecentActivity(limit: number = 20) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, profiles(name)')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  async getUserActivity(userId: string, limit: number = 50) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as ActivityLog[];
  }
};
