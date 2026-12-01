/* Zet een gepubliceerd Oncoguide-project (het JSON-bestand zoals Oncoguide het publiceert, met "Data",
   "PublishID" en "PublishDate") om naar het exportformaat van tools/oncoguide/export.js. Daarna kan
   tools/oncoguide/convert.js het verwerken, zoals een export uit de browser.

   Meestal niet nodig: convert.js leest een publicatie ook rechtstreeks (zet het bestand dan als "export" in de
   configuratie). Dit script is er om een publicatie apart om te zetten en te bewaren.

   Gebruik:
     node tools/oncoguide/from-publication.js <publicatie.json> <projectnummer> [uitvoer.json]

   <projectnummer> is het nummer uit de link op oncoguide.nl (.../projects/<nummer>/...). Het komt in de
   bronvermelding; is het onbekend, gebruik dan 0. Zonder uitvoerbestand wordt
   tools/oncoguide/exports/oncoguide-<projectnummer>.json geschreven.

   Dezelfde selectie en opschoning als export.js: alleen wat convert.js gebruikt, zonder opmaak in de html. */
'use strict';
const fs = require('fs');
const path = require('path');

const clean = function (h) {
  return String(h || '').replace(/\s(style|class|target|rel)="[^"]*"/g, '').replace(/<\/?(span|strong|em|b|u)>/g, '');
};

function isPublication(x) { return !!(x && (x.Data || x.data) && Array.isArray((x.Data || x.data).trees)); }

/* Publicatie (object) → export (object). from: bestandsnaam voor de herkomst (optioneel). */
function fromPublication(pub, project, from) {
  const d = pub.Data || pub.data;
  if (!d || !Array.isArray(d.trees)) throw new Error('Dit lijkt geen Oncoguide-publicatie: er is geen "Data" met "trees".');
  return {
  source: {
    site: 'oncoguide.nl', project: Number(project), name: d.projectName,
    publishID: pub.PublishID || pub.publishID, publishDate: pub.PublishDate || pub.publishDate,
    exported: new Date().toISOString(), from: from || ''
  },
  dataitems: d.dataitems.map(function (x) {
    return { id: x.id, name: x.name, unit: x.unit, type: x.type,
      values: (x.values || []).map(function (v) { return { id: v.id, name: v.name, index: v.index }; }) };
  }),
  predictionModels: (d.predictionModels || []).map(function (m) {
    return { id: m.id, title: m.title, type: m.type, outputDataItem: m.outputDataItem,
      inputs: m.inputs, information: clean(m.information) };
  }),
  trees: d.trees.map(function (t) {
    return {
      id: t.id, name: t.name, type: t.type, dataItemID: t.dataItemID, rootID: t.rootID,
      isMenuTree: t.isMenuTree, inOverview: t.inOverview, information: clean(t.information),
      nodes: t.nodes.map(function (n) {
        return { id: n.id, name: n.name, left: n.pos.left, top: n.pos.top, type: n.type,
          dataItem: n.dataItem, referenceId: n.referenceId, projectId: n.projectId, ranges: n.ranges };
      }),
      connections: t.connections.map(function (c) {
        return { source: c.sourceNodeID, target: c.targetNodeID, name: c.name || '', ranges: c.ranges };
      })
    };
  })
  };
}

if (require.main === module) {
  const [, , input, project, output] = process.argv;
  if (!input || project === undefined) {
    console.error('Gebruik: node tools/oncoguide/from-publication.js <publicatie.json> <projectnummer> [uitvoer.json]');
    process.exit(1);
  }
  const pub = JSON.parse(fs.readFileSync(input, 'utf8'));
  if (!isPublication(pub)) { console.error('Dit lijkt geen Oncoguide-publicatie: er is geen "Data" met "trees".'); process.exit(1); }
  const out = fromPublication(pub, project, path.basename(input));
  const file = output || path.join(__dirname, 'exports', 'oncoguide-' + project + '.json');
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  console.log('Geschreven: ' + path.relative(process.cwd(), file) + ' — ' + out.source.name + ', ' + out.trees.length +
    ' bomen, ' + out.dataitems.length + ' gegevens' + (out.predictionModels.length ? ', ' + out.predictionModels.length + ' voorspelmodel(len)' : ''));
}

module.exports = { fromPublication: fromPublication, isPublication: isPublication };
