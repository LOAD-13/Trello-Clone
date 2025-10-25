import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useBoardStore } from '@/store/boardStore'
import { Board } from '@/components/board/Board'
import { BoardSettings } from '@/components/board/BoardSettings'
import { Button } from '@/components/ui/Button'
import { ArrowLeft, Layers } from 'lucide-react'

export const BoardView = () => {
  const { boardId } = useParams()
  const navigate = useNavigate()
  const { currentBoard, boards, setCurrentBoard, fetchBoards } = useBoardStore()

  useEffect(() => {
    if (boards.length === 0) {
      fetchBoards()
    }
  }, [])

  useEffect(() => {
    if (boardId && boards.length > 0) {
      const board = boards.find((b) => b.id === boardId)
      if (board && (!currentBoard || currentBoard.id !== boardId)) {
        setCurrentBoard(board)
      }
    }
  }, [boardId, boards.length])

  if (!currentBoard && boards.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Layers className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Cargando tablero...</p>
        </div>
      </div>
    )
  }

  if (!currentBoard && boards.length > 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Layers className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Tablero no encontrado</p>
          <Button onClick={() => navigate('/dashboard')}>
            Volver al Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: currentBoard?.background_color || '#0079BF' }}>
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-xl font-bold text-white">
              {currentBoard?.title}
            </h1>
          </div>

          {/* Settings Button */}
          <BoardSettings />
        </div>
      </div>

      {/* Board Content */}
      <Board />
    </div>
  )
}
