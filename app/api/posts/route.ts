import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT * FROM posts ORDER BY created_at DESC`
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    INSERT INTO posts (plataforma, tema, conteudo, status, resultado, data_publicacao, tags)
    VALUES (${body.plataforma}, ${body.tema}, ${body.conteudo || ''}, ${body.status || 'planejado'}, ${body.resultado || ''}, ${body.data_publicacao || ''}, ${body.tags || ''})
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    UPDATE posts SET plataforma = ${body.plataforma}, tema = ${body.tema}, conteudo = ${body.conteudo || ''},
      status = ${body.status}, resultado = ${body.resultado || ''}, data_publicacao = ${body.data_publicacao || ''},
      tags = ${body.tags || ''}, updated_at = NOW()
    WHERE id = ${body.id}
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  await sql`DELETE FROM posts WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
