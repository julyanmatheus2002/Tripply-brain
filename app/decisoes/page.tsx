'use client'

import { useState, useEffect, useCallback } from 'react'
import DecisaoCard from '@/components/DecisaoCard'
import Modal from '@/components/Modal'

interface Decisao {
  id: number
  decisao: string
  motivo: string
  alternativas_descartadas: string
  tags: string
  created_at: string
}

const EMPTY_DECISAO = {
  decisao: '',
  motivo: '',
  alternativas_descartadas: '',
  tags: '',
}

export default function DecisoesPage() {
  const [decisoes, setDecisoes] = useState<Decisao[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_DECISAO)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const loadDecisoes = useCallback(async () => {
    const res = await fetch('/api/decisoes')
    const data = await res.json()
    setDecisoes(data)
  }, [])

  useEffect(() => { loadDecisoes() }, [loadDecisoes])

  const openAdd = () => {
    setForm(EMPTY_DECISAO)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.decisao.trim()) return
    setSaving(true)
    try {
      await fetch('/api/decisoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      await loadDecisoes()
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir esta decisão? Decisões são imutáveis por design — tem certeza?')) return
    await fetch(`/api/decisoes?id=${id}`, { method: 'DELETE' })
    await loadDecisoes()
  }

  const filteredDecisoes = search.trim()
    ? decisoes.filter(d =>
        d.decisao.toLowerCase().includes(search.toLowerCase()) ||
        d.motivo?.toLowerCase().includes(search.toLowerCase()) ||
        d.tags?.toLowerCase().includes(search.toLowerCase())
      )
    : decisoes

  // Group by month/year
  const grouped = filteredDecisoes.reduce((acc: Record<string, Decisao[]>, d) => {
    const date = new Date(d.created_at)
    const key = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    if (!acc[key]) acc[key] = []
    acc[key].push(d)
    return acc
  }, {})

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#f5f5f5] mb-1">Decisões</h1>
          <p className="text-[#a1a1aa]">Histórico de decisões estratégicas</p>
        </div>
        <button
          onClick={openAdd}
          className="px-5 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Registrar Decisão
        </button>
      </div>

      {/* Info banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6">
        <p className="text-amber-400 text-xs font-medium mb-1">Por que registrar decisões?</p>
        <p className="text-[#a1a1aa] text-xs leading-relaxed">
          Decisões bem documentadas evitam retrabalho, alinham o time e servem como contexto para a IA.
          Registre o "por quê", não só o "o quê".
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar decisões..."
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-[#f5f5f5] placeholder-[#a1a1aa] focus:outline-none focus:border-[#7c3aed] text-sm"
        />
      </div>

      {/* Stats */}
      <div className="flex gap-4 mb-8">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-5 py-3">
          <p className="text-2xl font-bold text-amber-400">{decisoes.length}</p>
          <p className="text-[#a1a1aa] text-xs">Total de decisões</p>
        </div>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-5 py-3">
          <p className="text-2xl font-bold text-[#7c3aed]">
            {decisoes.filter(d => {
              const date = new Date(d.created_at)
              const now = new Date()
              const diff = now.getTime() - date.getTime()
              return diff < 7 * 24 * 60 * 60 * 1000
            }).length}
          </p>
          <p className="text-[#a1a1aa] text-xs">Últimos 7 dias</p>
        </div>
      </div>

      {/* Timeline */}
      {filteredDecisoes.length === 0 ? (
        <div className="text-center py-16 text-[#a1a1aa]">
          <p className="text-4xl mb-3">⚖️</p>
          <p className="text-sm">
            {search ? 'Nenhuma decisão encontrada para essa busca.' : 'Nenhuma decisão registrada ainda.'}
          </p>
        </div>
      ) : (
        <div>
          {Object.entries(grouped).map(([monthYear, items]) => (
            <div key={monthYear} className="mb-8">
              <h3 className="text-[#a1a1aa] text-xs font-medium uppercase tracking-widest mb-4 capitalize">
                {monthYear}
              </h3>
              <div>
                {items.map(decisao => (
                  <DecisaoCard
                    key={decisao.id}
                    decisao={decisao}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Decisão"
      >
        <div className="space-y-4">
          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Decisão *</label>
            <input
              type="text"
              value={form.decisao}
              onChange={e => setForm({ ...form, decisao: e.target.value })}
              placeholder="Ex: Focar no mercado B2C antes do B2B"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Motivo / Justificativa</label>
            <textarea
              value={form.motivo}
              onChange={e => setForm({ ...form, motivo: e.target.value })}
              placeholder="Por que tomamos essa decisão? Qual o contexto?"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={4}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Alternativas descartadas</label>
            <textarea
              value={form.alternativas_descartadas}
              onChange={e => setForm({ ...form, alternativas_descartadas: e.target.value })}
              placeholder="O que mais foi considerado e por que foi descartado?"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed] resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="text-[#a1a1aa] text-xs mb-1.5 block">Tags (separadas por vírgula)</label>
            <input
              type="text"
              value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })}
              placeholder="estratégia, produto, go-to-market"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-[#f5f5f5] text-sm focus:outline-none focus:border-[#7c3aed]"
            />
          </div>

          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg p-3">
            <p className="text-[#a1a1aa] text-xs">
              Decisões são registros imutáveis. Depois de salvar, só é possível excluir, não editar.
              Isso garante a integridade do histórico.
            </p>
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
              disabled={saving || !form.decisao.trim()}
              className="flex-1 py-2.5 bg-[#7c3aed] hover:bg-[#8b5cf6] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Salvando...' : 'Registrar Decisão'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
