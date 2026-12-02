import { createJsonLdBuilder, type JsonLdConfig, type JsonLdEntity } from 'jsonldjs';

import { examples } from '@/data/examples';
import { canonical } from '@/seo';

const websiteId = `${canonical}/#website`;

const entityIds = new Map([
	['website:latex2js.com', websiteId],
	['person:danlynch', 'https://danlynch.com/#person'],
	['person:babak-ayazifar', 'https://danlynch.com/#person:babak-ayazifar'],
	['person:edward-a-lee', 'https://danlynch.com/#person:edward-lee'],
	['software:latex2js', 'https://danlynch.com/#software:latex2js'],
	['software:mathapedia', 'https://danlynch.com/#software:mathapedia'],
	['software:latex2js-react', 'https://danlynch.com/#software:latex2react'],
	['software:latex2js-vue', 'https://danlynch.com/#software:latex2vue'],
	['software:mathjax', 'https://danlynch.com/#software:mathjax'],
	['thesis:danlynch-digital-publishing', 'https://danlynch.com/#thesis:art-of-digital-publishing'],
	['video:latex2html5-proposal', 'https://danlynch.com/#video:latex2html5-proposal'],
	['webpage:latex2js-sandbox', `${canonical}/sandbox#webpage`],
	...examples.map(({ slug }) => [`webpage:latex2js-example-${slug}`, `${canonical}/examples/${slug}#example`] as const),
]);

function canonicalEntityId(id: string): string {
	try {
		const mapped = new URL(entityIds.get(id) ?? id);
		if (mapped.protocol === 'https:' && mapped.hash) return mapped.href;
	} catch {
		throw new Error(`Unmapped JSON-LD @id: ${id}`);
	}
	throw new Error(`Unmapped JSON-LD @id: ${id}`);
}

interface PageMetadata {
	url: string;
	title: string;
	description: string;
}

export function pageGraph(config: JsonLdConfig, { url, title, description }: PageMetadata): JsonLdEntity[] {
	const graph = createJsonLdBuilder().mergeConfig(config).getCurrentGraph();
	const pageUrl = new URL(url);
	const pageId = new URL('#webpage', pageUrl).href;
	const ref = (id: string) => ({ '@id': id });
	const routeKey = (pathname: string) => pathname.replace(/\/$/, '');
	const route = routeKey(pageUrl.pathname);
	const sameSite = (entity: JsonLdEntity) => typeof entity.url === 'string' &&
		URL.canParse(entity.url) && new URL(entity.url).origin === pageUrl.origin;
	const subject = graph.find((entity) => sameSite(entity) &&
		routeKey(new URL(entity.url as string).pathname) === route &&
		entity['@type'] !== 'WebSite' && entity['@type'] !== 'WebPage');
	const children = graph.filter((entity) => route && sameSite(entity) &&
		routeKey(new URL(entity.url as string).pathname).startsWith(`${route}/`));

	const existingPage = graph.find((entity) => canonicalEntityId(entity['@id']) === pageId);
	const page: JsonLdEntity = {
		...existingPage,
		'@type': children.length ? 'CollectionPage' : 'WebPage',
		'@id': pageId,
		url,
		name: existingPage?.name ?? title,
		description: existingPage?.description ?? description,
		isPartOf: ref(websiteId),
		...(subject && { mainEntity: ref(subject['@id']) }),
		...(children.length > 0 && { hasPart: children.map((entity) => ref(entity['@id'])) }),
	};
	return [page, ...graph.filter((entity) => entity !== existingPage)];
}

export function serializeGraph(graph: JsonLdEntity[]): string {
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, (key, value) =>
		key === '@id' && typeof value === 'string' ? canonicalEntityId(value) : value,
	).replace(/</g, '\\u003c');
}
