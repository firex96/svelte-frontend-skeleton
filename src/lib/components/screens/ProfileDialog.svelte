<script lang="ts">
	import { untrack } from 'svelte';
	import { defaults, superForm } from 'sveltekit-superforms';
	import { zod as zod4 } from 'sveltekit-superforms/adapters/zod4';
	import { defaultMessage } from '../../api/api-error.ts';
	import { profileSchema, type ProfileForm } from '../../forms/schemas.ts';
	import { applyServerError } from '../../forms/server-errors.ts';
	import { useUpdateProfile } from '../../query/hooks/index.ts';
	import type { UserProfile } from '../../query/hooks/types.ts';
	import FormField from '../app/FormField.svelte';
	import * as Alert from '../ui/alert/index.ts';
	import { Button } from '../ui/button/index.ts';
	import * as Dialog from '../ui/dialog/index.ts';
	import { Input } from '../ui/input/index.ts';

	/**
	 * 프로필 수정 모달 — 열릴 때 서버 값으로 시드한다(닫을 때 리셋에 의존하지 않는다).
	 * 세 필드를 항상 보낸다. 백엔드는 null 을 "바꾸지 않음" 으로 보므로 비운 값은 빈 문자열로 보낸다.
	 */
	let { open = $bindable(false), profile }: { open?: boolean; profile: UserProfile } = $props();

	const update = useUpdateProfile();
	let opened = 0;
	let serverError = $state<string | null>(null);

	const seed = (value: UserProfile): ProfileForm => ({
		name: value.name ?? '',
		nickname: value.nickname ?? '',
		phone: value.phone ?? ''
	});

	// 초기값은 비워 두고, 열릴 때 서버 값으로 시드한다(아래 $effect).
	const { form, errors, enhance, submitting, reset } = superForm(defaults(zod4(profileSchema)), {
		SPA: true,
		// CSR 전용 앱은 page.form 을 쓰지 않는다 — 결과를 SvelteKit 페이지 상태에 반영하지 않는다.
		applyAction: false,
		invalidateAll: false,
		validators: zod4(profileSchema),
		resetForm: false,
		async onUpdate({ form: submitted, cancel }) {
			const epoch = opened;
			serverError = null;
			if (!submitted.valid) return;
			try {
				await update.mutateAsync(submitted.data);
				if (epoch !== opened) return cancel();
				open = false;
			} catch (error) {
				if (epoch !== opened) return cancel();
				serverError = applyServerError(
					submitted,
					error,
					['name', 'nickname', 'phone'],
					defaultMessage(500)
				);
			}
		}
	});

	// 닫힘 → 열림 전환에서만 시드한다 — 직전에 입력하다 닫은 값이 남지 않고,
	// 열려 있는 동안 서버 값이 다시 조회돼도 작성 중인 입력을 덮어쓰지 않는다.
	let wasOpen = false;
	$effect(() => {
		const isOpen = open;
		if (isOpen && !wasOpen) {
			opened++;
			untrack(() => {
				serverError = null;
				reset({ data: seed(profile), newState: seed(profile) });
			});
		}
		wasOpen = isOpen;
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header><Dialog.Title>프로필 수정</Dialog.Title></Dialog.Header>
		{#if serverError}
			<Alert.Root variant="destructive" role="alert">
				<Alert.Description>{serverError}</Alert.Description>
			</Alert.Root>
		{/if}
		<form method="POST" use:enhance class="flex flex-col gap-4" novalidate>
			<FormField id="profile-name" label="이름" error={$errors.name}>
				<Input
					id="profile-name"
					name="name"
					bind:value={$form.name}
					aria-invalid={$errors.name ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<FormField id="profile-nickname" label="닉네임" error={$errors.nickname}>
				<Input
					id="profile-nickname"
					name="nickname"
					bind:value={$form.nickname}
					aria-invalid={$errors.nickname ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<FormField id="profile-phone" label="전화번호" error={$errors.phone}>
				<Input
					id="profile-phone"
					name="phone"
					bind:value={$form.phone}
					aria-invalid={$errors.phone ? 'true' : undefined}
					disabled={$submitting}
				/>
			</FormField>
			<Dialog.Footer>
				<Button
					type="button"
					variant="outline"
					disabled={$submitting}
					onclick={() => (open = false)}
				>
					취소
				</Button>
				<Button type="submit" disabled={$submitting}>{$submitting ? '저장 중…' : '저장'}</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
