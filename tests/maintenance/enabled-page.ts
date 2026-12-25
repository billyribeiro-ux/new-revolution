import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/** Exercise the real build switch while serving the same compiled assets as the preview. */
export async function buildEnabledMaintenancePage(): Promise<string> {
	const directory = await mkdtemp(join(tmpdir(), 'maintenance-enabled-'));
	try {
		await cp('.svelte-kit/output/client', join(directory, '.svelte-kit/output/client'), {
			recursive: true
		});
		await mkdir(join(directory, '.vercel/output'), { recursive: true });
		await writeFile(
			join(directory, '.vercel/output/config.json'),
			JSON.stringify({ version: 3, routes: [{ handle: 'filesystem' }] })
		);
		execFileSync(process.execPath, [resolve('scripts/maintenance-build.mjs')], {
			cwd: directory,
			env: { ...process.env, WAITLIST_SIGNUPS_ENABLED: 'true' },
			stdio: 'pipe'
		});
		const html = await readFile(
			join(directory, '.svelte-kit/output/client/maintenance/index.html'),
			'utf8'
		);
		// A build in another directory can produce a different chunk hash. The
		// waitlist switch affects only HTML, so use the preview's client bundle.
		const manifestPath = '_app/immutable/maintenance/.vite/manifest.json';
		const entry = 'src/lib/maintenance/client.ts';
		const clientFile = async (root: string) => {
			const manifest = JSON.parse(await readFile(join(root, manifestPath), 'utf8'));
			const file = manifest[entry]?.file;
			if (typeof file !== 'string') throw new Error('Missing maintenance client in manifest');
			return file;
		};
		const clientDir = '.svelte-kit/output/client';
		return html.replace(await clientFile(join(directory, clientDir)), await clientFile(clientDir));
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
}
