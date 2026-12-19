// sylt-autozug-card – Fahrpläne der Autozüge Niebüll <-> Westerland (Sylt Shuttle + Autozug Sylt)
// https://github.com/n4s-apps/sylt-autozug-card
// Die Fahrplandaten kommen live aus fahrplan.json im Repo (Option daten_url). SYLT_DATEN unten ist nur der eingebaute Ersatz,
// falls GitHub nicht erreichbar ist. Gepflegt von der monatlichen Claude-Aufgabe "Sylt-Autozug Fahrpläne prüfen".
// Zug: [Verladeschluss, Ankunft, Wochentage ('12345' = Mo-Fr, '' = täglich), Ausfalltage ['MM-TT'], nur an ['MM-TT']]
// Sonderzeitraum steht vor dem regulären Zeitraum (erster Treffer gewinnt).
const SYLT_VERSION = '1.0.0';
let SYLT_STAND = '2026-12-19';
let SYLT_DATEN = {
  ss: { name: 'Sylt Shuttle', color: '#ec0016', periods: [
    { label: 'Winter', from: '2026-12-13', to: '2027-03-12',
      nw: [['04:05','04:46','12345'],['05:20','06:03','',['12-25','12-26','01-01']],['05:50','06:32','',['12-25','12-26','01-01']],['06:50','07:32'],['07:50','08:32'],['09:20','10:03'],['10:50','11:32'],['12:20','13:03'],['13:50','14:32'],['14:50','15:32'],['15:50','16:32'],['17:20','18:03'],['18:50','19:32','',['12-24','12-31']],['20:20','21:03','',['12-24','12-31']]],
      wn: [['05:40','06:30','',['12-25','12-26','01-01']],['06:40','07:30'],['07:10','08:00'],['08:10','09:00'],['09:10','10:00'],['10:40','11:30'],['12:10','13:00'],['13:40','14:30'],['15:10','16:00'],['16:10','17:00'],['17:10','18:00'],['18:40','19:30','',['12-24','12-31']],['20:10','21:00','',['12-24','12-31']]] },
    { label: 'Sommer', from: '2027-03-13', to: '2027-10-31',
      nw: [['04:05','04:46','12345'],['05:20','06:03'],['05:50','06:32','67'],['06:50','07:32'],['07:50','08:32'],['08:20','09:03'],['09:20','10:03'],['09:50','10:32'],['10:50','11:32'],['12:20','13:03'],['13:20','14:03'],['13:50','14:32'],['14:50','15:32'],['15:50','16:32'],['17:20','18:03'],['18:20','19:03'],['19:50','20:32'],['20:50','21:32']],
      wn: [['05:10','06:00'],['05:40','06:30'],['06:40','07:30'],['07:10','08:00'],['08:10','09:00'],['09:10','10:00'],['10:40','11:30'],['11:10','12:00'],['12:10','13:00'],['12:40','13:30'],['13:40','14:30'],['15:10','16:00'],['16:10','17:00'],['17:10','18:00'],['18:40','19:30'],['19:40','20:30'],['20:10','21:00','12347'],['21:10','22:00']] },
  ] },
  azs: { name: 'Autozug Sylt', color: '#2f4f8f', periods: [
    { label: 'Weihnachten', from: '2026-12-24', to: '2027-01-03',
      nw: [['03:50','04:35','',[],['12-24','12-28','12-29','12-30','12-31']],['04:30','05:20','',[],['12-24','12-28','12-29','12-30','12-31']],['06:20','07:05','',[],['12-24','12-28','12-29','12-30','12-31']],['07:20','08:05','',[],['12-24','12-27','12-28','12-29','12-30','12-31','01-02','01-03']],['08:50','09:35'],['10:20','11:05'],['11:50','12:35'],['12:50','13:35'],['14:20','15:05'],['15:20','16:05','',[],['12-25','12-26','12-27','12-28','12-29','12-30','01-01','01-02','01-03']],['16:50','17:35','',[],['12-24','12-25','12-26','12-27','12-28','12-29','12-30','01-01','01-02','01-03']],['17:50','18:35','',[],['12-25','12-26','12-27','12-28','12-29','12-30','01-01','01-02','01-03']],['19:20','20:05','',[],['12-25','12-26','12-27','12-28','12-29','12-30','01-01']]],
      wn: [['06:10','07:00','',[],['12-24','12-28','12-29','12-30','12-31','01-02','01-03']],['07:40','08:30','',[],['12-24','12-27','12-28','12-29','12-30','12-31','01-02','01-03']],['08:40','09:30'],['10:10','11:00'],['11:40','12:30'],['13:10','14:00'],['14:10','15:00'],['15:40','16:30'],['16:40','17:30','',[],['12-25','12-26','12-27','12-28','12-29','12-30','01-01','01-02','01-03']],['18:10','19:00','',[],['12-25','12-26','12-27','12-28','12-29','12-30','01-01','01-02','01-03']],['19:10','20:00','',[],['12-28','12-29','12-30','01-01','01-02','01-03']]] },
    { label: 'Winter', from: '2026-12-13', to: '2027-03-19',
      nw: [['03:50','04:35','12345'],['04:30','05:20','12345'],['06:20','07:05','12345'],['07:20','08:05'],['08:50','09:35'],['10:20','11:05'],['11:50','12:35'],['12:50','13:35'],['14:20','15:05'],['15:20','16:05'],['16:50','17:35'],['17:50','18:35'],['19:20','20:05','5']],
      wn: [['06:10','07:00','12345'],['07:40','08:30'],['08:40','09:30'],['10:10','11:00'],['11:40','12:30'],['13:10','14:00'],['14:10','15:00'],['15:40','16:30'],['16:40','17:30'],['18:10','19:00']] },
  ] },
};
const SYLT_TICKET_URL = 'https://ticket.syltshuttle.de/svt-webshop/search';
const SYLT_DATEN_URL = 'https://raw.githubusercontent.com/n4s-apps/sylt-autozug-card/main/fahrplan.json';
const SYLT_LADEN = { url: null, zeit: 0, laeuft: false };
// Lädt fahrplan.json höchstens alle 6 Stunden (für alle Karten gemeinsam) und meldet neue Daten per Event.
function syltLaden(url) {
  if (!url || SYLT_LADEN.laeuft || (SYLT_LADEN.url === url && Date.now() - SYLT_LADEN.zeit < 6 * 3600e3)) return;
  SYLT_LADEN.laeuft = true; SYLT_LADEN.url = url; SYLT_LADEN.zeit = Date.now();
  fetch(url + (url.includes('?') ? '&' : '?') + 'h=' + Math.floor(Date.now() / 3600e3), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const d = j && j.daten;
      const ok = d && typeof d === 'object' && Object.values(d).length && Object.values(d).every((p) => p && p.name && p.color && Array.isArray(p.periods)
        && p.periods.every((x) => x.from && x.to && Array.isArray(x.nw) && Array.isArray(x.wn)));
      if (!ok) { if (j) console.warn('sylt-autozug-card: fahrplan.json ungültig, eingebaute Daten bleiben aktiv'); return; }
      SYLT_DATEN = d; SYLT_STAND = j.stand || SYLT_STAND;
      window.dispatchEvent(new Event('sylt-autozug-daten'));
    })
    .catch((e) => console.warn('sylt-autozug-card: fahrplan.json nicht geladen, eingebaute Daten aktiv', e))
    .finally(() => { SYLT_LADEN.laeuft = false; });
}

class SyltAutozugCard extends HTMLElement {
  static getStubConfig() { return { richtung: 'nw', tagesliste: false }; }
  static getConfigForm() {
    return { schema: [
      { name: 'richtung', required: true, selector: { select: { mode: 'dropdown', options: [
        { value: 'nw', label: 'Niebüll → Westerland' }, { value: 'wn', label: 'Westerland → Niebüll' }] } } },
      { name: 'zeige_titel', selector: { boolean: {} } },
      { name: 'titel', selector: { text: {} } },
      { name: 'zeige_hinweis', selector: { boolean: {} } },
      { name: 'zeige_fahrplaene', selector: { boolean: {} } },
      { name: 'deckkraft', selector: { number: { min: 10, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } },
      { name: 'tagesliste', selector: { boolean: {} } },
      { name: 'zeilen', selector: { number: { min: 0, max: 40, step: 1, mode: 'box' } } },
      { name: 'datum_entity', selector: { entity: { domain: 'input_datetime' } } },
      { name: 'anbieter', selector: { select: { multiple: true, options: [
        { value: 'ss', label: 'Sylt Shuttle' }, { value: 'azs', label: 'Autozug Sylt' }] } } },
      { name: 'ticketlink', selector: { boolean: {} } },
    ], computeLabel: (s) => ({ richtung: 'Richtung', zeige_titel: 'Titel anzeigen', titel: 'Eigener Titel (optional)', zeige_hinweis: 'Hinweis „Zeiten = Verladeschluss“ anzeigen', zeige_fahrplaene: 'Gültige Fahrpläne anzeigen (z. B. Winter 13.12.–12.03.27)',
      deckkraft: 'Deckkraft der Farben', tagesliste: 'Fahrplan des Tages anzeigen', zeilen: 'Sichtbare Zeilen der Tagesliste (0 = alle, Rest scrollt)', datum_entity: 'Datums-Helfer für die Tagesliste',
      anbieter: 'Anbieter (leer = beide)', ticketlink: 'Link zum Sylt-Shuttle-Ticketshop' }[s.name]) };
  }
  setConfig(c) {
    if (!c || !['nw', 'wn'].includes(c.richtung || 'nw')) throw new Error('richtung muss nw oder wn sein');
    this._c = { richtung: 'nw', zeige_titel: true, zeige_hinweis: true, zeige_fahrplaene: true, deckkraft: 70, tagesliste: true, zeilen: 12, datum_entity: 'input_datetime.reisedatum', ticketlink: true, ...c };
    this._key = null; syltLaden(this._c.daten_url === undefined ? SYLT_DATEN_URL : this._c.daten_url); this._render();
  }
  set hass(h) { this._hass = h; this._render(); }
  connectedCallback() {
    this._neu = () => { this._key = null; this._render(); };
    window.addEventListener('sylt-autozug-daten', this._neu);
    this._key = null; this._timer = setInterval(() => { syltLaden(this._c.daten_url === undefined ? SYLT_DATEN_URL : this._c.daten_url); this._render(); }, 30000); this._render();
  }
  disconnectedCallback() { clearInterval(this._timer); window.removeEventListener('sylt-autozug-daten', this._neu); }
  getCardSize() { return this._c && this._c.tagesliste ? 10 : 3; }
  getGridOptions() { return { columns: 12, min_columns: 4 }; }

  _render() {
    if (!this._c) return;
    const c = this._c, pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const parse = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
    const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
    const de = (s) => s.slice(8) + '.' + s.slice(5, 7) + '.';
    const now = new Date(), td = iso(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const st = this._hass && c.datum_entity ? this._hass.states[c.datum_entity] : null;
    let ds = st && /^\d{4}-\d\d-\d\d$/.test(st.state) ? st.state : td; if (ds < td) ds = td;
    const key = [hm, ds, td].join('|'); if (key === this._key) return; this._key = key;
    const provs = (c.anbieter && c.anbieter.length ? c.anbieter : Object.keys(SYLT_DATEN)).filter((p) => SYLT_DATEN[p]);
    const per = (p, d) => SYLT_DATEN[p].periods.find((x) => d >= x.from && d <= x.to);
    const trains = (d) => { const w = parse(d).getDay() || 7, md = d.slice(5), out = [], miss = [];
      for (const p of provs) { const pr = per(p, d); if (!pr) { miss.push(p); continue; }
        for (const t of pr[c.richtung]) { const days = t[2], ex = t[3] || [], only = t[4];
          if (days && !String(days).includes(w)) continue; if (ex.includes(md)) continue; if (only && !only.includes(md)) continue;
          out.push({ p, t: t[0], a: t[1] }); } }
      out.sort((x, y) => x.t.localeCompare(y.t)); return { out, miss }; };
    const until = (d, t) => { const p = t.split(':').map(Number), x = parse(d); x.setHours(p[0], p[1]);
      const m = Math.round((x - now) / 60000); return m < 60 ? 'in ' + m + ' Min.' : 'in ' + Math.floor(m / 60) + ' Std. ' + pad(m % 60) + ' Min.'; };
    const titel = c.titel || (c.richtung === 'nw' ? 'Niebüll → Westerland' : 'Westerland → Niebüll');
    const alpha = Math.round(Math.min(100, Math.max(10, Number(c.deckkraft) || 70)) * 2.55).toString(16).padStart(2, '0');
    const bg = (p) => SYLT_DATEN[p].color + alpha;
    const tag = (p) => `<span class="tag" style="background:${bg(p)}">${SYLT_DATEN[p].name}</span>`;

    let h = '';
    if (c.zeige_titel || c.zeige_hinweis || c.ticketlink) {
      h += `<div class="head"><div>${c.zeige_titel ? `<div class="title">${titel}</div>` : ''}${c.zeige_hinweis ? '<div class="sub">Zeiten = Verladeschluss · Abfahrt ca. 10 Min. später</div>' : ''}</div>`;
      if (c.ticketlink) h += `<a class="ticket" href="${SYLT_TICKET_URL}" target="_blank" rel="noopener" title="Sylt Shuttle Ticketshop"><ha-icon icon="mdi:ticket-confirmation-outline"></ha-icon><span>Tickets</span></a>`;
      h += '</div>';
    }
    const n = 3;
    {
      let nx = []; for (let i = 0; i < 4 && nx.length < n; i++) { const d = plus(td, i);
        nx = nx.concat(trains(d).out.filter((x) => i > 0 || x.t > hm).map((x) => ({ d, ...x }))); }
      nx = nx.slice(0, n);
      h += `<div class="nx">${nx.map((x) => `<div class="tile" style="background:${bg(x.p)}"><div class="tp">${SYLT_DATEN[x.p].name}${x.d !== td ? ' · ' + de(x.d) : ''}</div><div class="tt">${x.t}<ha-icon icon="mdi:arrow-right-thin"></ha-icon>${x.a}</div><div class="tu">${until(x.d, x.t)}</div></div>`).join('') || '<div class="hint">Keine Züge im Fahrplan gefunden.</div>'}</div>`;
    }
    if (c.zeige_fahrplaene) h += `<div class="chips">${provs.map((p) => { const pr = per(p, c.tagesliste ? ds : td); return `<span class="chip"><i style="background:${SYLT_DATEN[p].color}"></i>${SYLT_DATEN[p].name}: <b>${pr ? pr.label + '</b>&nbsp;' + de(pr.from) + '–' + de(pr.to) + pr.to.slice(2, 4) : 'kein Fahrplan</b>'}</span>`; }).join('')}</div>`;
    if (c.tagesliste) {
      const r = trains(ds), first = ds === td ? r.out.findIndex((x) => x.t > hm) : -1, WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      h += `<div class="day"><b>${WD[parse(ds).getDay()]}, ${de(ds)}${ds.slice(0, 4)}</b>${ds === td ? ' (heute)' : ''} · ${r.out.length} Züge</div>`;
      h += r.miss.map((p) => `<div class="hint">${SYLT_DATEN[p].name}: Für diesen Tag ist noch kein Fahrplan veröffentlicht.</div>`).join('');
      h += `<div class="list">${r.out.map((x, i) => `<div class="row${ds === td && x.t <= hm ? ' past' : ''}${i === first ? ' next' : ''}"><span class="t">${x.t}</span><ha-icon icon="mdi:arrow-right-thin"></ha-icon><span class="t">${x.a}</span><span></span>${tag(x.p)}</div>`).join('')}</div>`;
    }
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this._lds !== ds) this._man = false; this._lds = ds;
    const old = this.shadowRoot.querySelector('.list'), keep = old && this._man ? old.scrollTop : null;
    this.shadowRoot.innerHTML = `<style>
      ha-card{padding:16px}
      .head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px}
      .title{font-size:18px;font-weight:500}.sub{font-size:12.5px;color:var(--secondary-text-color)}
      .ticket{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:500;color:var(--primary-color);text-decoration:none;border:1px solid var(--divider-color);border-radius:16px;padding:4px 10px;white-space:nowrap}
      .ticket ha-icon{--mdc-icon-size:18px}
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
    const list = this.shadowRoot.querySelector('.list'), z = Number(c.zeilen) || 0;
    if (list && z > 0 && list.children.length > z) requestAnimationFrame(() => {
      const rh = list.children[0].offsetHeight || 33; list.style.maxHeight = (z * rh) + 'px'; list.style.overflowY = 'auto';
      const nx = list.querySelector('.row.next'); this._prog = true; list.scrollTop = keep !== null ? keep : nx ? Math.max(0, nx.offsetTop - rh) : 0;
      setTimeout(() => { this._prog = false; }, 150); list.addEventListener('scroll', () => { if (!this._prog) this._man = true; }); });
  }
}
if (!customElements.get('sylt-autozug-card')) customElements.define('sylt-autozug-card', SyltAutozugCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((x) => x.type === 'sylt-autozug-card')) window.customCards.push({ type: 'sylt-autozug-card', name: 'Sylt-Autozug', preview: true,
  description: 'Nächste Autozüge und Tagesfahrplan Niebüll ↔ Westerland (Sylt Shuttle + Autozug Sylt).' });
console.info('%c SYLT-AUTOZUG-CARD %c ' + SYLT_VERSION + ' ', 'color:#fff;background:#ec0016;font-weight:700', 'color:#fff;background:#2f4f8f');
