import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads((ROOT / "adapters" / "manifest.json").read_text(encoding="utf-8"))


def expand_home(p: str) -> Path:
    if p.startswith("~/") or p.startswith("~\\"):
        return Path.home() / p[2:]
    return Path(p)


def cmd_list(_args):
    print("Supported adapters (skill targets):")
    for a in MANIFEST["adapters"]:
        print(f"- {a['id']} (priority {a['priority']})")
    print("\nBridges/rules:")
    for b in MANIFEST["bridges"]:
        print(f"- {b['id']} ({b['format']})")
    print("\nTip: use .agents/skills/reverse-stackrecon/ as universal fallback.")


def cmd_doctor(args):
    is_win = platform.system().lower().startswith("win")
    script = ROOT / "scripts" / ("collect-system-info.ps1" if is_win else "collect-system-info.sh")
    print("# reverse-stackrecon doctor\n")
    print("## System")
    if is_win:
        subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(script)], check=False)
    else:
        subprocess.run(["bash", str(script)], check=False)
    print("\n## Project")
    subprocess.run(["node", str(ROOT / "scripts" / "detect-project.mjs"), args.project or os.getcwd()], check=False)
    print("\n(Feed this report to your agent with the reverse-stackrecon skill for a Fit Score recommendation.)")


def detect_installed():
    home = Path.home()
    checks = [
        ("opencode", [home / ".config" / "opencode"]),
        ("claude-code", [home / ".claude"]),
        ("codex", [home / ".codex"]),
        ("cursor", [home / ".cursor"]),
        ("github-copilot", [home / ".copilot"]),
        ("gemini-cli", [home / ".gemini"]),
        ("windsurf", [home / ".codeium" / "windsurf"]),
        ("cline", [home / ".cline"]),
        ("roo", [home / ".roo"]),
        ("continue", [home / ".continue"]),
        ("kiro-cli", [home / ".kiro"]),
        ("junie", [home / ".junie"]),
    ]
    return [id for id, paths in checks if any(p.exists() for p in paths)]


def backup_if_exists(target: Path):
    if not target.exists():
        return None
    stamp = datetime.now().isoformat().replace(":", "-").replace(".", "-")
    backup = Path(str(target).rstrip("\\/") + f".bak-{stamp}")
    shutil.copytree(target, backup)
    return backup


def cmd_install(args):
    project_path = Path(args.project or os.getcwd()).resolve()
    global_mode = bool(args.glob or args.auto)
    project_mode = bool(args.project or args.auto or not args.glob)
    tool_filter = [s.strip() for s in args.tool.split(",") if s.strip()] if args.tool else None
    detected = detect_installed()
    if tool_filter:
        selected = [a for a in MANIFEST["adapters"] if a["id"] in tool_filter]
    elif args.auto:
        selected = [a for a in MANIFEST["adapters"] if a["id"] in detected or a["id"] == "agents-universal"]
    else:
        selected = [a for a in MANIFEST["adapters"] if a["priority"] <= 1 or a["id"] == "agents-universal"]

    print("# reverse-stackrecon install plan")
    print(f"mode: {'APPLY' if args.apply else 'DRY-RUN'}")
    print(f"project: {project_path}")
    print(f"detected: {', '.join(detected) if detected else '(none)'}\n")

    actions = []
    for adapter in selected:
        targets = []
        if global_mode:
            targets += [expand_home(p) for p in adapter.get("globalTargets", [])]
        if project_mode:
            targets += [project_path / p for p in adapter.get("projectTargets", [])]
        for t in targets:
            actions.append((adapter["id"], t.resolve()))

    for aid, target in actions:
        print(f"- [{aid}] -> {target}")

    if not args.apply:
        print("\nDry-run only. Re-run with --apply to copy the skill into the targets above.")
        return

    if not args.yes:
        if not sys.stdin.isatty():
            print("Refusing to apply in non-interactive mode without --yes. No changes made.")
            return
        answer = input(f"Apply {len(actions)} install target(s)? Existing targets will be backed up. [y/N]: ").strip()
        if answer.lower() not in {"y", "yes"}:
            print("Cancelled. No changes made.")
            return

    ref_dir = ROOT / "references"
    for _, target in actions:
        backup = backup_if_exists(target)
        if backup:
            print(f"backup: {backup}")
        target.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / "SKILL.md", target / "SKILL.md")
        (target / "references").mkdir(parents=True, exist_ok=True)
        for f in ref_dir.iterdir():
            if f.is_file():
                shutil.copy2(f, target / "references" / f.name)
        print(f"copied: {target}")
    print(f"\nDone. Installed to {len(actions)} target(s).")


def main():
    p = argparse.ArgumentParser(prog="reverse-stackrecon")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list-supported-tools")
    d = sub.add_parser("doctor")
    d.add_argument("--project")
    i = sub.add_parser("install")
    i.add_argument("--auto", action="store_true")
    i.add_argument("--dry-run", action="store_true")
    i.add_argument("--apply", action="store_true")
    i.add_argument("--yes", action="store_true")
    i.add_argument("--global", dest="glob", action="store_true")
    i.add_argument("--project")
    i.add_argument("--tool")
    args = p.parse_args()
    if args.cmd == "list-supported-tools":
        cmd_list(args)
    elif args.cmd == "doctor":
        cmd_doctor(args)
    elif args.cmd == "install":
        cmd_install(args)


if __name__ == "__main__":
    main()
