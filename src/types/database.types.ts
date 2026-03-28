export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'admin' | 'contractor' | 'owner' | string
          created_at?: string
          updated_at?: string
          // Tambahkan kolom lain sesuai dengan tabel profiles di database Anda
        }
        Insert: {
          id: string
          role?: 'admin' | 'contractor' | 'owner' | string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'admin' | 'contractor' | 'owner' | string
          created_at?: string
          updated_at?: string
        }
      }
      // Tambahkan tabel-tabel lainnya di sini sesuai skema Anda
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
