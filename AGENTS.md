# Site agent guide

This is a Next.js Pages Router site with a static export. CI uses Node 22.23.5 and pnpm 10.34.5.

- Build from the repository root with `pnpm build`; it generates the HTML, Markdown twins,
  `llms.txt`, sitemap and robots files in `out/`.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test --runInBand`, and `pnpm run export:check` (after
  `pnpm build`) before opening a PR.
- See the [JSON-LD and Markdown skill](.agents/skills/jsonld-content/SKILL.md)
  before changing structured data. See the [README](README.md) for deployment.

Merging does not deploy. Deploy from the manual GitHub Actions workflow only with Dan's approval.
