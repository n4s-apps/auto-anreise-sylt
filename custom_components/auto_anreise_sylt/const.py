"""Konstanten für Auto-Anreise Sylt."""
from __future__ import annotations

from datetime import timedelta

DOMAIN = "auto_anreise_sylt"
VERSION = "3.0.0"
NAME = "Auto-Anreise Sylt"
DATEN_URL = "https://raw.githubusercontent.com/n4s-apps/auto-anreise-sylt/main/fahrplan.json"
ZEITZONE = "Europe/Berlin"
ANBIETER = {"ss": "Sylt Shuttle", "azs": "Autozug Sylt", "frs": "FRS Syltfähre"}

CONF_ANBIETER = "anbieter"
CONF_DATEN_URL = "daten_url"
CONF_INTERVALL = "intervall"  # Stunden
STANDARD_INTERVALL = 6

KARTE_URL = f"/{DOMAIN}/auto-anreise-sylt-card.js"
FEHLT_TAGE = 30
KALENDER_MAX_TAGE = 400
