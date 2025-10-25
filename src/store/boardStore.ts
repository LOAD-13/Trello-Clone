import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { Board, List, Card } from '@/types'

interface BoardState {
  boards: Board[]
  currentBoard: Board | null
  lists: List[]
  cards: Card[]
  isLoading: boolean
  
  
  // Board actions
  fetchBoards: () => Promise<void>
  createBoard: (title: string, description?: string, background_color?: string) => Promise<Board | null>
  deleteBoard: (boardId: string) => Promise<void>
  updateBoard: (boardId: string, updates: Partial<Board>) => Promise<void>
  setCurrentBoard: (board: Board | null) => void
  
  // List actions
  fetchLists: (boardId: string) => Promise<void>
  createList: (boardId: string, title: string) => Promise<void>
  updateList: (listId: string, title: string) => Promise<void>
  deleteList: (listId: string) => Promise<void>
  moveList: (listId: string, newPosition: number) => Promise<void>
  
  // Card actions
  createCard: (listId: string, title: string, description?: string) => Promise<void>
  updateCard: (cardId: string, updates: Partial<Card>) => Promise<void>
  deleteCard: (cardId: string) => Promise<void>
  moveCard: (cardId: string, newListId: string, newPosition: number) => Promise<void>

  
}

export const useBoardStore = create<BoardState>((set, get) => ({
  boards: [],
  currentBoard: null,
  lists: [],
  cards: [],
  isLoading: false,
  
  fetchBoards: async () => {
    try {
      set({ isLoading: true })
      const { data, error } = await supabase
        .from('boards')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      set({ boards: data || [], isLoading: false })
    } catch (error) {
      console.error('Error fetching boards:', error)
      set({ isLoading: false })
    }
  },
  
  createBoard: async (title: string, description?: string, background_color?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      
      const { data, error } = await supabase
        .from('boards')
        .insert({ 
          title, 
          description, 
          background_color: background_color || '#0079BF', 
          user_id: user.id 
        })
        .select()
        .single()
      
      if (error) throw error
      
      set((state) => ({ boards: [data, ...state.boards] }))
      return data
    } catch (error) {
      console.error('Error creating board:', error)
      return null
    }
  },
  
  deleteBoard: async (boardId: string) => {
    try {
      const { error } = await supabase
        .from('boards')
        .delete()
        .eq('id', boardId)
      
      if (error) throw error
      
      set((state) => ({
        boards: state.boards.filter((b) => b.id !== boardId),
        currentBoard: state.currentBoard?.id === boardId ? null : state.currentBoard,
      }))
    } catch (error) {
      console.error('Error deleting board:', error)
    }
  },

  updateBoard: async (boardId: string, updates: Partial<Board>) => {
    try {
      const { error } = await supabase
        .from('boards')
        .update(updates)
        .eq('id', boardId)
      
      if (error) throw error
      
      set((state) => ({
        boards: state.boards.map((b) => 
          b.id === boardId ? { ...b, ...updates } : b
        ),
        currentBoard: state.currentBoard?.id === boardId 
          ? { ...state.currentBoard, ...updates } 
          : state.currentBoard,
      }))
    } catch (error) {
      console.error('Error updating board:', error)
    }
  },
  
  setCurrentBoard: (board: Board | null) => {
    set({ currentBoard: board })
    if (board) {
      get().fetchLists(board.id)
    }
  },
  
  fetchLists: async (boardId: string) => {
    try {
      set({ isLoading: true })
      const { data: lists, error: listsError } = await supabase
        .from('lists')
        .select('*')
        .eq('board_id', boardId)
        .order('position')
      
      if (listsError) throw listsError
      
      const listIds = lists?.map((l) => l.id) || []
      
      if (listIds.length > 0) {
        const { data: cards, error: cardsError } = await supabase
          .from('cards')
          .select('*')
          .in('list_id', listIds)
          .order('position')
        
        if (cardsError) throw cardsError
        set({ lists: lists || [], cards: cards || [], isLoading: false })
      } else {
        set({ lists: [], cards: [], isLoading: false })
      }
    } catch (error) {
      console.error('Error fetching lists:', error)
      set({ isLoading: false })
    }
  },
  
  createList: async (boardId: string, title: string) => {
    try {
      const { lists } = get()
      const position = lists.length
      
      const { data, error } = await supabase
        .from('lists')
        .insert({ board_id: boardId, title, position })
        .select()
        .single()
      
      if (error) throw error
      
      set((state) => ({ lists: [...state.lists, data] }))
    } catch (error) {
      console.error('Error creating list:', error)
    }
  },
  
  updateList: async (listId: string, title: string) => {
    try {
      const { error } = await supabase
        .from('lists')
        .update({ title })
        .eq('id', listId)
      
      if (error) throw error
      
      set((state) => ({
        lists: state.lists.map((l) => l.id === listId ? { ...l, title } : l),
      }))
    } catch (error) {
      console.error('Error updating list:', error)
    }
  },
  
  deleteList: async (listId: string) => {
    try {
      const { error } = await supabase
        .from('lists')
        .delete()
        .eq('id', listId)
      
      if (error) throw error
      
      set((state) => ({
        lists: state.lists.filter((l) => l.id !== listId),
        cards: state.cards.filter((c) => c.list_id !== listId),
      }))
    } catch (error) {
      console.error('Error deleting list:', error)
    }
  },
  
  moveList: async (listId: string, newPosition: number) => {
    try {
      const { error } = await supabase
        .from('lists')
        .update({ position: newPosition })
        .eq('id', listId)
      
      if (error) throw error
      
      set((state) => ({
        lists: state.lists.map((l) => 
          l.id === listId ? { ...l, position: newPosition } : l
        ).sort((a, b) => a.position - b.position),
      }))
    } catch (error) {
      console.error('Error moving list:', error)
    }
  },
  
  createCard: async (listId: string, title: string, description?: string) => {
    try {
      const { cards } = get()
      const listCards = cards.filter((c) => c.list_id === listId)
      const position = listCards.length
      
      const { data, error } = await supabase
        .from('cards')
        .insert({ list_id: listId, title, description, position })
        .select()
        .single()
      
      if (error) throw error
      
      set((state) => ({ cards: [...state.cards, data] }))
    } catch (error) {
      console.error('Error creating card:', error)
    }
  },
  
  updateCard: async (cardId: string, updates: Partial<Card>) => {
    try {
      const { error } = await supabase
        .from('cards')
        .update(updates)
        .eq('id', cardId)
      
      if (error) throw error
      
      set((state) => ({
        cards: state.cards.map((c) => c.id === cardId ? { ...c, ...updates } : c),
      }))
    } catch (error) {
      console.error('Error updating card:', error)
    }
  },
  
  deleteCard: async (cardId: string) => {
    try {
      const { error } = await supabase
        .from('cards')
        .delete()
        .eq('id', cardId)
      
      if (error) throw error
      
      set((state) => ({
        cards: state.cards.filter((c) => c.id !== cardId),
      }))
    } catch (error) {
      console.error('Error deleting card:', error)
    }
  },
  
  moveCard: async (cardId: string, newListId: string, newPosition: number) => {
    try {
      const { error } = await supabase
        .from('cards')
        .update({ list_id: newListId, position: newPosition })
        .eq('id', cardId)
      
      if (error) throw error
      
      set((state) => ({
        cards: state.cards.map((c) => 
          c.id === cardId ? { ...c, list_id: newListId, position: newPosition } : c
        ),
      }))
    } catch (error) {
      console.error('Error moving card:', error)
    }
  },
}))
