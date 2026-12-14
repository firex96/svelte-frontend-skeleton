<script lang="ts">
	import { orDash } from '../../app/format.ts';
	import { positiveId } from '../../app/params.ts';
	import { getAppContext } from '../../app/context.ts';
	import { useMe } from '../../query/hooks/index.ts';
	import Can from '../app/Can.svelte';
	import QueryState from '../app/QueryState.svelte';
	import * as Alert from '../ui/alert/index.ts';
	import { Badge } from '../ui/badge/index.ts';
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';
	import { Input } from '../ui/input/index.ts';

	/** 내 정보 — GET /users/me. 권한별 표시는 <Can> 으로만 한다. */
	const app = getAppContext();
	const me = useMe();
	let productId = $state('');

	function openProduct(event: SubmitEvent) {
		event.preventDefault();
		const id = positiveId(productId);
		if (id !== null) void app.navigate(`/products/${id}`);
	}
</script>

<Card.Root>
	<Card.Header><Card.Title>내 정보</Card.Title></Card.Header>
	<Card.Content>
		<QueryState pending={me.isPending} error={me.error} onRetry={() => void me.refetch()}>
			{#if me.data}
				<dl class="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
					<dt class="text-muted-foreground">로그인 ID</dt>
					<dd>{me.data.loginId}</dd>
					<dt class="text-muted-foreground">이름</dt>
					<dd>{orDash(me.data.name)}</dd>
					<dt class="text-muted-foreground">닉네임</dt>
					<dd data-testid="me-nickname">{orDash(me.data.nickname)}</dd>
					<dt class="text-muted-foreground">이메일</dt>
					<dd>{orDash(me.data.email)}</dd>
					<dt class="text-muted-foreground">그룹</dt>
					<dd class="flex gap-1">
						{#each me.data.groups as group (group)}<Badge variant="outline">{group}</Badge>{/each}
					</dd>
				</dl>
				<Can group="ADMIN">
					<Alert.Root class="mt-4">
						<Alert.Description>관리자에게만 보이는 영역입니다.</Alert.Description>
					</Alert.Root>
				</Can>
			{/if}
		</QueryState>
	</Card.Content>
</Card.Root>

<Card.Root>
	<Card.Header><Card.Title>상품 조회</Card.Title></Card.Header>
	<Card.Content>
		<form class="flex gap-2" onsubmit={openProduct}>
			<Input
				class="max-w-40"
				placeholder="상품 번호"
				inputmode="numeric"
				bind:value={productId}
				aria-label="상품 번호"
			/>
			<Button type="submit">이동</Button>
		</form>
	</Card.Content>
</Card.Root>
