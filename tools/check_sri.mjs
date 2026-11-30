// Subresource Integrity check for site/index.html (run in CI before deploying).
// For every CDN asset with an integrity hash (script/link tags and the import map's "integrity" map), fetch the URL,
// recompute sha384 and compare; also confirm the CDN sends CORS headers, which crossorigin="anonymous" requires.
// A mismatch means the page would refuse to load that file, so CI fails instead of deploying a broken site.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const items = [];
for (const m of html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(https:[^"]+)"[^>]*?integrity="([^"]+)"/g)) items.push([m[1], m[2]]);
const im = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
if (im) for (const [url, hash] of Object.entries(JSON.parse(im[1]).integrity || {})) items.push([url, hash]);
const external = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(https:[^"]+)"/g)].map((m) => m[1]);
let bad = 0;
for (const u of external) if (!items.some(([x]) => x === u)) { console.log(`MISSING integrity: ${u}`); bad++; }
for (const [url, want] of items) {
  const r = await fetch(url);
  const got = 'sha384-' + createHash('sha384').update(Buffer.from(await r.arrayBuffer())).digest('base64');
  const cors = r.headers.get('access-control-allow-origin');
  const ok = r.ok && got === want && cors;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${url}${r.ok ? '' : ` HTTP ${r.status}`}${got === want ? '' : `\n    expected ${want}\n    got      ${got}`}${cors ? '' : '\n    no Access-Control-Allow-Origin header'}`);
}
console.log(bad ? `${bad} problem(s)` : `All ${items.length} CDN files match their integrity hashes`);
process.exit(bad ? 1 : 0);
