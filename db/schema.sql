CREATE TABLE IF NOT EXISTS config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  status_atual TEXT DEFAULT '',
  foco_semana TEXT DEFAULT '',
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS features (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  descricao TEXT,
  hipotese_valor TEXT,
  status TEXT DEFAULT 'ideia' CHECK(status IN ('ideia', 'em_dev', 'lancado', 'descartado')),
  tags TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS concorrentes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  pontos_fracos TEXT,
  modelo_negocio TEXT,
  diferenciais TEXT,
  notas TEXT,
  website TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS decisoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  decisao TEXT NOT NULL,
  motivo TEXT,
  alternativas_descartadas TEXT,
  tags TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plataforma TEXT NOT NULL,
  tema TEXT NOT NULL,
  conteudo TEXT,
  status TEXT DEFAULT 'planejado' CHECK(status IN ('planejado', 'publicado', 'cancelado')),
  resultado TEXT,
  data_publicacao TEXT,
  tags TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
