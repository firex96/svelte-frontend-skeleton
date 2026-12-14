import { redirect } from '@sveltejs/kit';
import { getRuntime } from '#lib/app/runtime.ts';
import { guardDestination } from '#lib/auth/guard.ts';
import { session } from '#lib/auth/session.svelte.ts';
import type { LayoutLoad } from './$types';

// CSR 전용 SPA — 서버 렌더링과 사전 렌더링을 하지 않는다.
export const ssr = false;
export const prerender = false;

/**
 * 라우트 가드 — 모든 이동마다 다시 실행되도록 맨 앞에서 url 을 읽는다.
 * SvelteKit 은 load 가 실제로 읽은 값만 의존으로 기록하므로, 복원 중 분기에서 url 을 읽기 전에 반환하면 그 뒤 이동에서 가드가 돌지 않는다.
 * 세션 복원 중이면 이동을 허용하고 복원만 시작한다(로딩과 복원 후 판정은 SessionGate 가 맡는다).
 */
export const load: LayoutLoad = ({ url, route }) => {
	const target = { pathname: url.pathname, search: url.search, origin: url.origin };
	if (!route.id) return {};
	if (session.status !== 'ready') {
		void getRuntime().restore();
		return {};
	}
	const destination = guardDestination(session.snapshot(), target);
	if (destination) redirect(307, destination);
	return {};
};
