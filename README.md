# latex2js.com

The website for [LaTeX2JS](https://github.com/Mathapedia/LaTeX2JS) — author interactive math equations and diagrams online using LaTeX and PSTricks.

Built with Next.js (static export) on the same architecture as [constructive.io](https://constructive.io) and [danlynch.com](https://danlynch.com):

- **JSON-LD knowledge graph** — `src/data/jsonld/` holds Schema.org entities. Public pages publish a linked subgraph with canonical HTTPS fragment IDs as `application/ld+json`.
- **SEO registry** — `src/seo.ts` holds per-route titles/descriptions; canonicals are derived from typed routes.
- **Sitemap + robots.txt** — generated post-build from the exported HTML by `src/seo/seo.ts`.
- **llms.txt + Markdown twins** — `gen-llm-md` generates `out/llms.txt` and a `.md` twin for each public page from the exported HTML and JSON-LD. Run `pnpm generate:llm-md` to refresh them from an existing build.
- **Content as data** — the interactive PSTricks examples live as `.tex` files in `content/examples/`, registered in `src/data/examples.ts`, and rendered client-side by [`@latex2js/react`](https://www.npmjs.com/package/@latex2js/react).

## Credits

LaTeX2JS is the frontend of [Mathapedia](https://mathapedia.com), the original project. Originated as a UC Berkeley EECS master's project co-advised by [Prof. Babak Ayazifar](https://mathapedia.com/about#babak-ayazifar) and [Prof. Edward A. Lee](https://mathapedia.com/about#edward-a-lee). Math rendering powered by [MathJax](https://www.mathjax.org).

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:5007
pnpm test       # JSON-LD graph validation + registry tests
```

## Build & deploy

```bash
pnpm build      # next build + llms.txt/md twins + sitemap/robots into out/
pnpm run export:check # fail on missing twitter:card, broken internal links, orphan sitemap pages
pnpm run deploy:all # build and deploy locally with AWS credentials
```

Merging does not deploy. To deploy, go to **Actions > Deploy > Run workflow** and select `main`.
Select **dry-run** to preview without changing production.
The `production` environment needs `AWS_DEPLOY_ROLE_ARN`, `AWS_REGION`,
`AWS_S3_BUCKET`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`, and `SITE_URL`.
See the [shared deployer guide](https://github.com/constructive-io/dev-utils/tree/main/packages/static-site-deploy)
for one-time AWS OIDC setup.
