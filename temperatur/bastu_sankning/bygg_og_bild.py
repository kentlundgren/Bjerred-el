"""Ritar delningsbilden og-oppettider.jpg (1200 x 630) till sidan om sänkt bastutemperatur: Diagram 5.

Kör i mappen temperatur/bastu_sankning/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Värdena kommer ur resultat.js (skapas av analys.py), så bilden
följer sidan. UPPDATERING 2027-01-02: bilden visar Diagram 5, effekten per timme efter öppettid.
"""
import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
RUTNAT = (213, 221, 229)

# Samma dygnstyper, färger och förval som i Diagram 5 (sankning.js). (nyckel, färg, streckad, etikett)
SERIER = [
    ("mantis", "#257de0", False, "Mån–tis, stängt"),
    ("onstors", "#f47230", False, "Ons–tors, 17–22"),
    ("lor", "#f2a600", False, "Lördag, 11–22"),
    ("lunch", "#257de0", True, "28–29 dec, 11–15"),
]


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def las_resultat():
    text = (HAR / "resultat.js").read_text(encoding="utf-8")
    return json.loads(text[text.index("{"):text.rindex("}") + 1])


def linje(d, punkter, farg, streckad, bredd=6):
    """Rak eller streckad linje genom punkterna. Strecken löper vidare runt hörnen."""
    if not streckad:
        d.line(punkter, fill=farg, width=bredd, joint="curve")
        return
    streck, lucka, lage = 18, 11, 0.0
    for (ax, ay), (bx, by) in zip(punkter, punkter[1:]):
        langd = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        gatt = 0.0
        while gatt < langd:
            i_streck = lage < streck
            kvar = (streck if i_streck else streck + lucka) - lage
            steg = min(kvar, langd - gatt)
            if i_streck:
                t0, t1 = gatt / langd, (gatt + steg) / langd
                d.line([(ax + (bx - ax) * t0, ay + (by - ay) * t0), (ax + (bx - ax) * t1, ay + (by - ay) * t1)],
                       fill=farg, width=bredd)
            gatt += steg
            lage = (lage + steg) % (streck + lucka)


def main():
    typer = {t["nyckel"]: t for t in las_resultat()["oppet"]["typer"]}
    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((600, 48), "Öppettiderna syns i elen", font=font(52, True), fill=TEXT, anchor="mm")
    d.text((600, 104), "Medeleffekt per timme, kW, 1 november–22 december samt 28–29 december 2026", font=font(28), fill=DAMPAD, anchor="mm")

    x0, x1, topp, botten, ymax = 90, 1150, 150, 490, 90
    x = lambda h: x0 + h * (x1 - x0) / 24
    y = lambda v: botten - v / ymax * (botten - topp)
    for v in range(0, ymax + 1, 30):
        d.line([x0, y(v), x1, y(v)], fill=RUTNAT, width=2)
        d.text((x0 - 12, y(v)), str(v), font=font(26), fill=TEXT, anchor="rm")
    d.text((x0 - 12, topp - 20), "kW", font=font(24), fill=DAMPAD, anchor="rm")
    for h in range(0, 25, 4):
        d.text((x(h), botten + 24), "kl. " + str(h), font=font(24), fill=DAMPAD, anchor="mm")

    for nyckel, farg, streckad, _ in SERIER:
        punkter = []
        for h, v in enumerate(typer[nyckel]["kw"]):
            punkter += [(x(h), y(v)), (x(h + 1), y(v))]
        linje(d, punkter, farg, streckad)

    for i, (_, farg, streckad, etikett) in enumerate(SERIER):
        vx = 60 + i * 285
        linje(d, [(vx, 565), (vx + 47, 565)], farg, streckad)
        d.text((vx + 58, 565), etikett, font=font(24), fill=TEXT, anchor="lm")
    d.text((600, 606), "Restaurangens öppettider. Effekten gäller hela anläggningen, även badet.",
           font=font(22), fill=DAMPAD, anchor="mm")

    ut = HAR / "og-oppettider.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte")


if __name__ == "__main__":
    main()
