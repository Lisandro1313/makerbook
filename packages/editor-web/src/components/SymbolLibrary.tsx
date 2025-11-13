import { useDrag } from 'react-dnd'
import { Asset } from '@/types'
import clsx from 'clsx'

interface SymbolLibraryProps {
  assets: Asset[]
  onAssetSelect?: (asset: Asset) => void
}

interface DraggableSymbolProps {
  asset: Asset
  onClick?: () => void
}

function DraggableSymbol({ asset, onClick }: DraggableSymbolProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'symbol',
    item: { asset },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }))

  return (
    <div
      ref={drag}
      onClick={onClick}
      className={clsx(
        'cursor-grab active:cursor-grabbing p-3 rounded-lg border-2 border-gray-200',
        'hover:border-primary-400 hover:shadow-md transition-all',
        'flex flex-col items-center gap-2 bg-white',
        isDragging && 'opacity-50'
      )}
    >
      <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded">
        {asset.thumbnailUrl ? (
          <img 
            src={asset.thumbnailUrl} 
            alt={asset.name}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <span className="text-3xl">🎭</span>
        )}
      </div>
      <span className="text-xs text-center text-gray-700 font-medium truncate w-full">
        {asset.name}
      </span>
      <span className="text-xs text-gray-500">
        {asset.type.toUpperCase()}
      </span>
    </div>
  )
}

export default function SymbolLibrary({ assets, onAssetSelect }: SymbolLibraryProps) {
  return (
    <div className="symbol-library p-4 h-full overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        Biblioteca de Símbolos
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        {assets.map((asset) => (
          <DraggableSymbol
            key={asset.id}
            asset={asset}
            onClick={() => onAssetSelect?.(asset)}
          />
        ))}
      </div>

      {assets.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No hay símbolos disponibles</p>
          <p className="text-sm mt-2">Sube assets para comenzar</p>
        </div>
      )}
    </div>
  )
}
