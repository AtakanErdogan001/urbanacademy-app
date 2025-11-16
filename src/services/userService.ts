import { supabase } from '../lib/supabase';
import { UserRole } from '../lib/database.types';

export interface Profile {
  id: string;
  name: string;
  role: UserRole;
  bio: string;
  avatar_url: string | null;
  created_at: string;
}

export const userService = {
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data as Profile | null;
  },

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as Profile;
  },

  async getAllUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Profile[];
  },

  async updateUserRole(userId: string, role: UserRole) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as Profile;
  },

  async getUserStats(userId: string) {
    const [enrollmentsRes, submissionsRes] = await Promise.all([
      supabase.from('enrollments').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('student_id', userId)
    ]);

    return {
      enrolledCourses: enrollmentsRes.count || 0,
      totalSubmissions: submissionsRes.count || 0
    };
  }
};

export const isAdmin = (user: Profile | null) => user?.role === 'admin';
export const isInstructor = (user: Profile | null) => user?.role === 'instructor';
export const isStudent = (user: Profile | null) => user?.role === 'student';
export const canManageCourses = (user: Profile | null) => isAdmin(user) || isInstructor(user);
