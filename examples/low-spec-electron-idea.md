# Example: Low-spec laptop, wants to build a desktop app (Electron idea)

## Input (user)
"8GB RAM'li eski laptopum var. Electron ile masaüstü uygulama yapmak istiyorum, mantıklı mı?"

## Reverse Stack Recon Report

### Rig Profile
- OS: Windows 10
- CPU: 2 cores / 4 threads
- RAM: 8 GB total / ~2 GB free
- Disk: HDD, 30 GB free
- GPU: Integrated
- Runtimes: Node 18.x, no Rust toolchain

### Project Profile
- Detected stack: none (new project)
- Goal: simple desktop CRUD app with local DB

### Fit Score
- Score: YELLOW (for Electron) / GREEN (for lighter alternatives)
- Reason: Electron can run, but dev experience will be tight on 8GB+HDD; packaging is heavier than needed.

### Recommendation
- Mode: KEEP GOAL, CHANGE TOOLING
- Recommended (primary): Tauri (or a local web app/PWA if desktop shell is not required).
- Why this fits this machine: lighter runtime footprint; better fit for constrained hardware.
- Cost/risk: Tauri needs Rust toolchain; learning curve if team is JS-only.
- When NOT to choose this: if you need deep Node/Electron ecosystem plugins immediately and cannot install Rust toolchain.

### Fallback
- If you must stay JS-only: Electron + Vite + strict scope, but keep deps minimal and avoid running many watchers.

### Next steps (permission required)
1. Confirm whether true desktop shell is required or PWA is enough.
2. If Tauri chosen: check/install Rust toolchain (I will show command first, run only with approval).
3. Scaffold minimal app and measure dev memory use.

### Error explanation style (example)
- **Symptom:** Electron app dev mode lags and system swaps.
- **Cause:** Chromium + Node + bundler watchers exceed available RAM on 8GB HDD machine.
- **Fix:** reduce watchers/deps, close heavy apps; or pick lighter stack (Tauri/web).
- **Why this fix:** lowers concurrent memory/disk pressure; Tauri removes bundled Chromium overhead.
