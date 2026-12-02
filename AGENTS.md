# Site agent guide

This is a Next.js Pages Router site with a static export. Use Node 22.12+ and pnpm 10.

- Build from the repository root with `pnpm build`; it generates the HTML, Markdown twins,
  `llms.txt`, sitemap and robots files in `out/`.
- Run `pnpm test --runInBand` for the graph and Markdown generation tests.
- See the [JSON-LD and Markdown skill](.agents/skills/jsonld-content/SKILL.md)
  before changing structured data. See the [README](README.md) for deployment.

Merges to the default branch deploy this site. Do not merge or deploy a PR as part of testing.
