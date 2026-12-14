<script lang="ts">
	import type { Snippet } from 'svelte';
	import { guardDestination } from '../../auth/guard.ts';
	import type { SessionState } from '../../auth/session.svelte.ts';
	import { Skeleton } from '../ui/skeleton/index.ts';

	/**
	 * 세션 게이트 — 복원 중에는 전체 로딩만 그리고 하위 화면을 렌더하지 않는다.
	 * 복원이 끝난 직후 한 번, 현재 경로가 허용이 아니면 실제 목적지로 교체 이동한다.
	 * 그 뒤의 이동은 라우트 가드와 각 화면(로그인·로그아웃·세션 만료)이 맡고, 게이트는 판정이 허용이 아닌 동안 화면을 숨기기만 한다.
	 */
	let {
		session,
		url,
		navigate,
		children
	}: {
		session: SessionState;
		url: { pathname: string; search: string; origin: string };
		navigate: (to: string) => void;
		children: Snippet;
	} = $props();

	const destination = $derived(
		session.status === 'ready' ? guardDestination(session.snapshot(), url) : null
	);
	const allowed = $derived(session.status === 'ready' && destination === null);

	let handledRestore = false;
	$effect(() => {
		if (session.status !== 'ready' || handledRestore) return;
		handledRestore = true;
		if (destination) navigate(destination);
	});
</script>

{#if allowed}
	{@render children()}
{:else}
	<div class="flex min-h-screen items-center justify-center" data-testid="session-loading">
		<div class="w-48 space-y-2">
			<span class="sr-only">불러오는 중</span>
			<Skeleton class="h-4 w-full" />
			<Skeleton class="h-4 w-full" />
			<Skeleton class="h-4 w-2/3" />
		</div>
	</div>
{/if}
