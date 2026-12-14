import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ConfigEnv, Plugin } from 'vite';
import { parseProfile, type AppConfig } from '../src/lib/config/profile-schema.ts';

const PROFILES = ['local', 'dev', 'staging', 'prod'] as const;
type Profile = (typeof PROFILES)[number];

const VIRTUAL_ID = 'virtual:app-config';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Vite 명령·모드 → 프로파일.
 * Vite 는 `--mode local` 을 금지하므로 local 빌드는 모드 `localbuild` 로 받는다.
 * 프리뷰는 빌드된 산출물을 서빙하므로 프로파일을 읽지 않는다(null).
 */
export function resolveProfile(
	env: Pick<ConfigEnv, 'command' | 'mode' | 'isPreview'>
): Profile | null | 'unset' {
	if (env.isPreview) return null;
	if (env.command === 'serve') return 'local'; // 개발 서버와 Vitest(모드 test)
	if (env.mode === 'localbuild') return 'local';
	if ((PROFILES as readonly string[]).includes(env.mode)) return env.mode as Profile;
	return 'unset';
}

export const PROFILE_REQUIRED = '프로파일을 지정하세요: pnpm build:<local|dev|staging|prod>';

export function loadProfile(root: string, profile: Profile): AppConfig {
	return parseProfile(
		readFileSync(resolve(root, 'config', `application-${profile}.yml`), 'utf8'),
		profile === 'local'
	);
}

/** 프로파일 YAML 하나를 읽어 검증하고 `virtual:app-config` 로 내보낸다. */
export function appConfigPlugin(): Plugin {
	let profile: Profile | null | 'unset' = null;
	let config: AppConfig | null = null;
	return {
		name: 'skeleton-app-config',
		enforce: 'pre',
		config(_userConfig, env) {
			profile = resolveProfile(env);
		},
		configResolved(resolved) {
			if (profile && profile !== 'unset') config = loadProfile(resolved.root, profile);
		},
		// 프로파일 없는 빌드는 실제 빌드가 시작될 때 실패시킨다.
		// config 훅에서 실패시키면 같은 설정을 읽는 svelte-kit sync·svelte-check 까지 막힌다.
		buildStart() {
			if (profile === 'unset') throw new Error(PROFILE_REQUIRED);
		},
		resolveId(id) {
			return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
		},
		load(id) {
			if (id !== RESOLVED_ID) return undefined;
			if (!config) throw new Error('프로파일이 로드되지 않았다');
			return `export default ${JSON.stringify(config)};`;
		}
	};
}
