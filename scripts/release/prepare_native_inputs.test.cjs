const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { prepareNativeInputs } = require('./prepare_native_inputs.cjs');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cockpit-native-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
function touch(root, file) {
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, 'fixture');
}

test('legacy releases do not package their standalone CLI crate', t => {
  const repoRoot = fixture(t);
  const opts = { repoRoot, target: 'aarch64-apple-darwin', run: () => assert.fail('unexpected build') };
  prepareNativeInputs(opts);
  touch(repoRoot, 'crates/cockpit-cli/Cargo.toml');
  prepareNativeInputs(opts);
});

test('thin preparation invokes official bundle semantics and rejects missing CLI output', t => {
  const repoRoot = fixture(t);
  touch(repoRoot, 'scripts/cockpit-cli-bundle.cjs');
  for (const target of ['aarch64-apple-darwin', 'x86_64-apple-darwin']) {
    const opts = { repoRoot, target, platform: 'darwin', run: () => {}, load: () => ({
      prepareCockpitCliBundle({ args, platform }) {
        assert.deepEqual(args, ['bundle', '--target', target]);
        assert.equal(platform, 'darwin');
      },
    }) };
    assert.throws(() => prepareNativeInputs(opts), /did not produce/);
    touch(repoRoot, `target/${target}/release/cockpit-cli`);
    prepareNativeInputs(opts);
  }
  assert.throws(() => prepareNativeInputs({ repoRoot, target: 'universal-apple-darwin' }), /thin macOS/);
});

const officialHook = path.resolve(__dirname, '../cockpit-cli-bundle.cjs');
test('current official hook builds and stages CLI for both thin targets', { skip: !fs.existsSync(officialHook) }, t => {
  const repoRoot = fixture(t);
  touch(repoRoot, 'scripts/cockpit-cli-bundle.cjs');
  for (const target of ['aarch64-apple-darwin', 'x86_64-apple-darwin']) {
    let calls = 0;
    prepareNativeInputs({ repoRoot, target, platform: 'darwin', load: () => require(officialHook), run(command, args) {
      assert.equal(command, 'cargo');
      assert.deepEqual(args, ['build', '--locked', '--package', 'cockpit-cli', '--release', '--target', target]);
      touch(repoRoot, `target/${target}/release/cockpit-cli`);
      calls++;
    } });
    assert.equal(calls, 1);
    assert.ok(fs.existsSync(path.join(repoRoot, `.tmp/cockpit-cli/release/cockpit-cli-bundled-${target}`)));
  }
});

test('workflow preserves official packaging hooks and failed-job dependency caches', () => {
  const workflow = fs.readFileSync(path.resolve(__dirname, '../../.github/workflows/ldxp-release.yml'), 'utf8');
  for (const target of ['aarch64-apple-darwin', 'x86_64-apple-darwin']) {
    assert.ok(workflow.indexOf(`prepare_native_inputs.cjs ${target}`) < workflow.indexOf(`--mode stage --target ${target}`));
    assert.ok(workflow.includes(`prepare_native_inputs.cjs ${target}`));
  }
  assert.doesNotMatch(workflow, /npx tauri build|cache-on-failure: false/);
  const bundler = fs.readFileSync(path.join(__dirname, 'bundle_with_retry.cjs'), 'utf8');
  assert.match(bundler, /require.resolve\('\.\.\/tauri.cjs'\)/);
});
