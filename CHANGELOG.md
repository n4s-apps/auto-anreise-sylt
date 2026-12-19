# Änderungen

## 3.3.1

- Editor: Ticket-Links und Heute-Button direkt unter dem eigenen Titel

## 3.3.0

- Button „Heute“ neben den Ticket-Links setzt das Reisedatum auf heute (Option `heute_button`)
- Datums-Helfer im Editor leeren heißt jetzt „kein Helfer“: Die Karte zeigt dann immer heute (vorher galt wieder der Standard-Helfer)
- Tagesfahrplan: Hinweis, wenn heute keine Verbindung mehr fährt (Liste steht dann am Ende) oder es an dem Tag gar keine gibt

## 3.2.1

- Optionen im Editor in der Reihenfolge der Anzeige; Datums-Helfer und Deckkraft am Ende

## 3.2.0

- Karten-Editor zeigt nicht gesetzte Optionen mit ihrem Standardwert (vorher erschienen sie als „aus“, bis man umschaltete) und speichert nur Abweichungen
- Neue Option `zeige_naechste`: Kacheln mit den nächsten 3 Verbindungen ein- oder ausblenden
- Hilfetexte im Editor, u. a. „Standard 12“ bei den sichtbaren Zeilen und „Standard 70 %“ bei der Deckkraft

## 3.1.0

- Tagesliste: Liste springt auch dann zur nächsten Abfahrt, wenn die Karte beim Laden noch nicht sichtbar war (z. B. Ansicht im Hintergrund)
- Ticket-Button der Fähre heißt „FRS Fähre“ (neues Feld `ticket_name` im Datenformat)
- Eigenes Icon für Home Assistant (ab 2026.3) und den Marketplace
- README mit Screenshots und Beispielen für Reisedatum und Link-Markdown

## 3.0.0

Aus der Karte wird eine Integration mit Karte.

### Neu
- Sensoren „Nächste Abfahrt nach Sylt“ und „… von Sylt“ (Zeitstempel, Attribute mit Anbieter, Ankunft, Fahrplan und den nächsten 3 Verbindungen), optional je Anbieter (standardmäßig deaktiviert)
- Kalender „Verbindungen“ mit allen Verbindungen, nutzbar mit dem Kalender-Trigger samt Vorlauf
- Diagnose: Datenstand (live/Ersatzdaten) und „Fahrplan fehlt“
- Aktion `auto_anreise_sylt.verbindungen` liefert den Tagesfahrplan als Antwort
- Einrichtung über die UI: Anbieter, Datenquelle, Abrufintervall
- Die Karte wird mitgeliefert und automatisch geladen

### Umstieg von der reinen Karte
Repository im Marketplace/HACS als Typ **Integration** hinzufügen, „Auto-Anreise Sylt“ installieren, Home Assistant neu starten und die Integration einrichten. Die bisherige Installation vom Typ Dashboard entfernen. Dashboards bleiben unverändert.

Enthält Fahrpläne von Sylt Shuttle, Autozug Sylt und FRS Syltfähre (Stand 19.12.2026).

## 2.0.1

- Ticketshop Autozug Sylt

## 2.0.0

- FRS Syltfähre, Datenformat 2, Richtung nach/von Sylt, neuer Name Auto-Anreise Sylt
