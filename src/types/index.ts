// Tipos básicos para la aplicación
export interface User {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Board {
  id: string
  title: string
  description: string | null
  background_color: string
  user_id: string
  created_at: string
}

export interface List {
  id: string
  title: string
  board_id: string
  position: number
  created_at: string
  updated_at: string
}

export interface Card {
  id: string
  title: string
  description: string | null
  list_id: string
  position: number
  created_at: string
  updated_at: string
}

// Interfaz Database simplificada para Supabase
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: Omit<User, 'created_at' | 'updated_at'> & {
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>> & {
          created_at?: string
          updated_at?: string
        }
      }
      boards: {
        Row: Board
        Insert: Omit<Board, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Omit<Board, 'id' | 'created_at'>>
      }
      lists: {
        Row: List
        Insert: Omit<List, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<List, 'id' | 'created_at' | 'updated_at'>>
      }
      cards: {
        Row: Card
        Insert: Omit<Card, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<Card, 'id' | 'created_at' | 'updated_at'>>
      }
    }
  }
}
  