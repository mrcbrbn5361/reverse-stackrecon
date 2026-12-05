#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'adapters', 'manifest.json'), 'utf8'));

function usage() {
  console.log(`reverse-stackrecon v${MANIFEST.version}

Usage:
  reverse-stackrecon list-supported-tools
  reverse-stackrecon doctor [--project <path>]
  reverse-stackrecon install [--auto] [--dry-run] [--global] [--project <path>] [--tool <id,...>] [--apply] [--yes]
  reverse-stackrecon mcp

Safety:
  - install defaults to DRY-RUN (no changes).
  - --apply copies files, but asks for confirmation on interactive terminals.
  - In non-interactive mode, --apply requires --yes.
  - Existing targets are backed up before overwrite.
`);
}

function expandHome(p) {
  if (!p) return p;
  if (p.startsWith('~/') || p.startsWith('~\\')) return path.join(os.homedir(), p.slice(2));
  return p;
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) args[key] = true;
      else { args[key] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

function listTools() {
  console.log('Supported adapters (skill targets):');
  for (const a of MANIFEST.adapters) {
    console.log(`- ${a.id} (priority ${a.priority})`);
  }
  console.log('\nBridges/rules:');
  for (const b of MANIFEST.bridges) {
    console.log(`- ${b.id} (${b.format})`);
  }
  console.log('\nTip: use .agents/skills/reverse-stackrecon/ as universal fallback.');
}

function summarizeProject(signals) {
  if (!signals || typeof signals !== 'object') return [];
  const lines = [];
  if (signals.js) {
    const js = signals.js;
    const fw = (js.frameworks && js.frameworks.length) ? js.frameworks.join(', ') : 'none detected';
    const tools = (js.buildTools && js.buildTools.length) ? js.buildTools.join(', ') : 'none detected';
    const versions = js.keyVersions ? Object.entries(js.keyVersions).map(([k,v]) => `${k}@${v}`).join(', ') : '';
    lines.push(`- Stack: ${fw}`);
    lines.push(`- Build tools: ${tools}`);
    lines.push(`- Package manager: ${signals.packageManager || 'unknown'}`);
    lines.push(`- Deps: ${js.depsCount ?? 0} deps, ${js.devDepsCount ?? 0} devDeps${versions ? ` (${versions})` : ''}`);
  } else if (signals.python) {
    lines.push(`- Stack: Python (${[signals.python.pyproject && 'pyproject', signals.python.requirements && 'requirements'].filter(Boolean).join(', ')})`);
  } else {
    lines.push('- Stack: no JS/Python project detected');
  }
  for (const w of (signals.warnings || [])) lines.push(`- Warning: ${w}`);
  for (const h of (signals.hints || [])) lines.push(`- Hint: ${h}`);
  return lines;
}

function runDoctor(projectPath) {
  const isWin = process.platform === 'win32';
  const script = isWin
    ? path.join(ROOT, 'scripts', 'collect-system-info.ps1')
    : path.join(ROOT, 'scripts', 'collect-system-info.sh');
  console.log(`# reverse-stackrecon doctor\n`);
  console.log(`## System`);
  if (isWin) {
    const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], { encoding: 'utf8' });
    process.stdout.write(r.stdout || '');
    if (r.stderr) process.stderr.write(r.stderr);
  } else {
    const r = spawnSync('bash', [script], { encoding: 'utf8' });
    process.stdout.write(r.stdout || '');
    if (r.stderr) process.stderr.write(r.stderr);
  }

  console.log(`\n## Project`);
  const detect = path.join(ROOT, 'scripts', 'detect-project.mjs');
  const r2 = spawnSync(process.execPath, [detect, projectPath || process.cwd()], { encoding: 'utf8' });
  const raw = (r2.stdout || '').trim();
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch {}
  if (parsed) {
    console.log('Summary:');
    for (const line of summarizeProject(parsed)) console.log(line);
    console.log('\nRaw JSON:');
  }
  console.log(raw);
  if (r2.stderr) process.stderr.write(r2.stderr);
  console.log(`\n(Feed this report to your agent with the reverse-stackrecon skill for a Fit Score recommendation.)`);
}

function detectInstalled() {
  const home = os.homedir();
  const checks = [
    ['opencode', [path.join(home, '.config', 'opencode')]],
    ['claude-code', [path.join(home, '.claude')]],
    ['codex', [path.join(home, '.codex')]],
    ['cursor', [path.join(home, '.cursor')]],
    ['github-copilot', [path.join(home, '.copilot')]],
    ['gemini-cli', [path.join(home, '.gemini')]],
    ['windsurf', [path.join(home, '.codeium', 'windsurf')]],
    ['cline', [path.join(home, '.cline')]],
    ['roo', [path.join(home, '.roo')]],
    ['continue', [path.join(home, '.continue')]],
    ['kiro-cli', [path.join(home, '.kiro')]],
    ['junie', [path.join(home, '.junie')]],
  ];
  return checks.filter(([, paths]) => paths.some(p => fs.existsSync(p))).map(([id]) => id);
}

async function confirmApply(actions) {
  if (!process.stdin.isTTY) return false;
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question(`Apply ${actions.length} install target(s)? Existing targets will be backed up. [y/N]: `);
  rl.close();
  return /^y(es)?$/i.test(answer.trim());
}

function backupIfExists(target) {
  if (!fs.existsSync(target)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = `${target.replace(/[\\/]+$/, '')}.bak-${stamp}`;
  fs.cpSync(target, backup, { recursive: true });
  return backup;
}

async function planInstall(args) {
  const projectPath = path.resolve(args.project || process.cwd());
  const global = Boolean(args.global || args.auto);
  const project = Boolean(args.project || args.auto || !args.global);
  const toolFilter = typeof args.tool === 'string' ? args.tool.split(',').map(s => s.trim()).filter(Boolean) : null;
  const detected = detectInstalled();
  const selected = (toolFilter && toolFilter.length)
    ? MANIFEST.adapters.filter(a => toolFilter.includes(a.id))
    : (args.auto ? MANIFEST.adapters.filter(a => detected.includes(a.id) || a.id === 'agents-universal') : MANIFEST.adapters.filter(a => a.priority <= 1 || a.id === 'agents-universal'));

  console.log(`# reverse-stackrecon install plan`);
  console.log(`mode: ${args.apply ? 'APPLY' : 'DRY-RUN'}`);
  console.log(`project: ${projectPath}`);
  console.log(`detected: ${detected.length ? detected.join(', ') : '(none)'}`);
  console.log('');

  const actions = [];
  for (const adapter of selected) {
    const targets = [];
    if (global) targets.push(...(adapter.globalTargets || []).map(expandHome));
    if (project) targets.push(...(adapter.projectTargets || []).map(p => path.join(projectPath, p)));
    for (const t of targets) {
      actions.push({ adapter: adapter.id, target: path.resolve(t) });
    }
  }

  for (const a of actions) {
    console.log(`- [${a.adapter}] -> ${a.target}`);
  }

  if (!args.apply) {
    console.log(`\nDry-run only. Re-run with --apply to copy the skill into the targets above.`);
    console.log(`Safe default: review targets first, then apply.`);
    return;
  }

  if (!args.yes) {
    const ok = await confirmApply(actions);
    if (!ok) {
      console.log('Cancelled. No changes made.');
      return;
    }
  }

  const skillFiles = ['SKILL.md'];
  const refDir = path.join(ROOT, 'references');
  for (const a of actions) {
    const backup = backupIfExists(a.target);
    if (backup) console.log(`backup: ${backup}`);
    fs.mkdirSync(a.target, { recursive: true });
    for (const f of skillFiles) fs.copyFileSync(path.join(ROOT, f), path.join(a.target, f));
    const targetRef = path.join(a.target, 'references');
    fs.mkdirSync(targetRef, { recursive: true });
    for (const f of fs.readdirSync(refDir)) fs.copyFileSync(path.join(refDir, f), path.join(targetRef, f));
    console.log(`copied: ${a.target}`);
  }
  console.log(`\nDone. Installed to ${actions.length} target(s).`);
}

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0];

if (!cmd || args.help || cmd === 'help') usage();
else if (cmd === 'list-supported-tools') listTools();
else if (cmd === 'doctor') runDoctor(args.project);
else if (cmd === 'install') await planInstall(args);
else if (cmd === 'mcp') await import('./mcp.mjs');
else { console.error(`Unknown command: ${cmd}`); usage(); process.exit(1); }
