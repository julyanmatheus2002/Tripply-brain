'use client'

import { useState, useEffect, useCallback } from 'react'
import AIChat from '@/components/AIChat'
import Modal from '@/components/Modal'

interface Config {
  status_atual: string
  foco_semana: string
}

interface Stats {
  features: number
  concorrentes: number
  decisoes: number
  posts: number
}

interface FeedItem {
  id: number
  tipo: string
  titulo: string
  subtitulo?: string
  created_at: string
}

export default function Dashboard() {
  const [config, setConfig] = useState<Config>({ status_atual: '', foco_semana: '' })
  const [editingConfig, setEditingConfig] = useState(false)
  const [configDraft, setConfigDraft] = useState<Config>({ status_atual: '', foco_semana: '' })
  const [stats, setStats] = useState<Stats>({ features: 0, concorrentes: 0, decisoes: 0, posts: 0 })
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [resumo, setResumo] = useState('')
  const [briefing, setBriefing] = useState('')
  const [loadingResumo, setLoadingResumo] = useState(false)
  const [loadingBriefing, setLoadingBriefing] = useState(false)
  const [showBriefing, setShowBriefing] = useState(false)
  const [showResumo, setShowResumo] = useState(false)
  const [copied, setCopied] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [configRes, featuresRes, concorrentesRes, decisoesRes, postsRes] = await Promise.all([
        fetch('/api/config'),
        fetch('/api/features'),
        fetch('/api/concorrentes'),
        fetch('/api/decisoes'),
        fetch('/api/posts'),
      ])

      const configData = await configRes.json()
      const features = await featuresRes.json()
      const concorrentes = await concorrentesRes.json()
      const decisoes = await decisoesRes.json()
      const posts = await postsRes.json()

      setConfig(configData)
      setConfigDraft(configData)
      setStats({
        features: features.length,
        concorrentes: concorrentes.length,
        decisoes: decisoes.length,
        posts: posts.length,
      })

      const feedItems: FeedItem[] = [
        ...features.slice(0, 3).map((f: any) => ({ id: f.id, tipo: 'feature', titulo: f.nome, subtitulo: f.status, created_at: f.created_at })),
        ...decisoes.slice(0, 3).map((d: any) => ({ id: d.id, tipo: 'decisão', titulo: d.decisao, subtitulo: d.motivo?.slice(0, 60), created_at: d.created_at })),
        ...posts.slice(0, 2).map((p: any) => ({ id: p.id, tipo: 'post', titulo: p.tema, subtitulo: p.plataforma, created_at: p.created_at })),
      ]
      feedItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      setFeed(feedItems.slice(0, 5))
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const saveConfig = async () => {
    await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(configDraft),
    })
    setConfig(configDraft)
    setEditingConfig(false)
  }

  const handleResumo = async () => {
    setLoadingResumo(true)
    try {
      const res = await fetch('/api/resumo')
      const data = await res.json()
      setResumo(data.resumo || 'Erro ao gerar resumo.')
      setShowResumo(true)
    } catch {
      setResumo('Erro ao conectar com a IA.')
      setShowResumo(true)
    } finally {
      setLoadingResumo(false)
    }
  }

  const handleBriefing = async () => {
    setLoadingBriefing(true)
    try {
      const res = await fetch('/api/briefing')
      const data = await res.json()
      setBriefing(data.briefing || 'Erro ao gerar briefing.')
      setShowBriefing(true)
    } catch {
      setBriefing('Erro ao conectar com a IA.')
      setShowBriefing(true)
    } finally {
      setLoadingBriefing(false)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const statusColors: Record<string, string> = {
    feature: 'text-[#7c3aed]',
    'decisão': 'text-amber-400',
    post: 'text-emerald-400',
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#f5f5f5] mb-1">Dashboard</h1>
        <p className="text-[#a1a1aa]">O segundo cérebro da Tripply</p>
      </div>

      {/* Status Card */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#f5f5f5] font-semibold">Status Atual</h2>
          {!editingConfig ? (
            <button
              onClick={() => setEditingConfig(true)}
              className="text-[#a1a1aa] hover:text-[#7c3aed] text-sm transition-colors"
            >
              Editar
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => { setEditingConfig(false); setConfigDraft(config) }}
                className="text-[#a1a1aa] hover:text-[#f5f5f5] text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={saveConfig}
                className="text-[#7c3aed] hover:text-[#8b5cf6] text-sm font-medium transition-colors"
              >
                Salvar
              </button>
            </div>
          )}
        </div>
        {!editingConfig ? (
          <div className="space-y-3">
            <p className="text-[#f5f5f5] text-sm leading-relaxed">{config.status_atual || '—'}</p>
            <div className="pt-3 border-t border-[#2a2a2a]">
              <p className="text-[#a1a1aa] text-xs mb-1">Foco da semana</p>
              <p className="text-[#8b5cf6] text-sm font-medium">{config.foco_semana || '—'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1 block">Status atual</label>
              <textarea
                value={configDraft.status_atual}
                onChange={(e) => setConfigDraft({ ...configDraft, status_atual: e.target.value })}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="text-[#a1a1aa] text-xs mb-1 block">Foco da semana</label>
              <input
                type="text"
                value={configDraft.foco_semana}
                onChange={(e) => setConfigDraft({ ...configDraft, foco_semana: e.target.value })}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Features', count: stats.features, color: 'text-[#7c3aed]', href: '/produto' },
          { label: 'Concorrentes', count: stats.concorrentes, color: 'text-amber-400', href: '/mercado' },
          { label: 'Decisões', count: stats.decisoes, color: 'text-emerald-400', href: '/decisoes' },
          { label: 'Posts', count: stats.posts, color: 'text-pink-400', href: '/conteudo' },
        ].map((s) => (
          <a
            key={s.label}
            href={s.href}
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition-colors"
          >
            <p className={`text-3xl font-bold ${s.color} mb-1`}>{s.count}</p>
            <p className="text-[#a1a1aa] text-sm">{s.label}</p>
          </a>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <button
          onClick={handleResumo}
          disabled={loadingResumo}
          className="px-5 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#7c3aed] disabled:opacity-50 text-[#f5f5f5] rounded-lg text-sm font-medium transition-colors"
        >
          {loadingResumo ? 'Gerando...' : '📊 Resumir Semana'}
        </button>
        <button
          onClick={handleBriefing}
          disabled={loadingBriefing}
          className="px-5 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#7c3aed] disabled:opacity-50 text-[#f5f5f5] rounded-lg text-sm font-medium transition-colors"
        >
          {loadingBriefing ? 'Gerando...' : '📋 Gerar Briefing'}
        </button>
      </div>

      {/* AI Chat */}
      <div className="mb-6">
        <AIChat />
      </div>

      {/* Feed */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
        <h2 className="text-[#f5f5f5] font-semibold mb-4">Últimas entradas</h2>
        {feed.length === 0 ? (
          <p className="text-[#a1a1aa] text-sm">Nenhuma entrada ainda. Comece adicionando features, decisões ou posts.</p>
        ) : (
          <ul className="space-y-3">
            {feed.map((item, i) => (
              <li key={i} className="flex items-start gap-3 pb-3 border-b border-[#2a2a2a] last:border-0 last:pb-0">
                <span className={`text-xs font-medium mt-0.5 uppercase tracking-wide w-16 flex-shrink-0 ${statusColors[item.tipo] || 'text-[#a1a1aa]'}`}>
                  {item.tipo}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[#f5f5f5] text-sm truncate">{item.titulo}</p>
                  {item.subtitulo && <p className="text-[#a1a1aa] text-xs mt-0.5 truncate">{item.subtitulo}</p>}
                </div>
                <span className="text-[#a1a1aa] text-xs whitespace-nowrap">
                  {new Date(item.created_at).toLocaleDateString('pt-BR')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Resumo Modal */}
      <Modal isOpen={showResumo} onClose={() => setShowResumo(false)} title="Resumo da Semana">
        <div className="flex justify-end mb-3">
          <button
            onClick={() => handleCopy(resumo)}
            className="text-[#a1a1aa] hover:text-[#7c3aed] text-sm transition-colors"
          >
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
        <div className="bg-[#0f0f0f] rounded-lg p-4">
          <p className="text-[#f5f5f5] text-sm leading-relaxed whitespace-pre-wrap">{resumo}</p>
        </div>
      </Modal>

      {/* Briefing Modal */}
      <Modal isOpen={showBriefing} onClose={() => setShowBriefing(false)} title="Briefing Completo da Tripply">
        <div className="flex justify-end mb-3">
          <button
            onClick={() => handleCopy(briefing)}
            className="text-[#a1a1aa] hover:text-[#7c3aed] text-sm transition-colors"
          >
            {copied ? 'Copiado!' : 'Copiar tudo'}
          </button>
        </div>
        <div className="bg-[#0f0f0f] rounded-lg p-4 max-h-96 overflow-y-auto">
          <p className="text-[#f5f5f5] text-sm leading-relaxed whitespace-pre-wrap">{briefing}</p>
        </div>
      </Modal>
    </div>
  )
}
