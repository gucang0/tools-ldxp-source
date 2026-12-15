const fs = require('node:fs');
const { repositories } = require('./customization-policy.json');
const { pubkey } = require('../../src-tauri/tauri.conf.json').plugins.updater;

// The source gate pins the key. Check the native payload too, including
// the legacy fallback, so a bundling override cannot switch channels.
function verifyBinaryUpdateChannel(bytes) {
  const base = 'https://github.com/' + repositories.release + '/releases/latest/download/';
  const upstream = 'https://github.com/' + repositories.official + '/releases/latest/download/latest';
  if (bytes.includes(upstream)) throw Error('Found an official updater endpoint in the packaged application');
  for (const name of ['latest-{{target}}.json', 'latest.json']) {
    if (!bytes.includes(base + name)) throw Error('Missing embedded updater endpoint: ' + name);
  }
  if (!pubkey || !bytes.includes(pubkey)) throw Error('Missing embedded updater public key');
}

if (require.main === module) {
  const file = process.argv[2];
  verifyBinaryUpdateChannel(fs.readFileSync(file));
  console.log('Verified embedded update channel and public key for ' + file);
}

module.exports = { verifyBinaryUpdateChannel };
