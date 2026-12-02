import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { generate } from 'gen-llm-md';

import { llmsConfig } from '../scripts/llms-config';

it('builds the public Markdown index and twins from exported HTML and linked data', async () => {
	const outDir = mkdtempSync(join(tmpdir(), 'llm-markdown-'));
	const url = llmsConfig.siteUrl;
	const topicId = `${url}/examples/sample#topic`;
	const writePage = (route: string, body: string, graph: object[], head = '') => {
		const file = join(outDir, route === '/' ? 'index.html' : `${route.slice(1)}.html`);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, `<head>${head}<script type="application/ld+json">${JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': graph,
		})}</script></head><main>${body}</main>`);
	};
	const read = (file: string) => readFileSync(join(outDir, file), 'utf8');

	try {
		writePage('/', '<h1>Visible home</h1>', [
			{ '@id': `${url}/#website`, '@type': 'WebSite', url, name: 'Site from JSON-LD' },
		]);
		writePage('/examples', '<h1>Collection</h1><a href="/examples/sample">Read the topic</a>', [
			{
				'@id': `${url}/examples#webpage`,
				'@type': 'CollectionPage',
				url: `${url}/examples`,
				name: 'Collection from JSON-LD',
				hasPart: { '@id': topicId },
			},
		]);
		writePage('/examples/sample', String.raw`<h1>Visible topic</h1><pre><code>\begin{pspicture}</code></pre>`, [
			{ '@id': topicId, '@type': 'CreativeWork', url: `${url}/examples/sample`, name: 'Topic from JSON-LD' },
		]);
		writePage('/404', '<h1>Not found</h1>', [], '<meta name="robots" content="noindex">');

		const { twins } = await generate({ outDir, ...llmsConfig });
		expect(twins.map(({ file }) => file).sort()).toEqual(['examples.md', 'examples/sample.md', 'index.md']);
		const index = read('llms.txt');
		expect(index).toContain('# Site from JSON-LD');
		expect(index).toContain('## Examples');
		expect(index).toContain(`  - [Topic from JSON-LD](${url}/examples/sample.md)`);
		expect(read('examples.md')).toContain(`[Read the topic](${url}/examples/sample.md)`);
		expect(read('examples/sample.md')).toContain(String.raw`\begin{pspicture}`);
		expect(read('examples/sample.md')).toContain('\`\`\`latex');
	} finally {
		rmSync(outDir, { recursive: true, force: true });
	}
});

it('preserves numbered installation steps and their authored code languages', () => {
	const page = { route: '/installation/react' } as Parameters<NonNullable<typeof llmsConfig.pageContent>>[0];
	expect(llmsConfig.pageContent?.(page)).toEqual({
		body: expect.stringContaining('1. Install the library:\n\n   \`\`\`bash\n   npm install latex2react'),
	});
});
