"""Tests für Auto-Anreise Sylt."""
import json
from pathlib import Path

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.auto_anreise_sylt.const import DATEN_URL, DOMAIN

DATEN = json.loads((Path(__file__).parents[1] / "fahrplan.json").read_text("utf-8"))


async def _einrichten(hass: HomeAssistant, optionen=None):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], optionen or {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    return result["result"]


@pytest.fixture
async def zeit(hass: HomeAssistant, freezer: FrozenDateTimeFactory):
    await hass.config.async_set_time_zone("Europe/Berlin")
    hass.config.language = "de"
    freezer.move_to("2026-12-19T12:00:00+01:00")
    return freezer


async def test_sensoren_live(hass: HomeAssistant, aioclient_mock, zeit) -> None:
    aioclient_mock.get(DATEN_URL, text=json.dumps(DATEN))
    await _einrichten(hass)
    st = hass.states.get("sensor.auto_anreise_sylt_nachste_abfahrt_nach_sylt")
    assert st is not None, [s.entity_id for s in hass.states.async_all()]
    assert dt_util.parse_datetime(st.state) == dt_util.parse_datetime("2026-12-19T12:20:00+01:00")
    assert st.attributes["anbieter"] == "Sylt Shuttle"
    assert len(st.attributes["naechste"]) == 3
    stand = hass.states.get("sensor.auto_anreise_sylt_datenstand")
    assert stand.state == "2026-12-19" and stand.attributes["quelle"] == "live"
    # Anbieter-Sensoren standardmäßig deaktiviert
    reg = er.async_get(hass)
    e = reg.async_get("sensor.auto_anreise_sylt_nachste_abfahrt_nach_sylt_frs_syltfahre")
    assert e is not None and e.disabled_by is er.RegistryEntryDisabler.INTEGRATION
    # Fahrplan fehlt: Autozug Sylt hat ab 20.03.2027 keinen Fahrplan, aber nicht in 30 Tagen
    assert hass.states.get("binary_sensor.auto_anreise_sylt_fahrplan_fehlt").state == "off"


async def test_minute_weiter(hass: HomeAssistant, aioclient_mock, zeit) -> None:
    aioclient_mock.get(DATEN_URL, text=json.dumps(DATEN))
    await _einrichten(hass)
    zeit.move_to("2026-12-19T12:21:00+01:00")
    from pytest_homeassistant_custom_component.common import async_fire_time_changed
    async_fire_time_changed(hass, dt_util.parse_datetime("2026-12-19T12:21:00+01:00"))
    await hass.async_block_till_done()
    st = hass.states.get("sensor.auto_anreise_sylt_nachste_abfahrt_nach_sylt")
    assert dt_util.parse_datetime(st.state) == dt_util.parse_datetime("2026-12-19T12:30:00+01:00")
    assert st.attributes["anbieter"] == "FRS Syltfähre"


async def test_ersatzdaten(hass: HomeAssistant, aioclient_mock, zeit) -> None:
    aioclient_mock.get(DATEN_URL, status=500)
    await _einrichten(hass)
    stand = hass.states.get("sensor.auto_anreise_sylt_datenstand")
    assert stand.attributes["quelle"] == "ersatz"
    assert hass.states.get("sensor.auto_anreise_sylt_nachste_abfahrt_von_sylt").state not in ("unknown", "unavailable")


async def test_aktion_und_kalender(hass: HomeAssistant, aioclient_mock, zeit) -> None:
    aioclient_mock.get(DATEN_URL, text=json.dumps(DATEN))
    await _einrichten(hass, {"anbieter": ["frs"]})
    antwort = await hass.services.async_call(DOMAIN, "verbindungen", {"richtung": "von_sylt", "datum": "2026-12-31"}, blocking=True, return_response=True)
    assert [f["zeit"][11:16] for f in antwort["von_sylt"]] == ["11:30", "13:30", "15:25"]
    assert "nach_sylt" not in antwort
    ent = hass.data["entity_components"]["calendar"].get_entity("calendar.auto_anreise_sylt_verbindungen")
    events = await ent.async_get_events(hass, dt_util.parse_datetime("2026-12-31T00:00:00+01:00"), dt_util.parse_datetime("2027-01-01T00:00:00+01:00"))
    assert len(events) == 6  # 3 hin, 3 zurück
    assert events[0].summary.startswith("Nach Sylt: FRS Syltfähre 10:30")
    assert hass.states.get("calendar.auto_anreise_sylt_verbindungen") is not None


async def test_optionen_url_pruefung(hass: HomeAssistant, aioclient_mock, zeit) -> None:
    aioclient_mock.get(DATEN_URL, text=json.dumps(DATEN))
    entry = await _einrichten(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"daten_url": "http://x"})
    assert result["errors"] == {"daten_url": "url_ungueltig"}
    # nur ein Eintrag erlaubt
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT
