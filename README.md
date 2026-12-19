# Sylt-Autozug Card

Lovelace-Karte für Home Assistant mit den Autozug-Fahrplänen **Niebüll ↔ Westerland** der beiden Anbieter **Sylt Shuttle** (DB, rot) und **Autozug Sylt** (RDC, blau) in einer gemeinsamen Ansicht.

- die nächsten 3 Züge je Richtung mit Restzeit
- Tagesfahrplan für ein wählbares Reisedatum (über einen `input_datetime`-Helfer), scrollbar
- Sommer-, Winter- und Sonderfahrpläne werden automatisch nach Datum gewählt
- Link zum Sylt-Shuttle-Ticketshop
- im UI-Editor vollständig einstellbar

Die Fahrplandaten liegen in [`fahrplan.json`](fahrplan.json) und werden von der Karte live geladen (höchstens alle 6 Stunden). Neue Fahrpläne erscheinen dadurch ohne Update der Karte. Ist GitHub nicht erreichbar, nutzt die Karte die eingebauten Daten.

> Inoffiziell, ohne Gewähr. Die Zeiten sind Verladeschluss-Zeiten; die Abfahrt ist etwa 10 Minuten später. Verbindlich sind die Fahrpläne der Anbieter: [Sylt Shuttle](https://www.syltshuttle.de/syltshuttle-de/fahrplan) · [Autozug Sylt](https://www.autozug-sylt.de/de/fahrplan/).

## Installation (HACS)

HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/n4s-apps/sylt-autozug-card`, Typ **Dashboard**. Danach „Sylt-Autozug Card“ herunterladen und die Seite neu laden.

Für das Reisedatum einen Datums-Helfer anlegen (z. B. `input_datetime.reisedatum`, nur Datum). Ohne Helfer zeigt die Karte immer heute.

## Beispiele

```yaml
type: custom:sylt-autozug-card
richtung: nw            # Niebüll → Westerland
```

```yaml
# kompakt für andere Dashboards: nur die nächsten 3 Züge
type: custom:sylt-autozug-card
richtung: wn            # Westerland → Niebüll
tagesliste: false
ticketlink: false
zeige_hinweis: false
```

## Optionen

| Option | Standard | Beschreibung |
|---|---|---|
| `richtung` | `nw` | `nw` = Niebüll → Westerland, `wn` = Westerland → Niebüll |
| `zeige_titel` | `true` | Titel anzeigen |
| `titel` | Richtung | eigener Titel |
| `zeige_hinweis` | `true` | Zeile „Zeiten = Verladeschluss · Abfahrt ca. 10 Min. später“ |
| `zeige_fahrplaene` | `true` | gültige Fahrpläne je Anbieter (z. B. „Winter 13.12.–12.03.27“) |
| `deckkraft` | `70` | Deckkraft der Anbieterfarben in %, 10–100 |
| `tagesliste` | `true` | Tagesfahrplan anzeigen |
| `zeilen` | `12` | sichtbare Zeilen der Tagesliste, Rest scrollt; `0` = alle |
| `datum_entity` | `input_datetime.reisedatum` | Datums-Helfer für das Reisedatum; ein Datum in der Vergangenheit gilt als heute |
| `anbieter` | beide | Liste aus `ss` (Sylt Shuttle) und `azs` (Autozug Sylt) |
| `ticketlink` | `true` | Button zum Sylt-Shuttle-Ticketshop |
| `daten_url` | `fahrplan.json` dieses Repos | eigene Datenquelle; leer (`''`) = nur eingebaute Daten |

## Datenformat

```json
{ "stand": "2026-12-19",
  "daten": { "ss": { "name": "Sylt Shuttle", "color": "#ec0016", "periods": [
    { "label": "Winter", "from": "2026-12-13", "to": "2027-03-12",
      "nw": [["04:05","04:46","12345"], ["05:20","06:03","",["12-25","12-26","01-01"]]],
      "wn": [...] } ] } } }
```

Zug: `[Verladeschluss, Ankunft, Wochentage, Ausfalltage, nur an]`. Wochentage `"12345"` = Mo–Fr, `""` oder weggelassen = täglich. Ausfall- und Nur-an-Tage im Format `MM-TT`. Ein Sonderzeitraum (z. B. Weihnachten) steht **vor** dem regulären Zeitraum, der erste passende Zeitraum gilt. `node scripts/pruefe-fahrplan.js` prüft das Format; die GitHub-Action macht das bei jedem Push.
