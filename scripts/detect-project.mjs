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

const pkg = readJson('package.json');
const pyproject = readText('pyproject.toml');
const requirements = readText('requirements.txt');
const cargo = readText('Cargo.toml');
const gomod = readText('go.mod');
const csproj = fs.readdirSync(root).filter(f => f.endsWith('.csproj'));

const signals = {
  root,
  files: {
    packageJson: exists('package.json'),
    pnpmLock: exists('pnpm-lock.yaml'),
    yarnLock: exists('yarn.lock'),
    npmLock: exists('package-lock.json'),
    bunLock: exists('bun.lockb') || exists('bun.lock'),
    vite: fs.readdirSync(root).some(f => f.startsWith('vite.config.')),
    next: fs.readdirSync(root).some(f => f.startsWith('next.config.')),
    webpack: fs.readdirSync(root).some(f => f.startsWith('webpack.config.')),
    tsconfig: exists('tsconfig.json'),
    pyproject: exists('pyproject.toml'),
    requirements: exists('requirements.txt'),
    cargo: exists('Cargo.toml'),
    gomod: exists('go.mod'),
    dockerfile: exists('Dockerfile'),
    compose: exists('docker-compose.yml') || exists('compose.yaml') || exists('compose.yml'),
  },
  packageManager: exists('pnpm-lock.yaml') ? 'pnpm' : exists('yarn.lock') ? 'yarn' : exists('bun.lockb') || exists('bun.lock') ? 'bun' : exists('package-lock.json') ? 'npm' : null,
  js: null,
  python: null,
  other: {
    rust: !!cargo,
    go: !!gomod,
    dotnet: csproj,
  }
};

if (pkg) {
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const has = (name) => Boolean(deps[name]);
  signals.js = {
    name: pkg.name || null,
    scripts: pkg.scripts || {},
    depsCount: Object.keys(deps).length,
    frameworks: [
      has('next') && 'next',
      has('react') && 'react',
      has('preact') && 'preact',
      has('vue') && 'vue',
      has('svelte') && 'svelte',
      has('@angular/core') && 'angular',
      has('astro') && 'astro',
      has('vite') && 'vite',
      has('electron') && 'electron',
      has('@tauri-apps/api') && 'tauri',
      has('react-native') && 'react-native',
      has('expo') && 'expo',
    ].filter(Boolean),
    buildTools: [
      has('vite') && 'vite',
      has('webpack') && 'webpack',
      has('turbo') && 'turbo',
      has('esbuild') && 'esbuild',
      has('rollup') && 'rollup',
    ].filter(Boolean),
  };
}

if (pyproject || requirements) {
  signals.python = {
    pyproject: !!pyproject,
    requirements: !!requirements,
  };
}

console.log(JSON.stringify(signals, null, 2));
