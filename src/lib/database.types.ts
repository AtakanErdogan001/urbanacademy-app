export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'instructor' | 'student';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          role: UserRole;
          bio: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          role?: UserRole;
          bio?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: UserRole;
          bio?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
      };
      portfolio_items: {
        Row: {
          id: string;
          type: 'github' | 'linkedin' | 'article' | 'project';
          title: string;
          description: string;
          url: string;
          date: string;
          tags: Json;
          is_featured: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'github' | 'linkedin' | 'article' | 'project';
          title: string;
          description?: string;
          url: string;
          date?: string;
          tags?: Json;
          is_featured?: boolean;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: 'github' | 'linkedin' | 'article' | 'project';
          title?: string;
          description?: string;
          url?: string;
          date?: string;
          tags?: Json;
          is_featured?: boolean;
          order_index?: number;
          created_at?: string;
        };
      };
      courses: {
        Row: {
          id: string;
          title: string;
          description: string;
          level: 'beginner' | 'intermediate' | 'advanced';
          is_public: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          level?: 'beginner' | 'intermediate' | 'advanced';
          is_public?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          level?: 'beginner' | 'intermediate' | 'advanced';
          is_public?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
      course_modules: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          order_index?: number;
          created_at?: string;
        };
      };
      lessons: {
        Row: {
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
        };
        Insert: {
          id?: string;
          course_id: string;
          module_id?: string | null;
          title: string;
          description?: string;
          start_at?: string | null;
          end_at?: string | null;
          zoom_link?: string | null;
          recording_url?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          module_id?: string | null;
          title?: string;
          description?: string;
          start_at?: string | null;
          end_at?: string | null;
          zoom_link?: string | null;
          recording_url?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      materials: {
        Row: {
          id: string;
          lesson_id: string;
          type: 'pdf' | 'image' | 'code' | 'link';
          title: string;
          url: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          type: 'pdf' | 'image' | 'code' | 'link';
          title: string;
          url: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          type?: 'pdf' | 'image' | 'code' | 'link';
          title?: string;
          url?: string;
          description?: string;
          created_at?: string;
        };
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          role_in_course: 'student' | 'assistant';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          role_in_course?: 'student' | 'assistant';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          role_in_course?: 'student' | 'assistant';
          created_at?: string;
        };
      };
      assignments: {
        Row: {
          id: string;
          course_id: string;
          lesson_id: string | null;
          title: string;
          description: string;
          due_at: string | null;
          rubric: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          lesson_id?: string | null;
          title: string;
          description?: string;
          due_at?: string | null;
          rubric?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          lesson_id?: string | null;
          title?: string;
          description?: string;
          due_at?: string | null;
          rubric?: Json;
          created_at?: string;
        };
      };
      submissions: {
        Row: {
          id: string;
          assignment_id: string;
          student_id: string;
          submitted_at: string;
          file_url: string | null;
          repo_link: string | null;
          self_checklist: Json;
          comment: string;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          student_id: string;
          submitted_at?: string;
          file_url?: string | null;
          repo_link?: string | null;
          self_checklist?: Json;
          comment?: string;
        };
        Update: {
          id?: string;
          assignment_id?: string;
          student_id?: string;
          submitted_at?: string;
          file_url?: string | null;
          repo_link?: string | null;
          self_checklist?: Json;
          comment?: string;
        };
      };
      grades: {
        Row: {
          id: string;
          submission_id: string;
          graded_by: string;
          graded_at: string;
          total_score: number;
          teacher_checklist: Json;
          feedback_text: string;
        };
        Insert: {
          id?: string;
          submission_id: string;
          graded_by: string;
          graded_at?: string;
          total_score?: number;
          teacher_checklist?: Json;
          feedback_text?: string;
        };
        Update: {
          id?: string;
          submission_id?: string;
          graded_by?: string;
          graded_at?: string;
          total_score?: number;
          teacher_checklist?: Json;
          feedback_text?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: 'class_reminder' | 'new_assignment' | 'assignment_due_soon' | 'graded';
          payload: Json;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: 'class_reminder' | 'new_assignment' | 'assignment_due_soon' | 'graded';
          payload?: Json;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: 'class_reminder' | 'new_assignment' | 'assignment_due_soon' | 'graded';
          payload?: Json;
          is_read?: boolean;
          created_at?: string;
        };
      };
      activity_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          timestamp: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          entity_type?: string | null;
          entity_id?: string | null;
          timestamp?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          action?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          timestamp?: string;
        };
      };
    };
  };
}
