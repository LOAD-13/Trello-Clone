import { useState } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { Button } from '@/components/ui/Button'
import { Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface CreateCardProps {
  listId: string
}

export const CreateCard = ({ listId }: CreateCardProps) => {
  const { createCard } = useBoardStore()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    await createCard(listId, title)
    setTitle('')
    toast.success('Tarjeta creada')
  }

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="w-full text-left px-2 py-2 text-gray-600 hover:bg-gray-200 rounded flex items-center gap-2 text-sm"
      >
        <Plus className="w-4 h-4" />
        Añadir tarjeta
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        autoFocus
        placeholder="Título de la tarjeta"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setIsAdding(false)
            setTitle('')
          }
        }}
        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none text-sm"
        rows={3}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!title.trim()}>
          Añadir
        </Button>
        <button
          type="button"
          onClick={() => {
            setIsAdding(false)
            setTitle('')
          }}
          className="p-2 hover:bg-gray-200 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}
