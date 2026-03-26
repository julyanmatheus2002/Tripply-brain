'use client'

interface Decisao {
  id: number
  decisao: string
  motivo: string
  alternativas_descartadas: string
  tags: string
  created_at: string
}

interface DecisaoCardProps {
  decisao: Decisao
  onDelete: (id: number) => void
}

export default function DecisaoCard({ decisao, onDelete }: DecisaoCardProps) {
  const tags = decisao.tags ? decisao.tags.split(',').map(t => t.trim()).filter(Boolean) : []
  const date = new Date(decisao.created_at)
  const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="flex gap-4 group">
      {/* Timeline dot */}
      <div className="flex flex-col items-center">
        <div className="w-3 h-3 rounded-full bg-[#7c3aed] mt-1 flex-shrink-0" />
        <div className="w-px flex-1 bg-[#2a2a2a] mt-2" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <p className="text-[#a1a1aa] text-xs">{dateStr}</p>
          <button
            onClick={() => onDelete(decisao.id)}
            className="text-[#a1a1aa] hover:text-red-400 text-xs transition-colors opacity-0 group-hover:opacity-100"
          >
            Excluir
          </button>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
          <h3 className="text-[#f5f5f5] font-semibold text-sm mb-3">{decisao.decisao}</h3>

          {decisao.motivo && (
            <div className="mb-3">
              <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Motivo</p>
              <p className="text-[#f5f5f5] text-xs leading-relaxed">{decisao.motivo}</p>
            </div>
          )}

          {decisao.alternativas_descartadas && (
            <div className="mb-3">
              <p className="text-[#a1a1aa] text-xs font-medium mb-1 uppercase tracking-wide">Alternativas descartadas</p>
              <p className="text-[#f5f5f5] text-xs leading-relaxed">{decisao.alternativas_descartadas}</p>
            </div>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#2a2a2a]">
              {tags.map((tag, i) => (
                <span key={i} className="text-xs px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded-md">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
