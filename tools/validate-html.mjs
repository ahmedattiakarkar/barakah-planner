import fs from 'node:fs';
import path from 'node:path';

const htmlPath = path.resolve(process.cwd(), 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const match = html.match(/<script>([\s\S]*)<\/script>/);

if (!match) {
  console.error('❌ Inline <script> block not found in index.html');
  process.exit(1);
}

// 1. Validate JS syntax
new Function(match[1]);

// 2. Verify every static document.getElementById('...') target exists in HTML
const ids = new Set(Array.from(html.matchAll(/id="([^"]+)"/g), m => m[1]));
const refs = Array.from(match[1].matchAll(/document\.getElementById\('([^']+)'\)/g), m => m[1]);
const missing = [...new Set(refs.filter(r => !ids.has(r)))];

if (missing.length > 0) {
  console.error('❌ Missing static DOM IDs referenced in JS:', missing.join(', '));
  process.exit(1);
}

console.log(`✅ index.html inline JS syntax OK • ${ids.size} DOM IDs verified • 0 missing references`);
