'use client'

interface Post {
  id: number
  plataforma: string
  tema: string
  conteudo: string
  status: 'planejado' | 'publicado' | 'cancelado'
  resultado: string
  data_publicacao: string
  tags: string
  created_at: string
  updated_at: string
}

interface PostCardProps {
  post: Post
  onEdit: (post: Post) => void
  onDelete: (id: number) => void
}

const statusConfig = {
  planejado: { label: 'Planejado', color: 'bg-blue-500/20 text-blue-400' },
  publicado: { label: 'Publicado', color: 'bg-emerald-500/20 text-emerald-400' },
  cancelado: { label: 'Cancelado', color: 'bg-[#2a2a2a] text-[#a1a1aa]' },
}

const plataformaColors: Record<string, string> = {
  Instagram: 'bg-pink-500/20 text-pink-400',
  LinkedIn: 'bg-blue-600/20 text-blue-400',
  'Twitter/X': 'bg-sky-500/20 text-sky-400',
  TikTok: 'bg-purple-500/20 text-purple-400',
  Blog: 'bg-amber-500/20 text-amber-400',
  YouTube: 'bg-red-500/20 text-red-400',
}

export default function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const status = statusConfig[post.status] || statusConfig.planejado
  const tags = post.tags ? post.tags.split(',').map(t => t.trim()).filter(Boolean) : []
  const plataformaColor = plataformaColors[post.plataforma] || 'bg-[#2a2a2a] text-[#a1a1aa]'

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition-colors group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${plataformaColor}`}>
            {post.plataforma}
          </span>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
            {status.label}
          </span>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(post)}
            className="text-[#a1a1aa] hover:text-[#7c3aed] text-xs transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(post.id)}
            className="text-[#a1a1aa] hover:text-red-400 text-xs transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>

      <h3 className="text-[#f5f5f5] font-semibold text-sm mb-2">{post.tema}</h3>

      {post.conteudo && (
        <p className="text-[#a1a1aa] text-xs leading-relaxed mb-3 line-clamp-3">{post.conteudo}</p>
      )}

      {post.resultado && (
        <div className="mb-3 p-3 bg-[#0f0f0f] rounded-lg border border-[#2a2a2a]">
          <p className="text-[#a1a1aa] text-xs mb-1">Resultado</p>
          <p className="text-[#f5f5f5] text-xs leading-relaxed">{post.resultado}</p>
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
          {post.data_publicacao
            ? new Date(post.data_publicacao).toLocaleDateString('pt-BR')
            : new Date(post.created_at).toLocaleDateString('pt-BR')}
        </span>
      </div>
    </div>
  )
}
