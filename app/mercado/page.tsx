'use client'

import { useState, useEffect, useCallback } from 'react'
import ConcorrenteCard from '@/components/ConcorrenteCard'
import Modal from '@/components/Modal'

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

interface Analise {
  id: number
  concorrente_id: number
  pontos_fracos: string[]
  pontos_fortes: string[]
  oportunidades: string[]
  fontes: string[]
  created_at: string
}

interface AnaliseRaw {
  id: number
  concorrente_id: number
  pontos_fracos: string
  pontos_fortes: string
  oportunidades: string
  fontes: string
  created_at: string
}

const EMPTY_CONCORRENTE = {
  nome: '',
  pontos_fracos: '',
  modelo_negocio: '',
  diferenciais: '',
  notas: '',
  website: '',
}

function parseAnalise(raw: AnaliseRaw): Analise {
  return {
    ...raw,
    pontos_fracos: JSON.parse(raw.pontos_fracos || '[]'),
    pontos_fortes: JSON.parse(raw.pontos_fortes || '[]'),
    oportunidades: JSON.parse(raw.oportunidades || '[]'),
    fontes: JSON.parse(raw.fontes || '[]'),
  }
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(h / 24)
  if (d > 0) return `há ${d}d`
  if (h > 0) return `há ${h}h`
  return 'agora'
}

export default function MercadoPage() {
  const [concorrentes, setConcorrentes] = useState<Concorrente[]>([])
  const [analises, setAnalises] = useState<Record<number, Analise>>({})
  const [analyzing, setAnalyzing] = useState<Set<number>>(new Set())
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Concorrente | null>(null)
  const [form, setForm] = useState(EMPTY_CONCORRENTE)
  const [saving, setSaving] = useState(false)
  const [showAIAnalysis, setShowAIAnalysis] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState('')
  const [loadingAI, setLoadingAI] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadConcorrentes = useCallback(async () => {
    const res = await fetch('/api/concorrentes')
    const data = await res.json()
    setConcorrentes(data)
  }, [])

  const loadAnalises = useCallback(async () => {
    const res = await fetch('/api/mercado/analise')
    if (!res.ok) return
    const data: AnaliseRaw[] = await res.json()
    const map: Record<number, Analise> = {}
    for (const raw of data) {
      map[raw.concorrente_id] = parseAnalise(raw)
    }
    setAnalises(map)
  }, [])

  useEffect(() => {
    loadConcorrentes()
    loadAnalises()
  }, [loadConcorrentes, loadAnalises])

  const buscarReviews = async (concorrente_id: number) => {
    setError(null)
    setAnalyzing(prev => new Set(prev).add(concorrente_id))
    try {
      const res = await fetch('/api/mercado/analise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concorrente_id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Erro ao buscar reviews')
        return
      }
      setAnalises(prev => ({
        ...prev,
        [concorrente_id]: {
          ...data,
          pontos_fracos: data.pontos_fracos || [],
          pontos_fortes: data.pontos_fortes || [],
          oportunidades: data.oportunidades || [],
          fontes: data.fontes || [],
        },
      }))
    } finally {
      setAnalyzing(prev => {
        const next = new Set(prev)
        next.delete(concorrente_id)
        return next
      })
    }
  }

  const buscarTodos = async () => {
    for (const c of concorrentes) {
      await buscarReviews(c.id)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_CONCORRENTE)
    setShowModal(true)
  }

  const openEdit = (concorrente: Concorrente) => {
    setEditing(concorrente)
    setForm({
      nome: concorrente.nome,
      pontos_fracos: concorrente.pontos_fracos,
      modelo_negocio: concorrente.modelo_negocio,
      diferenciais: concorrente.diferenciais,
      notas: concorrente.notas,
      website: concorrente.website,
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.nome.trim()) return
    setSaving(true)
    try {
      if (editing) {
        await fetch('/api/concorrentes', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, id: editing.id }),
        })
      } else {
        await fetch('/api/concorrentes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }
      await loadConcorrentes()
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir este concorrente?')) return
    await fetch(`/api/concorrentes?id=${id}`, { method: 'DELETE' })
    await loadConcorrentes()
  }

  const handleAIAnalysis = async () => {
    setLoadingAI(true)
    setAiAnalysis('')
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pergunta: 'Com base no mapeamento de concorrentes e análises de reviews, quais são as principais oportunidades de diferenciação para a Tripply? Onde estão os gaps que podemos explorar agora?'
        }),
      })
      const data = await res.json()
      setAiAnalysis(data.resposta || '')
      setShowAIAnalysis(true)
    } catch {
      setAiAnalysis('Erro ao gerar análise.')
      setShowAIAnalysis(true)
    } finally {
      setLoadingAI(false)
    }
  }

  const anyAnalyzing = analyzing.size > 0

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#f5f5f5] mb-1">Mercado</h1>
          <p className="text-[#a1a1aa]">Análise competitiva com reviews reais</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleAIAnalysis}
            disabled={loadingAI}
            className="px-4 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#7c3aed] disabled:opacity-50 text-[#f5f5f5] rounded-lg text-sm font-medium transition-colors"
          >
            {loadingAI ? 'Analisando...' : '✦ Análise IA'}
          </button>
          <button
            onClick={buscarTodos}
            disabled={anyAnalyzing}
            className="px-4 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#7c3aed] disabled:opacity-50 text-[#f5f5f5] rounded-lg text-sm font-medium transition-colors"
          >
            {anyAnalyzing ? 'Buscando...' : '⟳ Atualizar todos'}
          </button>
          <button
            onClick={openAdd}
            className="px-4 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] text-white rounded-lg text-sm font-medium transition-colors"
          >
            + Concorrente
          </button>
        </div>
      </div>

      {/* Nossa oportunidade */}
      <div className="bg-[#7c3aed]/10 border border-[#7c3aed]/30 rounded-xl p-5 mb-6">
        <p className="text-[#8b5cf6] text-xs font-medium uppercase tracking-wide mb-2">Nossa Oportunidade</p>
        <p className="text-[#f5f5f5] text-sm leading-relaxed">
          Mercado brasileiro não atendido por soluções de IA nativas em português. Nenhum concorrente foca em viagens em grupo com coordenação inteligente.
          Lacuna clara entre planejamento e execução — todos planejam, nenhum executa de verdade.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300 ml-4">×</button>
        </div>
      )}

      {/* Competitors list */}
      {concorrentes.length === 0 ? (
        <div className="text-center py-16 text-[#a1a1aa]">
          <p className="text-4xl mb-3">🗺️</p>
          <p className="text-sm">Nenhum concorrente mapeado ainda.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {concorrentes.map(concorrente => {
            const analise = analises[concorrente.id]
            const isAnalyzing = analyzing.has(concorrente.id)

            return (
              <div key={concorrente.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* Existing competitor card */}
                <ConcorrenteCard
                  concorrente={concorrente}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />

                {/* Live reviews analysis panel */}
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 min-h-[200px] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[#7c3aed] text-sm">⟳</span>
                      <span className="text-[#f5f5f5] text-sm font-medium">Reviews reais</span>
                      {analise && (
                        <span className="text-[#a1a1aa] text-xs">{timeAgo(analise.created_at)}</span>
                      )}
                    </div>
                    <button
                      onClick={() => buscarReviews(concorrente.id)}
                      disabled={isAnalyzing}
                      className="text-xs px-3 py-1.5 bg-[#0f0f0f] border border-[#2a2a2a] hover:border-[#7c3aed] text-[#a1a1aa] hover:text-[#f5f5f5] rounded-lg transition-colors disabled:opacity-50"
                    >
                      {isAnalyzing ? 'Buscando...' : analise ? 'Atualizar' : 'Buscar reviews'}
                    </button>
                  </div>

                  {isAnalyzing ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-[#a1a1aa]">
                      <div className="w-6 h-6 border-2 border-[#7c3aed] border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs">Buscando reviews e analisando com IA...</p>
                    </div>
                  ) : analise ? (
                    <div className="flex-1 space-y-4">
                      {/* Pontos fracos */}
                      {analise.pontos_fracos.length > 0 && (
                        <div>
                          <p className="text-red-400 text-xs font-medium uppercase tracking-wide mb-2">O que erram</p>
                          <ul className="space-y-1.5">
                            {analise.pontos_fracos.map((item, i) => (
                              <li key={i} className="text-[#f5f5f5] text-xs flex gap-2">
                                <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Pontos fortes */}
                      {analise.pontos_fortes.length > 0 && (
                        <div>
                          <p className="text-green-400 text-xs font-medium uppercase tracking-wide mb-2">O que acertam</p>
                          <ul className="space-y-1.5">
                            {analise.pontos_fortes.map((item, i) => (
                              <li key={i} className="text-[#f5f5f5] text-xs flex gap-2">
                                <span className="text-green-400 mt-0.5 shrink-0">✓</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Oportunidades */}
                      {analise.oportunidades.length > 0 && (
                        <div>
                          <p className="text-[#7c3aed] text-xs font-medium uppercase tracking-wide mb-2">Oportunidades para a Tripply</p>
                          <ul className="space-y-1.5">
                            {analise.oportunidades.map((item, i) => (
                              <li key={i} className="text-[#f5f5f5] text-xs flex gap-2">
                                <span className="text-[#7c3aed] mt-0.5 shrink-0">→</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 text-[#a1a1aa]">
                      <p className="text-2xl">🔍</p>
                      <p className="text-xs text-center">Clique em "Buscar reviews" para analisar o que usuários reais dizem sobre este concorrente</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* AI Strategic Analysis panel */}
      {showAIAnalysis && aiAnalysis && (
        <div className="mt-6 bg-[#1a1a1a] border border-[#7c3aed]/30 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[#f5f5f5] font-semibold flex items-center gap-2">
              <span className="text-[#7c3aed]">✦</span> Análise Estratégica
            </h3>
            <button
              onClick={() => setShowAIAnalysis(false)}
              className="text-[#a1a1aa] hover:text-[#f5f5f5] transition-colors"
            >
              ×
            </button>
          </div>
          <p className="text-[#f5f5f5] text-sm leading-relaxed whitespace-pre-wrap">{aiAnalysis}</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Editar Concorrente' : 'Novo Concorrente'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Nome *</label>
              <input
                type="text"
                value={form.nome}
                onChange={e => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Layla.ai"
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1.5 block">Website</label>
              <input
                type="text"
                value={form.website}
                onChange={e => setForm({ ...form, website: e.target.value })}
                placeholder="layla.ai"
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Pontos Fracos</label>
            <textarea
              value={form.pontos_fracos}
              onChange={e => setForm({ ...form, pontos_fracos: e.target.value })}
              placeholder="Onde eles falham? O que usuários reclamam?"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Modelo de Negócio</label>
            <textarea
              value={form.modelo_negocio}
              onChange={e => setForm({ ...form, modelo_negocio: e.target.value })}
              placeholder="Como monetizam? Preços, planos..."
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={2}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Diferenciais</label>
            <textarea
              value={form.diferenciais}
              onChange={e => setForm({ ...form, diferenciais: e.target.value })}
              placeholder="O que fazem bem? Vantagens competitivas..."
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={2}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Nossa Análise / Notas</label>
            <textarea
              value={form.notas}
              onChange={e => setForm({ ...form, notas: e.target.value })}
              placeholder="O que isso significa para a Tripply? Oportunidades..."
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={3}
            />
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
              {saving ? 'Salvando...' : editing ? 'Atualizar' : 'Adicionar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
