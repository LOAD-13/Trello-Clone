import { useState } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { X, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

const COLORS = [
  { name: 'Azul', value: '#0079BF' },
  { name: 'Verde', value: '#61BD4F' },
  { name: 'Naranja', value: '#FF9F1A' },
  { name: 'Rojo', value: '#EB5A46' },
  { name: 'Morado', value: '#C377E0' },
  { name: 'Rosa', value: '#FF78CB' },
  { name: 'Verde Azulado', value: '#00C2E0' },
  { name: 'Gris', value: '#838C91' },
  { name: 'Azul Oscuro', value: '#344563' },
  { name: 'Verde Lima', value: '#51E898' },
]

export const BoardSettings = () => {
  const { currentBoard, updateBoard } = useBoardStore()
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState(currentBoard?.title || '')
  const [selectedColor, setSelectedColor] = useState(currentBoard?.background_color || '#0079BF')

  if (!currentBoard) return null

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('El título no puede estar vacío')
      return
    }

    await updateBoard(currentBoard.id, {
      title,
      background_color: selectedColor,
    })
    
    toast.success('Tablero actualizado')
    setIsOpen(false)
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setTitle(currentBoard.title)
          setSelectedColor(currentBoard.background_color)
          setIsOpen(true)
        }}
        className="text-white hover:bg-white/20"
      >
        <Settings className="w-4 h-4 mr-2" />
        Configuración
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Modal Container con Flexbox */}
          <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
            {/* Modal */}
            <div 
              className="bg-white rounded-lg shadow-xl w-full max-w-md pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">
                  Configuración del Tablero
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Title */}
                <div>
                  <Label htmlFor="board-title">Título del tablero</Label>
                  <Input
                    id="board-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Título del tablero"
                  />
                </div>

                {/* Color Picker */}
                <div>
                  <Label>Color de fondo</Label>
                  <div className="grid grid-cols-5 gap-2 mt-2">
                    {COLORS.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setSelectedColor(color.value)}
                        className={`w-full h-12 rounded-lg transition-all hover:scale-105 ${
                          selectedColor === color.value
                            ? 'ring-2 ring-blue-500 ring-offset-2'
                            : ''
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div>
                  <Label>Vista previa</Label>
                  <div
                    className="w-full h-24 rounded-lg mt-2 flex items-center justify-center text-white font-semibold text-lg shadow-inner"
                    style={{ backgroundColor: selectedColor }}
                  >
                    {title || 'Vista previa'}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 p-4 border-t bg-gray-50">
                <Button
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleSave}>
                  Guardar cambios
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
