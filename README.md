# Tripply Brain

O segundo cérebro da Tripply — sistema interno de gestão de contexto para a startup.

## Stack

- Next.js 14 (App Router)
- SQLite com better-sqlite3
- Tailwind CSS
- Claude API (claude-sonnet-4-6)
- TypeScript

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variável de ambiente
cp .env.local.example .env.local
# Edite .env.local e adicione sua chave da Anthropic

# 3. Rodar
npm run dev
```

## Funcionalidades

- **Dashboard**: Status atual, foco da semana, stats, feed de atividade, AI chat, resumo semanal, briefing exportável
- **Produto**: CRUD de features com status (ideia/em_dev/lançado/descartado), sugestão de próximos passos com IA
- **Mercado**: Análise competitiva, cards de concorrentes, análise de oportunidades com IA
- **Decisões**: Log cronológico imutável de decisões estratégicas
- **Conteúdo**: Calendário editorial com geração de conteúdo por IA

## Banco de dados

SQLite em `db/tripply.db` — criado automaticamente na primeira execução.
