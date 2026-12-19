"""Einrichtung über die UI: ein Eintrag, Optionen für Anbieter, Datenquelle und Intervall."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import ANBIETER, CONF_ANBIETER, CONF_DATEN_URL, CONF_INTERVALL, DATEN_URL, DOMAIN, NAME, STANDARD_INTERVALL


def _schema(werte: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(CONF_ANBIETER, default=werte.get(CONF_ANBIETER, [])): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[selector.SelectOptionDict(value=k, label=v) for k, v in ANBIETER.items()],
                    multiple=True,
                    mode=selector.SelectSelectorMode.LIST,
                )
            ),
            vol.Optional(CONF_DATEN_URL, default=werte.get(CONF_DATEN_URL, DATEN_URL)): selector.TextSelector(
                selector.TextSelectorConfig(type=selector.TextSelectorType.URL)
            ),
            vol.Optional(CONF_INTERVALL, default=werte.get(CONF_INTERVALL, STANDARD_INTERVALL)): selector.NumberSelector(
                selector.NumberSelectorConfig(min=1, max=24, step=1, unit_of_measurement="h", mode=selector.NumberSelectorMode.BOX)
            ),
        }
    )


def _pruefen(eingabe: dict[str, Any]) -> dict[str, str]:
    url = eingabe.get(CONF_DATEN_URL, "")
    return {CONF_DATEN_URL: "url_ungueltig"} if url and not url.startswith("https://") else {}


def _bereinigen(eingabe: dict[str, Any]) -> dict[str, Any]:
    return {**eingabe, CONF_INTERVALL: int(eingabe.get(CONF_INTERVALL, STANDARD_INTERVALL))}


class AnreiseConfigFlow(ConfigFlow, domain=DOMAIN):
    """Einrichtung."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        fehler: dict[str, str] = {}
        if user_input is not None:
            fehler = _pruefen(user_input)
            if not fehler:
                return self.async_create_entry(title=NAME, data={}, options=_bereinigen(user_input))
        return self.async_show_form(step_id="user", data_schema=_schema(user_input or {}), errors=fehler)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return AnreiseOptionsFlow()


class AnreiseOptionsFlow(OptionsFlow):
    """Optionen ändern (lädt den Eintrag neu)."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        fehler: dict[str, str] = {}
        if user_input is not None:
            fehler = _pruefen(user_input)
            if not fehler:
                return self.async_create_entry(data=_bereinigen(user_input))
        return self.async_show_form(step_id="init", data_schema=_schema(user_input or dict(self.config_entry.options)), errors=fehler)
