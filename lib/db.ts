import { neon } from '@neondatabase/serverless'

export const sql = neon(process.env.DATABASE_URL!)

export async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS config (
      id INTEGER PRIMARY KEY DEFAULT 1,
      status_atual TEXT DEFAULT '',
      foco_semana TEXT DEFAULT '',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS features (
      id SERIAL PRIMARY KEY,
      nome TEXT NOT NULL,
      descricao TEXT DEFAULT '',
      hipotese_valor TEXT DEFAULT '',
      status TEXT DEFAULT 'ideia' CHECK(status IN ('ideia', 'em_dev', 'lancado', 'descartado')),
      tags TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS concorrentes (
      id SERIAL PRIMARY KEY,
      nome TEXT NOT NULL,
      pontos_fracos TEXT DEFAULT '',
      modelo_negocio TEXT DEFAULT '',
      diferenciais TEXT DEFAULT '',
      notas TEXT DEFAULT '',
      website TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS decisoes (
      id SERIAL PRIMARY KEY,
      decisao TEXT NOT NULL,
      motivo TEXT DEFAULT '',
      alternativas_descartadas TEXT DEFAULT '',
      tags TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      plataforma TEXT NOT NULL,
      tema TEXT NOT NULL,
      conteudo TEXT DEFAULT '',
      status TEXT DEFAULT 'planejado' CHECK(status IN ('planejado', 'publicado', 'cancelado')),
      resultado TEXT DEFAULT '',
      data_publicacao TEXT DEFAULT '',
      tags TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS analises_concorrente (
      id SERIAL PRIMARY KEY,
      concorrente_id INTEGER NOT NULL,
      pontos_fracos TEXT DEFAULT '[]',
      pontos_fortes TEXT DEFAULT '[]',
      oportunidades TEXT DEFAULT '[]',
      fontes TEXT DEFAULT '[]',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  // Seed config
  await sql`
    INSERT INTO config (id, status_atual, foco_semana)
    VALUES (1, 'Tripply está em fase de MVP, validando com primeiros usuários.', 'Integrar IA de planejamento de roteiros personalizados')
    ON CONFLICT (id) DO NOTHING
  `

  // Seed concorrentes
  const existing = await sql`SELECT COUNT(*) as count FROM concorrentes`
  if (Number(existing[0].count) === 0) {
    await sql`
      INSERT INTO concorrentes (nome, pontos_fracos, modelo_negocio, diferenciais, notas, website) VALUES
      ('Layla.ai', 'Itinerários rasos sem personalização real; sem foco em viagem em grupo; sem português nativo; problemas de billing relatados por usuários; interface confusa para iniciantes', 'SaaS B2C com freemium; cobra por itinerários premium e reservas integradas', 'Primeiro mover no segmento de IA para viagens; integração com booking; interface visual de itinerário', 'Principal concorrente direto. Foco americano/europeu. Oportunidade clara: mercado brasileiro, viagem em grupo, execução real (não só planejamento).', 'layla.ai'),
      ('TripAdvisor', 'Experiência datada; excesso de anúncios; sem planejamento com IA; conteúdo UGC sem curadoria; app mobile lento', 'Marketplace de reviews + afiliados de hotéis/voos; comissão por reserva', 'Base enorme de reviews; brand recognition global; conteúdo histórico vasto', 'Gigante incumbente. Não é concorrente direto de IA, mas compete por atenção do viajante na fase de pesquisa.', 'tripadvisor.com'),
      ('Google Travel', 'Genérico demais; sem personalização; não executa reservas; experiência fragmentada entre produtos Google', 'Gratuito; monetiza via Google Ads e afiliados de hotéis/voos', 'Integração com Maps, Gmail, Calendar; alcance massivo; dados de preço em tempo real', 'Competidor indireto. Domina pesquisa mas não tem produto de planejamento inteligente. Nossa chance: personalização e execução.', 'travel.google.com'),
      ('Roteiro.ai', 'Sem versão mobile robusta; sem integração de reservas; foco genérico sem nicho claro', 'SaaS com plano gratuito limitado e planos pagos', 'Interface em português; foco no mercado brasileiro; geração de roteiros rápida', 'Concorrente brasileiro direto. Precisamos validar diferenciação clara: grupo, execução, inteligência contextual.', 'roteiro.ai')
    `
  }
}
