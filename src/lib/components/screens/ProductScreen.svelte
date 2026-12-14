<script lang="ts">
	import { orDash } from '../../app/format.ts';
	import { useProduct } from '../../query/hooks/index.ts';
	import QueryState from '../app/QueryState.svelte';
	import { Badge } from '../ui/badge/index.ts';
	import * as Card from '../ui/card/index.ts';

	/** 상품 상세 — id 가 바뀌면 다시 조회한다(쿼리 훅은 반응형 입력만 받는다). */
	let { id }: { id: number } = $props();

	const product = useProduct(() => id);
</script>

<Card.Root>
	<Card.Header class="flex flex-row items-center justify-between">
		<Card.Title>상품 #{id}</Card.Title>
		{#if product.data}<Badge variant="outline">{product.data.status || '—'}</Badge>{/if}
	</Card.Header>
	<Card.Content>
		<QueryState
			pending={product.isPending}
			error={product.error}
			onRetry={() => void product.refetch()}
		>
			{#if product.data}
				<dl class="grid grid-cols-[120px_1fr] gap-y-2 text-sm" data-testid="product-detail">
					<dt class="text-muted-foreground">상품명</dt>
					<dd>{product.data.name}</dd>
					<dt class="text-muted-foreground">설명</dt>
					<dd>{orDash(product.data.description)}</dd>
					<dt class="text-muted-foreground">가격</dt>
					<dd>{product.data.price ?? '—'}</dd>
					<dt class="text-muted-foreground">카테고리 ID</dt>
					<dd>{product.data.categoryId ?? '—'}</dd>
				</dl>
			{/if}
		</QueryState>
	</Card.Content>
</Card.Root>
