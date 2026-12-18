"""Ritar delningsbilden og-bild.jpg (1200 x 630) till bastusidan.

Kör i mappen temperatur/bastu/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Spannet går från 190 kWh (räkningen) till 300 (taket 10 kWh per dygn).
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
    d.text((600, 90), "En grad i bastun, vad betyder den?", font=font(56, True), fill=TEXT, anchor="mm")
    d.text((600, 165), "Bjerreds Saltsjöbad, måltemperatur 75 °C", font=font(32), fill=DAMPAD, anchor="mm")

    d.rounded_rectangle([60, 215, 470, 540], radius=18, fill=RUTA)
    d.text((265, 330), "190–300", font=font(100, True), fill=BLA, anchor="mm")
    d.text((265, 430), "kWh per månad", font=font(34), fill=TEXT, anchor="mm")

    for y, rubrik, kr in ((215, "Med normalt elpris", "330–520 kr"), (385, "Med novemberpriset", "680–1 050 kr")):
        d.rounded_rectangle([500, y, 1140, y + 155], radius=18, fill=RUTA)
        d.text((820, y + 35), rubrik, font=font(30), fill=TEXT, anchor="mm")
        d.text((820, y + 100), kr, font=font(72, True), fill=BLA, anchor="mm")

    d.text((600, 580), "Vintermånad, utan moms. Normalt = medel maj–oktober 2026.",
           font=font(28), fill=DAMPAD, anchor="mm")

    ut = HAR / "og-bild.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte")


if __name__ == "__main__":
    main()
