// Prüft fahrplan.json (Format Version 2). Aufruf: node scripts/pruefe-fahrplan.js [datei]
const fs = require('fs');
const datei = process.argv[2] || __dirname + '/../fahrplan.json';
const j = JSON.parse(fs.readFileSync(datei, 'utf8'));
const fehler = [];
const zeit = /^([01]\d|2[0-3]):[0-5]\d$/, tag = /^\d{4}-\d\d-\d\d$/, mt = /^\d\d-\d\d$/;
if (j.version !== 2) fehler.push('version muss 2 sein');
if (!tag.test(j.stand || '')) fehler.push('stand fehlt oder ist kein Datum');
for (const [k, p] of Object.entries(j.daten || {})) {
  if (!p.name || !/^#[0-9a-f]{6}$/i.test(p.color || '')) fehler.push(`${k}: name/color fehlt`);
  if (!['autozug', 'faehre'].includes(p.typ)) fehler.push(`${k}: typ muss autozug oder faehre sein`);
  if (!['verladeschluss', 'abfahrt'].includes(p.zeit)) fehler.push(`${k}: zeit muss verladeschluss oder abfahrt sein`);
  for (const u of ['ticket_url', 'fahrplan_url']) if (p[u] !== undefined && !/^https:\/\//.test(p[u])) fehler.push(`${k}: ${u} muss mit https:// beginnen`);
  if (!p.route || !p.route.nach_sylt || !p.route.von_sylt) fehler.push(`${k}: route.nach_sylt/von_sylt fehlt`);
  for (const x of p.periods || []) {
    const w = `${k}/${x.label} ${x.from}`;
    if (!tag.test(x.from) || !tag.test(x.to) || x.from > x.to) fehler.push(`${w}: from/to ungültig`);
    for (const r of ['nach_sylt', 'von_sylt']) {
      if (!Array.isArray(x[r])) { fehler.push(`${w}: ${r} fehlt`); continue; }
      x[r].forEach((t, i) => {
        if (!zeit.test(t[0]) || !zeit.test(t[1])) fehler.push(`${w} ${r}[${i}]: Zeit ungültig`);
        if (t[2] !== undefined && !/^[1-7]*$/.test(t[2])) fehler.push(`${w} ${r}[${i}]: Wochentage ungültig`);
        for (const n of [3, 4]) if (t[n] !== undefined && !(Array.isArray(t[n]) && t[n].every((d) => mt.test(d)))) fehler.push(`${w} ${r}[${i}]: Tagesliste ${n} ungültig`);
      });
    }
  }
}
if (!Object.keys(j.daten || {}).length) fehler.push('daten leer');
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log('fahrplan.json ok, Stand', j.stand);
