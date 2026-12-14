<script lang="ts">
	import { displayApiDateTime, orDash } from '../../app/format.ts';
	import { useSessions } from '../../query/hooks/index.ts';
	import QueryState from '../app/QueryState.svelte';
	import SearchableSelect from '../app/SearchableSelect.svelte';
	import { Badge } from '../ui/badge/index.ts';
	import * as Card from '../ui/card/index.ts';
	import * as Table from '../ui/table/index.ts';

	/** 내 세션 목록 — 행 key 는 서버 행 식별자 id 다(sessionId 는 유일성이 문서화되지 않았다). */
	const sessions = useSessions();
	let selectedId = $state<number | null>(null);

	const items = $derived(
		(sessions.data ?? []).map((row) => ({
			id: row.id,
			label: `${orDash(row.deviceType)} · ${orDash(row.deviceInfo)} — ${orDash(row.ipAddress)}`
		}))
	);
</script>

<Card.Root>
	<Card.Header class="flex flex-row items-center justify-between">
		<Card.Title>내 세션</Card.Title>
		<SearchableSelect
			{items}
			{selectedId}
			placeholder="기기 또는 IP 검색"
			triggerLabel="세션 찾기"
			onSelect={(id: number) => (selectedId = id)}
		/>
	</Card.Header>
	<Card.Content>
		<QueryState
			pending={sessions.isPending}
			error={sessions.error}
			empty={sessions.data?.length === 0}
			emptyText="활성 세션이 없습니다"
			onRetry={() => void sessions.refetch()}
		>
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head>기기</Table.Head>
						<Table.Head>IP</Table.Head>
						<Table.Head>마지막 활동</Table.Head>
						<Table.Head>로그인</Table.Head>
						<Table.Head></Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each sessions.data ?? [] as row (row.id)}
						<Table.Row
							data-testid="session-row"
							data-selected={row.id === selectedId ? 'true' : undefined}
							class={row.id === selectedId ? 'bg-muted font-medium' : ''}
						>
							<Table.Cell>{orDash(row.deviceType)} · {orDash(row.deviceInfo)}</Table.Cell>
							<Table.Cell>{orDash(row.ipAddress)}</Table.Cell>
							<Table.Cell>{displayApiDateTime(row.lastActivityAt)}</Table.Cell>
							<Table.Cell>{displayApiDateTime(row.createdAt)}</Table.Cell>
							<Table.Cell>
								{#if row.isCurrentSession}<Badge variant="outline">현재 세션</Badge>{/if}
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</QueryState>
	</Card.Content>
</Card.Root>
