# Auto-Anreise Sylt

Lovelace-Karte für Home Assistant mit allen Verbindungen für die **Anreise mit dem Auto nach Sylt** in einer gemeinsamen Ansicht:

- **Autozug Niebüll ↔ Westerland:** Sylt Shuttle (DB, rot) und Autozug Sylt (RDC, blau)
- **Fähre Rømø ↔ List:** FRS Syltfähre (türkis)

Die Karte bietet:
- die nächsten 3 Verbindungen je Richtung mit Restzeit
- einen Tagesfahrplan für ein wählbares Reisedatum (über einen `input_datetime`-Helfer), scrollbar
- automatische Wahl der Sommer-, Winter-, Feiertags- und Sonderfahrpläne nach Datum
- Ticket-Links je Anbieter
- vollständige Einstellbarkeit im UI-Editor

Die Fahrplandaten liegen in [`fahrplan.json`](fahrplan.json). Die Karte lädt sie live, höchstens alle 6 Stunden, sodass neue Fahrpläne ohne Update der Karte erscheinen. Ist GitHub nicht erreichbar, nutzt die Karte die eingebauten Daten.

> Inoffiziell, ohne Gewähr.
> - **Autozug:** Die Zeiten sind Verladeschluss-Zeiten, die Abfahrt ist etwa 10 Minuten später.
> - **Fähre:** Die Zeiten sind Abfahrtszeiten, der Check-in endet 20 Minuten vorher. Die Ankunft ist berechnet (40 Minuten Überfahrt).
>
> Verbindlich sind die Fahrpläne der Anbieter: [Sylt Shuttle](https://www.syltshuttle.de/syltshuttle-de/fahrplan) · [Autozug Sylt](https://www.autozug-sylt.de/de/fahrplan/) · [FRS Syltfähre](https://www.frs-syltfaehre.de/fahrplan).

## Installation (HACS)

1. HACS öffnen, dann ⋮ → *Benutzerdefinierte Repositories*.
2. `https://github.com/n4s-apps/auto-anreise-sylt` mit dem Typ **Dashboard** eintragen.
3. „Auto-Anreise Sylt“ herunterladen und die Seite neu laden.

Für das Reisedatum einen Datums-Helfer anlegen, z. B. `input_datetime.reisedatum` (nur Datum). Ohne Helfer zeigt die Karte immer heute.

## Beispiele

```yaml
type: custom:auto-anreise-sylt-card
richtung: nach_sylt       # alle Anbieter, Titel „Nach Sylt“
```

```yaml
# nur Autozug, kompakt für andere Dashboards
type: custom:auto-anreise-sylt-card
richtung: von_sylt
anbieter: [ss, azs]
tagesliste: false
ticketlink: false
zeige_hinweis: false
```

```yaml
# nur Fähre
type: custom:auto-anreise-sylt-card
richtung: nach_sylt
anbieter: [frs]
```

Der frühere Kartenname `custom:sylt-autozug-card` und die Richtungen `nw`/`wn` funktionieren weiter: `nw` = `nach_sylt`, `wn` = `von_sylt`.

## Optionen

| Option | Standard | Beschreibung |
|---|---|---|
| `richtung` | `nach_sylt` | `nach_sylt` (Niebüll → Westerland, Rømø → List) oder `von_sylt` |
| `anbieter` | alle | Liste aus `ss` (Sylt Shuttle), `azs` (Autozug Sylt), `frs` (FRS Syltfähre) |
| `zeige_titel` | `true` | Titel anzeigen |
| `titel` | automatisch | eigener Titel; automatisch ist es die Strecke bei nur einer Strecke, sonst „Nach Sylt“ bzw. „Von Sylt“ |
| `zeige_hinweis` | `true` | Hinweis zu den Zeiten (Verladeschluss bzw. Abfahrt) je Verkehrsmittel |
| `zeige_fahrplaene` | `true` | gültige Fahrpläne je Anbieter (z. B. „Winter 13.12.–12.03.27“) |
| `deckkraft` | `70` | Deckkraft der Anbieterfarben in %, 10–100 |
| `tagesliste` | `true` | Tagesfahrplan anzeigen |
| `zeilen` | `12` | sichtbare Zeilen der Tagesliste, der Rest scrollt; `0` = alle |
| `datum_entity` | `input_datetime.reisedatum` | Datums-Helfer für das Reisedatum; ein Datum in der Vergangenheit gilt als heute |
| `ticketlink` | `true` | Ticket-Buttons der Anbieter (Sylt Shuttle, Autozug Sylt, FRS) |
| `daten_url` | `fahrplan.json` dieses Repos | eigene Datenquelle; leer (`''`) = nur eingebaute Daten |

## Datenformat (Version 2)

```json
{ "version": 2, "stand": "2026-12-19",
  "daten": {
    "frs": { "name": "FRS Syltfähre", "kurz": "Fähre", "color": "#00838f",
      "typ": "faehre", "zeit": "abfahrt",
      "hinweis": "Zeiten = Abfahrt · …",
      "ticket_url": "https://…", "fahrplan_url": "https://…",
      "route": { "nach_sylt": "Havneby/Rømø → List", "von_sylt": "List → Havneby/Rømø" },
      "periods": [
        { "label": "Winter", "from": "2027-01-04", "to": "2027-03-19",
          "nach_sylt": [["05:15","05:55","12345"], ["08:30","09:10"]],
          "von_sylt": [...] } ] } } }
```

- **Anbieter:** `typ` ist `autozug` oder `faehre`. `zeit` ist `verladeschluss` oder `abfahrt` und sagt, was die erste Zeit einer Fahrt bedeutet.
- **Fahrt:** `[Zeit, Ankunft, Wochentage, Ausfalltage, nur an]`.
  - Wochentage: `"12345"` = Mo–Fr, `""` oder weggelassen = täglich.
  - Ausfall- und Nur-an-Tage im Format `MM-TT`.
- **Reihenfolge:** Sonderzeiträume (Weihnachten, Feiertage) stehen **vor** den regulären Zeiträumen, denn der erste passende Zeitraum gilt.
- **Prüfung:** `node scripts/pruefe-fahrplan.js` prüft das Format. Die GitHub-Action führt das bei jedem Push aus.
