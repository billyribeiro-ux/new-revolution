import { definePageMetaTags } from 'svelte-meta-tags';
import type { PageLoad } from './$types';

// Native POSTs need a server-rendered page to display remote form results and issues.
export const load: PageLoad = () =>
	definePageMetaTags({
		title: 'Free Trading eBook Preview',
		description:
			'Preview The Institutional Execution Playbook and explore trade planning, risk management and exits. Email delivery is not available yet.'
	});
