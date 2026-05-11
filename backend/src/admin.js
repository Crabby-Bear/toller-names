import db from './db.js';
import { requireAuth, requireAdmin } from './auth.js';

export async function adminRoutes(fastify) {
  // GET /api/admin/settings
  fastify.get('/api/admin/settings', { preHandler: requireAuth }, async (request, reply) => {
    const rows = db.prepare('SELECT key, value FROM app_settings').all();
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    // Check if ranking_opens_at has passed and auto-advance mode
    if (settings.mode === 'ideation' && settings.ranking_opens_at) {
      const opensAt = new Date(settings.ranking_opens_at);
      if (!isNaN(opensAt) && opensAt <= new Date()) {
        db.prepare("UPDATE app_settings SET value = 'ranking' WHERE key = 'mode'").run();
        settings.mode = 'ranking';
      }
    }
    return reply.send(settings);
  });

  // POST /api/admin/settings (admin only)
  fastify.post('/api/admin/settings', { preHandler: requireAdmin }, async (request, reply) => {
    const { mode, ranking_opens_at, show_partner_count } = request.body || {};

    const update = db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)');

    if (mode !== undefined) {
      if (!['ideation', 'ranking', 'complete'].includes(mode)) {
        return reply.status(400).send({ error: 'Invalid mode' });
      }
      update.run('mode', mode);
    }

    if (ranking_opens_at !== undefined) {
      update.run('ranking_opens_at', ranking_opens_at);
    }

    if (show_partner_count !== undefined) {
      update.run('show_partner_count', String(show_partner_count));
    }

    const rows = db.prepare('SELECT key, value FROM app_settings').all();
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return reply.send(settings);
  });
}
