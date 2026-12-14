<script lang="ts">
	import type { Snippet } from 'svelte';
	import { decideRoute } from '../../auth/decide-route.ts';
	import { routeTable } from '../../auth/routes.ts';
	import type { SessionState } from '../../auth/session.svelte.ts';
	import { useMe } from '../../query/hooks/index.ts';
	import { Button } from '../ui/button/index.ts';
	import { Separator } from '../ui/separator/index.ts';

	/** 보호 레이아웃 — 상단 바(앱 이름·사용자·로그아웃)와 왼쪽 메뉴. 메뉴는 라우트 표에서 접근 가능한 것만 보인다. */
	let {
		appName,
		session,
		pathname,
		onLogout,
		children
	}: {
		appName: string;
		session: SessionState;
		pathname: string;
		onLogout: () => void;
		children: Snippet;
	} = $props();

	// 상단 바 사용자는 me 쿼리를 구독한다 — 프로필 저장의 user.all 무효화로 바로 다시 조회된다.
	const me = useMe();
	const user = $derived(me.data ?? session.user);
	const displayName = $derived(user?.name || user?.loginId || '');

	const menu = $derived(
		routeTable
			.filter((rule) => rule.menu && decideRoute(session.snapshot(), rule) === 'allow')
			.sort((a, b) => (a.menu?.order ?? 0) - (b.menu?.order ?? 0))
	);
</script>

<div class="flex min-h-screen bg-background">
	<aside class="w-56 shrink-0 bg-muted p-4">
		<p class="mb-4 text-sm font-semibold">{appName}</p>
		<nav class="flex flex-col gap-1 text-sm" aria-label="메뉴">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- 라우트 표의 정적 경로(app/navigation.ts 설명) -->
			{#each menu as item (item.pattern)}
				<a
					href={item.pattern}
					class="rounded-md px-3 py-2 {pathname === item.pattern
						? 'bg-background font-medium'
						: ''}"
					aria-current={pathname === item.pattern ? 'page' : undefined}
				>
					{item.menu?.label}
				</a>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
	</aside>
	<div class="flex flex-1 flex-col">
		<header class="flex h-14 items-center justify-end gap-3 px-6">
			<span class="text-sm" data-testid="shell-user">{displayName}</span>
			<Button variant="outline" onclick={onLogout}>로그아웃</Button>
		</header>
		<Separator />
		<main class="flex flex-col gap-6 p-6">{@render children()}</main>
	</div>
</div>
