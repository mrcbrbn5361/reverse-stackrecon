# Share Kit (v0.1.2)

Repo: https://github.com/mrcbrbn5361/reverse-stackrecon
Demo GIF: https://github.com/mrcbrbn5361/reverse-stackrecon/blob/master/docs/demo/reverse-stackrecon-demo.gif

## X (Twitter)
Your AI coding agent keeps picking stacks your laptop can't handle.

I built `reverse-stackrecon` — an Agent Skill + CLI + MCP server that reverse-engineers your machine + project and recommends the right stack (Fit Score: GREEN/YELLOW/RED), with no surprise changes.

Works with 75+ agent setups (OpenCode/Claude/Codex/Cursor/Copilot...).

Try:
npx skills add mrcbrbn5361/reverse-stackrecon

https://github.com/mrcbrbn5361/reverse-stackrecon

## Reddit (r/ClaudeAI / r/cursor / r/LocalLLaMA / r/webdev)
**Title:** I made an agent skill that checks your PC specs before your AI picks a heavy stack

**Body:**
AI agents are good at code, but they often ignore the machine running it. On low/mid laptops that means slow builds, memory errors, and bad stack picks.

`reverse-stackrecon` scans your machine + project (read-only), gives a Fit Score (GREEN/YELLOW/RED), and recommends KEEP / TUNE / MIGRATE with reasons, risks, and "when not to use it". It never edits/installs anything without asking.

- Agent Skill (works across skill-compatible tools)
- CLI: `npx reverse-stackrecon doctor --project .`
- MCP server tools: `get_rig_profile`, `detect_project`, `recommend_stack`

Repo: https://github.com/mrcbrbn5361/reverse-stackrecon

Feedback welcome — especially on stack rules for low-spec machines.

## Hacker News (Show HN)
**Title:** Show HN: Reverse-StackRecon – make AI agents pick stacks that fit your machine

**Text:**
I built reverse-stackrecon, a small Agent Skill/CLI/MCP server that reads local machine specs and project signals, then recommends a stack with a Fit Score (GREEN/YELLOW/RED). The goal is to stop agents from suggesting heavy setups on constrained machines.

It’s read-only by default and asks before any changes. Outputs include why, risk, and when-not-to-use.

Repo: https://github.com/mrcbrbn5361/reverse-stackrecon
Install: npx skills add mrcbrbn5361/reverse-stackrecon
