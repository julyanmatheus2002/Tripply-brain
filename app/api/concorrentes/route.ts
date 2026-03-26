import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT * FROM concorrentes ORDER BY nome`
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    INSERT INTO concorrentes (nome, pontos_fracos, modelo_negocio, diferenciais, notas, website)
    VALUES (${body.nome}, ${body.pontos_fracos || ''}, ${body.modelo_negocio || ''}, ${body.diferenciais || ''}, ${body.notas || ''}, ${body.website || ''})
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    UPDATE concorrentes SET nome = ${body.nome}, pontos_fracos = ${body.pontos_fracos || ''}, modelo_negocio = ${body.modelo_negocio || ''},
      diferenciais = ${body.diferenciais || ''}, notas = ${body.notas || ''}, website = ${body.website || ''}, updated_at = NOW()
    WHERE id = ${body.id}
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  await sql`DELETE FROM concorrentes WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
