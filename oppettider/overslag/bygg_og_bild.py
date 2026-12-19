"""Ritar delningsbilden og-overslag.jpg (1200 x 630) ur ../oppettider_data.js.

Kör i mappen oppettider/overslag/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Räknar som kalkyl.js för november 2026, förvärmning 1 timme
och 75 % sparat, och visar ett grovt överslag (HE:s metod med dagens öppning 07.30, 14,5 öppna timmar
per dag, underlag 70 000 kr inklusive moms) mot den uppmätta modellen. Kronor per månad, exklusive moms.
"""
import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
GRA = (153, 163, 173)
RUTA = (234, 243, 251)

START = 14          # halvtimme nr 14 = 07.00
FORVARMNING = 1.0   # timmar
ANDEL = 0.75
HE_KR_EXKL = 70000 / 1.25
HE_T = 14.5         # öppna timmar per dag i dag, 07.30-22.00


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def modell_kr(m, h):
    """Troligt värde i kronor per månad exklusive moms, som profilsteg(...).d.kr i kalkyl.js."""
    idag = [m["profil"][i // 2] for i in range(48)]
    ny = idag[:]
    n = round(max(0, h - (FORVARMNING - 0.5)) * 2)
    for j in range(n):
        ny[START + j] = m["natt"]
    ny[START + n] = idag[START]
    ny[START + n + 1] = idag[START + 1]
    kr = sum((idag[i] - ny[i]) / 2 * (m["spot"][i // 2] + m["avgifter"]) / 100 for i in range(48))
    return kr * m["dagar"] * ANDEL


def tal(x):
    return f"{round(x / 100) * 100:,}".replace(",", " ")


def main():
    js = (HAR.parent / "oppettider_data.js").read_text(encoding="utf-8")
    m = json.loads(js[js.index("{"):js.rindex("}") + 1])["2026-11"]
    grupper = [("Öppnar 12.00", 4.5), ("Öppnar 14.00", 6.5)]
    varden = [(g, HE_KR_EXKL * h / HE_T, modell_kr(m, h)) for g, h in grupper]

    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((48, 26), "Grovt överslag mot uppmätt modell", font=font(46, True), fill=TEXT)
    d.text((48, 90), "Senare öppning, november 2026. Bara en analys, inget är beslutat.",
           font=font(27), fill=DAMPAD)

    topp = max(max(a, b) for _, a, b in varden)
    bas, maxhojd = 470, 220
    for gi, (namn, he, mod) in enumerate(varden):
        mitt = 330 + gi * 540
        d.text((mitt, 160), namn, font=font(38, True), fill=TEXT, anchor="mm")
        for bi, (v, farg, etikett) in enumerate(
                [(he, GRA, "Grovt överslag"), (mod, BLA, "Uppmätt modell")]):
            x0 = mitt - 175 + bi * 200
            hojd = v / topp * maxhojd
            d.rectangle([x0, bas - hojd, x0 + 150, bas], fill=farg)
            d.text((x0 + 75, bas - hojd - 8), tal(v) + " kr", font=font(34, True), fill=TEXT, anchor="ms")
            d.text((x0 + 75, bas + 6), etikett, font=font(23), fill=TEXT, anchor="ma")
    d.line([(60, bas), (1140, bas)], fill=(138, 150, 163), width=2)

    d.rectangle([0, 548, 1200, 630], fill=RUTA)
    d.text((48, 560), "Kronor per månad, exklusive moms. Den uppmätta modellen visar det troliga värdet.",
           font=font(25), fill=TEXT)
    d.text((48, 594), "Uppskattning med förbrukning och elpriser i november 2026.", font=font(21), fill=DAMPAD)

    ut = HAR / "og-overslag.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte,", [(g, tal(a), tal(b)) for g, a, b in varden])


if __name__ == "__main__":
    main()
