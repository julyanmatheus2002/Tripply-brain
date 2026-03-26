import { NextResponse } from 'next/server'
import { initDb } from '@/lib/db'

export async function POST() {
  try {
    await initDb()
    return NextResponse.json({ success: true, message: 'Banco de dados inicializado com sucesso.' })
  } catch (error) {
    console.error('Erro ao inicializar banco:', error)
    return NextResponse.json({ error: 'Erro ao inicializar banco de dados.' }, { status: 500 })
  }
}
