import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

// 계약 lint 규칙의 검사 단위. 예외 파일은 필요한 단위만 뺀다.
const QUERY_KEY_MESSAGE = '쿼리 키는 src/lib/query/keys.ts 의 queryKeys 로만 만든다.';
const CONFIG_MESSAGE = '설정은 config/application-<profile>.yml(virtual:app-config)에서만 온다.';
const LOCAL_STORAGE_MESSAGE = '토큰·세션을 localStorage 에 두지 않는다.';
const DATE_MESSAGE = '날짜는 src/lib/date 모듈로만 다룬다.';
const LITERAL_QUERY_KEY = [
	"Property[key.name='queryKey'] > ArrayExpression",
	"Property[key.value='queryKey'] > ArrayExpression",
	"Property[key.name='queryKey'] > TSAsExpression > ArrayExpression",
	"Property[key.value='queryKey'] > TSAsExpression > ArrayExpression"
].map((selector) => ({ selector, message: QUERY_KEY_MESSAGE }));
const IMPORT_META_ENV = [
	{
		selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
		message: CONFIG_MESSAGE
	}
];
const PROCESS_ENV = [
	{
		selector: "MemberExpression[object.name='process'][property.name='env']",
		message: CONFIG_MESSAGE
	}
];
const DAYJS_PATH = { name: 'dayjs', message: DATE_MESSAGE };
const DAYJS_SUBPATH = { group: ['dayjs/*'], message: DATE_MESSAGE };
const SVELTEKIT_ENV = { group: ['$env/*'], message: CONFIG_MESSAGE };

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	// ── 계약 lint 규칙(CLAUDE.md 「프론트 공통 규약」) ─────────────────────────────
	// 예외 파일은 그 파일이 허용받는 검사만 끈다 — 나머지 계약 검사는 그대로 둔다.
	{
		files: ['**/*.{ts,js,mjs,svelte}'],
		rules: {
			// key 없는 목록은 중복·순서 오류로 목록 블록 전체가 깨진다.
			'svelte/require-each-key': 'error',
			'no-restricted-syntax': ['error', ...LITERAL_QUERY_KEY, ...IMPORT_META_ENV, ...PROCESS_ENV],
			'no-restricted-globals': ['error', { name: 'localStorage', message: LOCAL_STORAGE_MESSAGE }],
			'no-restricted-properties': [
				'error',
				...['window', 'globalThis', 'self'].map((object) => ({
					object,
					property: 'localStorage',
					message: LOCAL_STORAGE_MESSAGE
				}))
			],
			'no-restricted-imports': [
				'error',
				{ paths: [DAYJS_PATH], patterns: [DAYJS_SUBPATH, SVELTEKIT_ENV] }
			]
		}
	},
	{
		// 키 팩토리 자신은 리터럴 키를 만든다.
		files: ['src/lib/query/keys.ts'],
		rules: { 'no-restricted-syntax': ['error', ...IMPORT_META_ENV, ...PROCESS_ENV] }
	},
	{
		// dayjs 초기화는 날짜 모듈 한 곳에서만 한다.
		files: ['src/lib/date/index.ts'],
		rules: { 'no-restricted-imports': ['error', { patterns: [SVELTEKIT_ENV] }] }
	},
	{
		// Playwright 의 CI 판정만 process.env 를 읽는다.
		files: ['playwright.config.ts'],
		rules: { 'no-restricted-syntax': ['error', ...LITERAL_QUERY_KEY, ...IMPORT_META_ENV] }
	},
	{
		// shadcn-svelte CLI 가 만들고 갱신하는 벤더 코드 — 엄격 타입 규칙과 resolve() 규칙을 적용하지 않는다.
		files: ['src/lib/components/ui/**'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'svelte/no-navigation-without-resolve': 'off'
		}
	}
);
