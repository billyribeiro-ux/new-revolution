import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) redirect(302, resolve('/demo/better-auth/login'));
	const { id, name } = locals.user;
	return { user: { id, name } };
};
