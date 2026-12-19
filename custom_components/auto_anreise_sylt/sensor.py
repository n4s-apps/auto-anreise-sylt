"""Sensoren: nächste Abfahrt je Richtung (optional je Anbieter) und Datenstand."""
from __future__ import annotations

from datetime import date, datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import ANBIETER, VERSION
from .coordinator import AnreiseCoordinator
from .entity import AnreiseEntity
from .fahrplan import RICHTUNGEN, naechste


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    coord: AnreiseCoordinator = entry.runtime_data
    ents: list[SensorEntity] = [NaechsteAbfahrt(coord, r, None) for r in RICHTUNGEN]
    for key in ANBIETER:
        if not coord.auswahl or key in coord.auswahl:
            ents.extend(NaechsteAbfahrt(coord, r, key) for r in RICHTUNGEN)
    ents.append(Datenstand(coord))
    async_add_entities(ents)


class NaechsteAbfahrt(AnreiseEntity, SensorEntity):
    """Zeitstempel der nächsten Verbindung (Verladeschluss bzw. Abfahrt)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, coordinator: AnreiseCoordinator, richtung: str, anbieter: str | None) -> None:
        super().__init__(coordinator, f"naechste_{richtung}" + (f"_{anbieter}" if anbieter else ""))
        self._richtung = richtung
        self._anbieter = anbieter
        if anbieter:
            self._attr_translation_key = f"naechste_{richtung}_anbieter"
            self._attr_translation_placeholders = {"anbieter": ANBIETER[anbieter]}
            self._attr_entity_registry_enabled_default = False
        else:
            self._attr_translation_key = f"naechste_{richtung}"
        self._fahrten: list = []

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._berechnen()
        self.async_on_remove(async_track_time_change(self.hass, self._minute, second=0))

    @callback
    def _minute(self, _now: datetime) -> None:
        self._berechnen()
        self.async_write_ha_state()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._berechnen()
        super()._handle_coordinator_update()

    def _berechnen(self) -> None:
        c = self.coordinator
        auswahl = [self._anbieter] if self._anbieter else c.auswahl
        self._fahrten = naechste(c.daten, dt_util.now(), self._richtung, auswahl, c.tz)

    @property
    def native_value(self) -> datetime | None:
        return self._fahrten[0].zeit if self._fahrten else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        if not self._fahrten:
            return {"naechste": []}
        f = self._fahrten[0]
        return {
            "anbieter": f.name,
            "typ": f.typ,
            "zeitart": f.zeitart,
            "route": f.route,
            "ankunft": f.ankunft.isoformat(),
            "fahrplan": f.fahrplan,
            "naechste": [x.als_dict() for x in self._fahrten],
        }


class Datenstand(AnreiseEntity, SensorEntity):
    """Stand der Fahrplandaten (Diagnose)."""

    _attr_device_class = SensorDeviceClass.DATE
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_translation_key = "datenstand"

    def __init__(self, coordinator: AnreiseCoordinator) -> None:
        super().__init__(coordinator, "datenstand")

    @property
    def native_value(self) -> date | None:
        stand = (self.coordinator.data or {}).get("stand")
        try:
            return date.fromisoformat(stand) if stand else None
        except ValueError:
            return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.coordinator
        return {
            "quelle": c.quelle,
            "letzter_abruf": c.letzter_abruf.isoformat() if c.letzter_abruf else None,
            "fehler": c.fehler,
            "daten_url": c.url,
            "version": VERSION,
        }
