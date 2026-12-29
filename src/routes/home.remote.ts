import { form, prerender } from '$app/server';
import { ebookSchema } from '#lib/ebook.ts';

// The homepage uses SSR for CMS discovery; keep this static payload callable at runtime.
export const getDeskStatus = prerender(
	() => {
		return {
			edition: 'THE EXECUTION DOSSIER / 001',
			statusLabel: 'RISK FIRST',
			updatedYear: new Date().getUTCFullYear()
		};
	},
	{ dynamic: true }
);

export const submitEbookLead = form(ebookSchema, ({ firstName, profile }) => {
	return {
		success: true,
		message: `Preview only: validated for ${firstName} (${profile}), but no email was sent and your details were not saved.`
	};
});
