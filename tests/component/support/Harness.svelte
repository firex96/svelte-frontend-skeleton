<script lang="ts">
	import '../../../src/routes/layout.css';
	import { QueryClientProvider, type QueryClient } from '@tanstack/svelte-query';
	import type { Component } from 'svelte';
	import { setAppContext, type AppContext } from '../../../src/lib/app/context.ts';

	/** 화면 하나를 가짜 앱 컨텍스트와 테스트마다 새 QueryClient 안에서 렌더한다. */
	let {
		screen,
		props = {},
		context,
		queryClient
	}: {
		screen: Component<Record<string, unknown>>;
		props?: Record<string, unknown>;
		context: AppContext;
		queryClient: QueryClient;
	} = $props();

	// 컨텍스트는 마운트 때 한 번 넣는다(테스트 동안 바뀌지 않는다).
	// svelte-ignore state_referenced_locally
	setAppContext(context);
	const Screen = $derived(screen);
</script>

<QueryClientProvider client={queryClient}>
	<Screen {...props} />
</QueryClientProvider>
