/**
 * patch-punycode.js
 * Runs automatically after `npm install` via the `postinstall` hook.
 *
 * Patches vendored files inside node-fetch's nested dependencies that
 * use Node's deprecated built-in `punycode` module, replacing
 * require("punycode") → require("punycode/") so it resolves to the
 * userland package instead of the deprecated built-in.
 *
 * Idempotent — safe to run multiple times.
 */
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const nmRoot = resolve(__dirname, '..', 'node_modules');

const targets = [
  'node-fetch/node_modules/tr46/index.js',
  'node-fetch/node_modules/whatwg-url/lib/url-state-machine.js',
];

let patched = 0;
for (const rel of targets) {
  const fullPath = resolve(nmRoot, rel);
  try {
    const original = readFileSync(fullPath, 'utf8');
    const updated = original
      .replace(/require\("punycode"\)/g, 'require("punycode/")')
      .replace(/require\('punycode'\)/g,  "require('punycode/')");

    if (updated !== original) {
      writeFileSync(fullPath, updated, 'utf8');
      console.log(`  ✅ Patched: ${rel}`);
      patched++;
    } else {
      console.log(`  ⏭  Already clean: ${rel}`);
    }
  } catch {
    console.log(`  ⏭  Skipped (not present): ${rel}`);
  }
}

console.log(patched > 0
  ? `\n  ✨ Suppressed punycode deprecation warning (${patched} file${patched > 1 ? 's' : ''} patched).`
  : '\n  ✨ Dependency tree already clean — no patches needed.'
);
