# Publishing (v0.1)

## Before publish
1. Replace `<owner>` placeholders in README with the real GitHub owner.
2. Confirm package name availability (`reverse-stackrecon`) on npm and PyPI.
3. Set git identity locally if needed:
   - `git config user.name "..."`
   - `git config user.email "..."`
4. Commit the scaffold.

## npm (installer + skill package)
- Verify: `npm pack --dry-run`
- Publish: `npm publish --access public`
- Test: `npx reverse-stackrecon list-supported-tools`

## PyPI / uv
- Build: `python -m build` (or `uv build`)
- Publish: `uv publish` / twine
- Test: `uvx reverse-stackrecon list-supported-tools`

## Agent Skills ecosystem
- Ensure `SKILL.md` is at repo root (or skill folder layout is compatible).
- Test: `npx skills add <owner>/reverse-stackrecon`

## GitHub
- Push repo
- Add topics and a short description
- Add demo GIF to README
- Create v0.1.0 release notes
