'use client'

import { useState } from 'react'

export default function AIChat() {
  const [pergunta, setPergunta] = useState('')
  const [resposta, setResposta] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAsk = async () => {
    if (!pergunta.trim() || loading) return
    setLoading(true)
    setResposta('')
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pergunta }),
      })
      const data = await res.json()
      setResposta(data.resposta || 'Erro ao obter resposta.')
    } catch {
      setResposta('Erro ao conectar com a IA.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
      <h3 className="text-[#f5f5f5] font-semibold mb-4 flex items-center gap-2">
        <span className="text-[#7c3aed]">✦</span> Perguntar sobre a Tripply
      </h3>
      <div className="flex gap-3">
        <input
          type="text"
          value={pergunta}
          onChange={(e) => setPergunta(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder="Ex: Por que decidimos focar no mercado brasileiro?"
          className="flex-1 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-4 py-3 text-[#f5f5f5] placeholder-[#a1a1aa] focus:outline-none focus:border-[#7c3aed] text-sm"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="px-5 py-3 bg-[#7c3aed] hover:bg-[#8b5cf6] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors whitespace-nowrap"
        >
          {loading ? 'Pensando...' : 'Perguntar'}
        </button>
      </div>
      {resposta && (
        <div className="mt-4 p-4 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg">
          <p className="text-[#a1a1aa] text-xs mb-2">Resposta da IA</p>
          <p className="text-[#f5f5f5] text-sm leading-relaxed whitespace-pre-wrap">{resposta}</p>
        </div>
      )}
    </div>
  )
}
