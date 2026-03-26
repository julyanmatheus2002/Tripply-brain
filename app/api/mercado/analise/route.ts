import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { sql } from '@/lib/db'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

interface TavilyResult {
  title: string
  url: string
  content: string
}

async function searchTavily(query: string): Promise<TavilyResult[]> {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: 'basic',
      max_results: 5,
    }),
  })
  if (!res.ok) return []
  const data = await res.json()
  return data.results || []
}

async function analyzeWithClaude(
  nome: string,
  website: string,
  searchText: string
): Promise<{ pontos_fracos: string[]; pontos_fortes: string[]; oportunidades: string[] }> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `Você é um analista de mercado estratégico da Tripply, startup brasileira de planejamento de viagens com IA focada no mercado BR.
Analise reviews e feedbacks reais de usuários sobre concorrentes. Extraia insights concretos e acionáveis em português brasileiro.
Responda SEMPRE em JSON válido, sem texto adicional fora do JSON.`,
    messages: [{
      role: 'user',
      content: `Analise estes resultados sobre "${nome}" (${website || 'sem site'}) e extraia insights para a Tripply:

${searchText}

Responda APENAS com JSON nesta estrutura exata:
{
  "pontos_fracos": ["reclamação real de usuário 1", "reclamação real 2", "reclamação real 3"],
  "pontos_fortes": ["o que fazem bem segundo usuários 1", "o que fazem bem 2", "o que fazem bem 3"],
  "oportunidades": ["como a Tripply pode capitalizar nisso 1", "como capitalizar 2", "como capitalizar 3"]
}

Regras:
- Baseie-se em feedbacks REAIS encontrados nas buscas
- Máximo 4 itens por categoria
- Seja específico, não genérico
- Foco em viagens, UX e produto
- oportunidades devem ser ações concretas para a Tripply`
    }],
  })

  try {
    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) return JSON.parse(jsonMatch[0])
  } catch {
    // fallback
  }

  return { pontos_fracos: [], pontos_fortes: [], oportunidades: [] }
}

export async function GET() {
  try {
    const analises = await sql`
      SELECT a.*
      FROM analises_concorrente a
      WHERE a.id IN (
        SELECT MAX(id) FROM analises_concorrente GROUP BY concorrente_id
      )
    `
    return NextResponse.json(analises)
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar análises' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { concorrente_id } = await req.json()

    if (!process.env.TAVILY_API_KEY) {
      return NextResponse.json(
        { error: 'Configure TAVILY_API_KEY no .env.local para buscar reviews' },
        { status: 400 }
      )
    }

    const concorrentes = await sql`SELECT * FROM concorrentes WHERE id = ${concorrente_id}`
    const concorrente = concorrentes[0] as { id: number; nome: string; website: string } | undefined

    if (!concorrente) {
      return NextResponse.json({ error: 'Concorrente não encontrado' }, { status: 404 })
    }

    const queries = [
      `${concorrente.nome} user reviews complaints problems`,
      `${concorrente.nome} reddit honest review feedback`,
      `${concorrente.website || concorrente.nome} alternatives what users say`,
    ]

    const allResults = await Promise.all(queries.map(q => searchTavily(q)))

    const fontes: string[] = []
    const searchText = allResults
      .flat()
      .slice(0, 12)
      .map(r => {
        if (r.url) fontes.push(r.url)
        return `**${r.title}** (${r.url})\n${r.content}`
      })
      .join('\n\n---\n\n')

    if (!searchText.trim()) {
      return NextResponse.json(
        { error: 'Nenhum resultado encontrado nas buscas. Tente novamente.' },
        { status: 422 }
      )
    }

    const analysis = await analyzeWithClaude(concorrente.nome, concorrente.website, searchText)

    await sql`
      INSERT INTO analises_concorrente (concorrente_id, pontos_fracos, pontos_fortes, oportunidades, fontes)
      VALUES (${concorrente_id}, ${JSON.stringify(analysis.pontos_fracos)}, ${JSON.stringify(analysis.pontos_fortes)}, ${JSON.stringify(analysis.oportunidades)}, ${JSON.stringify(fontes.slice(0, 10))})
    `

    return NextResponse.json({
      ...analysis,
      concorrente_id,
      fontes: fontes.slice(0, 10),
      created_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Erro na análise de concorrente:', error)
    return NextResponse.json({ error: 'Erro ao analisar concorrente' }, { status: 500 })
  }
}
