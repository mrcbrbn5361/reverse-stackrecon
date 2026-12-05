# Launch Checklist (v0.1)

Goal: make `reverse-stackrecon` understandable in 10 seconds and trustworthy in 60 seconds.

## Product readiness
- [ ] `SKILL.md` tested on OpenCode, Claude Code, Codex, Cursor (at least 2 for v0.1 launch)
- [ ] `doctor` output is clean on Windows + one Linux/macOS run
- [ ] `install --auto --dry-run` shows correct targets on a real machine
- [ ] `install --apply` backs up and copies correctly
- [ ] 3 example reports reviewed for realism

## README (star conversion)
- [ ] Hook in first 2 lines
- [ ] 30s before/after GIF near top
- [ ] One-command install (`npx skills add ...` and `npx reverse-stackrecon ...`)
- [ ] "No surprise changes" policy visible
- [ ] Supported agents table/badges
- [ ] 3 example links
- [ ] Short TR section

## Demo assets
- [ ] Before/after GIF: heavy stack suggestion vs Fit Score report
- [ ] Screenshot: doctor + Fit Score report
- [ ] 60-90s video (optional but strong)

## Distribution (first 48h)
- [ ] GitHub repo description + topics: agent-skills, claude-code, codex, cursor, opencode, developer-tools
- [ ] X post with GIF + one-line pain point
- [ ] Show HN post (practical angle)
- [ ] Reddit posts: r/ClaudeAI, r/cursor, r/LocalLLaMA, r/webdev (follow rules)
- [ ] Discord/community shares where relevant

## Trust
- [ ] License visible (MIT)
- [ ] No telemetry by default
- [ ] No auto-write/auto-install behavior
- [ ] Clear issue templates / roadmap

## Post-launch
- [ ] Collect "which agent did you use?" feedback
- [ ] Add adapters requested by users
- [ ] Ship v0.1.1 from real friction
