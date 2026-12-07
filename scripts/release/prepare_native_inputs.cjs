const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Thin builds deliberately skip Tauri bundling. Run the official dependency
// preparation hook separately so its CLI inputs still reach Universal staging.
function prepareNativeInputs({ repoRoot, target, platform = process.platform, run, load = require }) {
  if (!['aarch64-apple-darwin', 'x86_64-apple-darwin'].includes(target)) throw Error('Expected a thin macOS target');
  const hook = path.join(repoRoot, 'scripts/cockpit-cli-bundle.cjs');
  if (!fs.existsSync(hook)) {
    // Older releases had a standalone CLI crate but did not package it in the app.
    return;
  }
  const { prepareCockpitCliBundle } = load(hook);
  if (typeof prepareCockpitCliBundle !== 'function') throw Error('Official CLI packaging hook changed');
  prepareCockpitCliBundle({
    args: ['bundle', '--target', target], platform, repoRoot, run,
    toolchainOptions: { env: process.env },
  });
  if (!fs.existsSync(path.join(repoRoot, 'target', target, 'release/cockpit-cli'))) {
    throw Error('Official packaging hook did not produce the CLI required by Universal staging');
  }
}

if (require.main === module) {
  try {
    const repoRoot = path.resolve(__dirname, '../..');
    prepareNativeInputs({ repoRoot, target: process.argv[2], run(command, args, options = {}) {
      const result = spawnSync(command, args, { cwd: repoRoot, stdio: 'inherit', ...options });
      if (result.error) throw result.error;
      if (result.status !== 0) throw Error(`Official native preparation failed: ${command} (${result.status})`);
    } });
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { prepareNativeInputs };
