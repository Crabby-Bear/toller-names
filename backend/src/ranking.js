import db from './db.js';
import { requireAuth } from './auth.js';
import { computeResults } from './results.js';

export async function rankingRoutes(fastify) {
  // GET /api/ranking/names — combined unique names from both users
  fastify.get('/api/ranking/names', { preHandler: requireAuth }, async (request, reply) => {
    const modeSetting = db.prepare("SELECT value FROM app_settings WHERE key = 'mode'").get();
    if (!modeSetting || !['ranking', 'complete'].includes(modeSetting.value)) {
      return reply.status(403).send({ error: 'Not in ranking mode' });
    }

    const names = db.prepare(
      `SELECT DISTINCT name FROM names ORDER BY name ASC`
    ).all().map(r => r.name);

    return reply.send({ names });
  });

  // GET /api/ranking/ballot — current user's saved ballot
  fastify.get('/api/ranking/ballot', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const ballot = db.prepare('SELECT id FROM ballots WHERE user_id = ?').get(userId);
    if (!ballot) {
      return reply.send({ ballot: [] });
    }
    const entries = db.prepare(
      'SELECT name FROM ballot_entries WHERE ballot_id = ? ORDER BY rank ASC'
    ).all(ballot.id);
    return reply.send({ ballot: entries.map(e => e.name) });
  });

  // GET /api/ranking/status
  fastify.get('/api/ranking/status', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;

    // Get both non-admin users
    const users = db.prepare("SELECT id FROM users WHERE role = 'user' ORDER BY id ASC").all();

    const submittedIds = new Set(
      db.prepare('SELECT user_id FROM ballots WHERE submitted_at IS NOT NULL').all().map(r => r.user_id)
    );

    const result = {
      user1_submitted: users[0] ? submittedIds.has(users[0].id) : false,
      user2_submitted: users[1] ? submittedIds.has(users[1].id) : false,
    };

    // my ballot
    const ballot = db.prepare('SELECT id FROM ballots WHERE user_id = ?').get(userId);
    if (ballot) {
      const entries = db.prepare(
        'SELECT name FROM ballot_entries WHERE ballot_id = ? ORDER BY rank ASC'
      ).all(ballot.id);
      result.my_ballot = entries.map(e => e.name);
    } else {
      result.my_ballot = [];
    }

    return reply.send(result);
  });

  // POST /api/ranking/ballot — save/update ballot
  fastify.post('/api/ranking/ballot', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const { names } = request.body || {};

    if (!Array.isArray(names) || names.length === 0) {
      return reply.status(400).send({ error: 'names array required' });
    }

    const modeSetting = db.prepare("SELECT value FROM app_settings WHERE key = 'mode'").get();
    if (!modeSetting || modeSetting.value !== 'ranking') {
      return reply.status(403).send({ error: 'Not in ranking mode' });
    }

    // Check if both already submitted (locked)
    const users = db.prepare("SELECT id FROM users WHERE role = 'user' ORDER BY id ASC").all();
    const submittedCount = db.prepare('SELECT COUNT(*) as c FROM ballots WHERE submitted_at IS NOT NULL').get().c;
    if (submittedCount >= 2) {
      return reply.status(403).send({ error: 'Voting is closed — both ballots already submitted' });
    }

    // Upsert ballot
    let ballot = db.prepare('SELECT id FROM ballots WHERE user_id = ?').get(userId);
    if (!ballot) {
      const res = db.prepare('INSERT INTO ballots (user_id, submitted_at) VALUES (?, datetime(\'now\'))').run(userId);
      ballot = { id: res.lastInsertRowid };
    } else {
      db.prepare('UPDATE ballots SET submitted_at = datetime(\'now\') WHERE id = ?').run(ballot.id);
    }

    // Replace entries
    db.prepare('DELETE FROM ballot_entries WHERE ballot_id = ?').run(ballot.id);
    const insertEntry = db.prepare('INSERT INTO ballot_entries (ballot_id, name, rank) VALUES (?, ?, ?)');
    for (let i = 0; i < names.length; i++) {
      insertEntry.run(ballot.id, names[i], i + 1);
    }

    // Check if both users have submitted
    const newSubmittedCount = db.prepare('SELECT COUNT(*) as c FROM ballots WHERE submitted_at IS NOT NULL').get().c;
    if (newSubmittedCount >= 2 && users.length >= 2) {
      // Compute and store results
      const ballot1 = db.prepare(`
        SELECT be.name FROM ballot_entries be
        JOIN ballots b ON b.id = be.ballot_id
        WHERE b.user_id = ? ORDER BY be.rank ASC
      `).all(users[0].id).map(r => r.name);

      const ballot2 = db.prepare(`
        SELECT be.name FROM ballot_entries be
        JOIN ballots b ON b.id = be.ballot_id
        WHERE b.user_id = ? ORDER BY be.rank ASC
      `).all(users[1].id).map(r => r.name);

      if (ballot1.length > 0 && ballot2.length > 0) {
        const results = computeResults(ballot1, ballot2);
        db.prepare(`
          INSERT INTO results (borda_winner, irv_winner, data_json)
          VALUES (?, ?, ?)
        `).run(results.borda_winner, results.irv_winner, JSON.stringify(results));

        // Advance mode to complete
        db.prepare("UPDATE app_settings SET value = 'complete' WHERE key = 'mode'").run();
      }
    }

    return reply.send({ ok: true });
  });
}
