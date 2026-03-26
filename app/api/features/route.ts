import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT * FROM features ORDER BY created_at DESC`
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    INSERT INTO features (nome, descricao, hipotese_valor, status, tags)
    VALUES (${body.nome}, ${body.descricao || ''}, ${body.hipotese_valor || ''}, ${body.status || 'ideia'}, ${body.tags || ''})
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    UPDATE features SET nome = ${body.nome}, descricao = ${body.descricao || ''}, hipotese_valor = ${body.hipotese_valor || ''},
      status = ${body.status}, tags = ${body.tags || ''}, updated_at = NOW()
    WHERE id = ${body.id}
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  await sql`DELETE FROM features WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
