---
name: jsonld-content
description: Update linked SEO metadata and LLM Markdown for the static site without changing its layout.
---

- Author entity facts in `src/data/jsonld/`. Publish the same HTTPS fragment ID
  for the same entity across sites. Add explicit mappings in
  `src/lib/jsonld/published.ts` for new compact keys; do not invent IDs at export time.
- The shared head renders a page-specific Schema.org graph. Keep route metadata and the
  canonical URL in sync. Validate graph references with the Jest suite.
- Configure [gen-llm-md](https://www.npmjs.com/package/gen-llm-md) in
  `scripts/llms-config.ts`. Classify routes or entity types, not individual entities.
  The generator uses the exported graph for metadata and the HTML for the body.
- Run `pnpm build`, then verify an `llms.txt` link reaches its twin and the HTML page has
  the expected JSON-LD graph. Do not deploy as a validation step.
