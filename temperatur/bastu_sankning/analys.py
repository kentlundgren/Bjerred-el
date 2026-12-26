"""Analys: syns sänkningen av bastutemperaturen den 17 december 2026 i elförbrukningen?

Läser timvärdena (kWh och utetemperatur) för hela anläggningens mätare ur Excelfilen i
Kraftringen/Forbrukning/, räknar fram dygnsvärden och en enkel regressionsmodell, och skriver
resultat.js som sidan index.html visar. Bara standardbiblioteket används.

Körning (i mappen temperatur/bastu_sankning/, i PowerShell):

    python analys.py            skriver resultat.js
    python -m unittest          kör testerna (test_analys.py)

Modellen: dygnets kWh = konstant + kWh per grad x medeltemperatur ute + dygnstyp (restaurangen
stängd måndag-tisdag, öppen övriga dagar) + abonnerade kvällar + steg efter ändringen. Steget är
skillnaden efter ändringen som modellen inte förklarar med de andra variablerna.

SKAPAD 2026-12-23, version 1.0. UPPDATERING 2026-12-26: timfilen till 25 december, julen, bastumätarna. Version 1.1.
"""
import datetime as dt
import json
import math
import pathlib
import re
import zipfile

HAR = pathlib.Path(__file__).resolve().parent
XLSX = (HAR.parent.parent / "Kraftringen" / "Forbrukning"
        / "El - Parkallén 15, Bjärred_Nov_26_Dec_2026_med_utomhustemp.xlsx")

XVARTAR = (HAR.parent.parent / "Kraftringen" / "Forbrukning"
           / "El - Parkallén 15, Bjärred_Nov_26_Dec_2026_kvartar_med_utomhustemp.xlsx")

SISTA_DAG = dt.date(2026, 12, 25)          # filen har nollrader för 26 december (dagen avläses inte)
JULSTANGT = [dt.date(2026, 12, 24), dt.date(2026, 12, 25)]   # restaurangen stängd, räknas som måndag-tisdag
ANDRING = dt.date(2026, 12, 17)            # nyhetsbrevet om sänkt värme skickades denna dag
STARTDATUM = [dt.date(2026, 12, 16), dt.date(2026, 12, 17), dt.date(2026, 12, 18)]
ABONNERAD = [dt.date(2026, 11, 27), dt.date(2026, 12, 5)]    # restaurangen abonnerad kl. 16-22

# Fönster i klockslag (från och med, till och med inte): hela dygnet, dagtid och uppvärmningen.
FONSTER = [
    ("hela", "Hela dygnet", 0, 24),
    ("dagtid", "Dagtid kl. 07–22", 7, 22),
    ("uppvarmning", "Uppvärmning kl. 07–09", 7, 9),
]

# Dygnstyp efter veckodag (0 = måndag). Restaurangen är stängd måndag och tisdag.
GRUPP = {0: 0, 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4}
GRUPPNAMN = ["Måndag–tisdag (restaurangen stängd)", "Onsdag–torsdag", "Fredag", "Lördag", "Söndag"]

# Väntad minskning per grad lägre i bastun, kWh per dygn (bastusidan: 190-300 kWh per månad).
PER_GRAD_LAG = 6.0
PER_GRAD_HOG = 10.0


# ---------------------------------------------------------------------------
# Inläsning
# ---------------------------------------------------------------------------
def las_timdata(sokvag=XLSX):
    """Returnerar {datum: {'kwh': [24 värden], 'ute': [24 värden]}} för 1 november till SISTA_DAG."""
    z = zipfile.ZipFile(sokvag)
    texter = [re.sub(r"<[^>]+>", "", s)
              for s in re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode(), re.S)]
    blad = z.read("xl/worksheets/sheet1.xml").decode()
    dagar = {}
    for rad in re.findall(r"<row [^>]*>(.*?)</row>", blad, re.S)[4:]:
        v = {}
        for kol, attr, inre in re.findall(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)', rad, re.S):
            m = re.search(r"<v>(.*?)</v>", inre or "")
            if m:
                v[kol] = texter[int(m.group(1))] if 't="s"' in attr else m.group(1)
        if not re.match(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}", v.get("A", "")):
            continue                      # rubrikrader och anteckningar under tabellen
        tid = dt.datetime.strptime(v["A"][:16], "%Y-%m-%d %H:%M")
        if tid.date() > SISTA_DAG:
            continue
        d = dagar.setdefault(tid.date(), {"kwh": [None] * 24, "ute": [None] * 24})
        d["kwh"][tid.hour] = float(v["B"].replace(",", "."))
        d["ute"][tid.hour] = float(v["C"].replace(",", "."))
    for datum, d in dagar.items():
        if None in d["kwh"] or None in d["ute"]:
            raise ValueError("Saknade timvärden för " + datum.isoformat())
    return dagar


def las_kvartsdata(sokvag=XVARTAR):
    """Returnerar {datum: [96 kvartsvärden i kWh]} för 1 november till SISTA_DAG. kWh per kvart gånger 4 är kW."""
    z = zipfile.ZipFile(sokvag)
    texter = [re.sub(r"<[^>]+>", "", t)
              for t in re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode(), re.S)]
    blad = z.read("xl/worksheets/sheet1.xml").decode()
    dagar = {}
    for rad in re.findall(r"<row [^>]*>(.*?)</row>", blad, re.S):
        v = {}
        for kol, attr, inre in re.findall(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)', rad, re.S):
            m = re.search(r"<v>(.*?)</v>", inre or "")
            if m:
                v[kol] = texter[int(m.group(1))] if 't="s"' in attr else m.group(1)
        if not re.match(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}", v.get("A", "")):
            continue
        tid = dt.datetime.strptime(v["A"][:16], "%Y-%m-%d %H:%M")
        if tid.date() > SISTA_DAG:
            continue
        d = dagar.setdefault(tid.date(), [None] * 96)
        d[tid.hour * 4 + tid.minute // 15] = float(v["B"].replace(",", "."))
    for datum, d in dagar.items():
        if None in d:
            raise ValueError("Saknade kvartsvärden för " + datum.isoformat())
    return dagar


def summa(d, fran, till):
    return sum(d["kwh"][fran:till])


def medel(d, fran, till):
    v = d["ute"][fran:till]
    return sum(v) / len(v)


# ---------------------------------------------------------------------------
# Regression (minsta kvadrat) utan externa paket
# ---------------------------------------------------------------------------
def _invers(a):
    n = len(a)
    m = [rad[:] + [1.0 if i == j else 0.0 for j in range(n)] for i, rad in enumerate(a)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(m[r][i]))
        m[i], m[p] = m[p], m[i]
        pv = m[i][i]
        m[i] = [x / pv for x in m[i]]
        for r in range(n):
            if r != i:
                f = m[r][i]
                m[r] = [x - f * y for x, y in zip(m[r], m[i])]
    return [rad[n:] for rad in m]


def ols(x, y):
    """Returnerar (koefficienter, standardfel, restspridning)."""
    k = len(x[0])
    a = [[sum(r[i] * r[j] for r in x) for j in range(k)] for i in range(k)]
    ai = _invers(a)
    c = [sum(r[i] * yy for r, yy in zip(x, y)) for i in range(k)]
    b = [sum(ai[i][j] * c[j] for j in range(k)) for i in range(k)]
    rest = [yy - sum(bi * xi for bi, xi in zip(b, r)) for r, yy in zip(x, y)]
    s2 = sum(e * e for e in rest) / (len(y) - k)
    return b, [math.sqrt(s2 * ai[i][i]) for i in range(k)], math.sqrt(s2)


# ---------------------------------------------------------------------------
# Modell
# ---------------------------------------------------------------------------
def rad_x(datum, d, fran, till, start=None, med_steg=True):
    grupp = 0 if datum in JULSTANGT else GRUPP[datum.weekday()]
    x = [1.0, medel(d, fran, till)]
    x += [1.0 if grupp == g else 0.0 for g in (1, 2, 3, 4)]
    x.append(1.0 if datum in ABONNERAD else 0.0)
    if med_steg:
        x.append(1.0 if datum >= start else 0.0)
    return x


def anpassa(dagar, fran, till, start):
    """Modell med steg från startdatumet. Returnerar koefficienter, standardfel och restspridning."""
    datum = sorted(dagar)
    x = [rad_x(dt_, dagar[dt_], fran, till, start) for dt_ in datum]
    y = [summa(dagar[dt_], fran, till) for dt_ in datum]
    b, se, rest = ols(x, y)
    return {"b": b, "se": se, "rest": rest, "efter": sum(1 for dt_ in datum if dt_ >= start),
            "n": len(datum)}


def steg_tabell(dagar):
    rader = []
    for nyckel, namn, fran, till in FONSTER:
        for start in STARTDATUM:
            m = anpassa(dagar, fran, till, start)
            rader.append({"matt": nyckel, "namn": namn, "start": start.isoformat(),
                          "steg": m["b"][-1], "se": m["se"][-1], "minsta": 2 * m["se"][-1],
                          "efter": m["efter"]})
    return rader


def modelltabell(dagar):
    """Modellens koefficienter för hela dygnet med steg från ändringsdagen (Tabell 1)."""
    m = anpassa(dagar, 0, 24, ANDRING)
    namn = ["konstant", "per_grad", "ons_tors", "fre", "lor", "son", "abonnerad", "steg"]
    return {"namn": namn, "b": m["b"], "se": m["se"], "rest": m["rest"], "n": m["n"]}


def mantis(dagar):
    """Måndag-tisdag (restaurangen stängd): kWh per dygn mot utetemperatur, anpassat före ändringen."""
    punkter = [(d, dagar[d]) for d in sorted(dagar) if d.weekday() < 2 or d in JULSTANGT]
    fore = [(d, v) for d, v in punkter if d < STARTDATUM[0]]
    x = [[1.0, medel(v, 0, 24)] for _, v in fore]
    y = [summa(v, 0, 24) for _, v in fore]
    b, se, rest = ols(x, y)
    return {
        "skarning": b[0], "lutning": b[1], "se_lutning": se[1], "rest": rest, "n_fore": len(fore),
        "punkter": [{"datum": d.isoformat(), "ute": medel(v, 0, 24), "kwh": summa(v, 0, 24),
                     "efter": d >= ANDRING} for d, v in punkter],
    }


def prognos(dagar):
    """Modell anpassad på dagarna före 16 december (utan steg), jämförd med 16-22 december."""
    fore = [d for d in sorted(dagar) if d < STARTDATUM[0]]
    x = [rad_x(d, dagar[d], 0, 24, med_steg=False) for d in fore]
    y = [summa(dagar[d], 0, 24) for d in fore]
    b, se, rest = ols(x, y)
    rader = []
    for d in sorted(dagar):
        if d < STARTDATUM[0]:
            continue
        v = sum(bi * xi for bi, xi in zip(b, rad_x(d, dagar[d], 0, 24, med_steg=False)))
        fakt = summa(dagar[d], 0, 24)
        rader.append({"datum": d.isoformat(), "vdag": d.weekday(), "ute": medel(dagar[d], 0, 24),
                      "faktisk": fakt, "vantat": v, "diff": fakt - v, "efter": d >= ANDRING})
    return {"rest": rest, "n_fore": len(fore), "rader": rader,
            "medel_diff": sum(r["diff"] for r in rader) / len(rader)}


def synlighet(dagar, steg):
    """Minsta synliga skillnad nu och med fler dygn efter ändringen (ungefär: osäkerheten
    följer 1/n_efter + 1/n_före), samt vilka sänkningar som skulle synas."""
    rad = next(r for r in steg if r["matt"] == "hela" and r["start"] == ANDRING.isoformat())
    n_fore = sum(1 for d in dagar if d < ANDRING)

    def minsta(n_efter):
        skala = math.sqrt(1 / n_efter + 1 / n_fore) / math.sqrt(1 / rad["efter"] + 1 / n_fore)
        return rad["minsta"] * skala

    nivaer = [("Nu", rad["efter"]), ("Om en vecka till", rad["efter"] + 7), ("Om fyra veckor till", rad["efter"] + 28)]
    tabell = []
    for grad in (2, 3, 5, 8, 10, 12):
        lag, hog = grad * PER_GRAD_LAG, grad * PER_GRAD_HOG
        rad_g = {"grad": grad, "lag": lag, "hog": hog}
        for namn, n in nivaer:
            m = minsta(n)
            rad_g[namn] = "Ja" if lag >= m else ("Nej" if hog < m else "Kanske")
        tabell.append(rad_g)
    return {"nivaer": [{"namn": n, "efter": e, "minsta": minsta(e)} for n, e in nivaer], "tabell": tabell}


# Avläsningar av bastuaggregatens och varmvattnets mätare (kWh), gjorda för hand.
START = dt.datetime(2026, 12, 1, 0, 0)
AVLASNING = dt.datetime(2026, 12, 26, 18, 0)        # klockslaget är en uppskattning
BASTU_START = {"dam": 77444.0, "herr": 88482.0, "varmvatten": 699526.0}
BASTU_SLUT = {"dam": 82207.79, "herr": 93081.40, "varmvatten": 702772.0}
# Bastuaggregatens el per dygn mot månadens medeltemperatur ute, januari-november 2026 (bastu_data.js).
BASTU_MANADER = [(31, 14729, -0.9), (28, 11839, -1.0), (31, 12760, 4.8), (30, 11225, 6.9), (31, 9024, 11.8),
                 (30, 7431, 17.0), (31, 8771, 18.0), (31, 8807, 17.5), (30, 10101, 15.4), (31, 10716, 11.4),
                 (30, 12590, 4.2)]


def medeltemp(dagar, fran, till):
    v = [medel(dagar[d], 0, 24) for d in sorted(dagar) if fran <= d <= till]
    return sum(v) / len(v)


def bastu(dagar):
    """Bastuaggregatens el före och efter 17 december, uppskattad indirekt: före ändringen antas
    aggregaten dra som sambandet mellan el och utetemperatur under januari-november säger."""
    dygn = (AVLASNING - START).total_seconds() / 86400
    fore_dygn = (dt.datetime.combine(ANDRING, dt.time()) - START).total_seconds() / 86400
    efter_dygn = dygn - fore_dygn
    kwh = {k: BASTU_SLUT[k] - BASTU_START[k] for k in BASTU_SLUT}
    tot = kwh["dam"] + kwh["herr"]
    x = [[1.0, u] for _, _, u in BASTU_MANADER]
    y = [k / n for n, k, _ in BASTU_MANADER]
    b, se, rest = ols(x, y)
    xm = sum(r[1] for r in x) / len(x)
    sxx = sum((r[1] - xm) ** 2 for r in x)
    u_fore = medeltemp(dagar, dt.date(2026, 12, 1), ANDRING - dt.timedelta(days=1))
    u_efter = medeltemp(dagar, ANDRING, max(dagar))
    sd = rest * math.sqrt(1 + 1 / len(x) + (u_fore - xm) ** 2 / sxx)
    vantat_fore = b[0] + b[1] * u_fore
    vantat_efter = b[0] + b[1] * u_efter
    efter = (tot - vantat_fore * fore_dygn) / efter_dygn
    osaker = 2 * sd * fore_dygn / efter_dygn
    hela = next(r for r in steg_tabell(dagar) if r["matt"] == "hela" and r["start"] == ANDRING.isoformat())
    skillnad = efter - vantat_efter
    return {
        "dygn": dygn, "fore_dygn": fore_dygn, "efter_dygn": efter_dygn,
        "dam": kwh["dam"], "herr": kwh["herr"], "tot": tot, "per_dygn": tot / dygn,
        "varmvatten": kwh["varmvatten"], "varmvatten_per_dygn": kwh["varmvatten"] / dygn,
        "november_per_dygn": 12590 / 30,
        "sambandet": {"konstant": b[0], "per_grad": b[1], "rest": rest},
        "ute_fore": u_fore, "ute_efter": u_efter,
        "vantat_fore": vantat_fore, "vantat_efter": vantat_efter, "sd": sd,
        "efter_per_dygn": efter, "skillnad": skillnad, "osaker": osaker,
        "huvud_steg": hela["steg"], "huvud_se": hela["se"],
        "avstand_sigma": abs(skillnad - hela["steg"]) / math.sqrt((osaker / 2) ** 2 + hela["se"] ** 2),
    }


def utan_julen(dagar):
    """Steget från 17 december för hela dygnet när 23-25 december lämnas utanför."""
    rest = {d: v for d, v in dagar.items() if d not in (dt.date(2026, 12, 23), *JULSTANGT)}
    m = anpassa(rest, 0, 24, ANDRING)
    return {"steg": m["b"][-1], "se": m["se"][-1], "minsta": 2 * m["se"][-1], "efter": m["efter"]}


# Perioderna i effektdiagrammet (Diagram 4). Före och efter har lika många dygn och samma veckodagsmix.
D = dt.date
EFFEKT_PERIODER = {
    "fore_nio": ("8–16 december", D(2026, 12, 8), D(2026, 12, 16)),
    "fore_alla": ("1 november–16 december", D(2026, 11, 1), D(2026, 12, 16)),
    "efter": ("17–25 december", D(2026, 12, 17), D(2026, 12, 25)),
    "efter_utan_jul": ("17–22 december", D(2026, 12, 17), D(2026, 12, 22)),
}


def effekt(dagar, kvartar):
    """Medel- och maxeffekt (kW) per kvart på dygnet för varje period. kW = kWh per kvart x 4."""
    res = {}
    for nyckel, (namn, fran, till) in EFFEKT_PERIODER.items():
        dyg = [d for d in sorted(kvartar) if fran <= d <= till]
        medel_kw = [sum(kvartar[d][i] for d in dyg) / len(dyg) * 4 for i in range(96)]
        max_kw = [max(kvartar[d][i] for d in dyg) * 4 for i in range(96)]
        res[nyckel] = {
            "namn": namn, "dygn": len(dyg), "medel": medel_kw, "max": max_kw,
            "ute": sum(medel(dagar[d], 0, 24) for d in dyg) / len(dyg),
            "dygnsmedel": sum(sum(kvartar[d]) for d in dyg) / len(dyg) / 24 * 1.0,
            "hogsta": max(max_kw),
        }
    return res


def bygg_resultat(dagar=None):
    dagar = dagar or las_timdata()
    steg = steg_tabell(dagar)
    return {
        "version": "1.1",
        "andring": ANDRING.isoformat(),
        "forsta": min(dagar).isoformat(),
        "sista": max(dagar).isoformat(),
        "antal_dygn": len(dagar),
        "per_grad_lag": PER_GRAD_LAG,
        "per_grad_hog": PER_GRAD_HOG,
        "abonnerad": [d.isoformat() for d in ABONNERAD],
        "dagar": [{"datum": d.isoformat(), "vdag": d.weekday(), "stangd": d.weekday() < 2 or d in JULSTANGT,
                   "kwh": summa(dagar[d], 0, 24),
                   "ute": medel(dagar[d], 0, 24)} for d in sorted(dagar)],
        "modell": modelltabell(dagar),
        "steg": steg,
        "mantis": mantis(dagar),
        "prognos": prognos(dagar),
        "synlighet": synlighet(dagar, steg),
        "bastu": bastu(dagar),
        "effekt": effekt(dagar, las_kvartsdata()),
        "utan_julen": utan_julen(dagar),
        "huvud_dec": sum(summa(d, 0, 24) for k, d in dagar.items() if k >= dt.date(2026, 12, 1)),
    }


def skriv_resultat(res, sokvag=HAR / "resultat.js"):
    text = ("// Skapas av analys.py ur timvärdena i Kraftringen/Forbrukning/. Ändras inte för hand.\n"
            "window.RESULTAT = " + json.dumps(res, ensure_ascii=False, indent=1) + ";\n")
    sokvag.write_text(text, encoding="utf-8", newline="\n")
    return sokvag


if __name__ == "__main__":
    ut = skriv_resultat(bygg_resultat())
    print("Skrev", ut.name)
