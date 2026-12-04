#!/usr/bin/env node
/* Markeert een kopie van de site als testomgeving (gebruikt door .github/workflows/pages.yml).
   In elke HTML-pagina:
     - <meta name="robots" content="noindex">: zoekmachines nemen de testomgeving niet op;
     - een oranje label "Testomgeving" linksonder, zodat niemand de testomgeving voor de echte site aanziet.
   Gebruik: node tools/testomgeving.js <map> */
'use strict';
const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
if (!dir) { console.error('Gebruik: node tools/testomgeving.js <map>'); process.exit(1); }

const META = '<meta name="robots" content="noindex">';
const LABEL = '<div aria-hidden="true" style="position:fixed;left:12px;bottom:12px;z-index:2147483647;' +
  'background:#FFB76A;color:#111;padding:4px 12px;border-radius:999px;font:700 12px/1.6 Arial,sans-serif;' +
  'letter-spacing:.04em;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.3)">TESTOMGEVING</div>';

function walk(d, out) {
  fs.readdirSync(d, {withFileTypes: true}).forEach(function (e) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.html$/i.test(e.name)) out.push(p);
  });
  return out;
}

let n = 0;
walk(dir, []).forEach(function (f) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.indexOf('TESTOMGEVING') >= 0) return;
  if (!/name="robots"/i.test(s)) s = s.replace(/<head[^>]*>/i, function (m) { return m + '\n  ' + META; });
  s = s.replace(/<body[^>]*>/i, function (m) { return m + '\n  ' + LABEL; });
  fs.writeFileSync(f, s);
  n++;
});
console.log('Testomgeving: ' + n + ' pagina\'s gemarkeerd in ' + dir);
