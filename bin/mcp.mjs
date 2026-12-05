#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

function runNodeScript(script, args = []) {
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", script), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim(), status: r.status };
}

function runSystemScript() {
  const isWin = process.platform === "win32";
  if (isWin) {
    const r = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(ROOT, "scripts", "collect-system-info.ps1")], { encoding: "utf8" });
    return { ok: r.status === 0, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim() };
  }
  const r = spawnSync("bash", [path.join(ROOT, "scripts", "collect-system-info.sh")], { encoding: "utf8" });
  return { ok: r.status === 0, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim() };
}

function loadRules() {
  try { return fs.readFileSync(path.join(ROOT, "references", "stack-rules.md"), "utf8"); } catch { return ""; }
}

const server = new McpServer({
  name: "reverse-stackrecon",
  version: "0.1.2",
});

server.tool(
  "get_rig_profile",
  "Collect local machine profile (OS/CPU/RAM/disk/GPU/runtimes). Read-only.",
  {},
  async () => {
    const r = runSystemScript();
    return { content: [{ type: "text", text: r.stdout || r.stderr || "No output" }] };
  }
);

server.tool(
  "detect_project",
  "Detect project stack and constraints from a directory. Read-only.",
  { projectPath: z.string().describe("Absolute or relative project path") },
  async ({ projectPath }) => {
    const r = runNodeScript("detect-project.mjs", [projectPath || process.cwd()]);
    return { content: [{ type: "text", text: r.stdout || r.stderr || "No output" }] };
  }
);

server.tool(
  "recommend_stack",
  "Build a Fit Score recommendation prompt/report from rig+project signals. Read-only; does not modify files.",
  {
    goal: z.string().describe("What the user wants to build or fix"),
    rigProfile: z.string().optional().describe("Rig profile text (from get_rig_profile)"),
    projectSignals: z.string().optional().describe("Project detection JSON/text (from detect_project)"),
    constraints: z.string().optional().describe("Extra constraints (deadline, must-use tech, etc.)"),
  },
  async ({ goal, rigProfile, projectSignals, constraints }) => {
    const rules = loadRules();
    const report = [
      "# reverse-stackrecon input",
      "",
      "## Goal",
      goal,
      "",
      "## Rig Profile",
      rigProfile || "(not provided)",
      "",
      "## Project Signals",
      projectSignals || "(not provided)",
      "",
      "## Constraints",
      constraints || "(none provided)",
      "",
      "## Decision Rules (reference)",
      rules || "(rules unavailable)",
      "",
      "## Required Output Format",
      "Produce a Reverse Stack Recon Report with: Rig Profile, Project Profile, Fit Score (GREEN/YELLOW/RED), Recommendation (KEEP/TUNE/MIGRATE incremental) including Why/Cost-Risk/When-NOT, and Next steps (permission required). Never suggest destructive actions without explicit user confirmation."
    ].join("\n");
    return { content: [{ type: "text", text: report }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);

