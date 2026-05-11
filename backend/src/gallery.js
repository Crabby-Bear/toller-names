import { readdirSync } from 'fs';
import { join } from 'path';
import { requireAuth } from './auth.js';

const IMAGE_DIR = process.env.IMAGE_DIR || join(process.cwd(), '..', 'images');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

export async function galleryRoutes(fastify) {
  // GET /api/gallery — returns list of image filenames
  fastify.get('/api/gallery', { preHandler: requireAuth }, async (request, reply) => {
    try {
      const files = readdirSync(IMAGE_DIR);
      const images = files.filter(f => {
        const ext = '.' + f.split('.').pop().toLowerCase();
        return IMAGE_EXTENSIONS.has(ext) && f !== '.gitkeep';
      });
      return reply.send({ images });
    } catch {
      return reply.send({ images: [] });
    }
  });
}
