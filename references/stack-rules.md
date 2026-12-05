# Stack Rules (v0.1)

Use these as heuristics, not absolutes. Always confirm with actual project needs.

## 1) Read the machine first

| Signal | Low | Mid | High |
|---|---|---:|---:|
| RAM | <= 8 GB | 16 GB | 32 GB+ |
| Disk | HDD / nearly full | SSD | NVMe SSD |
| CPU | 2-4 cores low freq | 4-8 cores | 8+ cores |
| GPU | integrated/none | entry dGPU | dGPU (6GB+ VRAM) |

## 2) Recommendation modes

- **KEEP**: stack fits. Do not churn.
- **TUNE**: stack is fine but config/deps are heavy. Fix before migrating.
- **MIGRATE (incremental)**: stack mismatches constraints; move in slices.

## 3) Web / frontend

### Low-spec (<=8GB, HDD/integrated)
Prefer:
- Vite + vanilla/Preact/Svelte/Astro
- Static generation where possible
- pnpm (disk efficient) or npm (simple)
- SQLite for local data

Avoid / caution:
- Multiple dev servers + Docker + browser tabs + heavy IDE at once
- Huge Next.js app with many heavy deps in dev on HDD
- Unnecessary Electron wrapper

### Existing React is slow
TUNE first:
- Use Vite/esbuild/SWC
- Reduce dev source maps, disable heavy typechecking in dev
- Split large bundles, lazy load routes
- Remove unused deps

MIGRATE only if:
- TUNE fails or framework itself blocks the goal
- Migration path is incremental (e.g. CRA -> Vite; keep React components)

## 4) Backend / API

Low-spec:
- Node.js + Fastify/Express, Python + FastAPI, Go (single binary)
- SQLite by default for local/small apps; Postgres when needed
- Avoid running many containers locally

Mid/high:
- Add Postgres/Redis/Docker as needed

## 5) Mobile

- **Expo/React Native:** good DX but Android Emulator + Studio is heavy (RAM/disk/CPU).
- Low-spec fallback: PWA/web-first, or use real device + lightweight tooling, or cloud builds.
- Native iOS requires macOS; do not recommend on Windows.

## 6) Desktop

- Low-spec: Tauri (lighter runtime) or plain web app.
- Electron is OK for packaging but dev loop can be heavy; avoid on very constrained machines unless required.

## 7) Games

- Low-spec: Godot 4 (2D/light 3D), web games (Canvas/Phaser), Love2D.
- Mid/high: Unity/Unreal depending on GPU/VRAM and project size.
- Never recommend Unreal-heavy workflow on 8GB integrated-GPU machine.

## 8) Data / ML

- Low-spec: small datasets, CPU-only libs, SQLite/DuckDB, avoid local LLM training.
- GPU/VRAM required for local model training/inference beyond small models.

## 9) "When NOT to use" examples

- Don't recommend Next.js SSR complexity for a tiny static site on low-spec.
- Don't recommend Tauri rewrite if the team only knows Electron and deadline is tomorrow (TUNE Electron first).
- Don't recommend Docker-everything on 8GB RAM unless isolation is required.
- Don't recommend microservices for a solo MVP.
