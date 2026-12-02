import { generate } from 'gen-llm-md';

import { llmsConfig } from './llms-config';

async function main() {
	const { twins } = await generate({ outDir: 'out', ...llmsConfig });
	console.log(`Generated ${twins.length} Markdown twins and out/llms.txt`);
}

void main();
