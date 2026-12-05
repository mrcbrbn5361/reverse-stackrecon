# Example: 8GB RAM laptop + slow React dev

## Input (user)
"I have a React app (CRA). My laptop is 8GB RAM, HDD. `npm start` is slow and sometimes freezes. What should I do?"

## Reverse Stack Recon Report

### Rig Profile
- OS: Windows 10 (64-bit)
- CPU: 4 cores / 8 threads (mobile U-series)
- RAM: 8 GB total / ~1.5 GB free during dev
- Disk: HDD, 25 GB free
- GPU: Integrated
- Runtimes: Node 20.x, npm 10.x

### Project Profile
- Detected stack: React 18 + Create React App (webpack) + TypeScript
- Build/dev: `npm start`, `npm run build`
- Key dependencies: react-scripts, moment, lodash (full), large icon pack
- Pain points: slow cold start, HMR lag, occasional OOM

### Fit Score
- Score: YELLOW
- Reason: Stack is functional but tooling/dev loop is heavy for 8GB+HDD.

### Recommendation
- Mode: TUNE (first), then MIGRATE tooling incrementally if needed
- Recommended stack/tools: Keep React + TypeScript; move dev/build to Vite; replace heavy deps gradually.
- Why this fits this machine: Vite + esbuild gives much lower dev overhead; keeps existing components.
- Cost/risk: config/script changes; some webpack-specific assumptions may break.
- When NOT to choose this: if project relies on CRA-specific plugins with no Vite equivalent and no time to migrate.

### Next steps (permission required)
1. **Read-only audit** of deps/scripts and largest packages — why: confirm real bottlenecks.
2. **Propose migration plan** (CRA -> Vite) with exact file changes — why: incremental, rollback-safe.
3. **Only after approval:** apply config changes and run `npm run dev` / `npm run build` to verify.

### Error explanation style (example)
- **Symptom:** `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`
- **Cause:** Node dev server exceeded default memory cap while bundling a large dependency graph on 8GB machine.
- **Fix:** reduce bundle load (trim deps, lazy load) and/or raise Node memory limit temporarily (`$env:NODE_OPTIONS="--max-old-space-size=4096"`).
- **Why this fix:** lowers peak memory pressure and gives headroom; trimming deps is the durable fix, memory flag is a temporary bridge.
