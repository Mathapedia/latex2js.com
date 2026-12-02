import { createJsonLdConfig, findMissingReferences, type JsonLdEntity } from 'jsonldjs';

import { defaultJsonLdConfig } from '@/config';
import { jsonldGraph } from '@/data/jsonld';
import { pageGraph, serializeGraph } from '@/lib/jsonld/published';
import { canonical } from '@/seo';

describe('published JSON-LD', () => {
	it('uses linked HTTPS fragment IRIs and the same software and person IDs as the reference site', () => {
		const graph = pageGraph(defaultJsonLdConfig.getConfig(), {
			url: canonical + '/',
			title: 'Page title',
			description: 'Page description',
		});
		const published = JSON.parse(serializeGraph(graph))['@graph'] as JsonLdEntity[];
		expect(published[0]).toMatchObject({
			'@id': canonical + '/#webpage',
			'@type': 'WebPage',
			isPartOf: { '@id': canonical + '/#website' },
			mainEntity: { '@id': 'https://danlynch.com/#software:latex2js' },
		});
		expect(published).toContainEqual(expect.objectContaining({ '@id': 'https://danlynch.com/#person' }));
		expect(findMissingReferences(published)).toEqual([]);
		expect(() => serializeGraph(jsonldGraph)).not.toThrow();
	});

	it('uses the reference site identifiers for shared entities', () => {
		const published = JSON.parse(serializeGraph(jsonldGraph))['@graph'] as JsonLdEntity[];
		expect(published.map((entity) => entity['@id'])).toEqual(expect.arrayContaining([
			'https://danlynch.com/#software:latex2react',
			'https://danlynch.com/#software:latex2vue',
			'https://danlynch.com/#software:mathjax',
		]));
	});

	it('serializes fragment IRIs on browsers without URL.parse', () => {
		const parse = jest.spyOn(URL, 'parse').mockImplementation(() => {
			throw new Error('URL.parse is not available');
		});
		try {
			const id = canonical + '/#website';
			expect(JSON.parse(serializeGraph([{ '@id': id }]))['@graph']).toEqual([{ '@id': id }]);
		} finally {
			parse.mockRestore();
		}
	});

	it('rejects unmapped identifiers in both definitions and references', () => {
		expect(() => serializeGraph([{ '@id': 'software:unmapped', '@type': 'SoftwareApplication' }]))
			.toThrow('Unmapped JSON-LD @id: software:unmapped');
		expect(() => serializeGraph([{ '@id': canonical + '/#webpage', about: { '@id': 'software:unmapped' } }]))
			.toThrow('Unmapped JSON-LD @id: software:unmapped');
	});

	it('escapes script delimiters in metadata', () => {
		const config = createJsonLdConfig().baseGraph(jsonldGraph).getConfig();
		const graph = pageGraph(config, { url: canonical + '/about', title: '</script>', description: '' });
		const serialized = serializeGraph(graph);
		expect(serialized).not.toContain('</script>');
		expect(JSON.parse(serialized)['@graph'][0].name).toBe('</script>');
	});
});
