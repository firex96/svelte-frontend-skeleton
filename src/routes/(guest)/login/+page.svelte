<script lang="ts">
	import { page } from '$app/state';
	import { appConfig } from '#lib/config/app-config.ts';
	import LoginScreen from '#lib/components/screens/LoginScreen.svelte';
</script>

<LoginScreen appName={appConfig.app.name} url={page.url} />
