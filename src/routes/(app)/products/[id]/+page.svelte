<script lang="ts">
	import { positiveId } from '#lib/app/params.ts';
	import ProductScreen from '#lib/components/screens/ProductScreen.svelte';
	import StatusMessage from '#lib/components/app/StatusMessage.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const id = $derived(positiveId(params.id));
</script>

{#if id !== null}
	<ProductScreen {id} />
{:else}
	<StatusMessage kind="not-found" />
{/if}
