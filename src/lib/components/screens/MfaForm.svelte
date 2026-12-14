<script lang="ts">
	import type { Challenge } from '../../auth/sign-in.ts';
	import { mfaSchema, type MfaFields } from '../../forms/schemas.ts';
	import { applyServerError } from '../../forms/server-errors.ts';
	import { Button } from '../ui/button/index.ts';
	import { Input } from '../ui/input/index.ts';
	import FormField from '../app/FormField.svelte';

	import { defaults, superForm } from 'sveltekit-superforms';
	import { zod as zod4 } from 'sveltekit-superforms/adapters/zod4';
	import { untrack } from 'svelte';
	let {
		methods,
		confirm,
		cancel
	}: {
		methods: Challenge['methods'];
		confirm: (fields: MfaFields) => Promise<void>;
		cancel: () => void;
	} = $props();
	let message = $state<string | null>(null);
	const { form, errors, enhance, submitting } = superForm(defaults(zod4(mfaSchema)), {
		SPA: true,
		applyAction: false,
		invalidateAll: false,
		resetForm: false,
		multipleSubmits: 'prevent',
		validators: zod4(mfaSchema),
		async onUpdate({ form: submitted }) {
			message = null;
			if (!submitted.valid) return;
			try {
				await confirm(submitted.data);
			} catch (error) {
				submitted.data.code = '';
				message = applyServerError(submitted, error, ['method', 'code'], '인증하지 못했습니다');
			}
		}
	});
	$form.method = untrack(() => methods[0]);
</script>

<form class="flex flex-col gap-4" method="POST" use:enhance novalidate>
	{#if message}<p role="alert">{message}</p>{/if}
	<FormField id="method" label="인증 방법" error={$errors.method}>
		<select
			id="method"
			name="method"
			bind:value={$form.method}
			disabled={$submitting}
			class="rounded-md border p-2"
		>
			{#each methods as item (item)}<option value={item}>
					{item === 'totp' ? '인증 앱' : '복구 코드'}
				</option>{/each}
		</select>
	</FormField>
	<FormField id="code" label="인증 코드" error={$errors.code}>
		<Input
			id="code"
			name="code"
			bind:value={$form.code}
			disabled={$submitting}
			aria-invalid={$errors.code ? 'true' : undefined}
			autocomplete="one-time-code"
		/>
	</FormField>
	<Button type="submit" disabled={$submitting}>확인</Button>
	<Button type="button" variant="outline" onclick={cancel}>다시 로그인</Button>
</form>
