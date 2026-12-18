"""Bygger temperatur_data.js: ett värde per dygn (hela anläggningen) och ett per månad
(badet och restaurangen var för sig).

Kör i mappen temperatur/ute/:  python bygg_temperatur.py
Temperaturerna ligger i data/temp_2026.json (Open-Meteo, Historical Weather API,
55,72 N 13,03 Ö). Saknas filen hämtas den. Månaderna läses ur data.md (undermätarna)
och data/temp_manad.json (månadens medeltemperatur, samma källa).
"""
import calendar
import datetime as dt
import json
import pathlib
import re
import statistics
import sys
import urllib.request

HAR = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HAR.parent.parent / "oppettider"))
import bygg_profiler as profiler  # noqa: E402

TEMPFIL = HAR / "data" / "temp_2026.json"
URL = ("https://archive-api.open-meteo.com/v1/archive?latitude=55.72&longitude=13.03"
       "&start_date=2026-01-01&end_date=2026-11-30&hourly=temperature_2m&timezone=Europe%2FStockholm")


def las_temperaturer():
    """Ett dygn per rad: {"2026-01-01": [24 timvärden]}."""
    if not TEMPFIL.exists():
        with urllib.request.urlopen(URL) as svar:
            h = json.load(svar)["hourly"]
        dygn = {}
        for tid, v in zip(h["time"], h["temperature_2m"]):
            dygn.setdefault(tid[:10], []).append(v)
        rader = ",\n".join(f' "{d}": {json.dumps(v)}' for d, v in dygn.items())
        TEMPFIL.write_text("{\n" + rader + "\n}\n", encoding="utf-8", newline="\n")
    return json.loads(TEMPFIL.read_text(encoding="utf-8"))


MANADSFIL = HAR / "data" / "temp_manad.json"
KORTA = "Jan Feb Mar Apr Maj Jun Jul Aug Sep Okt Nov Dec".split()


def manader():
    """Badet = två bastuaggregat och varmvatten (undermätare), restaurangen = resten.
    Februari-juli 2025 utelämnas: badet var stängt helt eller delvis för ombyggnad."""
    temp = json.loads(MANADSFIL.read_text(encoding="utf-8"))
    ut = []
    for rad in (HAR.parent.parent / "data.md").read_text(encoding="utf-8").splitlines():
        falt = [f.strip() for f in rad.split("|")]
        traff = re.match(r"(\w{3}) (20\d\d)$", falt[1]) if len(falt) > 9 else None
        if not traff or traff[1] not in KORTA:
            continue
        ar, manad = int(traff[2]), KORTA.index(traff[1]) + 1
        nyckel = f"{ar}-{manad:02d}"
        if "2025-02" <= nyckel <= "2025-07":
            continue
        dagar = calendar.monthrange(ar, manad)[1]
        bad, rest = (int(re.sub(r"\D", "", f)) for f in falt[3:5])
        ut.append({"manad": nyckel, "temp": temp[nyckel],
                   "bad": round(bad / dagar, 1), "rest": round(rest / dagar, 1)})
    return ut


def main():
    temp = las_temperaturer()
    dygn = {}
    for tid, kwh in profiler.las_timvarden(profiler.MATFIL):
        dygn.setdefault(tid.date(), []).append((tid.hour, kwh))
    rader = []
    for datum, timmar in sorted(dygn.items()):
        if len(timmar) < 23:  # dygnet för sommartid har 23 timmar
            continue
        post = {
            "datum": datum.isoformat(),
            "temp": round(statistics.mean(temp[datum.isoformat()]), 1),
            "kwh": round(sum(v for _, v in timmar)),
            "max": round(max(v for _, v in timmar), 1),
            "kvall": round(statistics.mean(v for h, v in timmar if 18 <= h < 21), 1),
            "natt": round(statistics.mean(v for h, v in timmar if h < 5), 1),
        }
        rader.append(" " + json.dumps(post))
    text = ("// Skapad av bygg_temperatur.py. Ändra inte för hand.\n"
            "window.TEMPERATUR_DATA = [\n" + ",\n".join(rader) + "\n];\n"
            "window.TEMPERATUR_MANADER = [\n" +
            ",\n".join(" " + json.dumps(m) for m in manader()) + "\n];\n")
    (HAR / "temperatur_data.js").write_text(text, encoding="utf-8", newline="\n")
    print(len(rader), "dygn,", len(manader()), "månader")


if __name__ == "__main__":
    main()
