import { NextRequest, NextResponse } from 'next/server'
import { askAI } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body.pergunta) {
      return NextResponse.json({ error: 'Pergunta obrigatória' }, { status: 400 })
    }
    const resposta = await askAI(body.pergunta)
    return NextResponse.json({ resposta })
  } catch (error) {
    console.error('AI error:', error)
    return NextResponse.json({ error: 'Erro ao processar pergunta' }, { status: 500 })
  }
}
