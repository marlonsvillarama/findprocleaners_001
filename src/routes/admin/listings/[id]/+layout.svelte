<script>
	import { page } from '$app/state';
	let { children } = $props();
</script>

<!-- Previous and Next reuse this route: a fresh page per business, so no drawer, modal or inline edit carries over. -->
{#key page.params.id}
	{@render children()}
{/key}
