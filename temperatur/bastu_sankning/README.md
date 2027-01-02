# Syns sänkningen av bastutemperaturen i elen?

- **Live:** [https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/)

Version 2.9, 2027-01-02. En analys av Kraftringens värden (1 november–31 december 2026) och bastumätarnas avläsningar, med effekt per kvart ur kvartsfilen (Diagram 4): går det att se
någon skillnad i elen efter att bastutemperaturen sänktes omkring den 17 december? Huvudmätaren visar ingen tydlig minskning. Restaurangens öppettider syns tydligt i elen, och nyårsafton, då bastun stängde
kl. 17, syns däremot direkt i elen.

| Fil | Innehåll |
|---|---|
| [`index.html`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/index.html) | Sidan |
| [`sankning.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/sankning.js) | Tabeller och diagram ur `resultat.js` |
| [`sankning.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/sankning.css) | Stil utöver [`temperatur.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/temperatur.css) |
| [`analys.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/analys.py) | Läser timfilen i `Kraftringen/Forbrukning/`, räknar modellen och skriver `resultat.js` |
| [`test_analys.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/test_analys.py) | Tester: `python -m unittest` |
| [`resultat.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/resultat.js) | Beräknade värden som sidan visar (skapas av `analys.py`) |
| [`og-oppettider.jpg`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/og-oppettider.jpg) (delningsbilden som sidan använder, Diagram 5), [`bygg_og_bild.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/bygg_og_bild.py), [`og-dygnet.jpg`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/og-dygnet.jpg) och [`og-bild.jpg`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/og-bild.jpg) (tidigare delningsbilder) | Delningsbilden och skriptet som ritar den |

Temperaturjämförelsen i avsnittet Underlaget är räknad mot Open-Meteos arkiv-API (`latitude=55.72&longitude=13.03`, timvärden, 1996–2026) och står som text i `index.html`.

Ny uppföljning, till exempel i januari: lägg den nya filen i `Kraftringen/Forbrukning/`, ändra `XLSX` eller `DECEMBER`, `SISTA_DAG`, `AVLASNING`
och `BASTU_SLUT` i `analys.py`, kör `python analys.py` och `python -m unittest` (justera dygnsantalet i testet), och höj
sidans version.

## Repo

- GitHub: <https://github.com/kentlundgren/Bjerred-el/tree/main/temperatur/bastu_sankning>
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\temperatur\bastu_sankning`
