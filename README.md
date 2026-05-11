# 🐾 Toller Names

A collaborative puppy name selection app for a Nova Scotia Duck Tolling Retriever. Two partners independently brainstorm names during an ideation phase, then rank them together using Borda count and Instant Runoff Voting algorithms to find the perfect name.

## What Is This?

Toller Names is a small, self-hosted web app designed for two people deciding on a name for their new dog. Features:

- 🧠 **Ideation Phase** — Each partner privately builds a list of candidate names
- ✨ **AI Generator** — Claude suggests names inspired by the Toller's heritage and personality
- 🖼️ **Photo Gallery** — Browse beautiful Toller photos for inspiration
- 🗳️ **Ranking Phase** — Drag-and-drop ranked ballot submission
- 🏆 **Results** — Winners determined by Borda count and IRV with animated reveal + confetti

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/Crabby-Bear/toller-names.git
cd toller-names

# 2. Set up environment
cp .env.example .env
# Edit .env with your values (see Environment Variables below)

# 3. Build and start
docker compose up -d

# 4. Seed accounts
docker compose exec app node scripts/seed.js
```

The app will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `SESSION_SECRET` | ✅ | — | Long random string (min 32 chars) for session encryption |
| `ANTHROPIC_API_KEY` | ✅ | — | Your Anthropic API key for the AI name generator |
| `AI_MODEL` | No | `claude-3-5-haiku-20241022` | Claude model to use |
| `PORT` | No | `3000` | Port to listen on |
| `DB_PATH` | No | `./data/toller-names.db` | SQLite database path |
| `UNSPLASH_ACCESS_KEY` | No | — | Unsplash API key for photo fetching |
| `PEXELS_API_KEY` | No | — | Pexels API key for photo fetching |
| `ADMIN_PASSWORD` | No | `changeme` | Admin account password (set before seeding!) |
| `USER1_PASSWORD` | No | `changeme` | Jeremy's password (set before seeding!) |
| `USER2_PASSWORD` | No | `changeme` | Sarah's password (set before seeding!) |

⚠️ **Always set strong passwords before seeding!**

## Account Seeding

Run the seed script to create accounts:

```bash
# Docker (after starting)
docker compose exec app node scripts/seed.js

# Local development
cd backend
ADMIN_PASSWORD=secret1 USER1_PASSWORD=secret2 USER2_PASSWORD=secret3 node scripts/seed.js
```

The seed script is **idempotent** — it safely skips existing accounts.

Default accounts:
- `admin@tollernames.local` — Admin (can change mode, settings)
- `user1@tollernames.local` — Jeremy
- `user2@tollernames.local` — Sarah

## Local Development

```bash
# Install backend deps
cd backend && npm install

# Install frontend deps  
cd ../frontend && npm install

# Start backend (in one terminal)
cd backend
cp ../.env.example ../.env  # Edit .env first!
npm run dev

# Start frontend dev server (in another terminal)
cd frontend
npm run dev
# Frontend proxies /api to localhost:3000
```

## Populating the Gallery

Install photos from Unsplash and/or Pexels:

```bash
# Add keys to .env first:
# UNSPLASH_ACCESS_KEY=your-key
# PEXELS_API_KEY=your-key

# Docker
docker compose exec app node scripts/fetch-images.js

# Local
cd backend
node scripts/fetch-images.js
```

Images are saved to `images/` and attribution is written to `ATTRIBUTIONS.md`.

The app works without photos — the gallery shows an empty state message.

## Backup

```bash
# Simple file copy (works while app is running thanks to WAL mode)
cp ./data/toller-names.db ./backup/toller-names-$(date +%Y%m%d).db
```

## Reverse Proxy

### Caddy

```caddyfile
tollernames.example.com {
    reverse_proxy localhost:3000
}
```

### Nginx

```nginx
server {
    listen 80;
    server_name tollernames.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## App Workflow

1. **Ideation**: Both partners log in and privately add names + use the AI generator
2. **Ranking**: Admin switches mode to "ranking" — all names are revealed and each partner submits a ranked ballot
3. **Complete**: Once both ballots are submitted, results are computed and revealed with confetti 🎉

## Tech Stack

- **Backend**: Node.js + Fastify
- **Frontend**: Svelte + Vite
- **Database**: SQLite (better-sqlite3)
- **Auth**: argon2 + @fastify/session
- **AI**: Anthropic Claude
- **Container**: Docker + Docker Compose

## License

MIT
