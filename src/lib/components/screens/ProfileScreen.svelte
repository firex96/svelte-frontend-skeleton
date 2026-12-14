<script lang="ts">
	import { displayApiDateTime, orDash } from '../../app/format.ts';
	import { useProfile } from '../../query/hooks/index.ts';
	import QueryState from '../app/QueryState.svelte';
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';
	import ProfileDialog from './ProfileDialog.svelte';

	/** 프로필 — GET /user/profile. 수정은 모달(열 때 시드). */
	const profile = useProfile();
	let editing = $state(false);
</script>

<Card.Root>
	<Card.Header class="flex flex-row items-center justify-between">
		<Card.Title>프로필</Card.Title>
		{#if profile.data}
			<Button variant="outline" onclick={() => (editing = true)}>수정</Button>
		{/if}
	</Card.Header>
	<Card.Content>
		<QueryState
			pending={profile.isPending}
			error={profile.error}
			onRetry={() => void profile.refetch()}
		>
			{#if profile.data}
				<dl class="grid grid-cols-[120px_1fr] gap-y-2 text-sm" data-testid="profile-detail">
					<dt class="text-muted-foreground">이름</dt>
					<dd>{orDash(profile.data.name)}</dd>
					<dt class="text-muted-foreground">닉네임</dt>
					<dd data-testid="profile-nickname">{orDash(profile.data.nickname)}</dd>
					<dt class="text-muted-foreground">전화번호</dt>
					<dd>{orDash(profile.data.phone)}</dd>
					<dt class="text-muted-foreground">가입일</dt>
					<dd>{displayApiDateTime(profile.data.createdAt)}</dd>
				</dl>
			{/if}
		</QueryState>
		{#if profile.data}<ProfileDialog bind:open={editing} profile={profile.data} />{/if}
	</Card.Content>
</Card.Root>
