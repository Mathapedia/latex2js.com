import type { Config } from 'gen-llm-md';

import { installGuides } from '../src/data/installs';
import { canonical } from '../src/seo';

export const llmsConfig: Omit<Config, 'outDir'> = {
	siteUrl: canonical,
	blockedHosts: ['nlynch.com'],
	pageContent: ({ route }) => {
		const guide = installGuides.find(({ slug }) => route === `/installation/${slug}`);
		if (!guide) return;
		return {
			body: guide.steps.map(({ text, code, language }, index) => {
				const snippet = code ? `\n\n   \`\`\`${language ?? ''}\n${code.replace(/^/gm, '   ')}\n   \`\`\`` : '';
				return `${index + 1}. ${text}${snippet}`;
			}).join('\n\n'),
		};
	},
	transforms: [{
		match: /^\/examples\//,
		apply: ({ $ }) => {
			$('main pre > code').addClass('language-latex');
			$('main div').filter((_, node) => !$(node).children().length && $(node).text() === 'Rendering LaTeX…').remove();
			$('main button').remove();
		},
	}],
	tree: {
		sections: [
			{ key: 'home', title: 'Home', rank: 0, match: '/' },
			{ key: 'sandbox', title: 'Sandbox', rank: 1, match: '/sandbox' },
			{ key: 'installation', title: 'Installation', rank: 2, match: /^\/installation(?:\/|$)/ },
			{ key: 'examples', title: 'Examples', rank: 3, match: /^\/examples(?:\/|$)/ },
			{ key: 'pages', title: 'Pages', rank: 4 },
		],
		graph: { crossSectionParents: false },
		factFields: {
			SoftwareApplication: ['creator', 'codeRepository', 'softwareRequirements'],
			SoftwareSourceCode: ['codeRepository', 'programmingLanguage', 'isPartOf'],
			CreativeWork: ['genre', 'exampleOfWork'],
		},
	},
};
