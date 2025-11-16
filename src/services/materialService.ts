import { supabase } from '../lib/supabase';

export interface Material {
  id: string;
  lesson_id: string;
  type: 'pdf' | 'image' | 'video' | 'code' | 'link';
  title: string;
  url: string;
  description: string;
  created_by: string | null;
  created_at: string;
}

export const materialService = {
  async getMaterialsForLesson(lessonId: string) {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as Material[];
  },

  async createMaterial(input: Omit<Material, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('materials')
      .insert([input])
      .select()
      .single();

    if (error) throw error;
    return data as Material;
  },

  async updateMaterial(id: string, updates: Partial<Material>) {
    const { data, error } = await supabase
      .from('materials')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Material;
  },

  async deleteMaterial(id: string) {
    const { error } = await supabase
      .from('materials')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
