"""Ritar delningsbilden og-oppettider.jpg (1200 x 630) ur oppettider_data.js.

Kör i mappen oppettider/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Räknar på samma sätt som oppettider.js:
öppning 12.00, värmen på 1 timme före, 75 % av det bortfallna sparas.
"""
import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
GRA = (153, 163, 173)
GRON = (143, 209, 158)
ORANGE = (242, 164, 119)
RUTA = (234, 243, 251)

START = 14          # halvtimme nr 14 = 07.00
SKIFT = 4.0         # 4,5 timmar senare öppning minus 30 minuters längre förvärmning
ANDEL = 0.75


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def rakna(m):
    idag = [m["profil"][i // 2] for i in range(48)]
    ny = idag[:]
    n = int(SKIFT * 2)
    for j in range(n):
        ny[START + j] = m["natt"]
    ny[START + n] = idag[START]
    ny[START + n + 1] = idag[START + 1]
    hogst = sum(a - b for a, b in zip(idag, ny)) / 2
    kvar = hogst * (1 - ANDEL) * 2
    for k in range(START + n + 2, 44):
        plats = max(0, min(kvar, idag[START] - ny[k]))
        ny[k] += plats
        kvar -= plats
    netto = sum(a - b for a, b in zip(idag, ny)) / 2
    # Kronor utan moms som på sidan: högsta utfallet timme för timme, gånger andelen.
    flytt = idag[:]
    for j in range(n):
        flytt[START + j] = m["natt"]
    flytt[START + n] = idag[START]
    flytt[START + n + 1] = idag[START + 1]
    kr = sum((idag[i] - flytt[i]) / 2 * (m["spot"][i // 2] + m["avgifter"]) / 100 for i in range(48))
    return idag, ny, netto * m["dagar"], kr * ANDEL * m["dagar"]


def main():
    js = (HAR / "oppettider_data.js").read_text(encoding="utf-8")
    m = json.loads(js[js.index("{"):js.rindex("}") + 1])["2026-11"]
    idag, ny, kwh, kr = rakna(m)

    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((48, 26), "Om badet öppnar 12.00 i januari och februari", font=font(46, True), fill=TEXT)
    d.text((48, 90), "Tillfälligt, i stället för 07.30. Ett dygn i dag och vid senare öppning.",
           font=font(27), fill=DAMPAD)

    x0, x1, y0, y1 = 80, 1152, 168, 440
    topp = 70

    def x(i):
        return x0 + i * (x1 - x0) / 48

    def y(v):
        return y1 - v / topp * (y1 - y0)

    for v in (0, 20, 40, 60):
        d.line([(x0, y(v)), (x1, y(v))], fill=(213, 221, 229), width=1)
        d.text((x0 - 10, y(v)), str(v), font=font(20), fill=DAMPAD, anchor="rm")
    d.text((x0, y0 - 6), "kW", font=font(20), fill=DAMPAD, anchor="lb")
    for i in range(48):
        if abs(idag[i] - ny[i]) > 0.01:
            farg = GRON if idag[i] > ny[i] else ORANGE
            d.rectangle([x(i), y(max(idag[i], ny[i])), x(i + 1), y(min(idag[i], ny[i]))], fill=farg)

    def linje(varden, farg, bredd):
        punkter = []
        for i, v in enumerate(varden):
            punkter += [(x(i), y(v)), (x(i + 1), y(v))]
        d.line(punkter, fill=farg, width=bredd)

    linje(idag, GRA, 9)
    linje(ny, BLA, 4)
    for h in range(0, 25, 4):
        d.text((x(h * 2), y1 + 8), f"{h:02d}", font=font(20), fill=DAMPAD, anchor="ma")
    d.text((x(18), y(23)), "sparas", font=font(30, True), fill=(20, 90, 45), anchor="mm")
    d.text((x(26.6), y(57)), "tillkommer", font=font(26, True), fill=(150, 70, 25), anchor="lm")

    d.rectangle([0, 478, 1200, 630], fill=RUTA)
    kwh_text = f"{round(kwh / 50) * 50:,}".replace(",", " ")
    kr_text = f"{round(kr / 100) * 100:,}".replace(",", " ")
    d.text((48, 492), f"cirka {kwh_text} kWh", font=font(52, True), fill=BLA)
    d.text((620, 492), f"cirka {kr_text} kr", font=font(52, True), fill=BLA)
    d.text((48, 556), "mindre el per månad", font=font(25), fill=TEXT)
    d.text((620, 556), "lägre kostnad per månad, exkl. moms", font=font(25), fill=TEXT)
    d.text((48, 594), "Uppskattning med novembers förbrukning och priser 2026. Inget är beslutat.",
           font=font(21), fill=DAMPAD)

    ut = HAR / "og-oppettider.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte,", kwh_text, "kWh,", kr_text, "kr")


if __name__ == "__main__":
    main()
