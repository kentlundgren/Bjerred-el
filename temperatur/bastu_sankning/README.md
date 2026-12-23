# Syns sänkningen av bastutemperaturen i elen?

- **Live:** [https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/)

Version 1.0, 2026-12-23. En analys av Kraftringens timvärden (1 november–22 december 2026): går det att se
någon skillnad i elen efter att bastutemperaturen sänktes omkring den 17 december? Svaret just nu är nej, och sidan
visar varför och vad som skulle göra svaret säkrare.

| Fil | Innehåll |
|---|---|
| [`index.html`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/index.html) | Sidan |
| [`sankning.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/sankning.js) | Tabeller och diagram ur `resultat.js` |
| [`sankning.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/sankning.css) | Stil utöver [`temperatur.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/temperatur.css) |
| [`analys.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/analys.py) | Läser timfilen i `Kraftringen/Forbrukning/`, räknar modellen och skriver `resultat.js` |
| [`test_analys.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/test_analys.py) | Tester: `python -m unittest` |
| [`resultat.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/resultat.js) | Beräknade värden som sidan visar (skapas av `analys.py`) |
| [`og-bild.jpg`](https://kentlundgren.github.io/Bjerred-el/temperatur/bastu_sankning/og-bild.jpg), [`bygg_og_bild.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/temperatur/bastu_sankning/bygg_og_bild.py) | Delningsbilden och skriptet som ritar den |

Ny uppföljning, till exempel i januari: lägg den nya timfilen i `Kraftringen/Forbrukning/`, ändra `XLSX` och
`SISTA_DAG` i `analys.py`, kör `python analys.py` och `python -m unittest` (justera dygnsantalet i testet), och höj
sidans version.

## Repo

- GitHub: <https://github.com/kentlundgren/Bjerred-el/tree/main/temperatur/bastu_sankning>
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\temperatur\bastu_sankning`
