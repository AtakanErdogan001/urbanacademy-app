import { supabase } from '../lib/supabase';

export interface PortfolioItem {
  id: string;
  type: 'github' | 'linkedin' | 'article' | 'project';
  title: string;
  description: string;
  url: string;
  date: string;
  tags: string[];
  is_featured: boolean;
  order_index: number;
  created_at: string;
}

export const portfolioService = {
  async getPublicPortfolioItems() {
    const { data, error } = await supabase
      .from('portfolio_items')
      .select('*')
      .order('order_index', { ascending: true })
      .order('date', { ascending: false });

    if (error) throw error;
    return data as PortfolioItem[];
  },

  async getAdminPortfolioItems() {
    return this.getPublicPortfolioItems();
  },

  async createPortfolioItem(item: Omit<PortfolioItem, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('portfolio_items')
      .insert([item])
      .select()
      .single();

    if (error) throw error;
    return data as PortfolioItem;
  },

  async updatePortfolioItem(id: string, updates: Partial<PortfolioItem>) {
    const { data, error } = await supabase
      .from('portfolio_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as PortfolioItem;
  },

  async deletePortfolioItem(id: string) {
    const { error } = await supabase
      .from('portfolio_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
