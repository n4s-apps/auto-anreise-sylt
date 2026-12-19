// auto-anreise-sylt-card – Auto-Anreise nach Sylt: Autozug Niebüll ↔ Westerland (Sylt Shuttle, Autozug Sylt) und Fähre Rømø ↔ List (FRS Syltfähre)
// https://github.com/n4s-apps/auto-anreise-sylt
// Die Fahrplandaten kommen live aus fahrplan.json im Repo (Option daten_url). ANREISE_DATEN unten ist nur der eingebaute Ersatz,
// falls GitHub nicht erreichbar ist. Gepflegt von der monatlichen Claude-Aufgabe "Sylt-Autozug Fahrpläne prüfen".
// Fahrt: [Zeit, Ankunft, Wochentage ('12345' = Mo-Fr, '' = täglich), Ausfalltage ['MM-TT'], nur an ['MM-TT']].
// Zeit = Verladeschluss (typ autozug) bzw. Abfahrt (typ faehre). Sonderzeiträume stehen vor regulären (erster Treffer gewinnt).
const ANREISE_VERSION = '3.3.1';
let ANREISE_STAND = '2026-12-19';
let ANREISE_DATEN = {
  ss: { name: "Sylt Shuttle", kurz: "Sylt Shuttle", typ: "autozug", zeit: "verladeschluss", hinweis: "Zeiten = Verladeschluss · Abfahrt ca. 10 Min. später", ticket_url: "https://ticket.syltshuttle.de/svt-webshop/search", fahrplan_url: "https://www.syltshuttle.de/syltshuttle-de/fahrplan", route: {"nach_sylt":"Niebüll → Westerland","von_sylt":"Westerland → Niebüll"}, color: "#ec0016", periods: [
    { label: "Winter", from: '2026-12-13', to: '2027-03-12',
      nach_sylt: [["04:05","04:46","12345"],["05:20","06:03","",["12-25","12-26","01-01"]],["05:50","06:32","",["12-25","12-26","01-01"]],["06:50","07:32"],["07:50","08:32"],["09:20","10:03"],["10:50","11:32"],["12:20","13:03"],["13:50","14:32"],["14:50","15:32"],["15:50","16:32"],["17:20","18:03"],["18:50","19:32","",["12-24","12-31"]],["20:20","21:03","",["12-24","12-31"]]],
      von_sylt: [["05:40","06:30","",["12-25","12-26","01-01"]],["06:40","07:30"],["07:10","08:00"],["08:10","09:00"],["09:10","10:00"],["10:40","11:30"],["12:10","13:00"],["13:40","14:30"],["15:10","16:00"],["16:10","17:00"],["17:10","18:00"],["18:40","19:30","",["12-24","12-31"]],["20:10","21:00","",["12-24","12-31"]]] },
    { label: "Sommer", from: '2027-03-13', to: '2027-10-31',
      nach_sylt: [["04:05","04:46","12345"],["05:20","06:03"],["05:50","06:32","67"],["06:50","07:32"],["07:50","08:32"],["08:20","09:03"],["09:20","10:03"],["09:50","10:32"],["10:50","11:32"],["12:20","13:03"],["13:20","14:03"],["13:50","14:32"],["14:50","15:32"],["15:50","16:32"],["17:20","18:03"],["18:20","19:03"],["19:50","20:32"],["20:50","21:32"]],
      von_sylt: [["05:10","06:00"],["05:40","06:30"],["06:40","07:30"],["07:10","08:00"],["08:10","09:00"],["09:10","10:00"],["10:40","11:30"],["11:10","12:00"],["12:10","13:00"],["12:40","13:30"],["13:40","14:30"],["15:10","16:00"],["16:10","17:00"],["17:10","18:00"],["18:40","19:30"],["19:40","20:30"],["20:10","21:00","12347"],["21:10","22:00"]] },
  ] },
  azs: { name: "Autozug Sylt", kurz: "Autozug Sylt", typ: "autozug", zeit: "verladeschluss", hinweis: "Zeiten = Verladeschluss · Abfahrt ca. 10 Min. später", ticket_url: "https://buchung.autozug-sylt.de/", fahrplan_url: "https://www.autozug-sylt.de/de/fahrplan/", route: {"nach_sylt":"Niebüll → Westerland","von_sylt":"Westerland → Niebüll"}, color: "#2f4f8f", periods: [
    { label: "Weihnachten", from: '2026-12-24', to: '2027-01-03',
      nach_sylt: [["03:50","04:35","",[],["12-24","12-28","12-29","12-30","12-31"]],["04:30","05:20","",[],["12-24","12-28","12-29","12-30","12-31"]],["06:20","07:05","",[],["12-24","12-28","12-29","12-30","12-31"]],["07:20","08:05","",[],["12-24","12-27","12-28","12-29","12-30","12-31","01-02","01-03"]],["08:50","09:35"],["10:20","11:05"],["11:50","12:35"],["12:50","13:35"],["14:20","15:05"],["15:20","16:05","",[],["12-25","12-26","12-27","12-28","12-29","12-30","01-01","01-02","01-03"]],["16:50","17:35","",[],["12-24","12-25","12-26","12-27","12-28","12-29","12-30","01-01","01-02","01-03"]],["17:50","18:35","",[],["12-25","12-26","12-27","12-28","12-29","12-30","01-01","01-02","01-03"]],["19:20","20:05","",[],["12-25","12-26","12-27","12-28","12-29","12-30","01-01"]]],
      von_sylt: [["06:10","07:00","",[],["12-24","12-28","12-29","12-30","12-31","01-02","01-03"]],["07:40","08:30","",[],["12-24","12-27","12-28","12-29","12-30","12-31","01-02","01-03"]],["08:40","09:30"],["10:10","11:00"],["11:40","12:30"],["13:10","14:00"],["14:10","15:00"],["15:40","16:30"],["16:40","17:30","",[],["12-25","12-26","12-27","12-28","12-29","12-30","01-01","01-02","01-03"]],["18:10","19:00","",[],["12-25","12-26","12-27","12-28","12-29","12-30","01-01","01-02","01-03"]],["19:10","20:00","",[],["12-28","12-29","12-30","01-01","01-02","01-03"]]] },
    { label: "Winter", from: '2026-12-13', to: '2027-03-19',
      nach_sylt: [["03:50","04:35","12345"],["04:30","05:20","12345"],["06:20","07:05","12345"],["07:20","08:05"],["08:50","09:35"],["10:20","11:05"],["11:50","12:35"],["12:50","13:35"],["14:20","15:05"],["15:20","16:05"],["16:50","17:35"],["17:50","18:35"],["19:20","20:05","5"]],
      von_sylt: [["06:10","07:00","12345"],["07:40","08:30"],["08:40","09:30"],["10:10","11:00"],["11:40","12:30"],["13:10","14:00"],["14:10","15:00"],["15:40","16:30"],["16:40","17:30"],["18:10","19:00"]] },
  ] },
  frs: { name: "FRS Syltfähre", kurz: "Fähre", ticket_name: "FRS Fähre", color: "#00838f", typ: "faehre", zeit: "abfahrt", hinweis: "Zeiten = Abfahrt · Check-in bis 20 Min. vorher · Ankunft berechnet (40 Min. Überfahrt)", ticket_url: "https://booking.frs-syltfaehre.de/booking-website-kernel-frt/book", fahrplan_url: "https://www.frs-syltfaehre.de/fahrplan", route: {"nach_sylt":"Havneby/Rømø → List","von_sylt":"List → Havneby/Rømø"}, periods: [
    { label: "Weihnachten", from: '2026-12-24', to: '2026-12-31',
      nach_sylt: [["08:30","09:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["10:30","11:10"],["12:30","13:10"],["14:30","15:10","",["12-24"]],["16:30","17:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["18:30","19:10","",[],["12-26","12-27","12-28","12-29","12-30"]]],
      von_sylt: [["09:30","10:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["11:30","12:10"],["13:30","14:10"],["15:25","16:05","",[],["12-31"]],["15:30","16:10","",["12-24","12-31"]],["17:30","18:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["19:30","20:10","",[],["12-26","12-27","12-28","12-29","12-30"]]] },
    { label: "Neujahr", from: '2027-01-01', to: '2027-01-03',
      nach_sylt: [["05:15","05:55","",[],["01-02","01-03"]],["06:45","07:25","",[],["01-02","01-03"]],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["06:00","06:40","",[],["01-02","01-03"]],["07:30","08:10","",[],["01-02","01-03"]],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-03-26', to: '2027-03-26',
      nach_sylt: [["06:45","07:25"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-03-29', to: '2027-03-29',
      nach_sylt: [["06:45","07:25"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-05-01', to: '2027-05-01',
      nach_sylt: [["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-05-06', to: '2027-05-06',
      nach_sylt: [["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-05-17', to: '2027-05-17',
      nach_sylt: [["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-10-03', to: '2027-10-03',
      nach_sylt: [["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Feiertag", from: '2027-10-31', to: '2027-10-31',
      nach_sylt: [["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Weihnachten", from: '2027-12-24', to: '2027-12-31',
      nach_sylt: [["08:30","09:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["10:30","11:10"],["12:30","13:10"],["14:30","15:10","",["12-24"]],["16:30","17:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["18:30","19:10","",[],["12-26","12-27","12-28","12-29","12-30"]]],
      von_sylt: [["09:30","10:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["11:30","12:10"],["13:30","14:10"],["15:25","16:05","",[],["12-31"]],["15:30","16:10","",["12-24","12-31"]],["17:30","18:10","",[],["12-26","12-27","12-28","12-29","12-30"]],["19:30","20:10","",[],["12-26","12-27","12-28","12-29","12-30"]]] },
    { label: "Winter", from: '2026-11-02', to: '2026-12-23',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25","12345"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["17:30","18:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10","12345"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["18:25","19:05"]] },
    { label: "Winter", from: '2027-01-04', to: '2027-03-19',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25","12345"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["17:30","18:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10","12345"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["18:25","19:05"]] },
    { label: "Frühling", from: '2027-03-20', to: '2027-04-29',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Sommer", from: '2027-04-30', to: '2027-07-09',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Hochsommer", from: '2027-07-10', to: '2027-09-30',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10","567"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10"],["08:30","09:10"],["09:30","10:10"],["10:30","11:10"],["11:30","12:10"],["12:30","13:10"],["13:30","14:10"],["14:30","15:10"],["15:30","16:10"],["16:30","17:10","567"],["17:30","18:10"],["19:25","20:05","1234"],["19:30","20:10","567"]] },
    { label: "Herbst", from: '2027-10-01', to: '2027-10-31',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["16:30","17:10"],["18:30","19:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["17:30","18:10"],["19:25","20:05"]] },
    { label: "Winter", from: '2027-11-01', to: '2027-12-23',
      nach_sylt: [["05:15","05:55","12345"],["06:45","07:25","12345"],["08:30","09:10"],["10:30","11:10"],["12:30","13:10"],["14:30","15:10"],["17:30","18:10"]],
      von_sylt: [["06:00","06:40","12345"],["07:30","08:10","12345"],["09:30","10:10"],["11:30","12:10"],["13:30","14:10"],["15:30","16:10"],["18:25","19:05"]] },
  ] },
};
const ANREISE_DATEN_URL = 'https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/fahrplan.json';
const ANREISE_LADEN = { url: null, zeit: 0, laeuft: false };
const ANREISE_RICHTUNG = { nw: 'nach_sylt', wn: 'von_sylt', nach_sylt: 'nach_sylt', von_sylt: 'von_sylt' };

// Prüft das Datenformat (Version 2).
function anreiseGueltig(d) {
  return d && typeof d === 'object' && Object.values(d).length && Object.values(d).every((p) => p && p.name && p.color && Array.isArray(p.periods)
    && p.periods.every((x) => x.from && x.to && Array.isArray(x.nach_sylt) && Array.isArray(x.von_sylt)));
}
// Lädt fahrplan.json höchstens alle 6 Stunden (für alle Karten gemeinsam) und meldet neue Daten per Event.
function anreiseLaden(url) {
  if (!url || ANREISE_LADEN.laeuft || (ANREISE_LADEN.url === url && Date.now() - ANREISE_LADEN.zeit < 6 * 3600e3)) return;
  ANREISE_LADEN.laeuft = true; ANREISE_LADEN.url = url; ANREISE_LADEN.zeit = Date.now();
  fetch(url + (url.includes('?') ? '&' : '?') + 'h=' + Math.floor(Date.now() / 3600e3), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j || !anreiseGueltig(j.daten)) { if (j) console.warn('auto-anreise-sylt-card: fahrplan.json ungültig, eingebaute Daten bleiben aktiv'); return; }
      ANREISE_DATEN = j.daten; ANREISE_STAND = j.stand || ANREISE_STAND;
      window.dispatchEvent(new Event('auto-anreise-sylt-daten'));
    })
    .catch((e) => console.warn('auto-anreise-sylt-card: fahrplan.json nicht geladen, eingebaute Daten aktiv', e))
    .finally(() => { ANREISE_LADEN.laeuft = false; });
}
const anreiseEsc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const anreiseUrl = (u) => (/^https:\/\//.test(u || '') ? anreiseEsc(u) : '');


// Standardwerte der Optionen (Karte und Editor)
const ANREISE_STANDARD = { zeige_titel: true, zeige_hinweis: true, zeige_naechste: true, zeige_fahrplaene: true, deckkraft: 70, tagesliste: true, zeilen: 12,
  datum_entity: 'input_datetime.reisedatum', ticketlink: true, heute_button: true };
const ANREISE_SCHEMA = [
  { name: 'richtung', required: true, selector: { select: { mode: 'dropdown', options: [
    { value: 'nach_sylt', label: 'Nach Sylt' }, { value: 'von_sylt', label: 'Von Sylt' }] } } },
  { name: 'anbieter', selector: { select: { multiple: true, options: [
    { value: 'ss', label: 'Sylt Shuttle (Autozug)' }, { value: 'azs', label: 'Autozug Sylt (Autozug)' }, { value: 'frs', label: 'FRS Syltfähre (Fähre)' }] } } },
  { name: 'zeige_titel', selector: { boolean: {} } },
  { name: 'titel', selector: { text: {} } },
  { name: 'ticketlink', selector: { boolean: {} } },
  { name: 'heute_button', selector: { boolean: {} } },

  { name: 'zeige_hinweis', selector: { boolean: {} } },
  { name: 'zeige_naechste', selector: { boolean: {} } },
  { name: 'zeige_fahrplaene', selector: { boolean: {} } },
  { name: 'tagesliste', selector: { boolean: {} } },
  { name: 'zeilen', selector: { number: { min: 0, max: 40, step: 1, mode: 'box' } } },
  { name: 'datum_entity', selector: { entity: { domain: 'input_datetime' } } },
  { name: 'deckkraft', selector: { number: { min: 10, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } },

];
const ANREISE_LABEL = { richtung: 'Richtung', anbieter: 'Anbieter (leer = alle)', zeige_titel: 'Titel anzeigen', titel: 'Eigener Titel (optional)',
  zeige_hinweis: 'Hinweis zu den Zeiten anzeigen (Verladeschluss bzw. Abfahrt)', zeige_naechste: 'Nächste 3 Verbindungen anzeigen',
  zeige_fahrplaene: 'Gültige Fahrpläne anzeigen (z. B. Winter 13.12.–12.03.27)', deckkraft: 'Deckkraft der Farben', tagesliste: 'Fahrplan des Tages anzeigen',
  zeilen: 'Sichtbare Zeilen der Tagesliste', datum_entity: 'Datums-Helfer für das Reisedatum', ticketlink: 'Ticket-Links der Anbieter anzeigen', heute_button: 'Button „Heute“ anzeigen' };
const ANREISE_HILFE = { deckkraft: 'Standard 70 %', zeilen: 'Standard 12; 0 = alle, der Rest scrollt', titel: 'Leer = Strecke bzw. „Nach Sylt“/„Von Sylt“',
  datum_entity: 'Leer = kein Helfer, die Karte zeigt immer heute', heute_button: 'Setzt das Reisedatum auf heute (nur mit Datums-Helfer und Tagesfahrplan)' };

// Editor: zeigt fehlende Optionen mit ihrem Standardwert und speichert nur Abweichungen davon.
class AutoAnreiseSyltCardEditor extends HTMLElement {
  setConfig(c) { this._cfg = { ...c }; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; }
  _render() {
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.schema = ANREISE_SCHEMA;
      this._form.computeLabel = (s) => ANREISE_LABEL[s.name] || s.name;
      this._form.computeHelper = (s) => ANREISE_HILFE[s.name] || '';
      this._form.addEventListener('value-changed', (e) => {
        e.stopPropagation(); const v = e.detail.value, out = { ...this._cfg };
        for (const s of ANREISE_SCHEMA) { const k = s.name, x = v[k];
          const leer = x === undefined || x === null || x === '' || (Array.isArray(x) && !x.length);
          if (k === 'datum_entity' && leer) { out[k] = ''; continue; }
          if (leer || (k in ANREISE_STANDARD && x === ANREISE_STANDARD[k] && !(k in this._cfg && this._cfg[k] === x))) delete out[k]; else out[k] = x; }
        this._cfg = out;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: out }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    if (this._hass) this._form.hass = this._hass;
    this._form.data = { ...ANREISE_STANDARD, ...this._cfg };
  }
}

class AutoAnreiseSyltCard extends HTMLElement {
  static getStubConfig() { return { richtung: 'nach_sylt', tagesliste: false }; }
  static getConfigElement() { return document.createElement('auto-anreise-sylt-card-editor'); }
  setConfig(c) {
    if (!c || !ANREISE_RICHTUNG[c.richtung || 'nach_sylt']) throw new Error('richtung muss nach_sylt oder von_sylt sein');
    this._c = { ...ANREISE_STANDARD, ...c };
    this._dir = ANREISE_RICHTUNG[c.richtung || 'nach_sylt'];
    this._key = null; this._laden(); this._render();
  }
  _laden() { anreiseLaden(this._c.daten_url === undefined ? ANREISE_DATEN_URL : this._c.daten_url); }
  set hass(h) { this._hass = h; this._render(); }
  connectedCallback() {
    this._neu = () => { this._key = null; this._render(); };
    window.addEventListener('auto-anreise-sylt-daten', this._neu);
    this._key = null; this._timer = setInterval(() => { this._laden(); this._render(); }, 30000); this._render();
  }
  disconnectedCallback() { clearInterval(this._timer); window.removeEventListener('auto-anreise-sylt-daten', this._neu); }
  getCardSize() { return this._c && this._c.tagesliste ? 10 : 3; }
  getGridOptions() { return { columns: 12, min_columns: 4 }; }

  _render() {
    if (!this._c) return;
    const c = this._c, dir = this._dir, D = ANREISE_DATEN, pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const parse = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
    const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
    const de = (s) => s.slice(8) + '.' + s.slice(5, 7) + '.';
    const now = new Date(), td = iso(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const st = this._hass && c.datum_entity ? this._hass.states[c.datum_entity] : null;
    let ds = st && /^\d{4}-\d\d-\d\d$/.test(st.state) ? st.state : td; if (ds < td) ds = td;
    const key = [hm, ds, td].join('|'); if (key === this._key) return; this._key = key;
    const provs = (c.anbieter && c.anbieter.length ? c.anbieter : Object.keys(D)).filter((p) => D[p]);
    const per = (p, d) => D[p].periods.find((x) => d >= x.from && d <= x.to);
    const trains = (d) => { const w = parse(d).getDay() || 7, md = d.slice(5), out = [], miss = [];
      for (const p of provs) { const pr = per(p, d); if (!pr) { miss.push(p); continue; }
        for (const t of pr[dir] || []) { const days = t[2], ex = t[3] || [], only = t[4];
          if (days && !String(days).includes(w)) continue; if (ex.includes(md)) continue; if (only && !only.includes(md)) continue;
          out.push({ p, t: t[0], a: t[1] }); } }
      out.sort((x, y) => x.t.localeCompare(y.t)); return { out, miss }; };
    const until = (d, t) => { const p = t.split(':').map(Number), x = parse(d); x.setHours(p[0], p[1]);
      const m = Math.round((x - now) / 60000); return m < 60 ? 'in ' + m + ' Min.' : 'in ' + Math.floor(m / 60) + ' Std. ' + pad(m % 60) + ' Min.'; };
    const routes = [...new Set(provs.map((p) => (D[p].route || {})[dir]).filter(Boolean))];
    const titel = c.titel || (routes.length === 1 ? routes[0] : dir === 'nach_sylt' ? 'Nach Sylt' : 'Von Sylt');
    const alpha = Math.round(Math.min(100, Math.max(10, Number(c.deckkraft) || 70)) * 2.55).toString(16).padStart(2, '0');
    const name = (p) => anreiseEsc(D[p].name), kurz = (p) => anreiseEsc(D[p].kurz || D[p].name);
    const bg = (p) => (/^#[0-9a-f]{6}$/i.test(D[p].color) ? D[p].color : '#607d8b') + alpha;
    const tag = (p) => `<span class="tag" style="background:${bg(p)}">${kurz(p)}</span>`;
    // Hinweis je Verkehrsmittel: bei nur einem Typ ohne Präfix
    const typen = [...new Map(provs.map((p) => [D[p].typ || 'autozug', D[p].hinweis])).entries()].filter((x) => x[1]);
    const TYP = { autozug: 'Autozug', faehre: 'Fähre' };
    const hinweis = typen.map(([t, h]) => (typen.length > 1 ? `<b>${TYP[t] || anreiseEsc(t)}:</b> ` : '') + anreiseEsc(h)).join('<br>');
    const tickets = provs.filter((p) => anreiseUrl(D[p].ticket_url));
    const heute = c.heute_button && c.tagesliste && !!st;

    let h = '';
    if (c.zeige_titel || (c.zeige_hinweis && hinweis) || (c.ticketlink && tickets.length) || heute) {
      h += `<div class="head"><div>${c.zeige_titel ? `<div class="title">${anreiseEsc(titel)}</div>` : ''}${c.zeige_hinweis && hinweis ? `<div class="sub">${hinweis}</div>` : ''}</div>`;
      if ((c.ticketlink && tickets.length) || heute) h += `<div class="tickets">${heute ? `<button class="ticket heute${ds === td ? ' aktiv' : ''}" title="Reisedatum auf heute setzen"><ha-icon icon="mdi:calendar-today"></ha-icon><span>Heute</span></button>` : ''}${c.ticketlink ? tickets.map((p) => `<a class="ticket" href="${anreiseUrl(D[p].ticket_url)}" target="_blank" rel="noopener" title="Tickets ${name(p)}"><ha-icon icon="mdi:ticket-confirmation-outline"></ha-icon><span>${tickets.length > 1 ? anreiseEsc(D[p].ticket_name || D[p].kurz || D[p].name) : 'Tickets'}</span></a>`).join('') : ''}</div>`;
      h += '</div>';
    }
    const n = 3;
    if (c.zeige_naechste) {
      let nx = []; for (let i = 0; i < 4 && nx.length < n; i++) { const d = plus(td, i);
        nx = nx.concat(trains(d).out.filter((x) => i > 0 || x.t > hm).map((x) => ({ d, ...x }))); }
      nx = nx.slice(0, n);
      h += `<div class="nx">${nx.map((x) => `<div class="tile" style="background:${bg(x.p)}"><div class="tp">${name(x.p)}${x.d !== td ? ' · ' + de(x.d) : ''}</div><div class="tt">${x.t}<ha-icon icon="mdi:arrow-right-thin"></ha-icon>${x.a}</div><div class="tu">${until(x.d, x.t)}</div></div>`).join('') || '<div class="hint">Keine Verbindungen im Fahrplan gefunden.</div>'}</div>`;
    }
    if (c.zeige_fahrplaene) h += `<div class="chips">${provs.map((p) => { const pr = per(p, c.tagesliste ? ds : td); return `<span class="chip"><i style="background:${bg(p).slice(0, 7)}"></i>${name(p)}: <b>${pr ? anreiseEsc(pr.label) + '</b>&nbsp;' + de(pr.from) + '–' + de(pr.to) + pr.to.slice(2, 4) : 'kein Fahrplan</b>'}</span>`; }).join('')}</div>`;
    if (c.tagesliste) {
      const r = trains(ds), first = ds === td ? r.out.findIndex((x) => x.t > hm) : -1, WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      h += `<div class="day"><b>${WD[parse(ds).getDay()]}, ${de(ds)}${ds.slice(0, 4)}</b>${ds === td ? ' (heute)' : ''} · ${r.out.length} Verbindungen</div>`;
      h += r.miss.map((p) => `<div class="hint">${name(p)}: Für diesen Tag ist noch kein Fahrplan veröffentlicht.</div>`).join('');
      if (!r.out.length && r.miss.length < provs.length) h += '<div class="hint">An diesem Tag gibt es keine Verbindungen.</div>';
      else if (ds === td && r.out.length && first < 0) h += `<div class="hint">Heute fährt keine Verbindung mehr.${c.zeige_naechste ? ' Die nächsten stehen oben.' : ''}</div>`;
      h += `<div class="list">${r.out.map((x, i) => `<div class="row${ds === td && x.t <= hm ? ' past' : ''}${i === first ? ' next' : ''}"><span class="t">${x.t}</span><ha-icon icon="mdi:arrow-right-thin"></ha-icon><span class="t">${x.a}</span><span></span>${tag(x.p)}</div>`).join('')}</div>`;
    }
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this._lds !== ds) this._man = false; this._lds = ds;
    const old = this.shadowRoot.querySelector('.list'), keep = old && this._man ? old.scrollTop : null;
    this.shadowRoot.innerHTML = `<style>
      ha-card{padding:16px}
      .head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px}
      .title{font-size:18px;font-weight:500}.sub{font-size:12.5px;color:var(--secondary-text-color)}.sub b{font-weight:500}
      .tickets{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
      .ticket{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:500;color:var(--primary-color);text-decoration:none;border:1px solid var(--divider-color);border-radius:16px;padding:4px 10px;white-space:nowrap}
      .ticket ha-icon{--mdc-icon-size:18px}
      button.ticket{background:none;font-family:inherit;cursor:pointer}button.ticket.aktiv{opacity:.5;cursor:default}
      .nx{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin-bottom:12px}
      .tile{color:#fff;border-radius:10px;padding:8px 10px}.tp{font-size:11.5px;opacity:.9}
      .tt{display:flex;align-items:center;flex-wrap:wrap;font-size:19px;font-weight:700;line-height:1.2;font-variant-numeric:tabular-nums}
      .tt ha-icon{--mdc-icon-size:18px;opacity:.85}.tu{font-size:12px}
      .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
      .chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:3px 10px;border-radius:12px;border:1px solid var(--divider-color)}
      .chip i{width:9px;height:9px;border-radius:50%;display:inline-block}
      .day{font-size:13px;margin:2px 0 6px}
      .hint{padding:8px 10px;border-radius:8px;background:rgba(255,152,0,.15);font-size:13px;margin-bottom:6px}
      .list{border-top:1px solid var(--divider-color);position:relative;scrollbar-width:thin}
      .row{display:grid;grid-template-columns:auto auto auto 1fr auto;gap:6px;align-items:center;padding:6px 4px;border-bottom:1px solid var(--divider-color)}
      .row .t{font-weight:700;font-size:15px;font-variant-numeric:tabular-nums}
      .row ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
      .row.past{opacity:.35}.row.next{background:rgba(3,169,244,.14);border-radius:6px}
      .tag{color:#fff;font-size:11px;font-weight:500;padding:2px 8px;border-radius:10px;white-space:nowrap}
    </style><ha-card>${h}</ha-card>`;
    const hb = this.shadowRoot.querySelector('button.heute');
    if (hb) hb.addEventListener('click', () => { if (ds !== td && this._hass) this._hass.callService('input_datetime', 'set_datetime', { entity_id: c.datum_entity, date: td }); });
    const list = this.shadowRoot.querySelector('.list'), z = Number(c.zeilen) || 0;
    if (list && z > 0 && list.children.length > z) {
      // Zeilenhöhe und Position erst messen, wenn die Liste sichtbar ist (Ansicht im Hintergrund, Karte noch nicht eingehängt)
      const fokus = () => {
        const rh = list.children[0].offsetHeight; if (!rh) return false;
        list.style.maxHeight = (z * rh) + 'px'; list.style.overflowY = 'auto';
        const nx = list.querySelector('.row.next'); this._prog = true; list.scrollTop = keep !== null ? keep : nx ? Math.max(0, nx.offsetTop - rh) : list.querySelector('.row.past') && !list.querySelector('.row:not(.past)') ? list.scrollHeight : 0;
        setTimeout(() => { this._prog = false; }, 150); return true; };
      list.style.maxHeight = (z * 33) + 'px'; list.style.overflowY = 'auto';
      list.addEventListener('scroll', () => { if (!this._prog) this._man = true; });
      requestAnimationFrame(() => { if (fokus() || typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(() => { if (fokus()) ro.disconnect(); }); ro.observe(list); });
    }
  }
}
// Alter Name sylt-autozug-card bleibt nutzbar (eigene Unterklasse, weil ein Konstruktor nur einmal registriert werden darf).
class SyltAutozugCardAlias extends AutoAnreiseSyltCard {}
if (!customElements.get('auto-anreise-sylt-card')) customElements.define('auto-anreise-sylt-card', AutoAnreiseSyltCard);
if (!customElements.get('auto-anreise-sylt-card-editor')) customElements.define('auto-anreise-sylt-card-editor', AutoAnreiseSyltCardEditor);
if (!customElements.get('sylt-autozug-card')) customElements.define('sylt-autozug-card', SyltAutozugCardAlias);
window.customCards = window.customCards || [];
if (!window.customCards.some((x) => x.type === 'auto-anreise-sylt-card')) window.customCards.push({ type: 'auto-anreise-sylt-card', name: 'Auto-Anreise Sylt', preview: true,
  description: 'Nächste Verbindungen und Tagesfahrplan für die Auto-Anreise nach Sylt: Autozug Niebüll ↔ Westerland und Fähre Rømø ↔ List.' });
console.info('%c AUTO-ANREISE-SYLT-CARD %c ' + ANREISE_VERSION + ' ', 'color:#fff;background:#ec0016;font-weight:700', 'color:#fff;background:#00838f');
