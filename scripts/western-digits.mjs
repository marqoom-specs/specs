// Rewrites Arabic-Indic digits in the site's own files as Western digits.
// With --check it changes nothing, and fails if code would show one:
// pages are converted when they are built (lib/western-digits.mjs), components are not.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { ARABIC_DIGITS, westernDigits } from '../lib/western-digits.mjs';

const root = resolve(import.meta.dirname, '..');
const check = process.argv.includes('--check');
const CODE = ['app', 'components', 'lib', 'scripts'];
const EXTENSIONS = /\.(mdx?|tsx?|mjs|js|css|json|py)$/;
// The rule itself has to name the digits it replaces.
const EXEMPT = new Set(['lib/western-digits.mjs', 'scripts/western-digits.mjs']);
// A locale that asks for Arabic-Indic digits, or may get them by default.
const ARABIC_LOCALE = /toLocale\w*\(\s*(ar \? )?'ar[\w-]*'( : 'en')?/g;
// In a page, fenced code and inline code stay as written.
const CODE_SPANS = /(^```[\s\S]*?^```|`[^`\n]*`)/m;

async function files(dir) {
  const entries = await readdir(resolve(root, dir), { withFileTypes: true });
  const found = await Promise.all(entries.map((entry) => {
    const path = `${dir}/${entry.name}`;
    return entry.isDirectory() ? files(path) : EXTENSIONS.test(entry.name) && !EXEMPT.has(path) ? [path] : [];
  }));
  return found.flat();
}

const problems = [];
let changed = 0;
for (const path of (await Promise.all([...CODE, 'content'].map(files))).flat()) {
  const source = await readFile(resolve(root, path), 'utf8');
  const page = /\.mdx?$/.test(path);
  if (check) {
    if (page) continue;
    source.split('\n').forEach((line, at) => {
      if (line.match(ARABIC_DIGITS) || line.match(ARABIC_LOCALE)) problems.push(`${path}:${at + 1}: ${line.trim().slice(0, 100)}`);
    });
    continue;
  }
  const fixed = page
    ? source.split(new RegExp(CODE_SPANS, 'gm')).map((part, at) => (at % 2 ? part : westernDigits(part))).join('')
    : westernDigits(source).replace(ARABIC_LOCALE, (call) => `${call.slice(0, call.indexOf('(') + 1)}'en'`);
  if (fixed === source) continue;
  await writeFile(resolve(root, path), fixed);
  changed += 1;
  console.log(`fixed ${relative(root, resolve(root, path))}`);
}

if (problems.length) {
  console.error(`Arabic-Indic digits in code. Write Western digits (0-9), or run: npm run fix:digits\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(check ? 'Digits: code uses Western digits only.' : `Digits: ${changed} file(s) rewritten.`);
