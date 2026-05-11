import 'dotenv/config';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import session from '@fastify/session';
import staticPlugin from '@fastify/static';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';

import { authRoutes } from './auth.js';
import { namesRoutes } from './names.js';
import { generatorRoutes } from './generator.js';
import { galleryRoutes } from './gallery.js';
import { adminRoutes } from './admin.js';
import { rankingRoutes } from './ranking.js';
import { resultsRoutes } from './results.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
  },
});

// Cookie + Session
await fastify.register(cookie);
await fastify.register(session, {
  secret: process.env.SESSION_SECRET || 'fallback-dev-secret-change-in-production-32chars',
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  saveUninitialized: false,
});

// Content type parser for JSON
fastify.addContentTypeParser('application/json', { parseAs: 'string' }, function (req, body, done) {
  try {
    done(null, JSON.parse(body));
  } catch (err) {
    err.statusCode = 400;
    done(err, undefined);
  }
});

// Serve images directory
const imagesDir = process.env.IMAGE_DIR || join(__dirname, '..', '..', 'images');
if (!existsSync(imagesDir)) mkdirSync(imagesDir, { recursive: true });

await fastify.register(staticPlugin, {
  root: imagesDir,
  prefix: '/images/',
  decorateReply: false,
});

// Serve built frontend
const publicDir = join(__dirname, '..', 'public');
if (existsSync(publicDir)) {
  await fastify.register(staticPlugin, {
    root: publicDir,
    prefix: '/',
  });
}

// Register routes
await fastify.register(authRoutes);
await fastify.register(namesRoutes);
await fastify.register(generatorRoutes);
await fastify.register(galleryRoutes);
await fastify.register(adminRoutes);
await fastify.register(rankingRoutes);
await fastify.register(resultsRoutes);

// SPA fallback — serve index.html for non-API routes
fastify.setNotFoundHandler((request, reply) => {
  if (request.url.startsWith('/api/') || request.url.startsWith('/images/')) {
    return reply.status(404).send({ error: 'Not found' });
  }
  const indexPath = join(__dirname, '..', 'public', 'index.html');
  if (existsSync(indexPath)) {
    return reply.sendFile('index.html');
  }
  return reply.status(404).send({ error: 'Frontend not built yet' });
});

const port = parseInt(process.env.PORT || '3000', 10);
const host = process.env.HOST || '0.0.0.0';

try {
  await fastify.listen({ port, host });
  console.log(`🐾 Toller Names running on http://${host}:${port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
