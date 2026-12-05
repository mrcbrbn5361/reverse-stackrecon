# reverse-stackrecon

**Reverse-engineer your rig. Ship the right stack.**

`reverse-stackrecon` is an Agent Skill that analyzes your **machine specs + project constraints** and tells your AI coding agent which stack/tools/frameworks actually fit — before you waste hours on a setup your PC can't handle.

> Your agent keeps suggesting heavy stacks on an 8GB laptop? `reverse-stackrecon` detects the rig, reads the project, and steers to the right choice.

![reverse-stackrecon demo](docs/demo/reverse-stackrecon-demo.gif)

## Why

AI agents are great at writing code, but they often ignore the machine running it. The result: slow builds, OOM errors, wrong framework picks, and painful rewrites.

`reverse-stackrecon` adds a constraint-first step:

- **Rig recon** — OS/CPU/RAM/disk/GPU/runtime detection (read-only)
- **Project recon** — framework, build tools, deps, pain points
- **Fit Score** — GREEN / YELLOW / RED for the current or proposed stack
- **Safe guidance** — explains *why*, *cost/risk*, *when not to choose it*
- **No surprise changes** — never edits/installs/runs anything without your explicit confirmation

## MCP Server

`reverse-stackrecon` also ships as an MCP server (stdio), so MCP clients can call it directly.

**Tools:** `get_rig_profile`, `detect_project`, `recommend_stack`

```json
{
  "mcpServers": {
    "reverse-stackrecon": {
      "command": "npx",
      "args": ["-y", "reverse-stackrecon", "mcp"]
    }
  }
}
```

Or run directly:

```bash
reverse-stackrecon-mcp
```

## Install

### With the skills ecosystem (recommended, 75+ agents)

```bash
npx skills add mrcbrbn5361/reverse-stackrecon
```

### With the installer (auto-detects installed agents)

```bash
# npm
npx reverse-stackrecon install --auto --dry-run

# uv
uvx reverse-stackrecon install --auto --dry-run
```

> `--dry-run` shows exactly what will be written and where. Nothing is changed without confirmation.

## What it outputs

```md
## Reverse Stack Recon Report
### Rig Profile
- OS: Windows 11 / 8GB RAM / SSD 120GB free / integrated GPU
- Runtimes: Node 20, Python 3.12

### Project Profile
- Detected stack: React + webpack + large dev deps

### Fit Score: YELLOW
Reason: build works, but dev loop is memory-heavy on 8GB.

### Recommendation
- Mode: TUNE (incremental)
- Recommended: keep React, move to Vite, trim heavy deps, enable SWC/esbuild
- Why: same product, lower dev memory/CPU cost.
- Cost/risk: config migration; test build scripts.
- When NOT: if you depend on webpack-only plugins you can't replace.

### Next steps (permission required)
1. Audit heavy deps — read-only — find memory hogs
2. Propose Vite migration plan — no file changes yet
```

## Works with (Agent Skills compatible)

Native/compatible skill targets include: OpenCode, Claude Code, Codex CLI, Cursor, GitHub Copilot, Gemini CLI, Windsurf, Cline, Roo Code, Continue, Kiro CLI, Junie, OpenHands, Zed, Warp and more via `.agents/skills`.

Also generates rule bridges for instruction-based tools: `AGENTS.md`, Copilot instructions, Continue rules, JetBrains `.aiassistant/rules`, Aider conventions.

See [`adapters/manifest.json`](adapters/manifest.json) for the full map.

## Safety policy

- Read-only analysis by default.
- No file edits, installs, or commands without explicit user confirmation.
- Every recommendation includes why + risk + when-not-to-use.
- Every error answer includes symptom + cause + fix + why.

## Examples

- [Low-RAM laptop + slow React dev](examples/low-ram-react.md)
- [16GB machine but Next.js dev/build is slow](examples/slow-next-build.md)
- [Low-spec laptop wants Electron app](examples/low-spec-electron-idea.md)

## Repo layout

```text
reverse-stackrecon/
  SKILL.md                    # canonical agent skill
  references/                 # decision rules & migration playbook
  adapters/manifest.json      # cross-tool install targets
  scripts/                    # read-only system/project collectors
  examples/                   # sample reports
  docs/                       # launch/publishing checklists
```

## Status

**v0.1.2** — Agent Skill + CLI + MCP server. `doctor` prints a human-readable summary plus raw JSON. MCP tools: `get_rig_profile`, `detect_project`, `recommend_stack`. Contributions welcome (new adapters, stack rules, examples).

## Türkçe (kısa)

`reverse-stackrecon`, bilgisayarının özelliklerini ve projeni analiz edip sana uygun framework/araçları öneren bir Agent Skill’dir. Mevcut projeyi bozmadan, izin almadan işlem yapmadan, neden/bedel/alternatif açıklayarak yol gösterir. `npx skills add mrcbrbn5361/reverse-stackrecon` ile 75+ uyumlu araca kurulabilir.

## License

MIT

