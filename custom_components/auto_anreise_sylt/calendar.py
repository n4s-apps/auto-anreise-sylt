"""Kalender mit allen Verbindungen (für Kalender-Trigger mit Vorlauf und die Kalenderkarte)."""
from __future__ import annotations

from datetime import datetime, timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import KALENDER_MAX_TAGE
from .coordinator import AnreiseCoordinator
from .entity import AnreiseEntity
from .fahrplan import RICHTUNGEN, Fahrt, fahrten_am, naechste

RICHTUNG_TEXT = {"nach_sylt": "Nach Sylt", "von_sylt": "Von Sylt"}
ZEIT_TEXT = {"verladeschluss": "Verladeschluss", "abfahrt": "Abfahrt"}


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    async_add_entities([AnreiseKalender(entry.runtime_data)])


def _termin(f: Fahrt) -> CalendarEvent:
    return CalendarEvent(
        start=f.zeit,
        end=f.ankunft,
        summary=f"{RICHTUNG_TEXT[f.richtung]}: {f.name} {f.zeit:%H:%M} → {f.ankunft:%H:%M}",
        description=f"{f.route} · Zeit = {ZEIT_TEXT.get(f.zeitart, f.zeitart)} · Fahrplan {f.fahrplan}",
        location=f.route,
        uid=f"{f.anbieter}-{f.richtung}-{f.zeit.isoformat()}",
    )


class AnreiseKalender(AnreiseEntity, CalendarEntity):
    """Alle Verbindungen beider Richtungen als Termine (Beginn = Verladeschluss bzw. Abfahrt)."""

    _attr_translation_key = "kalender"

    def __init__(self, coordinator: AnreiseCoordinator) -> None:
        super().__init__(coordinator, "kalender")

    @property
    def event(self) -> CalendarEvent | None:
        c = self.coordinator
        jetzt = dt_util.now()
        kandidaten = [f for r in RICHTUNGEN for f in naechste(c.daten, jetzt, r, c.auswahl, c.tz, anzahl=1)]
        return _termin(min(kandidaten, key=lambda f: f.zeit)) if kandidaten else None

    async def async_get_events(self, hass: HomeAssistant, start_date: datetime, end_date: datetime) -> list[CalendarEvent]:
        c = self.coordinator
        tag = start_date.astimezone(c.tz).date() - timedelta(days=1)
        ende = min(end_date.astimezone(c.tz).date(), tag + timedelta(days=KALENDER_MAX_TAGE))
        aus: list[CalendarEvent] = []
        while tag <= ende:
            for r in RICHTUNGEN:
                for f in fahrten_am(c.daten, tag, r, c.auswahl, c.tz):
                    if f.ankunft > start_date and f.zeit < end_date:
                        aus.append(_termin(f))
            tag += timedelta(days=1)
        aus.sort(key=lambda e: e.start)
        return aus
