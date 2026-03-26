'use client'

import { useState, useEffect, useCallback } from 'react'
import PostCard from '@/components/PostCard'
import Modal from '@/components/Modal'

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

interface PostForm {
  plataforma: string
  tema: string
  conteudo: string
  status: 'planejado' | 'publicado' | 'cancelado'
  resultado: string
  data_publicacao: string
  tags: string
}

const EMPTY_POST: PostForm = {
  plataforma: 'Instagram',
  tema: '',
  conteudo: '',
  status: 'planejado',
  resultado: '',
  data_publicacao: '',
  tags: '',
}

const PLATAFORMAS = ['Instagram', 'LinkedIn', 'Twitter/X', 'TikTok', 'Blog', 'YouTube']

const STATUS_FILTERS = [
  { key: 'todos', label: 'Todos' },
  { key: 'planejado', label: 'Planejados' },
  { key: 'publicado', label: 'Publicados' },
  { key: 'cancelado', label: 'Cancelados' },
]

const statusColors = {
  planejado: 'bg-blue-500/20 text-blue-400',
  publicado: 'bg-emerald-500/20 text-emerald-400',
  cancelado: 'bg-[#2a2a2a] text-[#a1a1aa]',
}

export default function ConteudoPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [filter, setFilter] = useState('todos')
  const [plataformaFilter, setPlataformaFilter] = useState('todas')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [form, setForm] = useState<PostForm>(EMPTY_POST)
  const [saving, setSaving] = useState(false)
  const [aiConteudo, setAiConteudo] = useState('')
  const [loadingAi, setLoadingAi] = useState(false)

  const loadPosts = useCallback(async () => {
    const res = await fetch('/api/posts')
    const data = await res.json()
    setPosts(data)
  }, [])

  useEffect(() => { loadPosts() }, [loadPosts])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_POST)
    setAiConteudo('')
    setShowModal(true)
  }

  const openEdit = (post: Post) => {
    setEditing(post)
    setForm({
      plataforma: post.plataforma,
      tema: post.tema,
      conteudo: post.conteudo,
      status: post.status,
      resultado: post.resultado,
      data_publicacao: post.data_publicacao,
      tags: post.tags,
    })
    setAiConteudo('')
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.tema.trim()) return
    setSaving(true)
    try {
      if (editing) {
        await fetch('/api/posts', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, id: editing.id }),
        })
      } else {
        await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }
      await loadPosts()
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir este post?')) return
    await fetch(`/api/posts?id=${id}`, { method: 'DELETE' })
    await loadPosts()
  }

  const handleAiContent = async () => {
    if (!form.tema.trim()) return
    setLoadingAi(true)
    setAiConteudo('')
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pergunta: `Crie um rascunho de conteúdo para ${form.plataforma} sobre o tema: "${form.tema}".
          Adapte o tom e formato para a plataforma. Seja criativo e alinhado com o posicionamento da Tripply.`
        }),
      })
      const data = await res.json()
      setAiConteudo(data.resposta || '')
      if (data.resposta) {
        setForm(prev => ({ ...prev, conteudo: data.resposta }))
      }
    } catch {
      setAiConteudo('Erro ao gerar conteúdo.')
    } finally {
      setLoadingAi(false)
    }
  }

  const filteredPosts = posts
    .filter(p => filter === 'todos' || p.status === filter)
    .filter(p => plataformaFilter === 'todas' || p.plataforma === plataformaFilter)

  const countByStatus = (status: string) => posts.filter(p => p.status === status).length
  const plataformas = Array.from(new Set(posts.map(p => p.plataforma)))

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#f5f5f5] mb-1">Conteúdo</h1>
          <p className="text-[#a1a1aa]">Calendário editorial e posts</p>
        </div>
        <button
          onClick={openAdd}
          className="px-5 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Novo Post
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { key: 'planejado', label: 'Planejados', color: 'text-blue-400' },
          { key: 'publicado', label: 'Publicados', color: 'text-emerald-400' },
          { key: 'cancelado', label: 'Cancelados', color: 'text-[#a1a1aa]' },
        ].map(s => (
          <div key={s.key} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{countByStatus(s.key)}</p>
            <p className="text-[#a1a1aa] text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {STATUS_FILTERS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.key
                ? 'bg-[#7c3aed] text-white'
                : 'bg-[#1a1a1a] border border-[#2a2a2a] text-[#a1a1aa] hover:text-[#f5f5f5] hover:border-[#3a3a3a]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Platform filter */}
      {plataformas.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setPlataformaFilter('todas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              plataformaFilter === 'todas'
                ? 'bg-[#2a2a2a] text-[#f5f5f5]'
                : 'text-[#a1a1aa] hover:text-[#f5f5f5]'
            }`}
          >
            Todas as plataformas
          </button>
          {plataformas.map(p => (
            <button
              key={p}
              onClick={() => setPlataformaFilter(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                plataformaFilter === p
                  ? 'bg-[#2a2a2a] text-[#f5f5f5]'
                  : 'text-[#a1a1aa] hover:text-[#f5f5f5]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Posts grid */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-16 text-[#a1a1aa]">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-sm">
            {filter !== 'todos' || plataformaFilter !== 'todas'
              ? 'Nenhum post encontrado com esses filtros.'
              : 'Nenhum post ainda. Comece planejando seu conteúdo!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Editar Post' : 'Novo Post'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Plataforma</label>
              <select
                value={form.plataforma}
                onChange={e => setForm({ ...form, plataforma: e.target.value })}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              >
                {PLATAFORMAS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as any })}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              >
                <option value="planejado">Planejado</option>
                <option value="publicado">Publicado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Tema / Título *</label>
            <input
              type="text"
              value={form.tema}
              onChange={e => setForm({ ...form, tema: e.target.value })}
              placeholder="Ex: Como a IA está mudando o planejamento de viagens"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[#a1a1aa] text-xs">Conteúdo</label>
              <button
                onClick={handleAiContent}
                disabled={loadingAi || !form.tema.trim()}
                className="text-[#7c3aed] hover:text-[#8b5cf6] text-xs disabled:opacity-50 transition-colors flex items-center gap-1"
              >
                <span>✦</span>
                {loadingAi ? 'Gerando...' : 'Gerar com IA'}
              </button>
            </div>
            <textarea
              value={form.conteudo}
              onChange={e => setForm({ ...form, conteudo: e.target.value })}
              placeholder="Texto do post, roteiro, descrição..."
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={5}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Data de publicação</label>
              <input
                type="date"
                value={form.data_publicacao}
                onChange={e => setForm({ ...form, data_publicacao: e.target.value })}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Tags</label>
              <input
                type="text"
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
                placeholder="viagem, IA, dicas"
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
          </div>

          {form.status === 'publicado' && (
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Resultado / Métricas</label>
              <textarea
                value={form.resultado}
                onChange={e => setForm({ ...form, resultado: e.target.value })}
                placeholder="Alcance, engajamento, comentários notáveis..."
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
                rows={3}
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowModal(false)}
              className="flex-1 py-2.5 bg-[#0f0f0f] border border-[#2a2a2a] text-[#a1a1aa] rounded-lg text-sm hover:text-[#f5f5f5] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.tema.trim()}
              className="flex-1 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Salvando...' : editing ? 'Atualizar' : 'Criar Post'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
