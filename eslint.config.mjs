import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

export default defineConfig([
	...nextVitals,
	...nextTypescript,
	prettier,
	{
		files: ['**/*.{ts,tsx}'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'warn',
			'react-hooks/refs': 'warn',
			'react-hooks/set-state-in-effect': 'warn',
		},
	},
	{
		files: ['src/pages/sandbox.tsx'],
		rules: { 'react/no-unescaped-entities': 'warn' },
	},
	globalIgnores(['.next/**', 'out/**', 'next-env.d.ts', 'public/**']),
]);
