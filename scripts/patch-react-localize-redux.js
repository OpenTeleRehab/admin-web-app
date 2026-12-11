/* eslint-env node */
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Fixes a broken import in react-localize-redux@3.5.3's ES build.
 *
 * `es/LocalizeProvider.js` imports `InitializePayload` from './localize', but
 * that is a Flow type the package's build forgot to strip, so it is never
 * exported. webpack >= 5.113 turns this into a hard
 * "Attempted import error: 'InitializePayload' is not exported" (CRA sets
 * strictExportPresence), which fails `yarn build`. It is only used as a type,
 * so dropping it from the import has no runtime effect.
 *
 * Runs automatically after `yarn install`. Safe to run repeatedly.
 */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'node_modules', 'react-localize-redux', 'es', 'LocalizeProvider.js');
const broken = /,\s*InitializePayload(\s*\}\s*from\s*'\.\/localize')/;

if (!fs.existsSync(file)) {
  console.warn(`[patch-react-localize-redux] ${file} not found, skipping.`);
  process.exit(0);
}

const source = fs.readFileSync(file, 'utf8');
if (!broken.test(source)) {
  console.log('[patch-react-localize-redux] Already patched or not needed.');
  process.exit(0);
}

fs.writeFileSync(file, source.replace(broken, '$1'));
console.log('[patch-react-localize-redux] Removed type-only InitializePayload import.');
