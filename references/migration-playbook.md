# Migration Playbook (incremental, low-risk)

Use this when Fit Score is YELLOW/RED for an existing project.

## Principles

- No big-bang rewrite.
- Keep the app working after every slice.
- User confirms each mutating step.
- Prefer config-level changes before architecture changes.

## Standard flow

### 0. Baseline (read-only)
- Record current stack, scripts, build time, errors, and what "working" means.
- Identify the real constraint (RAM, CPU, disk, dependency, config).

### 1. Decide mode
- **TUNE:** same stack, better config/deps.
- **MIGRATE:** change tool/framework in slices.

### 2. Plan slices
Example (React + webpack -> Vite, keep React):
1. Audit deps and scripts (no edits).
2. Add Vite config alongside existing setup.
3. Move entry/index/html wiring.
4. Update scripts (`dev/build/preview`).
5. Run dev/build; fix issues.
6. Remove old bundler only after green build.

### 3. Per-slice checklist
- What changes:
- Exact files/commands:
- Risk:
- Rollback:
- Verification:
- **Ask for confirmation before applying.**

### 4. Error handling during migration
Report as:
- **Symptom:** 
- **Cause:** 
- **Fix:** 
- **Why this fix:** 

Never apply a speculative "big fix" without explaining cause.

## Common migrations

| From | To (when it fits) | Strategy |
|---|---|---|
| CRA/webpack React | Vite + React | Keep components, replace tooling |
| Heavy SPA for static content | Astro/static | Migrate routes/pages gradually |
| Electron-only internal tool | Tauri or web app | Only if requirements allow; otherwise tune Electron |
| Many local services | SQLite/single process dev mode | Reduce local resource pressure |
| JS | TS | Incremental, `allowJs`, per-folder |

## Red flags (stop and ask)
- No tests/build baseline
- User has deadline today
- Migration requires unavailable platform (e.g. iOS build on Windows)
- Unclear ownership of production config
