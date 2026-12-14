<script lang="ts">
	import { page } from '$app/state';
	import { getAppContext } from '#lib/app/context.ts';
	import AppShell from '#lib/components/app/AppShell.svelte';
	import { appConfig } from '#lib/config/app-config.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const app = getAppContext();
</script>

<AppShell
	appName={appConfig.app.name}
	session={app.session}
	pathname={page.url.pathname}
	onLogout={() => void app.logout()}
>
	{@render children()}
</AppShell>
