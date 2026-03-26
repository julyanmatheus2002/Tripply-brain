'use client'

interface Feature {
  id: number
  nome: string
  descricao: string
  hipotese_valor: string
  status: 'ideia' | 'em_dev' | 'lancado' | 'descartado'
  tags: string
  created_at: string
  updated_at: string
}

interface FeatureCardProps {
  feature: Feature
  onEdit: (feature: Feature) => void
  onDelete: (id: number) => void
}

const statusConfig = {
  ideia: { label: 'Ideia', color: 'bg-[#2a2a2a] text-[#a1a1aa]' },
  em_dev: { label: 'Em Dev', color: 'bg-amber-500/20 text-amber-400' },
  lancado: { label: 'Lançado', color: 'bg-emerald-500/20 text-emerald-400' },
  descartado: { label: 'Descartado', color: 'bg-red-500/20 text-red-400' },
}

export default function FeatureCard({ feature, onEdit, onDelete }: FeatureCardProps) {
  const status = statusConfig[feature.status] || statusConfig.ideia
  const tags = feature.tags ? feature.tags.split(',').map(t => t.trim()).filter(Boolean) : []

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition-colors group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-[#f5f5f5] font-semibold text-sm leading-snug flex-1">{feature.nome}</h3>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${status.color}`}>
          {status.label}
        </span>
      </div>

      {feature.descricao && (
        <p className="text-[#a1a1aa] text-xs leading-relaxed mb-3 line-clamp-2">{feature.descricao}</p>
      )}

      {feature.hipotese_valor && (
        <div className="mb-3 p-3 bg-[#0f0f0f] rounded-lg border border-[#2a2a2a]">
          <p className="text-[#a1a1aa] text-xs mb-1">Hipótese de valor</p>
          <p className="text-[#f5f5f5] text-xs leading-relaxed line-clamp-2">{feature.hipotese_valor}</p>
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags.map((tag, i) => (
            <span key={i} className="text-xs px-2 py-0.5 bg-[#7c3aed]/10 text-[#8b5cf6] rounded-md">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-[#2a2a2a]">
        <span className="text-[#a1a1aa] text-xs">
          {new Date(feature.created_at).toLocaleDateString('pt-BR')}
        </span>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(feature)}
            className="text-[#a1a1aa] hover:text-[#7c3aed] text-xs transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(feature.id)}
            className="text-[#a1a1aa] hover:text-red-400 text-xs transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}
