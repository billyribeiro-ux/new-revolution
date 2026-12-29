import { resolve } from '$app/paths';
import type { ResolvedPathname } from '$app/types';
import type { SiteHref } from './data/routes.ts';

// The generated routes exclude preview links. Resolve the base before appending their paths.
export function resolveSiteLink(href: SiteHref) {
	return `${resolve('/')}${href.slice(1)}` as ResolvedPathname;
}
