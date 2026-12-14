<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
</script>

<!-- 라우트 표의 requiredGroups = ADMIN. USER 가 주소로 들어오면 가드가 /forbidden 으로 보낸다. -->
<Card.Root>
	<Card.Header><Card.Title>관리자 예시</Card.Title></Card.Header>
	<Card.Content class="text-sm text-muted-foreground">
		ADMIN 그룹만 볼 수 있는 화면입니다.
	</Card.Content>
</Card.Root>
