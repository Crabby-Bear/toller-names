import db from './db.js';
import { requireAuth } from './auth.js';

function getPartner(userId) {
  // Returns the other non-admin user
  const users = db.prepare("SELECT id FROM users WHERE role = 'user' AND id != ?").all(userId);
  return users[0] || null;
}

export async function namesRoutes(fastify) {
  // GET /api/names — get own names
  fastify.get('/api/names', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const names = db.prepare(
      'SELECT id, name, note, created_at FROM names WHERE user_id = ? ORDER BY created_at ASC'
    ).all(userId);
    return reply.send(names);
  });

  // POST /api/names — add name
  fastify.post('/api/names', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const { name, note } = request.body || {};
    if (!name || !name.trim()) {
      return reply.status(400).send({ error: 'Name is required' });
    }
    const result = db.prepare(
      'INSERT INTO names (user_id, name, note) VALUES (?, ?, ?)'
    ).run(userId, name.trim(), note?.trim() || null);
    const created = db.prepare('SELECT id, name, note, created_at FROM names WHERE id = ?').get(result.lastInsertRowid);
    return reply.status(201).send(created);
  });

  // DELETE /api/names/:id — remove own name
  fastify.delete('/api/names/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const { id } = request.params;
    const existing = db.prepare('SELECT id FROM names WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return reply.status(404).send({ error: 'Name not found' });
    }
    db.prepare('DELETE FROM names WHERE id = ?').run(id);
    return reply.send({ ok: true });
  });

  // GET /api/names/partner-count — partner's name count (not names)
  fastify.get('/api/names/partner-count', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const showPartnerCount = db.prepare("SELECT value FROM app_settings WHERE key = 'show_partner_count'").get();
    if (!showPartnerCount || showPartnerCount.value !== 'true') {
      return reply.send({ count: null, enabled: false });
    }
    const partner = getPartner(userId);
    if (!partner) {
      return reply.send({ count: 0, enabled: true });
    }
    const row = db.prepare('SELECT COUNT(*) as count FROM names WHERE user_id = ?').get(partner.id);
    return reply.send({ count: row.count, enabled: true });
  });
}
