import { useState } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { Card } from './Card'
import { CreateCard } from './CreateCard'
import { List } from '@/types'
import { MoreVertical, Trash2, Edit2 } from 'lucide-react'
import { useDroppable } from '@dnd-kit/core'
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import toast from 'react-hot-toast'

interface ColumnProps {
  list: List
}

export const Column = ({ list }: ColumnProps) => {
  const { cards, deleteList, updateList } = useBoardStore()
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(list.title)
  const [showMenu, setShowMenu] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id })

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: list.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const listCards = cards.filter((card) => card.list_id === list.id)

  const handleUpdateTitle = async () => {
    if (title.trim() && title !== list.title) {
      await updateList(list.id, title)
      toast.success('Lista actualizada')
    }
    setIsEditing(false)
  }

  const handleDelete = async () => {
    if (confirm('¿Eliminar esta lista y todas sus tarjetas?')) {
      await deleteList(list.id)
      toast.success('Lista eliminada')
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex-shrink-0 w-72"
    >
      <div ref={setDroppableRef} className="bg-gray-100 rounded-lg p-3 max-h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          {isEditing ? (
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleUpdateTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleUpdateTitle()
                if (e.key === 'Escape') {
                  setTitle(list.title)
                  setIsEditing(false)
                }
              }}
              className="flex-1 px-2 py-1 rounded border-2 border-blue-500 focus:outline-none font-semibold"
            />
          ) : (
            <h3
              {...attributes}
              {...listeners}
              className="font-semibold text-gray-900 flex-1 cursor-grab active:cursor-grabbing"
            >
              {list.title}
            </h3>
          )}

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border z-20 py-1">
                  <button
                    onClick={() => {
                      setIsEditing(true)
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar título
                  </button>
                  <button
                    onClick={() => {
                      handleDelete()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar lista
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Cards */}
        <div className="flex-1 overflow-y-auto space-y-2 mb-3">
          <SortableContext items={listCards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {listCards.map((card) => (
              <Card key={card.id} card={card} />
            ))}
          </SortableContext>
        </div>

        {/* Add Card */}
        <CreateCard listId={list.id} />
      </div>
    </div>
  )
}
