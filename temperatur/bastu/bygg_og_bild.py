"""Ritar delningsbilden og-bild.jpg (1200 x 630) till bastusidan.

Kör i mappen temperatur/bastu/:  python bygg_og_bild.py
Kräver Pillow och typsnitten Segoe UI. Talen gäller en januarimånad och novemberpriset.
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

    for x, stort, litet in ((80, "190", "kWh per månad"), (630, "680", "kronor per månad, utan moms")):
        d.rounded_rectangle([x, 230, x + 490, 490], radius=18, fill=RUTA)
        d.text((x + 245, 335), stort, font=font(140, True), fill=BLA, anchor="mm")
        d.text((x + 245, 445), litet, font=font(32), fill=TEXT, anchor="mm")

    d.text((600, 550), "Ungefär. En vintermånad som januari 2026, elpriset i november 2026.",
           font=font(28), fill=DAMPAD, anchor="mm")

    ut = HAR / "og-bild.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte")


if __name__ == "__main__":
    main()
