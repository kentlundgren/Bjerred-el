"""Ritar delningsbilden og-samling.jpg (1200 x 630) till samlingssidan.

Kör i mappen temperatur/:  python bygg_og_samling.py
Kräver Pillow och typsnitten Segoe UI. Talen är samma som i Tabell 2 på sidan.
Allt innehåll ligger över y = 540: X lägger kortets rubrik som en etikett över bildens
nedre vänstra hörn, och den ska inte täcka något.
"""
import pathlib

from PIL import Image, ImageDraw, ImageFont

HAR = pathlib.Path(__file__).resolve().parent
TEXT = (28, 40, 51)
DAMPAD = (86, 101, 115)
BLA = (20, 86, 140)
GRA = (197, 206, 215)
ORANGE = (208, 102, 31)
SKALA = 70  # bildpunkter per kWh


def font(storlek, fet=False):
    namn = "segoeuib.ttf" if fet else "segoeui.ttf"
    return ImageFont.truetype("C:/Windows/Fonts/" + namn, storlek)


def stapel(d, y, delar):
    x = 80
    for kwh, tal, farg, textfarg in delar:
        bredd = kwh * SKALA
        d.rectangle([x, y, x + bredd, y + 100], fill=farg)
        d.text((x + bredd / 2, y + 50), tal + " kWh", font=font(38, True), fill=textfarg, anchor="mm")
        x += bredd


def main():
    bild = Image.new("RGB", (1200, 630), "white")
    d = ImageDraw.Draw(bild)
    d.text((80, 40), "Varför 14 kWh ute men bara 5,5 kWh i bastun?", font=font(46, True), fill=TEXT)
    d.text((80, 105), "kWh per dygn för en grads skillnad, Bjerreds Saltsjöbad", font=font(28), fill=DAMPAD)

    d.text((80, 155), "1 °C varmare i bastun, kWh per dygn", font=font(32, True), fill=TEXT)
    stapel(d, 200, [(5.4, "5,4", BLA, "white")])
    x0 = 80 + 5.4 * SKALA
    x1 = 80 + 10 * SKALA
    for x in range(int(x0), int(x1), 18):
        d.line([x, 200, min(x + 10, x1), 200], fill=BLA, width=3)
        d.line([x, 300, min(x + 10, x1), 300], fill=BLA, width=3)
    d.line([x1, 200, x1, 300], fill=BLA, width=3)
    d.text(((x0 + x1) / 2, 250), "som mest 10 kWh", font=font(32), fill=BLA, anchor="mm")

    d.text((80, 335), "1 °C kallare ute, kWh per dygn", font=font(32, True), fill=TEXT)
    stapel(d, 380, [(5.4, "5,4", BLA, "white"), (4.1, "4,1", GRA, TEXT), (5.3, "5,3", ORANGE, "white")])

    x = 80
    for farg, namn in ((BLA, "värmeförlust i bastun"), (GRA, "oförklarat"), (ORANGE, "varmvatten")):
        d.rectangle([x, 502, x + 24, 526], fill=farg)
        d.text((x + 36, 514), namn, font=font(28), fill=TEXT, anchor="lm")
        x += 36 + d.textlength(namn, font=font(28)) + 56

    ut = HAR / "og-samling.jpg"
    bild.save(ut, "JPEG", quality=90, optimize=True)
    print(ut.name, ut.stat().st_size, "byte", "rubrikbredd", d.textlength("Varför 14 kWh ute men bara 5,5 kWh i bastun?", font=font(46, True)))


if __name__ == "__main__":
    main()
