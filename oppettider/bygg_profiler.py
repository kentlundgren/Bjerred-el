"""Bygger oppettider_data.js ur timvärdena, spotpriserna och fakturaposterna.

Kör i mappen oppettider/:  python bygg_profiler.py
Bara Pythons standardbibliotek. Profilen bygger på måndagar och tisdagar, då
restaurangen är stängd, så att restaurangens el inte räknas in i besparingen.
"""
import collections
import datetime as dt
import json
import pathlib
import re
import statistics
import xml.etree.ElementTree as ET
import zipfile

ROT = pathlib.Path(__file__).resolve().parent.parent
MATFIL = ROT / "Kraftringen" / "Forbrukning" / "El_Parkalleb_15_Bjarred_Jan_Nov_2026.xlsx"
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"

# Öre per kWh utan moms ur Kraftringens fakturor:
# (rörliga kostnader, fast påslag, elöverföring, energiskatt)
FAKTURA = {
    5: (5.11, 1.70, 20.39, 36.0),
    6: (4.66, 1.70, 20.99, 36.0),
    7: (5.10, 1.70, 19.95, 36.0),
    8: (4.60, 1.70, 20.17, 36.0),
    9: (4.80, 1.70, 22.39, 36.0),
    10: (4.91, 2.50, 24.36, 36.0),
    11: (5.59, 2.50, 29.88, 36.0),
}

# Fakturans spotpris för hela månaden, öre per kWh utan moms.
FAKTURA_SPOT = {5: 88.19, 6: 100.09, 7: 79.21, 8: 83.72, 9: 128.09, 10: 167.41, 11: 277.69}

# Badets el per månad (bastu + varmvatten, kWh), ur data.md.
BADETS_EL = {5: 11511, 6: 8853, 7: 10424, 8: 10526, 9: 11388, 10: 12088, 11: 15498}


def las_timvarden(sokvag):
    """Läser kolumn A (tid) och B (kWh) ur första bladet."""
    with zipfile.ZipFile(sokvag) as z:
        delade = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")):
                delade.append("".join(t.text or "" for t in si.iter(NS + "t")))
        rader = []
        for rad in ET.fromstring(z.read("xl/worksheets/sheet1.xml")).iter(NS + "row"):
            celler = {}
            for c in rad.findall(NS + "c"):
                kolumn = re.match("[A-Z]+", c.get("r")).group()
                v = c.find(NS + "v")
                if c.get("t") == "s":
                    celler[kolumn] = delade[int(v.text)]
                elif c.get("t") == "inlineStr":
                    celler[kolumn] = "".join(t.text or "" for t in c.iter(NS + "t"))
                else:
                    celler[kolumn] = v.text if v is not None else None
            tid = str(celler.get("A") or "")
            if re.match(r"20\d\d-", tid) and celler.get("B") not in (None, ""):
                rader.append((dt.datetime.strptime(tid[:16], "%Y-%m-%d %H:%M"),
                              float(str(celler["B"]).replace(",", "."))))
    return rader


def spotpris_per_timme(manad):
    """Månadens medelspotpris (öre/kWh utan moms) för var och en av dygnets timmar."""
    fil = ROT / "Spotpris" / "data" / f"spot_SE4_2026-{manad:02d}.json"
    timmar = collections.defaultdict(list)
    for i in json.loads(fil.read_text(encoding="utf-8"))["intervall"]:
        timmar[int(i["start"][11:13])].append(i["sek_per_kwh"] * 100)
    return [statistics.mean(timmar[h]) for h in range(24)]


def main():
    rader = las_timvarden(MATFIL)
    manader = {}
    toppar = [max(v for t, v in rader if t.hour == h) for h in range(24)]
    for manad, poster in FAKTURA.items():
        egna = [(t, v) for t, v in rader if t.month == manad]
        stangda_dagar = [(t, v) for t, v in egna if t.weekday() in (0, 1)]
        profil = [statistics.mean(v for t, v in stangda_dagar if t.hour == h) for h in range(24)]
        manader[f"2026-{manad:02d}"] = {
            "dagar": len({t.date() for t, _ in egna}),
            "profilDagar": len({t.date() for t, _ in stangda_dagar}),
            "kwhBad": BADETS_EL[manad],
            "natt": round(statistics.mean(profil[0:5]), 3),
            "profil": [round(v, 3) for v in profil],
            "spot": [round(v, 3) for v in spotpris_per_timme(manad)],
            "avgifter": round(sum(poster), 2),
            # Kr per kWh utan moms, fakturans spotpris plus avgifter.
            "medelpris": round((FAKTURA_SPOT[manad] + sum(poster)) / 100, 4),
        }
    text = ("// Skapad av bygg_profiler.py. Ändra inte för hand.\n"
            "window.OPPETTIDER_DATA = " + json.dumps(manader, indent=1) + ";\n"
            "// Högsta uppmätta timme per klockslag, alla dagar i mätfilen.\n"
            "window.OPPETTIDER_TOPPAR = " + json.dumps(toppar) + ";\n")
    (ROT / "oppettider" / "oppettider_data.js").write_text(text, encoding="utf-8", newline="\n")
    for namn, m in manader.items():
        print(namn, m["dagar"], "dagar, profil av", m["profilDagar"], "mån/tis, natt", m["natt"])


if __name__ == "__main__":
    main()
