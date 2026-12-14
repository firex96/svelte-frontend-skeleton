<script lang="ts">
	import SessionGate from '../../../src/lib/components/app/SessionGate.svelte';
	import type { SessionState } from '../../../src/lib/auth/session.svelte.ts';

	let {
		session,
		url,
		navigate
	}: {
		session: SessionState;
		url: { pathname: string; search: string; origin: string };
		navigate: (to: string) => void;
	} = $props();
</script>

<SessionGate {session} {url} {navigate}>
	<p data-testid="protected-content">보호 화면 내용</p>
</SessionGate>
