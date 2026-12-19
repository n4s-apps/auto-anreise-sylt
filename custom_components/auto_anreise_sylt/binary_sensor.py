"""Problem-Sensor: für einen Anbieter fehlt in den nächsten Tagen ein Fahrplan."""
from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import FEHLT_TAGE
from .coordinator import AnreiseCoordinator
from .entity import AnreiseEntity
from .fahrplan import fehlende


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    async_add_entities([FahrplanFehlt(entry.runtime_data)])


class FahrplanFehlt(AnreiseEntity, BinarySensorEntity):
    """An, wenn für einen gewählten Anbieter in den nächsten 30 Tagen kein Fahrplan hinterlegt ist."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_translation_key = "fahrplan_fehlt"

    def __init__(self, coordinator: AnreiseCoordinator) -> None:
        super().__init__(coordinator, "fahrplan_fehlt")
        self._fehlt: dict[str, str] = {}

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._berechnen()
        self.async_on_remove(async_track_time_change(self.hass, self._taeglich, hour=0, minute=5, second=0))

    @callback
    def _taeglich(self, _now) -> None:
        self._berechnen()
        self.async_write_ha_state()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._berechnen()
        super()._handle_coordinator_update()

    def _berechnen(self) -> None:
        c = self.coordinator
        self._fehlt = fehlende(c.daten, dt_util.now(c.tz).date(), FEHLT_TAGE, c.auswahl)

    @property
    def is_on(self) -> bool:
        return bool(self._fehlt)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        namen = {k: p.get("name", k) for k, p in self.coordinator.daten.items()}
        return {"fehlt_ab": {namen.get(k, k): v for k, v in self._fehlt.items()}}
