"""Auto-Anreise Sylt: Fahrpläne für Autozug Niebüll ↔ Westerland und Fähre Rømø ↔ List."""
from __future__ import annotations

from datetime import date
from pathlib import Path

import voluptuous as vol

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.util import dt as dt_util

from .const import ANBIETER, DOMAIN, KARTE_URL, VERSION
from .coordinator import AnreiseCoordinator
from .fahrplan import RICHTUNGEN, fahrten_am

PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.CALENDAR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_VERBINDUNGEN = "verbindungen"
SCHEMA_VERBINDUNGEN = vol.Schema(
    {
        vol.Optional("richtung"): vol.In(RICHTUNGEN),
        vol.Optional("datum"): cv.date,
        vol.Optional("anbieter"): vol.All(cv.ensure_list, [vol.In(list(ANBIETER))]),
    }
)

type AnreiseConfigEntry = ConfigEntry[AnreiseCoordinator]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Karte bereitstellen und Aktion registrieren (einmal je Start)."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(KARTE_URL, str(Path(__file__).parent / "frontend" / "auto-anreise-sylt-card.js"), False)]
    )
    add_extra_js_url(hass, f"{KARTE_URL}?v={VERSION}")

    async def verbindungen(call: ServiceCall) -> ServiceResponse:
        eintraege = hass.config_entries.async_loaded_entries(DOMAIN)
        if not eintraege:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="nicht_eingerichtet")
        coord: AnreiseCoordinator = eintraege[0].runtime_data
        tag: date = call.data.get("datum") or dt_util.now(coord.tz).date()
        richtungen = [call.data["richtung"]] if "richtung" in call.data else list(RICHTUNGEN)
        auswahl = call.data.get("anbieter") or coord.auswahl
        return {
            "datum": tag.isoformat(),
            "stand": (coord.data or {}).get("stand"),
            **{r: [f.als_dict() for f in fahrten_am(coord.daten, tag, r, auswahl, coord.tz)] for r in richtungen},
        }

    hass.services.async_register(DOMAIN, SERVICE_VERBINDUNGEN, verbindungen, schema=SCHEMA_VERBINDUNGEN, supports_response=SupportsResponse.ONLY)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: AnreiseConfigEntry) -> bool:
    coord = AnreiseCoordinator(hass, entry)
    await coord.async_config_entry_first_refresh()
    entry.runtime_data = coord
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_neu_laden))
    return True


async def _neu_laden(hass: HomeAssistant, entry: AnreiseConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: AnreiseConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
