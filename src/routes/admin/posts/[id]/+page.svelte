<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import LazyPostEditor from '#lib/components/admin/LazyPostEditor.svelte';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
</script>

<LazyPostEditor
	initialPost={data.post as unknown as Record<string, unknown>}
	initialRevisions={data.revisions}
	initialPreviewToken={data.previewToken}
	categories={data.categories}
	tags={data.tags}
	authors={data.authors}
	allPosts={data.allPosts}
	onBack={() => {
		void goto(resolve('/admin/posts'));
	}}
/>
