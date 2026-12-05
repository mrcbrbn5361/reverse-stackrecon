# Example: 16GB machine but Next.js dev/build feels slow

## Input (user)
"Next.js projem var, bilgisayarımda 16GB RAM var ama dev sunucusu ve build yavaş. Ne yapmalıyım?"

## Reverse Stack Recon Report

### Rig Profile
- OS: Windows 11
- CPU: 6 cores / 12 threads
- RAM: 16 GB total / ~3 GB free during dev
- Disk: NVMe SSD, 80 GB free
- GPU: Integrated
- Runtimes: Node 20.x, pnpm 9.x

### Project Profile
- Detected stack: Next.js 14 (App Router) + TypeScript + Tailwind
- Build/dev: `pnpm dev`, `pnpm build`
- Key dependencies: large UI kit, icon pack, lodash, multiple chart libs
- Pain points: slow dev startup, high memory on build, occasional HMR delay

### Fit Score
- Score: YELLOW
- Reason: Hardware is capable, but project config/deps are heavier than needed.

### Recommendation
- Mode: TUNE
- Recommended: Keep Next.js; optimize before considering migration.
- Why this fits this machine: 16GB+SSD is enough for Next.js; bottleneck is likely config/dependency load.
- Cost/risk: small config changes; low risk if done incrementally.
- When NOT to choose this: if you need a tiny static site only (then Astro/static could be simpler).

### Next steps (permission required)
1. **Read-only audit:** find largest deps/pages and expensive imports.
2. **Tune dev:** reduce heavy dev tooling, check source maps, use dynamic imports for heavy charts.
3. **Tune build:** analyze bundle, replace full lodash/icon imports with per-module imports.
4. **Verify:** measure `dev` startup and `build` time before/after (with your approval for commands).

### Error explanation style (example)
- **Symptom:** `next build` takes very long and RAM spikes.
- **Cause:** Large client bundles + heavy dependencies imported eagerly.
- **Fix:** dynamic import heavy components, remove unused deps, use modular imports.
- **Why this fix:** reduces compile graph and runtime bundle size, lowering memory/CPU pressure.
