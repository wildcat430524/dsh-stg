import os from 'node:os';
import path from 'node:path';
import manifest from '../../package.json' with { type: 'json' };
import releases from './release-update.cjs';

const { createUpdater, failure } = releases;

export async function installPlugin(manager, { file, version }, current) {
  if (!manager?.listBundles || !manager?.installBundle) throw failure('manager');
  const bundle = (await manager.listBundles()).find(row => row.name === manifest.name);
  // A newer dependency may already be waiting for DSH to restart. Do not
  // overwrite it from the still-running old client, or replace a linked checkout.
  if (!bundle?.installed || !bundle.enabled || bundle.readOnlyReason || /^(?:link:|workspace:)/.test(bundle.source ?? '')) throw failure('manager');
  if (bundle.version === version) return { phase: 'installed', restart: true };
  if (bundle.version !== current) throw failure('changed');
  const result = await manager.installBundle(file, {
    enabled: bundle.enabled, expected: { name: manifest.name, version },
  });
  if (result.error?.code === 'incompatible-version') throw failure('incompatible');
  if (['already-installed', 'stop-profile', 'bundle-in-use'].includes(result.error?.code)) throw failure('manager');
  if (result.error || !['applied', 'restart-required'].includes(result.application)
      || result.bundle !== manifest.name || result.version !== version) throw failure('install');
  return { phase: 'installed', restart: result.application === 'restart-required' };
}

export function createPluginUpdater(ctx) {
  const current = manifest.version;
  const updater = createUpdater({
    repo: 'dsh-stg', current, mode: 'plugin',
    filename: version => 'dsh-stg-' + version + '.tgz',
    maxBytes: 64 * 1024 * 1024,
    // pnpm may retain a file: reference to the tarball. Never use a temporary
    // directory or a learning space, or remove an installed version's source.
    cache: path.join(os.homedir(), '.dsh-stg', 'updates'),
    install: target => installPlugin(ctx.get?.('pluginManager') ?? ctx.pluginManager, target, current),
  });
  return ({ action, version }) => updater.run({ action, version });
}
