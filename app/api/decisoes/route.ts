import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT * FROM decisoes ORDER BY created_at DESC`
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    INSERT INTO decisoes (decisao, motivo, alternativas_descartadas, tags)
    VALUES (${body.decisao}, ${body.motivo || ''}, ${body.alternativas_descartadas || ''}, ${body.tags || ''})
    RETURNING *
  `
  return NextResponse.json(rows[0])
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  await sql`DELETE FROM decisoes WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
