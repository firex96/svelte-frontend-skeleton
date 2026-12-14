<script lang="ts">
	import './layout.css';
	import { QueryClientProvider } from '@tanstack/svelte-query';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { setAppContext } from '#lib/app/context.ts';
	import { navigateTo } from '#lib/app/navigation.ts';
	import { currentPathWithSearch, getRuntime } from '#lib/app/runtime.ts';
	import { session } from '#lib/auth/session.svelte.ts';
	import SessionGate from '#lib/components/app/SessionGate.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const runtime = getRuntime();
	const replaceTo = (to: string) => navigateTo(to, { replace: true });

	// SvelteKit 은 뒤로·앞으로 가기(popstate) 중 가드의 redirect 를 화면에만 반영하고 주소 표시줄은 그대로 둔다.
	// 주소를 실제로 그린 경로로 맞춘다(로그아웃 뒤 뒤로 가기 → 로그인 화면이면 주소도 /login).
	afterNavigate(({ type, to }) => {
		if (type !== 'popstate' || !to) return;
		const shown = to.url.pathname + to.url.search;
		if (shown !== currentPathWithSearch()) void replaceTo(shown);
	});

	setAppContext({
		api: runtime.api,
		session,
		signIn: runtime.signIn,
		logout: runtime.logout,
		endSession: runtime.endSession,
		navigate: navigateTo
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<QueryClientProvider client={runtime.queryClient}>
	{#if page.route.id === null}{@render children()}{:else}<SessionGate
			{session}
			url={page.url}
			navigate={(to: string) => void replaceTo(to)}
		>
			{@render children()}
		</SessionGate>{/if}
</QueryClientProvider>
