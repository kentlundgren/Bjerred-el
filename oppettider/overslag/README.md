# Från ett grovt överslag till en uppmätt modell

- **Live:** [https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/)

Sidan går steg för steg från ett grovt överslag (borttagna timmar delat på öppna timmar, gånger kostnaden) till
modellen på [scenarioanalysen](https://kentlundgren.github.io/Bjerred-el/oppettider/), som bygger på uppmätt förbrukning.
Beloppen visas exklusive moms, med inklusive moms bredvid. Inget om öppettiderna är beslutat.

## Filer

| Fil | Innehåll |
|---|---|
| [`index.html`](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/index.html) | Sidan |
| [`overslag.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/overslag.css) | Stil. Importerar [`../oppettider.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/oppettider.css) |
| [`overslag.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/overslag.js) | Val, tabeller och diagram |
| [`kalkyl.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/kalkyl.js) | Beräkningen utan DOM |
| [`test_overslag.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/test_overslag.js) | Test mot facit i SPEC: `node test_overslag.js` |
| [`og-overslag.jpg`](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/og-overslag.jpg), [`bygg_og_bild.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/bygg_og_bild.py) | Delningsbilden och skriptet som ritar den: `python bygg_og_bild.py` |
| [`SPEC.md`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/SPEC.md) | Formler, indata, gränsfall och facit |

Datan kommer från [`../oppettider_data.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/oppettider_data.js), samma fil som scenarioanalysen använder.

Direktlänk till ett scenario:
[öppnar 14.00](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/?oppnar=14:00&manad=2026-11&forv=1#trappan).

## Repo

- GitHub: <https://github.com/kentlundgren/Bjerred-el/tree/main/oppettider/overslag>
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\oppettider\overslag\`
