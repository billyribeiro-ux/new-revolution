<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type Editor from './PostEditor.svelte';

	let props: ComponentProps<typeof Editor> = $props();
</script>

<svelte:boundary>
	{#snippet pending()}
		<div class="editor-loading" role="status">
			<span>Loading post editor...</span>
		</div>
	{/snippet}
	{#snippet failed(error, reset)}
		<div class="editor-load-error" role="alert">
			<p>
				{error instanceof TypeError ? 'Failed to load editor.' : 'The editor encountered an error.'}
			</p>
			<button type="button" class="btn-retry" onclick={reset}>Retry</button>
		</div>
	{/snippet}

	{const PostEditor = $derived((await import('./PostEditor.svelte')).default)}
	<PostEditor {...props} />
</svelte:boundary>

<style>
	.editor-loading,
	.editor-load-error {
		min-height: 60vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		color: var(--muted);
		font-family: var(--font-sans);
	}

	.editor-load-error {
		color: var(--coral);
	}

	.btn-retry {
		padding: 0.5rem 1rem;
		border-radius: 7px;
		background: var(--acid);
		color: var(--ink);
		font-weight: var(--weight-bold);
		border: none;
		cursor: pointer;
	}
</style>
