import { NextResponse } from 'next/server'
import { gerarBriefing } from '@/lib/ai'

export async function GET() {
  try {
    const briefing = await gerarBriefing()
    return NextResponse.json({ briefing })
  } catch (error) {
    console.error('Briefing error:', error)
    return NextResponse.json({ error: 'Erro ao gerar briefing' }, { status: 500 })
  }
}
