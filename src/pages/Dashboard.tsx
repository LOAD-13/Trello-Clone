import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useBoardStore } from '@/store/boardStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Layers, Plus, LogOut, Trash2, User } from 'lucide-react'
import toast from 'react-hot-toast'

const BOARD_COLORS = [
  '#0079BF', '#61BD4F', '#FF9F1A', '#EB5A46', '#C377E0',
  '#FF78CB', '#00C2E0', '#838C91', '#344563', '#51E898',
]

export const Dashboard = () => {
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuthStore()
  const { boards, fetchBoards, createBoard, deleteBoard, setCurrentBoard } = useBoardStore()
  const [isCreating, setIsCreating] = useState(false)
  const [newBoardTitle, setNewBoardTitle] = useState('')
  const [selectedColor, setSelectedColor] = useState(BOARD_COLORS[0])

  useEffect(() => {
    fetchBoards()
  }, [fetchBoards])

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBoardTitle.trim()) return

    const board = await createBoard(newBoardTitle, undefined, selectedColor)
    if (board) {
      setNewBoardTitle('')
      setSelectedColor(BOARD_COLORS[0])
      setIsCreating(false)
      toast.success('Tablero creado exitosamente')
    }
  }

  const handleOpenBoard = async (board: any) => {
    await setCurrentBoard(board)
    navigate(`/board/${board.id}`)
  }

  const handleDeleteBoard = async (boardId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('¿Estás seguro de eliminar este tablero?')) {
      await deleteBoard(boardId)
      toast.success('Tablero eliminado')
    }
  }

  const handleSignOut = async () => {
    await signOut()
    toast.success('Sesión cerrada')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Trello Clone</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span>{profile?.name || user?.email}</span>
              </div>
              <Button variant="ghost" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Salir
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Mis Tableros
          </h1>
          <p className="text-gray-600">
            Organiza tus proyectos y tareas de manera efectiva
          </p>
        </div>

        {/* Boards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Create Board Card */}
          {!isCreating ? (
            <button
              onClick={() => setIsCreating(true)}
              className="h-32 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">Crear nuevo tablero</span>
            </button>
          ) : (
            <div className="border-2 border-blue-500 rounded-lg bg-white p-4">
              <form onSubmit={handleCreateBoard} className="flex flex-col gap-3">
                <Input
                  autoFocus
                  placeholder="Título del tablero"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  onBlur={() => {
                    if (!newBoardTitle.trim()) setIsCreating(false)
                  }}
                  className="text-sm"
                />
                
                {/* Color Selector */}
                <div className="flex gap-1 flex-wrap">
                  {BOARD_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded transition-all ${
                        selectedColor === color ? 'ring-2 ring-blue-500' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={!newBoardTitle.trim()}>
                    Crear
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsCreating(false)
                      setNewBoardTitle('')
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Existing Boards */}
          {boards.map((board) => (
            <div
              key={board.id}
              onClick={() => handleOpenBoard(board)}
              className="h-32 rounded-lg p-4 cursor-pointer transition-all hover:shadow-xl relative group"
              style={{ backgroundColor: board.background_color }}
            >
              <div className="flex flex-col justify-between h-full">
                <h3 className="text-lg font-bold text-white drop-shadow-md">
                  {board.title}
                </h3>
                {board.description && (
                  <p className="text-sm text-white/90 line-clamp-2">
                    {board.description}
                  </p>
                )}
              </div>
              
              {/* Delete Button */}
              <button
                onClick={(e) => handleDeleteBoard(board.id, e)}
                className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {boards.length === 0 && !isCreating && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Layers className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No tienes tableros todavía
            </h3>
            <p className="text-gray-600 mb-6">
              Crea tu primer tablero para comenzar a organizar tus tareas
            </p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="w-5 h-5 mr-2" />
              Crear primer tablero
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
