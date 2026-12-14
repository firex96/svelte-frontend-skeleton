<script lang="ts">
	import ProductScreen from '../../../src/lib/components/screens/ProductScreen.svelte';

	// 상위 상태(라우트 파라미터 자리)가 바뀌는 상황 — FE-QRY-03
	let id = $state(1);
</script>

<button type="button" onclick={() => (id = 2)}>다음 상품</button>
<ProductScreen {id} />
