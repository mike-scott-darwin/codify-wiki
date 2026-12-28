/**
 * Writes Cloudflare's `_redirects` file from the `redirects` list in astro.config.mjs,
 * so every retired page answers with a real 301.
 */
import type { AstroIntegration } from 'astro';
import { writeFile } from 'node:fs/promises';

export default function redirectsFile(): AstroIntegration {
	let lines: string[] = [];
	return {
		name: 'codify-redirects',
		hooks: {
			'astro:config:done': ({ config }) => {
				lines = Object.entries(config.redirects).map(([from, to]) => {
					if (typeof to !== 'string') throw new Error(`redirect for ${from} must be a plain path`);
					return `${from} ${to} 301`;
				});
			},
			'astro:build:done': async ({ dir, logger }) => {
				await writeFile(new URL('_redirects', dir), lines.join('\n') + '\n', 'utf-8');
				logger.info(`${lines.length} redirects written`);
			},
		},
	};
}
