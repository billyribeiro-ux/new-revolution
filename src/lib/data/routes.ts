import type { PathnameWithSearchOrHash } from '$app/types';

// These links intentionally lead to previews while the destinations are being built.
const plannedRoutes = [
	'/alert-services/explosive-swings',
	'/resources/options-calculator',
	'/memberships',
	'/login',
	'/signup',
	'/register',
	'/contact',
	'/privacy-policy',
	'/terms-of-service'
] as const;

type PlannedRoute = (typeof plannedRoutes)[number] | `/blogs/${string}`;
export type SiteHref = `/${PathnameWithSearchOrHash}` | PlannedRoute | `${PlannedRoute}#${string}`;

export function isPlannedRoute(href: string) {
	const [path] = href.split(/[?#]/);
	return path.startsWith('/blogs/') || plannedRoutes.some((route) => route === path);
}
