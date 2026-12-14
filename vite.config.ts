import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { appConfigPlugin } from './vite/app-config-plugin.ts';

export default defineConfig(({ command, mode, isPreview }) => ({
	plugins: [
		appConfigPlugin(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// CSR 전용 SPA — 모든 경로를 index.html 로 폴백한다.
			adapter: adapter({ fallback: 'index.html' })
		})
	],
	server:
		command === 'serve' && mode !== 'test' && !isPreview
			? {
					host: 'localhost',
					port: 4110,
					strictPort: true
				}
			: undefined,
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'unit',
					environment: 'node',
					include: ['tests/unit/**/*.test.ts']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'component',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['tests/component/**/*.test.ts']
				}
			}
		]
	}
}));
