import { form, prerender } from '$app/server';
import { ebookSchema } from '#lib/ebook.ts';

export const getDeskStatus = prerender(() => {
	return {
		edition: 'THE EXECUTION DOSSIER / 001',
		statusLabel: 'RISK FIRST',
		updatedYear: new Date().getUTCFullYear()
	};
});

export const submitEbookLead = form(ebookSchema, ({ firstName, profile }) => {
	return {
		message: `Preview only: validated for ${firstName} (${profile}), but no email was sent and your details were not saved.`
	};
});
