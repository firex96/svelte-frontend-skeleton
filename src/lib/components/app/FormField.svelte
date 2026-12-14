<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Label } from '../ui/label/index.ts';

	/** 라벨 + 입력 + 필드 오류(디자인 시스템 3-2). 오류가 있으면 입력 아래에 보인다. */
	let {
		id,
		label,
		error,
		hint,
		children
	}: { id: string; label: string; error?: string | string[]; hint?: string; children: Snippet } =
		$props();

	const message = $derived(Array.isArray(error) ? error[0] : error);
</script>

<div class="flex flex-col gap-1.5">
	<Label for={id}>{label}</Label>
	{@render children()}
	{#if message}
		<p class="text-sm text-destructive" id={`${id}-error`}>{message}</p>
	{:else if hint}
		<p class="text-xs text-muted-foreground">{hint}</p>
	{/if}
</div>
