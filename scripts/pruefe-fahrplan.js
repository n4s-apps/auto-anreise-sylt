// Prüft fahrplan.json auf gültiges Format. Aufruf: node scripts/pruefe-fahrplan.js
const fs = require('fs');
const j = JSON.parse(fs.readFileSync(__dirname + '/../fahrplan.json', 'utf8'));
const fehler = [];
const zeit = /^([01]\d|2[0-3]):[0-5]\d$/, tag = /^\d{4}-\d\d-\d\d$/, mt = /^\d\d-\d\d$/;
if (!tag.test(j.stand || '')) fehler.push('stand fehlt oder ist kein Datum');
for (const [k, p] of Object.entries(j.daten || {})) {
  if (!p.name || !/^#[0-9a-f]{6}$/i.test(p.color || '')) fehler.push(`${k}: name/color fehlt`);
  for (const x of p.periods || []) {
    const w = `${k}/${x.label}`;
    if (!tag.test(x.from) || !tag.test(x.to) || x.from > x.to) fehler.push(`${w}: from/to ungültig`);
    for (const r of ['nw', 'wn']) {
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
