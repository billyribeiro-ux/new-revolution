import { resolve } from '$app/paths';
import type { PathnameWithSearchOrHash, ResolvedPathname } from '$app/types';

export type SiteHref = `/${PathnameWithSearchOrHash}`;

// Data records contain concrete paths, including slug values. Resolve the base once.
export function resolveSiteLink(href: SiteHref) {
	return `${resolve('/')}${href.slice(1)}` as ResolvedPathname;
}
