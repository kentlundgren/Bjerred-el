"""Ritar delningsbilden og-bild.jpg (1200 x 630) till bastusidan.

Kör i mappen temperatur/bastu/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Spannet går från 190 kWh (räkningen) till 300 (taket
10 kWh per dygn). Kronorna är utan moms. Normalt pris är medel maj–oktober 2026 (1,72 kr/kWh),
novemberpriset är 3,52 kr/kWh. Nedre kanten lämnas tom: X lägger en hovringstext över den.
"""
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
RUTA = (234, 243, 251)


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def main():
    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((600, 65), "En grad i bastun, vad betyder den?", font=font(56, True), fill=TEXT, anchor="mm")
    d.text((600, 130), "Per månad vintertid · Bjerreds Saltsjöbad · måltemperatur 75 °C",
           font=font(30), fill=DAMPAD, anchor="mm")

    d.rounded_rectangle([60, 185, 470, 545], radius=18, fill=RUTA)
    d.text((265, 300), "Elen", font=font(34), fill=TEXT, anchor="mm")
    d.text((265, 375), "190–300", font=font(100, True), fill=BLA, anchor="mm")
    d.text((265, 465), "kWh per månad", font=font(36), fill=TEXT, anchor="mm")

    for y, rubrik in ((185, "Normalt elpris, 1,72 kr/kWh"), (373, "Novemberpriset, 3,52 kr/kWh")):
        d.rounded_rectangle([500, y, 1140, y + 172], radius=18, fill=RUTA)
        d.text((820, y + 34), rubrik, font=font(30), fill=TEXT, anchor="mm")
        d.text((820, y + 90), "330–520 kr" if y == 185 else "680–1 050 kr", font=font(72, True), fill=BLA, anchor="mm")
        d.text((820, y + 143), "kronor per månad, utan moms", font=font(28), fill=DAMPAD, anchor="mm")

    ut = HAR / "og-bild.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte")


if __name__ == "__main__":
    main()
