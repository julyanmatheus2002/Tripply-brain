'use client'

import { useState, useEffect, useCallback } from 'react'
import FeatureCard from '@/components/FeatureCard'
import Modal from '@/components/Modal'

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

interface FeatureForm {
  nome: string
  descricao: string
  hipotese_valor: string
  status: 'ideia' | 'em_dev' | 'lancado' | 'descartado'
  tags: string
}

const EMPTY_FEATURE: FeatureForm = {
  nome: '',
  descricao: '',
  hipotese_valor: '',
  status: 'ideia',
  tags: '',
}

const STATUS_TABS = [
  { key: 'todos', label: 'Todos' },
  { key: 'ideia', label: 'Ideias' },
  { key: 'em_dev', label: 'Em Dev' },
  { key: 'lancado', label: 'Lançados' },
  { key: 'descartado', label: 'Descartados' },
]

const statusColors = {
  ideia: 'bg-[#2a2a2a] text-[#a1a1aa]',
  em_dev: 'bg-amber-500/20 text-amber-400',
  lancado: 'bg-emerald-500/20 text-emerald-400',
  descartado: 'bg-red-500/20 text-red-400',
}

export default function ProdutoPage() {
  const [features, setFeatures] = useState<Feature[]>([])
  const [filter, setFilter] = useState('todos')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Feature | null>(null)
  const [form, setForm] = useState<FeatureForm>(EMPTY_FEATURE)
  const [saving, setSaving] = useState(false)
  const [aiSugestao, setAiSugestao] = useState('')
  const [loadingAi, setLoadingAi] = useState(false)

  const loadFeatures = useCallback(async () => {
    const res = await fetch('/api/features')
    const data = await res.json()
    setFeatures(data)
  }, [])

  useEffect(() => { loadFeatures() }, [loadFeatures])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_FEATURE)
    setAiSugestao('')
    setShowModal(true)
  }

  const openEdit = (feature: Feature) => {
    setEditing(feature)
    setForm({
      nome: feature.nome,
      descricao: feature.descricao,
      hipotese_valor: feature.hipotese_valor,
      status: feature.status,
      tags: feature.tags,
    })
    setAiSugestao('')
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.nome.trim()) return
    setSaving(true)
    try {
      if (editing) {
        await fetch('/api/features', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, id: editing.id }),
        })
      } else {
        await fetch('/api/features', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }
      await loadFeatures()
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir esta feature?')) return
    await fetch(`/api/features?id=${id}`, { method: 'DELETE' })
    await loadFeatures()
  }

  const handleAiSuggest = async () => {
    if (!form.nome.trim()) return
    setLoadingAi(true)
    setAiSugestao('')
    try {
      const conteudo = `Feature: ${form.nome}\nDescrição: ${form.descricao}\nHipótese: ${form.hipotese_valor}`
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pergunta: `Quais são os próximos passos para a feature "${form.nome}"? Contexto: ${conteudo}` }),
      })
      const data = await res.json()
      setAiSugestao(data.resposta || '')
    } catch {
      setAiSugestao('Erro ao obter sugestão.')
    } finally {
      setLoadingAi(false)
    }
  }

  const filteredFeatures = filter === 'todos'
    ? features
    : features.filter(f => f.status === filter)

  const countByStatus = (status: string) =>
    features.filter(f => f.status === status).length

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#f5f5f5] mb-1">Produto</h1>
          <p className="text-[#a1a1aa]">Features e roadmap da Tripply</p>
        </div>
        <button
          onClick={openAdd}
          className="px-5 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Nova Feature
        </button>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { key: 'ideia', label: 'Ideias', color: 'text-[#a1a1aa]' },
          { key: 'em_dev', label: 'Em Dev', color: 'text-amber-400' },
          { key: 'lancado', label: 'Lançadas', color: 'text-emerald-400' },
          { key: 'descartado', label: 'Descartadas', color: 'text-red-400' },
        ].map(s => (
          <div key={s.key} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{countByStatus(s.key)}</p>
            <p className="text-[#a1a1aa] text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_TABS.map(tab => (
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
            {tab.key !== 'todos' && (
              <span className="ml-2 text-xs opacity-70">{countByStatus(tab.key)}</span>
            )}
          </button>
        ))}
      </div>

      {/* Features grid */}
      {filteredFeatures.length === 0 ? (
        <div className="text-center py-16 text-[#a1a1aa]">
          <p className="text-4xl mb-3">🚀</p>
          <p className="text-sm">Nenhuma feature encontrada. Que tal adicionar uma?</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFeatures.map(feature => (
            <FeatureCard
              key={feature.id}
              feature={feature}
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
        title={editing ? 'Editar Feature' : 'Nova Feature'}
      >
        <div className="space-y-4">
          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Nome *</label>
            <input
              type="text"
              value={form.nome}
              onChange={e => setForm({ ...form, nome: e.target.value })}
              placeholder="Ex: Planejamento de roteiro com IA"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Descrição</label>
            <textarea
              value={form.descricao}
              onChange={e => setForm({ ...form, descricao: e.target.value })}
              placeholder="O que faz? Para quem?"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Hipótese de valor</label>
            <textarea
              value={form.hipotese_valor}
              onChange={e => setForm({ ...form, hipotese_valor: e.target.value })}
              placeholder="Acreditamos que... resultará em... porque..."
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Status</label>
            <select
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value as any })}
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            >
              <option value="ideia">Ideia</option>
              <option value="em_dev">Em Dev</option>
              <option value="lancado">Lançado</option>
              <option value="descartado">Descartado</option>
            </select>
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Tags (separadas por vírgula)</label>
            <input
              type="text"
              value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })}
              placeholder="IA, onboarding, mobile"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            />
          </div>

          {/* AI Suggestion */}
          <div>
            <button
              onClick={handleAiSuggest}
              disabled={loadingAi || !form.nome.trim()}
              className="w-full py-2.5 bg-[#0f0f0f] border border-[#2a2a2a] hover:border-[#7c3aed] disabled:opacity-50 text-[#a1a1aa] hover:text-[#f5f5f5] rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-[#7c3aed]">✦</span>
              {loadingAi ? 'Consultando IA...' : 'Sugerir próximos passos com IA'}
            </button>
            {aiSugestao && (
              <div className="mt-3 p-3 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg">
                <p className="text-[#a1a1aa] text-xs mb-1.5">Sugestão da IA</p>
                <p className="text-[#f5f5f5] text-xs leading-relaxed whitespace-pre-wrap">{aiSugestao}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowModal(false)}
              className="flex-1 py-2.5 bg-[#0f0f0f] border border-[#2a2a2a] text-[#a1a1aa] rounded-lg text-sm hover:text-[#f5f5f5] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.nome.trim()}
              className="flex-1 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Salvando...' : editing ? 'Atualizar' : 'Criar Feature'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
