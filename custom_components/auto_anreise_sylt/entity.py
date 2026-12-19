"""Gemeinsame Basis der Entitäten."""
from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, NAME, VERSION
from .coordinator import AnreiseCoordinator


class AnreiseEntity(CoordinatorEntity[AnreiseCoordinator]):
    """Basis: ein Gerät „Auto-Anreise Sylt“ je Eintrag."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: AnreiseCoordinator, schluessel: str) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        self._attr_unique_id = f"{entry.entry_id}_{schluessel}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=NAME,
            manufacturer="n4s-apps",
            model="Fahrpläne Autozug und Fähre",
            sw_version=VERSION,
            entry_type=DeviceEntryType.SERVICE,
            configuration_url="https://github.com/n4s-apps/auto-anreise-sylt",
        )
