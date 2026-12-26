"""Ritar delningsbilden og-bild.jpg (1200 x 630) till sidan om sänkt bastutemperatur.

Kör i mappen temperatur/bastu_sankning/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Staplarna kommer ur resultat.js (skapas av analys.py).
"""
import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
LJUSBLA = (141, 180, 214)
GRON = (31, 138, 112)
RUTA = (234, 243, 251)
ORANGE = (208, 102, 31)


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def las_resultat():
    text = (HAR / "resultat.js").read_text(encoding="utf-8")
    return json.loads(text[text.index("{"):text.rindex("}") + 1])


def main():
    res = las_resultat()
    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((600, 60), "Syns sänkt bastutemperatur i elen?", font=font(52, True), fill=TEXT, anchor="mm")
    d.text((600, 122), "Nio dygn efter: ingen tydlig skillnad ännu", font=font(34), fill=ORANGE, anchor="mm")

    dagar = res["dagar"]
    x0, x1, botten, topp, maxv = 70, 1130, 480, 190, 1400
    steg = (x1 - x0) / len(dagar)
    bredd = steg * 0.76
    andring_x = None
    for i, dag in enumerate(dagar):
        farg = GRON if dag["datum"] in res["abonnerad"] else (LJUSBLA if dag["stangd"] else BLA)
        x = x0 + i * steg + (steg - bredd) / 2
        y = botten - dag["kwh"] / maxv * (botten - topp)
        d.rectangle([x, y, x + bredd, botten], fill=farg)
        if dag["datum"] == res["andring"]:
            andring_x = x0 + i * steg
    d.line([x0, botten, x1, botten], fill=DAMPAD, width=2)
    d.line([andring_x, topp - 20, andring_x, botten], fill=TEXT, width=3)
    d.text((andring_x - 10, topp - 30), "17 december", font=font(28, True), fill=TEXT, anchor="rm")
    d.text((x0, botten + 28), "1 november", font=font(26), fill=DAMPAD, anchor="lm")
    d.text((x1, botten + 28), "25 december", font=font(26), fill=DAMPAD, anchor="rm")
    d.text((600, 570), "Elen per dygn, kWh per dygn · minsta synliga skillnad ≈ "
           + str(round(res["synlighet"]["nivaer"][0]["minsta"] / 5) * 5) + " kWh per dygn",
           font=font(28), fill=TEXT, anchor="mm")
    d.text((600, 606), "Ljusblå: restaurangen stängd · Mörkblå: öppen · Grön: abonnerad kväll · Bastumätarna antyder en minskning",
           font=font(22), fill=DAMPAD, anchor="mm")
    ut = HAR / "og-bild.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte")


if __name__ == "__main__":
    main()
