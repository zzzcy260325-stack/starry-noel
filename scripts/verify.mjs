// Run with Node.js 18+ from any directory. No network or package installation.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root));
const html = read('index.html').toString();
const js = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
assert.equal(js.length, 6);
new Script(js.map(file => read(file).toString()).join('\n'));
assert.ok(read('src/style.css').length);
const hashes = [
  '3252b10e0fd26c4095e4b6ee545c1c898120b3a3813388ecd4876abe6f1399a9',
  '4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb',
  'f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7',
  'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1',
  '9d76b8c67f5289c310114c935c5c3831fc3c25bc2bb888a28210c1659d701b9e',
];
hashes.forEach((expected, i) => {
  const name = i < 4 ? 'assets/vision-' + i + '.bin' : 'assets/GreatVibes-Regular.ttf';
  const data = i < 4 ? gunzipSync(read(name)) : read(name);
  assert.equal(createHash('sha256').update(data).digest('hex'), expected, name);
});
console.log('OK — 6 scripts, CSS, 4 hand tracking assets and font');

