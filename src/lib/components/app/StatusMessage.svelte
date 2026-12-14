<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Alert from '../ui/alert/index.ts';
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';

	type Kind = 'not-found' | 'forbidden' | 'error';

	let { kind }: { kind: Kind } = $props();

	const MESSAGES: Record<Kind, string> = {
		'not-found': '페이지를 찾을 수 없습니다',
		forbidden: '권한이 없습니다',
		error: '오류가 발생했습니다'
	};
</script>

<Card.Root class="mx-auto mt-16 w-full max-w-md">
	<Card.Content class="flex flex-col items-start gap-4">
		<Alert.Root role="alert">
			<Alert.Description>{MESSAGES[kind]}</Alert.Description>
		</Alert.Root>
		<Button href={resolve('/(app)')} variant="outline">홈으로</Button>
	</Card.Content>
</Card.Root>
