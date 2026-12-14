<script lang="ts">
	import { Button } from '../ui/button/index.ts';
	import * as Card from '../ui/card/index.ts';
	import * as Dialog from '../ui/dialog/index.ts';

	/** 중첩 모달 예시 — Esc·바깥 클릭은 가장 위 모달만 닫고, 닫히면 연 버튼으로 포커스가 돌아간다. */
	let outerOpen = $state(false);
	let innerOpen = $state(false);
</script>

<Card.Root>
	<Card.Content>
		<Dialog.Root bind:open={outerOpen}>
			<Dialog.Trigger>
				{#snippet child({ props })}<Button {...props}>바깥 모달 열기</Button>{/snippet}
			</Dialog.Trigger>
			<Dialog.Content class="sm:max-w-md">
				<Dialog.Header>
					<Dialog.Title>바깥 모달</Dialog.Title>
					<Dialog.Description>여기서 안쪽 모달을 연다.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Button variant="outline" onclick={() => (outerOpen = false)}>닫기</Button>
					<Dialog.Root bind:open={innerOpen}>
						<Dialog.Trigger>
							{#snippet child({ props })}<Button {...props}>안쪽 모달 열기</Button>{/snippet}
						</Dialog.Trigger>
						<Dialog.Content class="sm:max-w-xs">
							<Dialog.Header>
								<Dialog.Title>안쪽 모달</Dialog.Title>
								<Dialog.Description>Esc 를 누르면 이 모달만 닫힌다.</Dialog.Description>
							</Dialog.Header>
							<Dialog.Footer>
								<Button variant="outline" onclick={() => (innerOpen = false)}>닫기</Button>
							</Dialog.Footer>
						</Dialog.Content>
					</Dialog.Root>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	</Card.Content>
</Card.Root>
