import { resolve } from '$app/paths';
import { form, getRequestEvent } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import * as v from 'valibot';
import { auth } from '#lib/server/auth.ts';

export const loginOrRegister = form(
	v.object({
		email: v.pipe(v.string(), v.trim(), v.email('Enter a valid email address.')),
		_password: v.pipe(v.string(), v.nonEmpty('Enter your password.')),
		name: v.optional(v.pipe(v.string(), v.trim()), ''),
		action: v.picklist(['login', 'register'])
	}),
	async ({ email, _password: password, name, action }, issue) => {
		const { request, locals } = getRequestEvent();
		if (locals.user) redirect(303, resolve('/demo/better-auth'));
		if (action === 'register' && !name) invalid(issue.name('Enter a name to register.'));

		const headers = request.headers;
		try {
			if (action === 'register') {
				await auth.api.signUpEmail({ headers, body: { email, password, name } });
			} else {
				await auth.api.signInEmail({ headers, body: { email, password } });
			}
		} catch (error) {
			if (error instanceof APIError) invalid(error.message || 'Authentication failed.');
			throw error;
		}

		redirect(303, resolve('/demo/better-auth'));
	}
);

export const signOut = form(async () => {
	const { request } = getRequestEvent();
	await auth.api.signOut({ headers: request.headers });
	redirect(303, resolve('/demo/better-auth/login'));
});
