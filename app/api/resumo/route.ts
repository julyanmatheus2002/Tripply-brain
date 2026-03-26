import { NextResponse } from 'next/server'
import { resumirSemana } from '@/lib/ai'

export async function GET() {
  try {
    const resumo = await resumirSemana()
    return NextResponse.json({ resumo })
  } catch (error) {
    console.error('Resumo error:', error)
    return NextResponse.json({ error: 'Erro ao gerar resumo' }, { status: 500 })
  }
}
