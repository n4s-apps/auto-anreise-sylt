"""Fahrplanlogik für Auto-Anreise Sylt (ohne Home-Assistant-Abhängigkeiten).

Datenformat (fahrplan.json, Version 2):
  daten.<anbieter>.periods[] = {label, from, to, nach_sylt: [...], von_sylt: [...]}
  Fahrt = [Zeit, Ankunft, Wochentage ("12345" = Mo-Fr, "" = täglich), Ausfalltage ["MM-TT"], nur an ["MM-TT"]]
  Sonderzeiträume stehen vor regulären Zeiträumen; der erste passende Zeitraum gilt.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, tzinfo
import re
from typing import Any

RICHTUNGEN = ("nach_sylt", "von_sylt")
_ZEIT = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
_TAG = re.compile(r"^\d{4}-\d\d-\d\d$")


@dataclass(frozen=True)
class Fahrt:
    """Eine Verbindung an einem bestimmten Tag."""

    anbieter: str
    name: str
    typ: str
    zeitart: str
    richtung: str
    route: str
    zeit: datetime
    ankunft: datetime
    fahrplan: str

    def als_dict(self) -> dict[str, Any]:
        """Für Attribute und Aktionsantworten."""
        return {
            "anbieter": self.anbieter,
            "name": self.name,
            "typ": self.typ,
            "zeitart": self.zeitart,
            "richtung": self.richtung,
            "route": self.route,
            "zeit": self.zeit.isoformat(),
            "ankunft": self.ankunft.isoformat(),
            "fahrplan": self.fahrplan,
        }


def gueltig(daten: Any) -> bool:
    """Prüft das Datenformat grob (wie die Karte)."""
    if not isinstance(daten, dict) or not daten:
        return False
    for p in daten.values():
        if not isinstance(p, dict) or not p.get("name") or not isinstance(p.get("periods"), list):
            return False
        for x in p["periods"]:
            if not isinstance(x, dict) or not _TAG.match(str(x.get("from", ""))) or not _TAG.match(str(x.get("to", ""))):
                return False
            for r in RICHTUNGEN:
                if not isinstance(x.get(r), list):
                    return False
                for t in x[r]:
                    if not isinstance(t, list) or len(t) < 2 or not _ZEIT.match(str(t[0])) or not _ZEIT.match(str(t[1])):
                        return False
    return True


def zeitraum(anbieter: dict[str, Any], tag: date) -> dict[str, Any] | None:
    """Erster passender Zeitraum eines Anbieters für einen Tag."""
    ds = tag.isoformat()
    for x in anbieter.get("periods", []):
        if x["from"] <= ds <= x["to"]:
            return x
    return None


def fahrten_am(daten: dict[str, Any], tag: date, richtung: str, auswahl: list[str] | None, tz: tzinfo) -> list[Fahrt]:
    """Alle Verbindungen eines Tages in einer Richtung, nach Zeit sortiert."""
    md = tag.strftime("%m-%d")
    wt = str(tag.isoweekday())
    aus: list[Fahrt] = []
    for key, p in daten.items():
        if auswahl and key not in auswahl:
            continue
        per = zeitraum(p, tag)
        if per is None:
            continue
        for t in per.get(richtung, []):
            tage = t[2] if len(t) > 2 else ""
            ausfall = t[3] if len(t) > 3 else []
            nur = t[4] if len(t) > 4 else None
            if tage and wt not in str(tage):
                continue
            if md in ausfall or (nur is not None and md not in nur):
                continue
            ab = datetime.combine(tag, time.fromisoformat(t[0]), tz)
            an = datetime.combine(tag, time.fromisoformat(t[1]), tz)
            if an < ab:
                an += timedelta(days=1)
            aus.append(
                Fahrt(
                    anbieter=key,
                    name=p.get("name", key),
                    typ=p.get("typ", "autozug"),
                    zeitart=p.get("zeit", "verladeschluss"),
                    richtung=richtung,
                    route=(p.get("route") or {}).get(richtung, ""),
                    zeit=ab,
                    ankunft=an,
                    fahrplan=per.get("label", ""),
                )
            )
    aus.sort(key=lambda f: (f.zeit, f.anbieter))
    return aus


def naechste(daten: dict[str, Any], jetzt: datetime, richtung: str, auswahl: list[str] | None, tz: tzinfo, anzahl: int = 3, tage: int = 4) -> list[Fahrt]:
    """Die nächsten Verbindungen ab jetzt (über Tagesgrenzen hinweg)."""
    lokal = jetzt.astimezone(tz)
    aus: list[Fahrt] = []
    for i in range(tage):
        tag = lokal.date() + timedelta(days=i)
        aus.extend(f for f in fahrten_am(daten, tag, richtung, auswahl, tz) if f.zeit > lokal)
        if len(aus) >= anzahl:
            break
    return aus[:anzahl]


def fehlende(daten: dict[str, Any], ab: date, tage: int, auswahl: list[str] | None) -> dict[str, str]:
    """Anbieter ohne Fahrplan im Zeitraum: {anbieter: erster Tag ohne Fahrplan}."""
    aus: dict[str, str] = {}
    for key, p in daten.items():
        if auswahl and key not in auswahl:
            continue
        for i in range(tage):
            tag = ab + timedelta(days=i)
            if zeitraum(p, tag) is None:
                aus[key] = tag.isoformat()
                break
    return aus
