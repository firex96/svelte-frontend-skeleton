<script lang="ts">
	import AppShell from '../../../src/lib/components/app/AppShell.svelte';
	import Can from '../../../src/lib/components/app/Can.svelte';
	import type { SessionState } from '../../../src/lib/auth/session.svelte.ts';

	let { session }: { session: SessionState } = $props();
</script>

<AppShell appName="App" {session} pathname="/" onLogout={() => undefined}>
	<Can group="ADMIN"><p data-testid="admin-only">관리자에게만 보이는 영역입니다.</p></Can>
</AppShell>
