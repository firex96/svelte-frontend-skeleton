<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { Challenge } from '../../auth/sign-in.ts';
	import { ApiError } from '../../api/api-error.ts';
	import { defaults, superForm } from 'sveltekit-superforms';
	import { zod as zod4 } from 'sveltekit-superforms/adapters/zod4';
	import { getAppContext } from '../../app/context.ts';
	import { returnPathFrom } from '../../auth/guard.ts';
	import MfaForm from './MfaForm.svelte';
	import { loginSchema, type MfaFields } from '../../forms/schemas.ts';
	import { applyServerError } from '../../forms/server-errors.ts';
	import FormField from '../app/FormField.svelte';
	import * as Alert from '../ui/alert/index.ts';
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';
	import { Input } from '../ui/input/index.ts';

	/** 로그인 — 성공하면 토큰을 보관하고 사용자 정보를 채운 뒤 복귀 경로로 간다. */
	let { appName, url }: { appName: string; url: { search: string; origin: string } } = $props();

	const app = getAppContext();
	let serverError = $state<string | null>(null);

	const { form, errors, enhance, submitting } = superForm(defaults(zod4(loginSchema)), {
		SPA: true,
		// CSR 전용 앱은 page.form 을 쓰지 않는다 — 결과를 SvelteKit 페이지 상태에 반영하지 않는다.
		applyAction: false,
		invalidateAll: false,
		validators: zod4(loginSchema),
		resetForm: false,
		async onUpdate({ form: submitted }) {
			serverError = null;
			if (!submitted.valid) return;
			try {
				const next = await app.signIn(
					{ loginId: submitted.data.loginId, password: submitted.data.password },
					attempt.signal
				);
				if (next) {
					if (!attempt.signal.aborted) {
						submitted.data.password = '';
						begin(next);
					}
					return;
				}
				// 로그인이 끝나면 세션 게이트가 이 화면을 내린다 — 이동은 화면이 내려간 뒤에도 한다.
				await app.navigate(returnPathFrom(url), { replace: true });
			} catch (error) {
				submitted.data.password = '';
				serverError =
					error instanceof ApiError && error.status === 403
						? '접근이 거부되었습니다'
						: applyServerError(submitted, error, ['loginId', 'password'], '로그인하지 못했습니다');
			}
		}
	});

	const passwordChanged = $derived(
		new URLSearchParams(url.search).get('reason') === 'password-changed'
	);

	let attempt = new AbortController();
	let timer: number | undefined;
	let challenge = $state<Challenge | null>(null);

	function cancel() {
		attempt.abort();
		window.clearTimeout(timer);
	}
	onDestroy(cancel);

	function restart(message: string | null = null) {
		cancel();
		attempt = new AbortController();
		challenge = null;

		serverError = message;
	}
	function begin(next: Challenge) {
		challenge = next;

		timer = window.setTimeout(
			() => restart('인증 시간이 지났습니다. 다시 로그인해 주세요.'),
			Math.max(0, next.deadline - Date.now())
		);
	}
	async function confirmCode(fields: MfaFields) {
		if (!challenge || !challenge.methods.includes(fields.method)) return;
		serverError = null;
		const { signal } = attempt;
		try {
			await app.signIn({ challenge: challenge, ...fields }, signal);
			await app.navigate(returnPathFrom(url), { replace: true });
		} catch (error) {
			if (signal.aborted) return;

			if (error instanceof ApiError) {
				if (error.status === 403) return restart('접근이 거부되었습니다');
				if (error.status === 423)
					return restart('계정이 잠겼습니다. 잠시 후 다시 로그인해 주세요.');
				if (['MFA002', 'AUTH001', 'SESSION_CHANGED', 'STORAGE'].includes(error.code))
					return restart('다시 로그인해 주세요.');
			}
			throw error;
		}
	}
</script>

<div class="flex min-h-screen items-center justify-center bg-muted">
	<Card.Root class="w-96">
		<Card.Header>
			<Card.Title class="text-xl">로그인</Card.Title>
			<Card.Description>{appName}</Card.Description>
		</Card.Header>
		<Card.Content class="flex flex-col gap-4">
			{#if passwordChanged}
				<Alert.Root>
					<Alert.Description>
						비밀번호가 변경되어 모든 기기에서 로그아웃되었습니다. 새 비밀번호로 로그인하세요.
					</Alert.Description>
				</Alert.Root>
			{/if}
			{#if serverError}
				<Alert.Root variant="destructive" role="alert">
					<Alert.Description>{serverError}</Alert.Description>
				</Alert.Root>
			{/if}
			{#if challenge}<MfaForm
					methods={challenge.methods}
					confirm={confirmCode}
					cancel={() => restart()}
				/>{:else}<form method="POST" use:enhance class="flex flex-col gap-4" novalidate>
					<FormField id="loginId" label="로그인 ID" error={$errors.loginId}>
						<Input
							id="loginId"
							name="loginId"
							autocomplete="username"
							bind:value={$form.loginId}
							aria-invalid={$errors.loginId ? 'true' : undefined}
							disabled={$submitting}
						/>
					</FormField>
					<FormField id="password" label="비밀번호" error={$errors.password}>
						<Input
							id="password"
							name="password"
							type="password"
							autocomplete="current-password"
							bind:value={$form.password}
							aria-invalid={$errors.password ? 'true' : undefined}
							disabled={$submitting}
						/>
					</FormField>
					<Button type="submit" class="w-full" disabled={$submitting}>
						{$submitting ? '로그인 중…' : '로그인'}
					</Button>
				</form>{/if}
		</Card.Content>
	</Card.Root>
</div>
