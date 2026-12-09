const Database = require('better-sqlite3');
const path = require('node:path');
const fs = require('node:fs');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'bot.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    guild_id TEXT NOT NULL, user_id TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 0, last_xp_at INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (guild_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, user_id TEXT NOT NULL,
    moderator_id TEXT NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS warnings_lookup ON warnings(guild_id, user_id, id DESC);
  CREATE TABLE IF NOT EXISTS settings (
    guild_id TEXT PRIMARY KEY, ai_channel_id TEXT, ai_enabled INTEGER NOT NULL DEFAULT 1,
    welcome_channel_id TEXT, auto_role_id TEXT, log_channel_id TEXT
  );
`);

const getSettingsStmt = db.prepare('SELECT * FROM settings WHERE guild_id = ?');
const ensureSettingsStmt = db.prepare('INSERT OR IGNORE INTO settings (guild_id) VALUES (?)');
function getSettings(guildId) {
  ensureSettingsStmt.run(guildId);
  return getSettingsStmt.get(guildId);
}
function setSetting(guildId, key, value) {
  const allowed = new Set(['ai_channel_id', 'ai_enabled', 'welcome_channel_id', 'auto_role_id', 'log_channel_id']);
  if (!allowed.has(key)) throw new Error('Unsupported settings key');
  getSettings(guildId);
  db.prepare(`UPDATE settings SET ${key} = ? WHERE guild_id = ?`).run(value, guildId);
  return getSettings(guildId);
}
function addXp(guildId, userId, amount, now = Date.now()) {
  const row = db.prepare('SELECT xp, level, last_xp_at FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  if (row && now - row.last_xp_at < 60_000) return { awarded: false, ...(row || {}) };
  const xp = (row?.xp || 0) + amount;
  const level = Math.floor(Math.sqrt(xp / 100));
  db.prepare(`INSERT INTO users (guild_id, user_id, xp, level, last_xp_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = excluded.xp, level = excluded.level, last_xp_at = excluded.last_xp_at`)
    .run(guildId, userId, xp, level, now);
  return { awarded: true, xp, level, previousLevel: row?.level || 0, amount };
}
function getUser(guildId, userId) {
  return db.prepare('SELECT xp, level FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, userId) || { xp: 0, level: 0 };
}
function getLeaderboard(guildId, limit = 10) {
  return db.prepare('SELECT user_id, xp, level FROM users WHERE guild_id = ? ORDER BY xp DESC LIMIT ?').all(guildId, limit);
}
function addWarning(guildId, userId, moderatorId, reason) {
  return db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(guildId, userId, moderatorId, reason, Date.now()).lastInsertRowid;
}
function getWarnings(guildId, userId, limit = 20) {
  return db.prepare('SELECT id, moderator_id, reason, created_at FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT ?')
    .all(guildId, userId, limit);
}
module.exports = { db, getSettings, setSetting, addXp, getUser, getLeaderboard, addWarning, getWarnings };
