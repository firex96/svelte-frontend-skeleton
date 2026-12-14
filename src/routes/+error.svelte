<script lang="ts">
	import { page } from '$app/state';
	import StatusMessage from '#lib/components/app/StatusMessage.svelte';
</script>

<StatusMessage kind={page.status === 404 ? 'not-found' : 'error'} />
