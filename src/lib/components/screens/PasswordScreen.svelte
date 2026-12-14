<script lang="ts">
	import { defaults, superForm } from 'sveltekit-superforms';
	import { zod as zod4 } from 'sveltekit-superforms/adapters/zod4';
	import { ApiError, defaultMessage } from '../../api/api-error.ts';
	import { getAppContext } from '../../app/context.ts';
	import { passwordSchema } from '../../forms/schemas.ts';
	import { applyServerError } from '../../forms/server-errors.ts';
	import { useChangePassword } from '../../query/hooks/index.ts';
	import FormField from '../app/FormField.svelte';
	import * as Alert from '../ui/alert/index.ts';
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';
	import { Input } from '../ui/input/index.ts';

	/**
	 * 비밀번호 변경 — 성공하면 서버가 모든 세션을 폐기하므로 세션을 정리하고 로그인 화면으로 간다.
	 * 변경 401 뒤 동일 토큰의 사용자 확인이 성공하면 현재 비밀번호만 비운다.
	 */
	const app = getAppContext();
	const change = useChangePassword();
	let serverError = $state<string | null>(null);

	const { form, errors, enhance, submitting } = superForm(defaults(zod4(passwordSchema)), {
		SPA: true,
		// CSR 전용 앱은 page.form 을 쓰지 않는다 — 결과를 SvelteKit 페이지 상태에 반영하지 않는다.
		applyAction: false,
		invalidateAll: false,
		validators: zod4(passwordSchema),
		resetForm: false,
		async onUpdate({ form: submitted }) {
			serverError = null;
			if (!submitted.valid) return;
			try {
				await change.mutateAsync({
					currentPassword: submitted.data.currentPassword,
					newPassword: submitted.data.newPassword
				});
			} catch (error) {
				if (error instanceof ApiError && error.status === 401) submitted.data.currentPassword = '';
				serverError = applyServerError(
					submitted,
					error,
					['currentPassword', 'newPassword'],
					defaultMessage(500)
				);
				return;
			}
			// 서버가 모든 세션을 폐기했다 — 정리(던지지 않음) 후 안내와 함께 로그인 화면으로 간다.
			app.endSession();
			await app.navigate('/login?reason=password-changed', { replace: true });
		}
	});
</script>

<Card.Root class="max-w-md">
	<Card.Header><Card.Title>비밀번호 변경</Card.Title></Card.Header>
	<Card.Content class="flex flex-col gap-4">
		{#if serverError}
			<Alert.Root variant="destructive" role="alert">
				<Alert.Description>{serverError}</Alert.Description>
			</Alert.Root>
		{/if}
		<form method="POST" use:enhance class="flex flex-col gap-4" novalidate>
			<FormField id="currentPassword" label="현재 비밀번호" error={$errors.currentPassword}>
				<Input
					id="currentPassword"
					name="currentPassword"
					type="password"
					autocomplete="current-password"
					bind:value={$form.currentPassword}
					aria-invalid={$errors.currentPassword ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<FormField id="newPassword" label="새 비밀번호" error={$errors.newPassword} hint="8~100자">
				<Input
					id="newPassword"
					name="newPassword"
					type="password"
					autocomplete="new-password"
					bind:value={$form.newPassword}
					aria-invalid={$errors.newPassword ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<FormField
				id="newPasswordConfirm"
				label="새 비밀번호 확인"
				error={$errors.newPasswordConfirm}
			>
				<Input
					id="newPasswordConfirm"
					name="newPasswordConfirm"
					type="password"
					autocomplete="new-password"
					bind:value={$form.newPasswordConfirm}
					aria-invalid={$errors.newPasswordConfirm ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<Button type="submit" class="self-end" disabled={$submitting}>
				{$submitting ? '변경 중…' : '변경'}
			</Button>
		</form>
	</Card.Content>
</Card.Root>
