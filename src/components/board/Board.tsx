import { useState } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { Column } from './Column'
import { Card as CardComponent } from './Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverEvent,
} from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { Card as CardType } from '@/types'

export const Board = () => {
  const { currentBoard, lists, cards, createList, moveList, moveCard } = useBoardStore()
  const [isAddingList, setIsAddingList] = useState(false)
  const [newListTitle, setNewListTitle] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeCard, setActiveCard] = useState<CardType | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newListTitle.trim() || !currentBoard) return

    await createList(currentBoard.id, newListTitle)
    setNewListTitle('')
    setIsAddingList(false)
    toast.success('Lista creada')
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id as string)
    
    // Check if dragging a card
    const card = cards.find((c) => c.id === active.id)
    if (card) {
      setActiveCard(card)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find if we're dragging a card
    const activeCard = cards.find((c) => c.id === activeId)
    if (!activeCard) return

    const overCard = cards.find((c) => c.id === overId)
    const overList = lists.find((l) => l.id === overId)

    // Moving card to different list
    if (overList && activeCard.list_id !== overList.id) {
      const overListCards = cards.filter((c) => c.list_id === overList.id)
      const newPosition = overListCards.length
      moveCard(activeCard.id, overList.id, newPosition)
    }

    // Reordering cards within same list or between lists
    if (overCard && activeCard.id !== overCard.id) {
      const newPosition = overCard.position
      moveCard(activeCard.id, overCard.list_id, newPosition)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    setActiveId(null)
    setActiveCard(null)
    
    if (!over || active.id === over.id) return

    const activeId = active.id as string
    const overId = over.id as string

    // Check if dragging a list
    const activeListIndex = lists.findIndex((l) => l.id === activeId)
    const overListIndex = lists.findIndex((l) => l.id === overId)

    if (activeListIndex !== -1 && overListIndex !== -1) {
      const newLists = arrayMove(lists, activeListIndex, overListIndex)
      
      // Update positions in database
      newLists.forEach((list, index) => {
        if (list.position !== index) {
          moveList(list.id, index)
        }
      })
    }
  }

  if (!currentBoard) return null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="p-4 overflow-x-auto">
        <div className="flex gap-4 min-h-[calc(100vh-8rem)]">
          <SortableContext
            items={lists.map((list) => list.id)}
            strategy={horizontalListSortingStrategy}
          >
            {lists.map((list) => (
              <Column key={list.id} list={list} />
            ))}
          </SortableContext>

          {/* Add List */}
          <div className="flex-shrink-0 w-72">
            {!isAddingList ? (
              <button
                onClick={() => setIsAddingList(true)}
                className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-lg p-3 flex items-center gap-2 transition-all"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Añadir lista</span>
              </button>
            ) : (
              <div className="bg-white/95 backdrop-blur-sm rounded-lg p-3">
                <form onSubmit={handleCreateList}>
                  <Input
                    autoFocus
                    placeholder="Título de la lista"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    className="mb-2"
                  />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={!newListTitle.trim()}>
                      Añadir lista
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingList(false)
                        setNewListTitle('')
                      }}
                      className="p-2 hover:bg-gray-100 rounded"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="bg-white rounded-lg p-3 shadow-xl rotate-3 opacity-90">
            <p className="text-sm text-gray-900">{activeCard.title}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
