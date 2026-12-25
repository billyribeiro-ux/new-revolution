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
	initialPost={null}
	categories={data.categories}
	tags={data.tags}
	authors={data.authors}
	allPosts={data.allPosts}
	onBack={() => {
		void goto(resolve('/admin/posts'));
	}}
	onPostCreated={(newId) => {
		void goto(resolve('/admin/posts/[id]', { id: String(newId) }));
	}}
/>
