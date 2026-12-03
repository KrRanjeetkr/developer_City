<<<<<<< HEAD
# GIT CITY

An interactive, full-stack 3D isometric pixel-art and cyberpunk metropolis that visualizes GitHub developers as buildings in a live city skyline.

## Features

- **Zero-Config Instant Boot**: Ships with 250 deterministic developer buildings (`src/lib/seedData.ts`) so the 3D city renders immediately on first run even without `DATABASE_URL` or `GITHUB_TOKEN`.
- **Single-Draw-Call 3D Skyline**: Uses `THREE.InstancedMesh` with procedural pixel-art window and emissive textures (`THREE.NearestFilter`), bloom post-processing, and language-colored districts.
- **Live GitHub Search**: Search any GitHub username (`POST /api/search`) via GitHub GraphQL v4 (with automatic REST API fallback if `GITHUB_TOKEN` is unset) to place or update their building along an outward spiral grid.
- **Pulse Live Beacons**: Authenticated developers (or demo mode users) can generate a personal Pulse API key and stream live coding heartbeats via `pulse-watcher/index.js` or `POST /api/pulse` to light up rooftop laser beams and radar rings.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The 250-building city loads immediately out of the box.

## Optional Database & Auth Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set `DATABASE_URL` (PostgreSQL), and optionally `GITHUB_TOKEN`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `NEXTAUTH_SECRET`.
3. Push the Prisma schema and seed PostgreSQL:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

## Testing Live Pulse Beacons

Run the included standalone watcher from the project root:

```bash
PULSE_API_KEY=gc_demo_cyber_developer node pulse-watcher/index.js
```

Edit any file in the workspace (or click **Send Test Ping** in the **Pulse Setup** modal) to light up `@cyber_developer`'s rooftop beacon in real time.
=======
# developer_City
>>>>>>> 173bf08ad265a95f87e216687d0399abc880c847
