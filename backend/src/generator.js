import Anthropic from '@anthropic-ai/sdk';
import db from './db.js';
import { requireAuth } from './auth.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.AI_MODEL || 'claude-3-5-haiku-20241022';

const SYSTEM_PROMPT = `You are a creative dog name suggester specializing in Nova Scotia Duck Tolling Retrievers. The dog is female. Suggest ONE unique, beautiful name that fits a female Toller. Consider: their striking red and white coat, fox-like appearance and cunning, Nova Scotia/maritime heritage, love of water, history of luring ducks, playful and intelligent personality. Respond ONLY with valid JSON: {"name": "NameHere", "reason": "2-3 sentence explanation"}`;

export async function generatorRoutes(fastify) {
  // POST /api/generator/suggest
  fastify.post('/api/generator/suggest', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;

    // Get previously seen names
    const seen = db.prepare('SELECT name FROM suggestions_seen WHERE user_id = ?').all(userId);
    const seenNames = seen.map(r => r.name);

    let userMessage = 'Suggest a beautiful name for my female Nova Scotia Duck Tolling Retriever.';
    if (seenNames.length > 0) {
      userMessage += ` Please avoid these names I've already seen: ${seenNames.join(', ')}.`;
    }

    try {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 256,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userMessage }],
      });

      const text = response.content[0]?.text || '';
      let parsed;
      try {
        // Extract JSON from response
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) throw new Error('No JSON found');
        parsed = JSON.parse(match[0]);
      } catch {
        return reply.status(500).send({ error: 'Failed to parse AI response' });
      }

      if (!parsed.name || !parsed.reason) {
        return reply.status(500).send({ error: 'Invalid AI response format' });
      }

      // Mark as seen
      db.prepare('INSERT INTO suggestions_seen (user_id, name) VALUES (?, ?)').run(userId, parsed.name);

      return reply.send({ name: parsed.name, reason: parsed.reason });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'AI service error: ' + err.message });
    }
  });

  // POST /api/generator/dismiss — mark seen without adding
  fastify.post('/api/generator/dismiss', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.session.userId;
    const { name } = request.body || {};
    if (!name) {
      return reply.status(400).send({ error: 'Name required' });
    }
    // Idempotent insert
    const existing = db.prepare('SELECT id FROM suggestions_seen WHERE user_id = ? AND name = ?').get(userId, name);
    if (!existing) {
      db.prepare('INSERT INTO suggestions_seen (user_id, name) VALUES (?, ?)').run(userId, name);
    }
    return reply.send({ ok: true });
  });
}
