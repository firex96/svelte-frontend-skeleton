<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ApiError, defaultMessage } from '../../api/api-error.ts';
	import * as Alert from '../ui/alert/index.ts';
	import { Button } from '../ui/button/index.ts';
	import { Skeleton } from '../ui/skeleton/index.ts';

	/**
	 * 쿼리 상태 표시(디자인 시스템 3-1) — 로딩 · 찾을 수 없음 · 권한 없음 · 오류 · 빈 결과를 한 곳에서 그린다.
	 * 403 은 이동하지 않고 이 영역에만 표시한다.
	 */
	let {
		pending,
		error,
		empty = false,
		emptyText = '결과가 없습니다',
		onRetry,
		children
	}: {
		pending: boolean;
		error: unknown;
		empty?: boolean;
		emptyText?: string;
		onRetry: () => void;
		children: Snippet;
	} = $props();

	const status = $derived(error instanceof ApiError ? error.status : error ? -1 : null);
</script>

{#if pending}
	<div class="space-y-3" aria-busy="true" data-testid="query-loading">
		<Skeleton class="h-4 w-full" />
		<Skeleton class="h-4 w-full" />
		<Skeleton class="h-4 w-2/3" />
	</div>
{:else if status === 404}
	<Alert.Root><Alert.Title>{defaultMessage(404)}</Alert.Title></Alert.Root>
{:else if status === 403}
	<Alert.Root><Alert.Title>{defaultMessage(403)}</Alert.Title></Alert.Root>
{:else if status !== null}
	<Alert.Root variant="destructive" class="flex items-center justify-between gap-4">
		<Alert.Title>
			{error instanceof ApiError ? error.message : defaultMessage(500)}
		</Alert.Title>
		<Button variant="outline" onclick={onRetry}>다시 시도</Button>
	</Alert.Root>
{:else if empty}
	<p class="rounded-md bg-muted px-4 py-8 text-center text-sm text-muted-foreground">{emptyText}</p>
{:else}
	{@render children()}
{/if}
