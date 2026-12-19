# Änderungen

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
