const assert = require('node:assert/strict');
const test = require('node:test');
const { verifyBinaryUpdateChannel } = require('./verify_binary_update_channel.cjs');
const { pubkey } = require('../../src-tauri/tauri.conf.json').plugins.updater;

test('packaged updater needs both custom distribution endpoints and its public key', () => {
  const base = 'https://github.com/gucang0/tools/releases/latest/download/';
  const target = base + 'latest-{{target}}.json';
  const fallback = base + 'latest.json';
  const bytes = (...fields) => Buffer.from(fields.join('\0'));
  verifyBinaryUpdateChannel(bytes(target, fallback, pubkey));
  assert.throws(() => verifyBinaryUpdateChannel(bytes(target, pubkey)), /endpoint/);
  assert.throws(() => verifyBinaryUpdateChannel(bytes(fallback, pubkey)), /endpoint/);
  assert.throws(() => verifyBinaryUpdateChannel(bytes(target, fallback, 'different key')), /public key/);
  const official = 'https://github.com/jlcodes99/cockpit-tools/releases/latest/download/latest.json';
  assert.throws(() => verifyBinaryUpdateChannel(bytes(target, fallback, pubkey, official)), /official/);
});
