import Anthropic from '@anthropic-ai/sdk'
import { sql } from './db'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function getFullContext(): Promise<string> {
  const [config, features, concorrentes, decisoes, posts] = await Promise.all([
    sql`SELECT * FROM config WHERE id = 1`,
    sql`SELECT * FROM features ORDER BY created_at DESC`,
    sql`SELECT * FROM concorrentes ORDER BY nome`,
    sql`SELECT * FROM decisoes ORDER BY created_at DESC`,
    sql`SELECT * FROM posts ORDER BY created_at DESC`,
  ])

  const c = config[0] as any

  return `
# CONTEXTO COMPLETO DA TRIPPLY
Data de consulta: ${new Date().toLocaleDateString('pt-BR')}

## STATUS ATUAL
${c?.status_atual || 'Não definido'}

## FOCO DA SEMANA
${c?.foco_semana || 'Não definido'}

## FEATURES (${features.length} total)
${features.map((f: any) => `
### ${f.nome} [${f.status}]
- Descrição: ${f.descricao || '-'}
- Hipótese de valor: ${f.hipotese_valor || '-'}
- Tags: ${f.tags || '-'}
- Criado em: ${f.created_at}
`).join('\n')}

## CONCORRENTES (${concorrentes.length} mapeados)
${concorrentes.map((c: any) => `
### ${c.nome}
- Website: ${c.website || '-'}
- Pontos fracos: ${c.pontos_fracos || '-'}
- Modelo de negócio: ${c.modelo_negocio || '-'}
- Diferenciais: ${c.diferenciais || '-'}
- Notas: ${c.notas || '-'}
`).join('\n')}

## DECISÕES ESTRATÉGICAS (${decisoes.length} total)
${decisoes.map((d: any) => `
### ${new Date(d.created_at).toLocaleDateString('pt-BR')} — ${d.decisao}
- Motivo: ${d.motivo || '-'}
- Alternativas descartadas: ${d.alternativas_descartadas || '-'}
- Tags: ${d.tags || '-'}
`).join('\n')}

## CONTEÚDO / POSTS (${posts.length} total)
${posts.map((p: any) => `
### [${p.plataforma}] ${p.tema} — ${p.status}
- Data: ${p.data_publicacao || '-'}
- Resultado: ${p.resultado || '-'}
- Tags: ${p.tags || '-'}
`).join('\n')}
  `.trim()
}

export async function askAI(pergunta: string): Promise<string> {
  const contexto = await getFullContext()

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `Você é o assistente estratégico da Tripply, uma startup brasileira de planejamento de viagens com IA.
Você tem acesso ao contexto completo da empresa: features, decisões, análise de mercado e histórico de conteúdo.
Responda de forma clara, direta e útil. Use português brasileiro.
Seja específico e baseie suas respostas no contexto fornecido.

${contexto}`,
    messages: [{ role: 'user', content: pergunta }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}

export async function resumirSemana(): Promise<string> {
  const seteDiasAtras = new Date()
  seteDiasAtras.setDate(seteDiasAtras.getDate() - 7)
  const dataCorte = seteDiasAtras.toISOString()

  const [features, decisoes, posts, config] = await Promise.all([
    sql`SELECT * FROM features WHERE created_at >= ${dataCorte} OR updated_at >= ${dataCorte}`,
    sql`SELECT * FROM decisoes WHERE created_at >= ${dataCorte}`,
    sql`SELECT * FROM posts WHERE created_at >= ${dataCorte} OR updated_at >= ${dataCorte}`,
    sql`SELECT * FROM config WHERE id = 1`,
  ])

  const resumoData = `
## Dados dos últimos 7 dias

### Features movimentadas (${features.length}):
${features.map((f: any) => `- ${f.nome} [${f.status}]: ${f.descricao || ''}`).join('\n') || 'Nenhuma'}

### Decisões tomadas (${decisoes.length}):
${decisoes.map((d: any) => `- ${d.decisao}: ${d.motivo || ''}`).join('\n') || 'Nenhuma'}

### Posts criados/atualizados (${posts.length}):
${posts.map((p: any) => `- [${p.plataforma}] ${p.tema} (${p.status})`).join('\n') || 'Nenhum'}

### Foco atual da semana:
${(config[0] as any)?.foco_semana || 'Não definido'}
  `

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: 'Você é o assistente estratégico da Tripply. Gere um resumo executivo semanal em português brasileiro, em formato de bullet points organizados. Seja conciso mas completo. Destaque o que foi feito, decisões importantes e próximos passos sugeridos.',
    messages: [{ role: 'user', content: `Gere um resumo executivo da semana da Tripply baseado nestes dados:\n\n${resumoData}` }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}

export async function gerarBriefing(): Promise<string> {
  const contexto = await getFullContext()

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: 'Você é o assistente estratégico da Tripply. Gere um briefing completo e bem formatado em português brasileiro, adequado para ser colado no início de uma conversa com Claude ou outro assistente de IA para dar contexto completo sobre a empresa.',
    messages: [{ role: 'user', content: `Com base neste contexto, gere um briefing executivo completo da Tripply:\n\n${contexto}` }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}

export async function sugerirTagsECategoria(conteudo: string, tipo: string): Promise<{ tags: string; sugestao: string }> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 256,
    system: 'Você é um assistente de categorização para a Tripply. Responda SEMPRE em JSON válido com campos "tags" (string com tags separadas por vírgula) e "sugestao" (string com uma sugestão breve de melhoria ou próximo passo).',
    messages: [{
      role: 'user',
      content: `Categorize este ${tipo} da Tripply e sugira tags relevantes:\n\n${conteudo}\n\nResponda em JSON: {"tags": "tag1, tag2, tag3", "sugestao": "sugestão de próximo passo"}`
    }],
  })

  try {
    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) return JSON.parse(jsonMatch[0])
  } catch {
    // fallback
  }

  return { tags: '', sugestao: '' }
}
