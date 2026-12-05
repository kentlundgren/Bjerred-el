# -*- coding: utf-8 -*-
"""
bygg_og_bild_spotpris.py (version 1.1, SKAPAD 2026-11-06, UPPDATERAD 2026-12-05)

Bygger delningsbilden og-spotpris.jpg (1200 x 630 px) som visas när spotpris.html delas (Open Graph), och skriver
motsvarande og- och twitter-taggar i spotpris.html, samt periodens slutmånad i sidans rubrik, beskrivning
och filhuvud och i rubriken i README.md.

Bilden visar allt elpris för den senaste månaden i data/gissningar_data.js mot månaden före. Har en månad faktura
(facit) visas fakturans värden, annars den frusna gissningen (M4b ver. 1) med streckad orange ram.
Månader före oktober 2026 läses ur data/facit_jul_sep.json (fast påslag 1,70 öre/kWh).
Öre/kWh utan moms, bara elhandeln. Staplarna är i samma skala.

    python bygg_og_bild_spotpris.py

Körs varje månad efter bygg_gissningar_data.py (både efter gissningen och efter fakturan). Kräver Pillow och
typsnitten Segoe UI (finns i Windows). Inget gult används (gult är reserverat för inmatningsfält).
"""
import datetime
import json
import math
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
UT = HERE / "og-spotpris.jpg"
B, H = 1200, 630
FAST = 1.70

BAKGRUND = (244, 248, 247)
TEXT = (28, 42, 42)
DAMPAD = (90, 104, 104)
MORK = (31, 95, 91)       # spotpris
BLA = (42, 127, 196)      # påslag
ORANGE = (217, 130, 43)   # förutsägelse (inte gult)
VIT = (255, 255, 255)

FETT = r"C:\Windows\Fonts\segoeuib.ttf"
VANLIG = r"C:\Windows\Fonts\segoeui.ttf"
MAN = {1: "Januari", 2: "Februari", 3: "Mars", 4: "April", 5: "Maj", 6: "Juni", 7: "Juli", 8: "Augusti",
       9: "September", 10: "Oktober", 11: "November", 12: "December"}


def sv(x, d=2):
    return f"{x:.{d}f}".replace(".", ",")


def font(sokvag, px):
    return ImageFont.truetype(sokvag, px)


def mitt(d, xm, y, s, f, fill):
    w = d.textlength(s, font=f)
    d.text((xm - w / 2, y), s, font=f, fill=fill)


def manadsvarde(ar, mn, g):
    """Allt elpris för en månad: fakturan om den finns, annars den frusna gissningen."""
    m = f"{ar}-{mn:02d}"
    gm = g["manader"].get(m)
    fc = gm.get("facit") if gm else None
    if not gm:
        facit = json.loads((HERE / "data" / "facit_jul_sep.json").read_text(encoding="utf-8"))
        fc = (facit.get("manader") or facit)[m]
    if fc:
        spot, pas = fc["spot_ore"], fc["rorliga_ore"] + fc.get("paslag_ore", FAST)
    else:
        spot, pas = gm["ver1"]["spot_ore"], gm["ver1"]["allt_elpris_ore"] - gm["ver1"]["spot_ore"]
    return {"nyckel": m, "namn": f"{MAN[mn]} {ar}", "kort": MAN[mn].lower(), "spot": spot, "pas": pas, "tot": spot + pas,
            "faktura": bool(fc), "gjord": gm["gjord"][:10] if gm else None}


def las_data():
    g = (HERE / "data" / "gissningar_data.js").read_text(encoding="utf-8")
    g = json.loads(re.search(r"window\.GISSNINGAR\s*=\s*(\{.*\})\s*;", g, re.S).group(1))
    m = sorted(g["manader"])[-1]
    ar, mn = int(m[:4]), int(m[5:7])
    fd = datetime.date(ar, mn, 1) - datetime.timedelta(days=1)
    return manadsvarde(fd.year, fd.month, g), manadsvarde(ar, mn, g)


def periodtext(nyckel):
    """'januari–november 2026', eller 'januari 2026–januari 2027' när året har bytts."""
    ar, mn = int(nyckel[:4]), int(nyckel[5:7])
    return f"januari–{MAN[mn].lower()} 2026" if ar == 2026 else f"januari 2026–{MAN[mn].lower()} {ar}"


def skriv_taggar(fore, ny, alt):
    """Skriver rubrik, beskrivning, alt-text och bildadress i spotpris.html, så att de stämmer med bilden."""
    fil = HERE / "spotpris.html"
    t = fil.read_bytes().decode("utf-8")
    titel = f"Elpriset: {ny['kort']} mot {fore['kort']}"
    slag = "faktura" if ny["faktura"] else "gissning före fakturan"
    kort = f"Allt elpris {ny['kort']} ({slag}): {sv(ny['tot'])} öre/kWh mot {sv(fore['tot'])} i {fore['kort']}, för kallbadhuset i Bjärred."
    lang = f"{kort} Spotpris månad för månad i elområde SE4."
    # ?v= byter adress när bilden byter innehåll, så att delningstjänster inte visar en sparad äldre bild
    url = f"https://kentlundgren.github.io/Bjerred-el/Spotpris/og-spotpris.jpg?v={ny['nyckel']}{'-faktura' if ny['faktura'] else ''}"
    for attr, varde in (('property="og:title"', titel), ('name="twitter:title"', titel), ('property="og:description"', lang),
                        ('name="twitter:description"', kort), ('property="og:image"', url), ('name="twitter:image"', url),
                        ('property="og:image:alt"', alt)):
        t, n = re.subn(f'(<meta {attr} content=")[^"]*(")', lambda m_: m_.group(1) + varde + m_.group(2), t)
        assert n == 1, attr
    # Rubrik och sidbeskrivning: perioden går från januari 2026 till senaste månaden i gissningar_data.js
    period = periodtext(ny["nyckel"])
    for monster in (r'(<h1 id="Start">Spotpris månad för månad, )[^<]*(</h1>)',
                    r'(<meta name="description" content="Spotpris för elområde SE4 månad för månad, )[^,]*(,)',
                    r'(Spotpris månad för månad \(elområde SE4\), )[^,]*(,)'):
        t, n = re.subn(monster, lambda m_: m_.group(1) + period + m_.group(2), t)
        assert n == 1, monster
    fil.write_bytes(t.encode("utf-8"))
    readme = HERE / "README.md"
    r, n = re.subn(r'\A(# Spotpris månad för månad, ).*?(?=\r?$)', lambda m_: m_.group(1) + period, readme.read_bytes().decode("utf-8"), flags=re.M)
    assert n == 1, "README-rubriken"
    readme.write_bytes(r.encode("utf-8"))


def stapel(d, x0, bredd, botten, skala, spot, pas, streckad):
    hs, hp = spot * skala, pas * skala
    d.rectangle((x0, botten - hs, x0 + bredd, botten), fill=MORK)
    d.rectangle((x0, botten - hs - hp, x0 + bredd, botten - hs), fill=BLA)
    if streckad:
        topp, vanster, hoger = botten - hs - hp, x0, x0 + bredd
        x = vanster
        while x < hoger:
            d.line([(x, topp), (min(x + 14, hoger), topp)], fill=ORANGE, width=4)
            x += 22
        y = topp
        while y < botten:
            for xx in (vanster, hoger):
                d.line([(xx, y), (xx, min(y + 14, botten))], fill=ORANGE, width=4)
            y += 22
    return botten - hs - hp


def main():
    fore, ny = las_data()
    bild = Image.new("RGB", (B, H), BAKGRUND)
    d = ImageDraw.Draw(bild)

    for lager, (farg, amp, fas) in enumerate([((205, 226, 223), 7, 0.0), ((170, 205, 200), 6, 1.4)]):
        pkt = [(x, H - 22 + lager * 8 + amp * math.sin(x / 38 + fas)) for x in range(0, B + 1, 4)]
        d.polygon(pkt + [(B, H), (0, H)], fill=farg)

    d.text((60, 28), f"Elpriset: {ny['kort']} mot {fore['kort']}", font=font(FETT, 46), fill=TEXT)
    d.text((62, 98), "Elområde SE4, kallbadhuset i Bjärred · öre per kWh, utan moms, bara elhandeln", font=font(VANLIG, 25), fill=DAMPAD)

    if not ny["faktura"]:
        f_et = font(FETT, 21)
        et = "Gissning före fakturan"
        w = d.textlength(et, font=f_et)
        d.rounded_rectangle((B - 60 - w - 28, 36, B - 60, 78), radius=21, outline=ORANGE, width=3, fill=VIT)
        d.text((B - 60 - w - 14, 44), et, font=f_et, fill=ORANGE)

    botten, hojd_max, bredd = 528, 270, 250
    skala = hojd_max / max(ny["tot"], fore["tot"])
    for x0, v in ((190, fore), (760, ny)):
        v["topp"] = stapel(d, x0, bredd, botten, skala, v["spot"], v["pas"], not v["faktura"])
        xm = x0 + bredd / 2
        mitt(d, xm, v["topp"] - 106, sv(v["tot"]), font(FETT, 58), TEXT)
        mitt(d, xm, v["topp"] - 38, f"spotpris {sv(v['spot'])} + påslag {sv(v['pas'])}", font(VANLIG, 22), DAMPAD)
        mitt(d, xm, botten + 6, f"{v['namn']}, {'faktura' if v['faktura'] else 'gissning'}", font(FETT, 22), TEXT)

    # skillnad mellan staplarna
    dt = ny["tot"] - fore["tot"]
    xm, ym = (190 + bredd + 760) / 2, (min(fore["topp"], ny["topp"]) + botten) / 2
    pill = f"{'+' if dt >= 0 else '−'}{sv(abs(dt))} öre"
    f_p = font(FETT, 30)
    w = d.textlength(pill, font=f_p)
    d.rounded_rectangle((xm - w / 2 - 22, ym - 28, xm + w / 2 + 22, ym + 28), radius=28, fill=VIT, outline=MORK, width=3)
    d.text((xm - w / 2, ym - 24), pill, font=f_p, fill=MORK)
    mitt(d, xm, ym + 36, f"({'+' if dt >= 0 else '−'}{abs(dt / fore["tot"] * 100):.0f} %)", font(VANLIG, 24), DAMPAD)

    gjord = f", modellen M4b (gissning gjord {ny['gjord']})" if not ny["faktura"] else ""
    d.text((60, H - 56), f"Källor: elprisetjustnu.se, Kraftringens fakturor{gjord}. Påslag = rörliga kostnader + fast påslag. Staplarna är i samma skala.",
           font=font(VANLIG, 16), fill=DAMPAD)

    bild.save(UT, "JPEG", quality=88, optimize=True, progressive=True)
    beskriv = lambda v: f"{v['kort']} ({'faktura' if v['faktura'] else 'gissning'}) {sv(v['tot'])}"
    alt = f"Två staplar för elpriset i öre per kWh: {beskriv(fore)} och {beskriv(ny)}, uppdelat i spotpris och påslag."
    skriv_taggar(fore, ny, alt)
    print("Skrev", UT, UT.stat().st_size // 1024, "kB och taggarna i spotpris.html |", beskriv(ny), "mot", beskriv(fore), "| skillnad", sv(dt))


if __name__ == "__main__":
    main()
