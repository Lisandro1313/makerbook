import { useRef, useCallback, useEffect } from 'react'
import { useDrop } from 'react-dnd'
import { useEditorStore } from '@/store/editorStore'
import { Symbol, Asset } from '@/types'
import TextEditor from './TextEditor'
import clsx from 'clsx'
import { nanoid } from 'nanoid'

export default function PageCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const { 
    currentBook, 
    currentPage, 
    selectedSymbol,
    addSymbol,
    updateSymbol,
    setSelectedSymbol,
    removeSymbol 
  } = useEditorStore()

  const page = currentBook?.pages.find((p) => p.pageNumber === currentPage)

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'symbol',
    drop: (item: { asset: Asset }, monitor) => {
      const offset = monitor.getClientOffset()
      if (!offset || !canvasRef.current) return

      const rect = canvasRef.current.getBoundingClientRect()
      const xPct = (offset.x - rect.left) / rect.width
      const yPct = (offset.y - rect.top) / rect.height

      const newSymbol: Symbol = {
        id: nanoid(),
        name: item.asset.name,
        icon: item.asset.thumbnailUrl || '',
        xPct,
        yPct,
        width: 64,
        height: 64,
        assetId: item.asset.id,
        markerType: 'imageTarget',
      }

      addSymbol(newSymbol)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [addSymbol])

  const handleSymbolClick = useCallback((symbol: Symbol) => {
    setSelectedSymbol(symbol)
  }, [setSelectedSymbol])

  const handleSymbolDrag = useCallback((symbolId: string, deltaX: number, deltaY: number) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const deltaPctX = deltaX / rect.width
    const deltaPctY = deltaY / rect.height

    const symbol = page?.symbols.find(s => s.id === symbolId)
    if (!symbol) return

    updateSymbol(symbolId, {
      xPct: Math.max(0, Math.min(1, symbol.xPct + deltaPctX)),
      yPct: Math.max(0, Math.min(1, symbol.yPct + deltaPctY)),
    })
  }, [page, updateSymbol])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedSymbol) {
        e.preventDefault()
        removeSymbol(selectedSymbol.id)
      }
    }
  }, [selectedSymbol, removeSymbol])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const setCanvasRef = useCallback((node: HTMLDivElement | null) => {
    drop(node)
  }, [drop])

  return (
    <div 
      ref={setCanvasRef}
      className={clsx(
        'page-canvas relative',
        isOver && 'ring-4 ring-primary-400 ring-opacity-50'
      )}
    >
      {/* Text content layer */}
      <div className="relative z-0">
        <TextEditor 
          placeholder="Escribe tu historia aquí..."
        />
      </div>

      {/* Symbols layer */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {page?.symbols.map((symbol) => (
          <SymbolItem
            key={symbol.id}
            symbol={symbol}
            isSelected={selectedSymbol?.id === symbol.id}
            onClick={() => handleSymbolClick(symbol)}
            onDrag={(deltaX, deltaY) => handleSymbolDrag(symbol.id, deltaX, deltaY)}
          />
        ))}
      </div>
    </div>
  )
}

// Separate component for each symbol on the canvas
interface SymbolItemProps {
  symbol: Symbol
  isSelected: boolean
  onClick: () => void
  onDrag: (deltaX: number, deltaY: number) => void
}

function SymbolItem({ symbol, isSelected, onClick, onDrag }: SymbolItemProps) {
  const dragRef = useRef<{ startX: number; startY: number } | null>(null)

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    onClick()
    dragRef.current = { startX: e.clientX, startY: e.clientY }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragRef.current) return
      const deltaX = moveEvent.clientX - dragRef.current.startX
      const deltaY = moveEvent.clientY - dragRef.current.startY
      dragRef.current = { startX: moveEvent.clientX, startY: moveEvent.clientY }
      onDrag(deltaX, deltaY)
    }

    const handleMouseUp = () => {
      dragRef.current = null
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (
    <div
      className={clsx('symbol-item pointer-events-auto', isSelected && 'selected')}
      style={{
        left: `${symbol.xPct * 100}%`,
        top: `${symbol.yPct * 100}%`,
        width: symbol.width,
        height: symbol.height,
        transform: 'translate(-50%, -50%)',
      }}
      onMouseDown={handleMouseDown}
    >
      {symbol.icon ? (
        <img 
          src={symbol.icon} 
          alt={symbol.name}
          className="w-full h-full object-contain"
          draggable={false}
        />
      ) : (
        <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center text-2xl">
          🎭
        </div>
      )}
    </div>
  )
}
