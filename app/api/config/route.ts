import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT * FROM config WHERE id = 1`
  return NextResponse.json(rows[0] ?? null)
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const rows = await sql`
    UPDATE config SET status_atual = ${body.status_atual}, foco_semana = ${body.foco_semana}, updated_at = NOW()
    WHERE id = 1
    RETURNING *
  `
  return NextResponse.json(rows[0])
}
