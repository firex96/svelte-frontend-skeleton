<script lang="ts">
	import type { Snippet } from 'svelte';
	import { usePermission } from '../../auth/permission.ts';

	/** 그 그룹을 가진 사용자에게만 내용을 보인다. 권한 값을 상수로 고정하지 않는다. */
	let { group, children }: { group: string; children: Snippet } = $props();

	const can = usePermission(() => group);
</script>

{#if can()}
	{@render children()}
{/if}
