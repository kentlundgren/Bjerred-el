"""Ritar delningsbilden og-temperatur.jpg (1200 x 630) ur temperatur_data.js.

Kör i mappen temperatur/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI.
"""
import json
import pathlib
import re
import statistics

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
ORANGE = (208, 102, 31)
RUTA = (234, 243, 251)


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def linje(lista, falt):
    """Rät linje efter minsta kvadratmetoden, som på sidan."""
    t = [p["temp"] for p in lista]
    v = [p[falt] for p in lista]
    mt, mv = statistics.mean(t), statistics.mean(v)
    k = sum((a - mt) * (b - mv) for a, b in zip(t, v)) / sum((a - mt) ** 2 for a in t)
    return k, mv - k * mt


def main():
    js = (HAR / "ute" / "temperatur_data.js").read_text(encoding="utf-8")
    manader = json.loads(re.search(r"TEMPERATUR_MANADER = (\[.*?\]);", js, re.S).group(1))

    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((48, 26), "Kallare ute, mer el till badet", font=font(52, True), fill=TEXT)
    d.text((48, 98), "Bjerreds Saltsjöbad: el per dygn mot månadens medeltemperatur, 22 månader",
           font=font(26), fill=DAMPAD)

    x0, x1, y0, y1 = 100, 1150, 185, 432

    def x(t):
        return x0 + (t + 3) / 23 * (x1 - x0)

    def y(v):
        return y1 - (v - 200) / 500 * (y1 - y0)

    for v in (200, 300, 400, 500, 600, 700):
        d.line([(x0, y(v)), (x1, y(v))], fill=(213, 221, 229), width=1)
        d.text((x0 - 10, y(v)), str(v), font=font(20), fill=DAMPAD, anchor="rm")
    d.text((48, 140), "kWh per dygn", font=font(20), fill=DAMPAD)
    for t in (0, 5, 10, 15, 20):
        d.text((x(t), y1 + 6), f"{t} °C", font=font(20), fill=DAMPAD, anchor="ma")

    lutning = {}
    for falt, farg in (("rest", ORANGE), ("bad", BLA)):
        k, m = linje(manader, falt)
        lutning[falt] = -k
        for i in range(0, 40, 2):
            a, b = -1 + i * 19 / 40, -1 + (i + 1) * 19 / 40
            d.line([(x(a), y(m + k * a)), (x(b), y(m + k * b))], fill=farg, width=3)
        for p in manader:
            cx, cy = x(p["temp"]), y(p[falt])
            if falt == "bad":
                d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=farg)
            else:
                d.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], outline=farg, width=3)

    d.rectangle([0, 470, 1200, 630], fill=RUTA)
    d.text((48, 482), f"cirka {lutning['bad']:.0f} kWh", font=font(54, True), fill=BLA)
    d.text((620, 482), f"cirka {lutning['rest']:.0f} kWh", font=font(54, True), fill=ORANGE)
    d.text((48, 550), "mer per dygn för badet (fyllda punkter)", font=font(25), fill=TEXT)
    d.text((620, 550), "för restaurangen (ringar)", font=font(25), fill=TEXT)
    d.text((48, 590), "För varje grad kallare månad. Ett uppmätt samband, inte bevisad orsak.",
           font=font(22), fill=DAMPAD)

    ut = HAR / "og-temperatur.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte", round(lutning["bad"], 1), round(lutning["rest"], 1))


if __name__ == "__main__":
    main()
