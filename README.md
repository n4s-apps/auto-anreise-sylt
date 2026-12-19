<img src="https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/custom_components/auto_anreise_sylt/brand/icon.png" alt="" width="96" align="right">

# Auto-Anreise Sylt

Home-Assistant-Integration mit Lovelace-Karte für die **Anreise mit dem Auto nach Sylt**:

- **Autozug Niebüll ↔ Westerland:** Sylt Shuttle (DB, rot) und Autozug Sylt (RDC, blau)
- **Fähre Rømø ↔ List:** FRS Syltfähre (türkis)

Die Integration stellt Sensoren, einen Kalender und eine Aktion für Automationen bereit und bringt die Karte gleich mit.

<p><img src="https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/images/karte.png" alt="Karte mit Tagesfahrplan" width="420"> <img src="https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/images/kompakt.png" alt="Kompakte Karte" width="420"></p>

Die Fahrplandaten liegen in [`fahrplan.json`](fahrplan.json). Integration und Karte laden sie live (Standard: alle 6 Stunden), sodass neue Fahrpläne ohne Update erscheinen. Ist GitHub nicht erreichbar, gelten die mitgelieferten Daten.

> Inoffiziell, ohne Gewähr.
> - **Autozug:** Die Zeiten sind Verladeschluss-Zeiten, die Abfahrt ist etwa 10 Minuten später.
> - **Fähre:** Die Zeiten sind Abfahrtszeiten, der Check-in endet 20 Minuten vorher. Die Ankunft ist berechnet (40 Minuten Überfahrt).
>
> Verbindlich sind die Fahrpläne der Anbieter: [Sylt Shuttle](https://www.syltshuttle.de/syltshuttle-de/fahrplan) · [Autozug Sylt](https://www.autozug-sylt.de/de/fahrplan/) · [FRS Syltfähre](https://www.frs-syltfaehre.de/fahrplan).

## Installation

1. Im Marketplace bzw. in HACS `https://github.com/n4s-apps/auto-anreise-sylt` als benutzerdefiniertes Repository vom Typ **Integration** hinzufügen.
2. „Auto-Anreise Sylt“ herunterladen und Home Assistant neu starten.
3. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** „Auto-Anreise Sylt“ einrichten.

Die Karte wird von der Integration automatisch geladen. Eine eigene Dashboard-Ressource ist nicht nötig. Wer bisher die reine Karte (Typ Dashboard) installiert hatte, entfernt diese Installation; die Kartenkonfiguration bleibt gleich.

## Entitäten

Alle Entitäten gehören zum Gerät „Auto-Anreise Sylt“.

| Entität | Beschreibung |
|---|---|
| `sensor.auto_anreise_sylt_nachste_abfahrt_nach_sylt` | Zeitstempel der nächsten Verbindung nach Sylt. Attribute: `anbieter`, `typ`, `zeitart`, `route`, `ankunft`, `fahrplan`, `naechste` (die nächsten 3) |
| `sensor.auto_anreise_sylt_nachste_abfahrt_von_sylt` | dasselbe für die Richtung von Sylt |
| `sensor.…_nachste_abfahrt_nach_sylt_<anbieter>` / `…_von_sylt_<anbieter>` | je Anbieter, standardmäßig deaktiviert |
| `calendar.auto_anreise_sylt_verbindungen` | alle Verbindungen beider Richtungen als Termine; Beginn = Verladeschluss bzw. Abfahrt, Ende = Ankunft |
| `sensor.auto_anreise_sylt_datenstand` | Diagnose: Stand der Fahrplandaten; Attribute `quelle` (live/ersatz), `letzter_abruf`, `fehler` |
| `binary_sensor.auto_anreise_sylt_fahrplan_fehlt` | Diagnose (Problem): an, wenn für einen Anbieter in den nächsten 30 Tagen kein Fahrplan hinterlegt ist; Attribut `fehlt_ab` |

Die Entitäts-IDs entstehen aus den Namen in der Sprache von Home Assistant. In Englisch heißen sie z. B. `…_next_departure_to_sylt`.

### Aktion `auto_anreise_sylt.verbindungen`

Liefert die Verbindungen eines Tages als Antwort. Alle Felder sind optional: `richtung` (`nach_sylt`/`von_sylt`, leer = beide), `datum` (leer = heute), `anbieter` (`ss`, `azs`, `frs`).

```yaml
action: auto_anreise_sylt.verbindungen
data:
  richtung: von_sylt
  datum: "2026-12-31"
response_variable: fahrplan
```

### Beispiel-Automation: 45 Minuten vor dem nächsten Autozug

```yaml
triggers:
  - trigger: calendar
    event: start
    entity_id: calendar.auto_anreise_sylt_verbindungen
    offset: "-0:45:0"
conditions:
  - condition: template
    value_template: "{{ 'Nach Sylt' in trigger.calendar_event.summary }}"
actions:
  - action: notify.notify
    data:
      message: "{{ trigger.calendar_event.summary }}"
```

### Optionen der Integration

| Option | Standard | Beschreibung |
|---|---|---|
| Anbieter | alle | Auswahl aus Sylt Shuttle, Autozug Sylt, FRS Syltfähre |
| Datenquelle | `fahrplan.json` dieses Repos | eigene Adresse (nur https) |
| Abrufintervall | 6 h | 1–24 Stunden |

## Karte

`custom:auto-anreise-sylt-card` zeigt die nächsten 3 Verbindungen mit Restzeit, die gültigen Fahrpläne und auf Wunsch den Tagesfahrplan (scrollbar) mit Ticket-Links je Anbieter. Ist heute gewählt, sind abgefahrene Verbindungen ausgegraut und die Liste steht auf der nächsten Abfahrt. Für ein anderes Reisedatum einen Datums-Helfer anlegen (siehe unten); ohne Helfer zeigt die Karte immer heute.

### Beispiele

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

### Reisedatum und Links

Helfer anlegen: *Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → Datum und/oder Uhrzeit*, Name „Reisedatum“, Typ **Datum**. Daraus wird `input_datetime.reisedatum`, den die Karte ohne weitere Einstellung nutzt.

<img src="https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/images/reisedatum.png" alt="Reisedatum mit Links" width="420">

```yaml
type: vertical-stack
cards:
  - type: heading
    heading: Reisedatum
    icon: mdi:calendar-arrow-right
  - type: tile
    entity: input_datetime.reisedatum
    name: Reisedatum
    features:
      - type: date-set
    features_position: inline
  - type: markdown
    text_only: true
    content: >-
      Liegt das Datum in der Vergangenheit, zeigen die Karten heute. Fahrpläne:
      [Sylt Shuttle](https://www.syltshuttle.de/syltshuttle-de/fahrplan) ·
      [Autozug Sylt](https://www.autozug-sylt.de/de/fahrplan/) ·
      [FRS Syltfähre](https://www.frs-syltfaehre.de/fahrplan) · Tickets:
      [Sylt Shuttle](https://ticket.syltshuttle.de/svt-webshop/search) ·
      [Autozug Sylt](https://buchung.autozug-sylt.de/) ·
      [FRS](https://booking.frs-syltfaehre.de/booking-website-kernel-frt/book) ·
      Datenstand {{ as_timestamp(states('sensor.auto_anreise_sylt_datenstand'), 0) | timestamp_custom('%d.%m.%Y') }}
```

Der Datenstand kommt aus dem Diagnose-Sensor der Integration. Liegt das Gerät in einem Bereich, trägt die Entität dessen Namen vorne (z. B. `sensor.system_auto_anreise_sylt_datenstand`); dann die ID im Markdown anpassen.

Der frühere Kartenname `custom:sylt-autozug-card` und die Richtungen `nw`/`wn` funktionieren weiter: `nw` = `nach_sylt`, `wn` = `von_sylt`.

### Optionen der Karte

| Option | Standard | Beschreibung |
|---|---|---|
| `richtung` | `nach_sylt` | `nach_sylt` (Niebüll → Westerland, Rømø → List) oder `von_sylt` |
| `anbieter` | alle | Liste aus `ss` (Sylt Shuttle), `azs` (Autozug Sylt), `frs` (FRS Syltfähre) |
| `zeige_titel` | `true` | Titel anzeigen |
| `titel` | automatisch | eigener Titel; automatisch ist es die Strecke bei nur einer Strecke, sonst „Nach Sylt“ bzw. „Von Sylt“ |
| `ticketlink` | `true` | Ticket-Buttons der Anbieter (Sylt Shuttle, Autozug Sylt, FRS) |
| `heute_button` | `true` | Button „Heute“ neben den Ticket-Links, setzt das Reisedatum auf heute (nur mit Datums-Helfer und Tagesfahrplan) |
| `zeige_hinweis` | `true` | Hinweis zu den Zeiten (Verladeschluss bzw. Abfahrt) je Verkehrsmittel |
| `zeige_naechste` | `true` | Kacheln mit den nächsten 3 Verbindungen |
| `zeige_fahrplaene` | `true` | gültige Fahrpläne je Anbieter (z. B. „Winter 13.12.–12.03.27“) |
| `tagesliste` | `true` | Tagesfahrplan anzeigen |
| `zeilen` | `12` | sichtbare Zeilen der Tagesliste, der Rest scrollt; `0` = alle |
| `datum_entity` | `input_datetime.reisedatum` | Datums-Helfer für das Reisedatum; ein Datum in der Vergangenheit gilt als heute. `''` (leer) = kein Helfer, die Karte zeigt immer heute |
| `deckkraft` | `70` | Deckkraft der Anbieterfarben in %, 10–100 |
| `daten_url` | `fahrplan.json` dieses Repos | eigene Datenquelle; leer (`''`) = nur eingebaute Daten |

## Datenformat (Version 2)

```json
{ "version": 2, "stand": "2026-12-19",
  "daten": {
    "frs": { "name": "FRS Syltfähre", "kurz": "Fähre", "color": "#00838f",
      "typ": "faehre", "zeit": "abfahrt",
      "hinweis": "Zeiten = Abfahrt · …",
      "ticket_url": "https://…", "ticket_name": "FRS Fähre", "fahrplan_url": "https://…",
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
