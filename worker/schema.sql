CREATE TABLE IF NOT EXISTS cms_sections (
  section_key TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
