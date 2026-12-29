import * as v from 'valibot';
import { EBOOK_PROFILES } from './data/homepage.ts';

export const ebookSchema = v.object({
	firstName: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'Please enter your first name.'),
		v.maxLength(80, 'First name must be 80 characters or fewer.')
	),
	email: v.pipe(v.string(), v.trim(), v.email('Please enter a valid email address.')),
	profile: v.picklist(EBOOK_PROFILES, 'Please select your trading profile.')
});
