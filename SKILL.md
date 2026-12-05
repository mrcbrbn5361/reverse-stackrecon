---
name: reverse-stackrecon
description: Reverse-engineer a user's machine and project constraints to recommend the best-fit tech stack and tools. Use when choosing frameworks, setting up a new project, adapting an existing project to a low-spec or specific machine, migrating stacks with minimal risk, or diagnosing environment-caused errors. Analyzes system specs and project files, gives a Fit Score, and proposes permission-based, step-by-step changes. Never modifies files, installs packages, or runs destructive commands without explicit user confirmation.
---

# Reverse Stack Recon

`reverse-stackrecon` is a decision skill: it reverse-engineers the *constraints* (machine + project + goal) before recommending a stack. It favors the smallest working stack that fits the user's hardware and preserves working projects.

## Non-negotiable rules

- **Ask before acting.** Never edit files, install dependencies, run builds, delete data, or change system settings without explicit user confirmation. Show the exact command/change first.
- **Explain every recommendation.** Always give: *Why this fits*, *Cost/risk*, *When this is the wrong choice*.
- **Explain every error.** Use this format: **Symptom → Cause → Fix → Why this fix**.
- **Preserve before rewrite.** For existing projects, prefer config-level fixes and incremental migration over rewrites.
- **Evidence over guesses.** Base conclusions on observed system/project data. If something is unknown, say so and ask to check.

## Workflow

### 1) Capture the goal
Ask (or infer from context) in one pass:
- What are you building? (web, API, desktop, mobile, game, CLI, data/ML, other)
- New project or existing project?
- Constraints: must-use tech, team skills, deadline, target platform, offline/online.
- Priority: speed to ship / performance / low resource use / learning.

### 2) Scan the machine (read-only)
Collect only what is needed. Prefer safe commands; ask before running.

**Windows (PowerShell):**
```powershell
Get-CimInstance Win32_OperatingSystem | Select Caption,Version,TotalVisibleMemorySize,FreePhysicalMemory
Get-CimInstance Win32_Processor | Select Name,NumberOfCores,NumberOfLogicalProcessors,MaxClockSpeed
Get-CimInstance Win32_VideoController | Select Name,AdapterRAM
Get-PhysicalDisk | Select FriendlyName,MediaType,Size
Get-PSDrive -PSProvider FileSystem | Select Name,Used,Free
node -v 2>$null; npm -v 2>$null; pnpm -v 2>$null; python --version 2>$null; git --version 2>$null
```

**Linux/macOS:**
```bash
uname -a
lscpu 2>/dev/null || sysctl -n machdep.cpu.brand_string 2>/dev/null
free -h 2>/dev/null || vm_stat 2>/dev/null
df -h
node -v 2>/dev/null; npm -v 2>/dev/null; pnpm -v 2>/dev/null; python3 --version 2>/dev/null; git --version 2>/dev/null
```

Use `scripts/collect-system-info.ps1` or `scripts/collect-system-info.sh` when available.

### 3) Scan the project (if it exists)
Read, do not mutate. Look for:
- `package.json`, lockfiles, `vite.config.*`, `next.config.*`, `webpack.*`, `tsconfig.json`
- `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`, `pom.xml`, `*.csproj`
- build/dev scripts, framework deps, Node/Python version pins, Dockerfiles, CI.

Use `scripts/detect-project.mjs` when available. Summarize: stack, build tool, dev command, heavy deps, risk points.

### 4) Produce a Fit Report
Always output this structure:

```md
## Reverse Stack Recon Report

### Rig Profile
- OS:
- CPU:
- RAM (total/free):
- Disk (type/free):
- GPU:
- Runtimes:

### Project Profile (if any)
- Detected stack:
- Build/dev:
- Key dependencies:
- Pain points:

### Fit Score
- Score: GREEN | YELLOW | RED
- Reason:

### Recommendation
- Mode: KEEP | TUNE | MIGRATE (incremental)
- Recommended stack/tools:
- Why this fits this machine:
- Cost/risk:
- When NOT to choose this:

### Next steps (permission required)
1. <step> — command/change — why
2. ...
```

### 5) Recommend by constraint (rules of thumb)
Use `references/stack-rules.md` for detail. Defaults:

- **8GB RAM / HDD / no dGPU (common low-spec):** prefer Vite/Preact/Svelte/Astro/static, SQLite, lightweight editors; avoid heavy Electron dev loops, huge monorepos, multiple local containers at once.
- **8-16GB RAM, SSD:** Vite+React/Next (careful), Node+SQLite/Postgres, small Docker use OK.
- **16GB+ / dGPU:** broader range; game/ML/mobile builds become feasible depending on GPU/SDK.
- **Existing React app struggling:** try TUNE first (Vite config, TS config, deps, swap heavy libs), then incremental migration; do not rewrite blindly.
- **Mobile:** Expo/React Native only if machine can handle emulator/Android Studio; otherwise recommend web-first/PWA or cloud builds.
- **Game:** match engine to machine (Godot/lightweight 2D before heavy 3D on low-spec).

Always name the tradeoff.

### 6) Migration playbook (existing projects)
When proposing migration:
1. Freeze baseline (what works now).
2. Confirm target and success criteria.
3. Migrate in slices (config → build → one feature/route → rest).
4. Keep rollback path.
5. Run/verify after each slice (with permission).

See `references/migration-playbook.md`.

### 7) Error handling mode
When the user reports an error, respond as:
- **Symptom:** exact error.
- **Cause:** most likely root cause (with evidence).
- **Fix:** minimal fix first.
- **Why this fix:** what it changes.
- **If it fails:** next diagnostic step (ask before running).

## Output style

- Be direct and specific. Prefer commands and file paths.
- Give at most 1 primary recommendation and 1 fallback.
- Mark assumptions clearly.
- End with the permission question when an action is needed: "Onaylarsan bir sonraki adım olarak X'i yapabilirim."
