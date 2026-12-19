# Scenarioanalys: vad skulle ändrade öppettider betyda för elkostnaden?

- **Live:** [https://kentlundgren.github.io/Bjerred-el/oppettider/](https://kentlundgren.github.io/Bjerred-el/oppettider/)

Uppskattning av sparade kWh och kronor om badet öppnar senare än 07.30. Sammanställd av Kent Lundgren.
Siffrorna bygger på mätdata och antaganden, är inte kvalitetssäkrade och ska kontrolleras mot källan.

**Se också:** [Från ett grovt överslag till en uppmätt modell](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/)
([README](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/README.md) och
[specifikation](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/SPEC.md)).
Sidan går igenom ett grovt överslag, borttagna timmar delat på öppna timmar gånger kostnaden, steg för steg mot modellen här.

## Filer

| Fil | Innehåll |
|---|---|
| [`index.html`](https://kentlundgren.github.io/Bjerred-el/oppettider/index.html) | Sidan |
| [`oppettider.css`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/oppettider.css) | Stil |
| [`oppettider.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/oppettider.js) | Beräkning, tabell och diagram |
| [`oppettider_data.js`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/oppettider_data.js) | Månadsprofiler och priser, skapas av skriptet |
| [`bygg_profiler.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/bygg_profiler.py) | Bygger datafilen: `python bygg_profiler.py` |
| [`og-oppettider.jpg`](https://kentlundgren.github.io/Bjerred-el/oppettider/og-oppettider.jpg), [`bygg_og_bild.py`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/bygg_og_bild.py) | Delningsbilden och skriptet som ritar den: `python bygg_og_bild.py` |
| [`PRD.md`](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/PRD.md) | Krav, metod och öppna frågor |
| [`overslag/`](https://kentlundgren.github.io/Bjerred-el/oppettider/overslag/) | Från ett grovt överslag till den uppmätta modellen ([README](https://github.com/kentlundgren/Bjerred-el/blob/main/oppettider/overslag/README.md)) |

Direktlänk till ett scenario:
[öppna 12.00](https://kentlundgren.github.io/Bjerred-el/oppettider/?oppnar=12:00&manad=2026-11#besparing).

## Repo

- GitHub: <https://github.com/kentlundgren/Bjerred-el/tree/main/oppettider>
- Lokal sökväg: `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El\oppettider\`
