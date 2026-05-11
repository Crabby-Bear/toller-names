import argon2 from 'argon2';
import db from './db.js';

export async function authRoutes(fastify) {
  // POST /api/auth/login
  fastify.post('/api/auth/login', async (request, reply) => {
    const { email, password } = request.body || {};
    if (!email || !password) {
      return reply.status(400).send({ error: 'Email and password required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const valid = await argon2.verify(user.password_hash, password);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    request.session.userId = user.id;
    return reply.send({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  });

  // POST /api/auth/logout
  fastify.post('/api/auth/logout', async (request, reply) => {
    await request.session.destroy();
    return reply.send({ ok: true });
  });

  // GET /api/auth/me
  fastify.get('/api/auth/me', async (request, reply) => {
    const userId = request.session.userId;
    if (!userId) {
      return reply.status(401).send({ error: 'Not authenticated' });
    }
    const user = db.prepare('SELECT id, email, name, role FROM users WHERE id = ?').get(userId);
    if (!user) {
      return reply.status(401).send({ error: 'User not found' });
    }
    return reply.send(user);
  });
}

export function requireAuth(request, reply, done) {
  if (!request.session.userId) {
    return reply.status(401).send({ error: 'Authentication required' });
  }
  done();
}

export function requireAdmin(request, reply, done) {
  if (!request.session.userId) {
    return reply.status(401).send({ error: 'Authentication required' });
  }
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(request.session.userId);
  if (!user || user.role !== 'admin') {
    return reply.status(403).send({ error: 'Admin access required' });
  }
  done();
}
