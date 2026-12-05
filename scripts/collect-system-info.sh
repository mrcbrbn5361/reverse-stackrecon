#!/usr/bin/env bash
# reverse-stackrecon - read-only system info collector (Linux/macOS)
# Usage: bash ./scripts/collect-system-info.sh

set -u

echo "=== OS ==="
(uname -a) 2>/dev/null || true
(cat /etc/os-release 2>/dev/null || sw_vers 2>/dev/null || true)

echo "=== CPU ==="
(lscpu 2>/dev/null | grep -E 'Model name|CPU\(s\)|Thread|Core|MHz' || sysctl -n machdep.cpu.brand_string 2>/dev/null || true)
(sysctl -n hw.ncpu 2>/dev/null || true)

echo "=== RAM ==="
(free -h 2>/dev/null || vm_stat 2>/dev/null || true)
(sysctl -n hw.memsize 2>/dev/null | awk '{print "TotalBytes="$1}' || true)

echo "=== DISK ==="
(df -h 2>/dev/null || true)

echo "=== GPU ==="
(lspci 2>/dev/null | grep -Ei 'vga|3d|display' || system_profiler SPDisplaysDataType 2>/dev/null || true)

echo "=== RUNTIMES ==="
for cmd in "node -v" "npm -v" "pnpm -v" "yarn -v" "python3 --version" "python --version" "git --version" "go version" "rustc --version" "dotnet --version" "java -version"; do
  out=$(eval $cmd 2>&1 | head -n 1)
  if [ -n "$out" ]; then echo "$cmd => $out"; fi
done

echo "=== END ==="
