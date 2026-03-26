'use client'

interface Concorrente {
  id: number
  nome: string
  pontos_fracos: string
  modelo_negocio: string
  diferenciais: string
  notas: string
  website: string
  created_at: string
  updated_at: string
}

interface ConcorrenteCardProps {
  concorrente: Concorrente
  onEdit: (concorrente: Concorrente) => void
  onDelete: (id: number) => void
}

export default function ConcorrenteCard({ concorrente, onEdit, onDelete }: ConcorrenteCardProps) {
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 hover:border-[#3a3a3a] transition-colors group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-[#f5f5f5] font-bold text-base">{concorrente.nome}</h3>
          {concorrente.website && (
            <a
              href={`https://${concorrente.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7c3aed] text-xs hover:text-[#8b5cf6] transition-colors"
            >
              {concorrente.website}
            </a>
          )}
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(concorrente)}
            className="text-[#a1a1aa] hover:text-[#7c3aed] text-xs transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(concorrente.id)}
            className="text-[#a1a1aa] hover:text-red-400 text-xs transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {concorrente.pontos_fracos && (
          <div>
            <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Pontos Fracos</p>
            <p className="text-[#f5f5f5] text-xs leading-relaxed">{concorrente.pontos_fracos}</p>
          </div>
        )}

        {concorrente.modelo_negocio && (
          <div>
            <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Modelo de Negócio</p>
            <p className="text-[#f5f5f5] text-xs leading-relaxed">{concorrente.modelo_negocio}</p>
          </div>
        )}

        {concorrente.diferenciais && (
          <div>
            <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Diferenciais</p>
            <p className="text-[#f5f5f5] text-xs leading-relaxed">{concorrente.diferenciais}</p>
          </div>
        )}

        {concorrente.notas && (
          <div className="pt-3 border-t border-[#2a2a2a]">
            <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Nossa Análise</p>
            <p className="text-[#8b5cf6] text-xs leading-relaxed italic">{concorrente.notas}</p>
          </div>
        )}
      </div>
    </div>
  )
}
