<script lang="ts">
	import AppShell from '../../../src/lib/components/app/AppShell.svelte';
	import ProfileScreen from '../../../src/lib/components/screens/ProfileScreen.svelte';
	import type { SessionState } from '../../../src/lib/auth/session.svelte.ts';

	let { session }: { session: SessionState } = $props();
</script>

<!-- 실제 보호 레이아웃(상단 바가 me 를 구독) 안의 프로필 화면 — FE-QRY-04 -->
<AppShell appName="App" {session} pathname="/profile" onLogout={() => undefined}>
	<ProfileScreen />
</AppShell>
