<script lang="ts">
	import { signOut } from './auth.remote.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<h1>Hi, {data.user.name}!</h1>
<p>Your user ID is {data.user.id}.</p>
<form {...signOut}>
	<button type="submit" disabled={!!signOut.pending}>Sign out</button>
</form>
