"""Datenabruf: fahrplan.json live laden, mit Ersatzdaten aus dem Paket."""
from __future__ import annotations

import json
import logging
from datetime import timedelta
from pathlib import Path
from typing import Any

import aiohttp

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import CONF_ANBIETER, CONF_DATEN_URL, CONF_INTERVALL, DATEN_URL, DOMAIN, STANDARD_INTERVALL, ZEITZONE
from .fahrplan import gueltig

_LOGGER = logging.getLogger(__name__)


class AnreiseCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Hält die Fahrplandaten. Ein fehlgeschlagener Abruf behält die letzten guten Daten."""

    config_entry: ConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        stunden = entry.options.get(CONF_INTERVALL, STANDARD_INTERVALL)
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=timedelta(hours=stunden))
        self.tz = dt_util.get_time_zone(ZEITZONE)
        self.url: str = entry.options.get(CONF_DATEN_URL, DATEN_URL)
        self.auswahl: list[str] = list(entry.options.get(CONF_ANBIETER, []))
        self.quelle = "ersatz"
        self.letzter_abruf = None
        self.fehler: str | None = None

    async def _ersatz(self) -> dict[str, Any]:
        pfad = Path(__file__).parent / "fahrplan_ersatz.json"
        text = await self.hass.async_add_executor_job(pfad.read_text, "utf-8")
        return json.loads(text)

    async def _async_update_data(self) -> dict[str, Any]:
        if self.url:
            try:
                session = async_get_clientsession(self.hass)
                async with session.get(self.url, timeout=aiohttp.ClientTimeout(total=30)) as resp:
                    resp.raise_for_status()
                    j = await resp.json(content_type=None)
                if not gueltig(j.get("daten")):
                    raise ValueError("fahrplan.json hat kein gültiges Format")
                self.quelle, self.fehler, self.letzter_abruf = "live", None, dt_util.utcnow()
                return j
            except (aiohttp.ClientError, TimeoutError, ValueError) as err:
                self.fehler = str(err)
                _LOGGER.warning("Fahrplandaten nicht geladen (%s), behalte vorhandene Daten", err)
                if self.data:
                    return self.data
        j = await self._ersatz()
        self.quelle = "ersatz"
        return j

    @property
    def daten(self) -> dict[str, Any]:
        return (self.data or {}).get("daten", {})
