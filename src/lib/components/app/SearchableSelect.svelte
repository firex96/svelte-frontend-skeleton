<script lang="ts" module>
	export type SelectItem = { id: number; label: string };

	/** 결과를 이보다 많이 렌더하지 않는다(대량 목록 프리즈 방지). */
	export const MAX_RESULTS = 50;
</script>

<script lang="ts">
	import * as Command from '../ui/command/index.ts';
	import * as Popover from '../ui/popover/index.ts';
	import { Button } from '../ui/button/index.ts';

	/**
	 * 검색으로 고르는 목록(디자인 시스템 3-4).
	 * 검색어가 없으면 항목을 하나도 렌더하지 않고, 결과는 MAX_RESULTS 개까지만 렌더한다.
	 */
	let {
		items,
		selectedId,
		placeholder = '검색',
		triggerLabel = '찾기',
		onSelect,
		open = $bindable(false)
	}: {
		items: SelectItem[];
		selectedId: number | null;
		placeholder?: string;
		triggerLabel?: string;
		onSelect: (id: number) => void;
		open?: boolean;
	} = $props();

	let query = $state('');

	// 열 때 검색어를 비운다 — 직전 검색 결과가 남지 않는다.
	let wasOpen = false;
	$effect(() => {
		if (open && !wasOpen) query = '';
		wasOpen = open;
	});

	// 소문자 키는 items 가 바뀔 때만 만든다. 검색은 상한보다 하나 더 모으면 멈춘다(더 있는지만 알면 된다).
	const indexed = $derived(items.map((item) => ({ item, key: item.label.toLowerCase() })));
	const matches = $derived.by(() => {
		const term = query.trim().toLowerCase();
		const found: SelectItem[] = [];
		if (!term) return found;
		for (const { item, key } of indexed) {
			if (key.includes(term)) found.push(item);
			if (found.length > MAX_RESULTS) break;
		}
		return found;
	});
	const shown = $derived(matches.slice(0, MAX_RESULTS));
	const selected = $derived(items.find((item) => item.id === selectedId) ?? null);
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline" class="w-72 justify-between" aria-label={triggerLabel}>
				<span class="truncate">{selected?.label ?? triggerLabel}</span>
				<span aria-hidden="true" class="shrink-0 text-muted-foreground">⌄</span>
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-72 p-0">
		<Command.Root shouldFilter={false}>
			<Command.Input {placeholder} bind:value={query} />
			<Command.List>
				{#if !query.trim()}
					<p class="px-3 py-6 text-center text-sm text-muted-foreground">검색어를 입력하세요</p>
				{:else if matches.length === 0}
					<Command.Empty>결과가 없습니다</Command.Empty>
				{:else}
					{#if matches.length > MAX_RESULTS}
						<p class="px-3 py-2 text-xs text-muted-foreground">
							결과가 많습니다. 검색어를 더 입력하세요
						</p>
					{/if}
					{#each shown as item (item.id)}
						<Command.Item
							value={String(item.id)}
							onSelect={() => {
								onSelect(item.id);
								open = false;
							}}
						>
							{item.label}
						</Command.Item>
					{/each}
				{/if}
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>
