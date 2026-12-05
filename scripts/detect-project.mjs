#!/usr/bin/env node
// reverse-stackrecon - read-only project detector
// Usage: node scripts/detect-project.mjs [projectPath]

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || process.cwd());

function exists(p) { return fs.existsSync(path.join(root, p)); }
function readJson(p) {
  try { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8')); } catch { return null; }
}
function readText(p) {
  try { return fs.readFileSync(path.join(root, p), 'utf8'); } catch { return null; }
}
function pickVersions(deps, names) {
  const out = {};
  for (const n of names) if (deps[n]) out[n] = deps[n];
  return out;
}

const pkg = readJson('package.json');
const pyproject = readText('pyproject.toml');
const requirements = readText('requirements.txt');
const cargo = readText('Cargo.toml');
const gomod = readText('go.mod');
const csproj = fs.existsSync(root) ? fs.readdirSync(root).filter(f => f.endsWith('.csproj')) : [];

const files = {
  packageJson: exists('package.json'),
  pnpmLock: exists('pnpm-lock.yaml'),
  yarnLock: exists('yarn.lock'),
  npmLock: exists('package-lock.json'),
  bunLock: exists('bun.lockb') || exists('bun.lock'),
  vite: fs.existsSync(root) && fs.readdirSync(root).some(f => f.startsWith('vite.config.')),
  next: fs.existsSync(root) && fs.readdirSync(root).some(f => f.startsWith('next.config.')),
  webpack: fs.existsSync(root) && fs.readdirSync(root).some(f => f.startsWith('webpack.config.')),
  tsconfig: exists('tsconfig.json'),
  pyproject: exists('pyproject.toml'),
  requirements: exists('requirements.txt'),
  cargo: exists('Cargo.toml'),
  gomod: exists('go.mod'),
  dockerfile: exists('Dockerfile'),
  compose: exists('docker-compose.yml') || exists('compose.yaml') || exists('compose.yml'),
};

const lockfiles = [files.pnpmLock && 'pnpm-lock.yaml', files.yarnLock && 'yarn.lock', files.npmLock && 'package-lock.json', files.bunLock && 'bun.lock'].filter(Boolean);
const packageManager = files.pnpmLock ? 'pnpm' : files.yarnLock ? 'yarn' : files.bunLock ? 'bun' : files.npmLock ? 'npm' : (pkg?.packageManager?.split('@')[0] || null);

const warnings = [];
const hints = [];
if (files.packageJson && lockfiles.length === 0) warnings.push('No lockfile found (dependencies may not be reproducible).');
if (files.packageJson && !files.tsconfig && pkg) {
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  if (deps.typescript) warnings.push('TypeScript dependency present but tsconfig.json not found.');
}

const signals = {
  root,
  files,
  lockfiles,
  packageManager,
  js: null,
  python: null,
  other: { rust: !!cargo, go: !!gomod, dotnet: csproj },
  warnings,
  hints,
};

if (pkg) {
  const deps = pkg.dependencies || {};
  const devDeps = pkg.devDependencies || {};
  const all = { ...deps, ...devDeps };
  const has = (name) => Boolean(all[name]);
  const frameworks = [has('next') && 'next', has('react') && 'react', has('preact') && 'preact', has('vue') && 'vue', has('svelte') && 'svelte', has('@angular/core') && 'angular', has('astro') && 'astro', has('vite') && 'vite', has('electron') && 'electron', has('@tauri-apps/api') && 'tauri', has('react-native') && 'react-native', has('expo') && 'expo'].filter(Boolean);
  const buildTools = [has('vite') && 'vite', has('webpack') && 'webpack', has('turbo') && 'turbo', has('esbuild') && 'esbuild', has('rollup') && 'rollup', has('electron-builder') && 'electron-builder'].filter(Boolean);
  if (has('electron') && !has('@tauri-apps/api')) hints.push('Electron detected: consider TUNE first on low-RAM machines; Tauri only if migration cost is acceptable.');
  if (has('react') && files.webpack && !files.vite) hints.push('React + webpack detected: on slow dev loops consider Vite migration (incremental).');
  signals.js = {
    name: pkg.name || null,
    packageManagerField: pkg.packageManager || null,
    engines: pkg.engines || null,
    scripts: pkg.scripts || {},
    depsCount: Object.keys(deps).length,
    devDepsCount: Object.keys(devDeps).length,
    totalDepsCount: Object.keys(all).length,
    frameworks,
    buildTools,
    keyVersions: pickVersions(all, ['electron', 'electron-builder', 'next', 'react', 'vite', 'typescript', 'react-native', 'expo', '@tauri-apps/api', 'webpack']),
  };
}

if (pyproject || requirements) {
  signals.python = { pyproject: !!pyproject, requirements: !!requirements };
}

console.log(JSON.stringify(signals, null, 2));
