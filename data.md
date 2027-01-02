# Eldata – Bjerreds Saltsjöbad

Denna fil är en **backup och referens** för all månadsdata kring elförbrukning och elkostnad.
Filen ska uppdateras varje gång ny månadsdata läggs till i `index.html`.

Senast uppdaterad: **2027-01-02**  
Dataperiod: **Augusti 2024 – December 2026** (29 månader)

---

## Månadsdata

| Månad | Typ | Bad kWh | Rest. kWh | Totalt kWh | kWh/dag | Kostnad (kr) | Kr/kWh |
|-------|-----|--------:|----------:|-----------:|--------:|-------------:|-------:|
| Aug 2024 | Bad + restaurang | 8 262 | 11 639 | 19 901 | 642 | 34 472 | 1,73 |
| Sep 2024 | Bad + restaurang | 8 273 | 10 998 | 19 271 | 642 | 30 158 | 1,56 |
| Okt 2024 | Bad + restaurang | 12 308 | 6 916 | 19 224 | 620 | 29 882 | 1,55 |
| Nov 2024 | Bad + restaurang | 8 010 | 14 839 | 22 849 | 759 | 51 492 | 2,26 |
| Dec 2024 | Bad + restaurang | 14 338 | 9 926 | 24 264 | 809 | 50 672 | 2,09 |
| Jan 2025 | Bad + restaurang | 12 250 | 14 565 | 26 815 | 865 | 58 462 | 2,18 |
| Feb 2025 | Badet stängde i februari | 11 605 | 11 624 | 23 229 | 830 | 60 285 | 2,60 |
| Mar 2025 | Bara restaurang | 0 | 12 573 | 12 573 | 406 | 26 141 | 2,08 |
| Apr 2025 | Bara restaurang | 0 | 12 160 | 12 160 | 405 | 24 516 | 2,02 |
| Maj 2025 | Bara restaurang | 0 | 11 775 | 11 775 | 380 | 23 812 | 2,02 |
| Jun 2025 | Bara restaurang | 0 | 12 073 | 12 073 | 402 | 21 763 | 1,80 |
| Jul 2025 | Badet öppnade mitten av juli | 4 389 | 13 365 | 17 754 | 573 | 32 490 | 1,83 |
| Aug 2025 | Bad + restaurang | 11 779 | 11 600 | 23 379 | 754 | 47 703 | 2,04 |
| Sep 2025 | Bad + restaurang | 11 236 | 10 288 | 21 524 | 717 | 45 699 | 2,12 |
| Okt 2025 | Bad + restaurang | 12 646 | 10 936 | 23 582 | 761 | 52 459 | 2,22 |
| Nov 2025 | Bad + restaurang | 16 608 | 10 825 | 27 433 | 914 | 64 248 | 2,34 |
| Dec 2025 | Bad + restaurang | 18 602 | 11 413 | 30 015 | 968 | 62 760 | 2,09 |
| Jan 2026 | Bad + restaurang | 18 836 | 16 586 | 35 422 | 1 143 | 90 779 | 2,56 |
| Feb 2026 | Bad + restaurang | 15 660 | 16 342 | 32 002 | 1 143 | 82 794 | 2,59 |
| Mar 2026 | Bad + restaurang | 17 772 | 10 302 | 28 074 | 906 | 63 389 | 2,26 |
| Apr 2026 | Bad + restaurang | 15 089 | 11 582 | 26 671 | 860 | 52 186 | 1,96 |
| Maj 2026 | Bad + restaurang | 11 511 | 12 430 | 23 941 | 772 | 56 338 | 2,35 |
| Jun 2026 | Bad + restaurang | 8 853 | 11 756 | 20 609 | 687 | 53 134 | 2,58 |
| Jul 2026 | Bad + restaurang | 10 424 | 11 161 | 21 585 | 696 | 48 277 | 2,24 |
| Aug 2026 | Bad + restaurang | 10 526 | 11 310 | 21 836 | 704 | 49 876 | 2,28 |
| Sep 2026 | Bad + restaurang | 11 388 | 10 301 | 21 689 | 723 | 62 294 | 2,87 |
| Okt 2026 | Bad + restaurang | 12 088 | 9 722 | 21 810 | 704 | 74 150 | 3,40 |
| Nov 2026 | Bad + restaurang | 15 498 | 11 010 | 26 508 | 884 | 126 556 | 4,77 |
| Dec 2026 | Bad + restaurang | 15 711 | 13 350 | 29 061 | 937 | – | – |

---

## Preliminära prognoser (ännu utan facit)

Kents egna prognoser, gjorda före månadsskiftet. **Ingår inte** i tabellen ovan.
De ligger i `monthlyData` i `index.html` med `preliminär: true` (markeras där i
diagram och tabell, hålls utanför LÅT och förmodad-modellen) och ersätts av
faktiska kWh-värden när mätarställningen är klar. Full uppföljning i `prognoser.md` och
`prognoser.html`.

| Månad | Prognosdatum | Underlag | Bad kWh | Rest. kWh | Totalt kWh | kWh/dag | Kostnad |
|-------|--------------|----------|--------:|----------:|-----------:|--------:|--------:|
| _(inga öppna prognoser)_ | | | | | | | |

---

## Noteringar

- **Feb–Jul 2025:** Badet stängt för ombyggnad (mitten av feb till mitten av jul 2025).
- **Jul 2025:** Badet öppnade igen i mitten av månaden – halvmånadsdata för badet.
- **Jan 2026:** Ovanligt hög total (35 422 kWh) och hög kostnad (90 779 kr) – troligen orsakat av kall vinter och hög elprisstopp.
- **Kostnad (kr):** Avser total fakturerad elkostnad för månaden (bad + restaurang gemensamt). Elfakturan kommer kring den **10:e i månaden efter** (t.ex. augusti ~10 september). kWh kan läggas in tidigare; tills fakturan finns skrivs kostnaden som `null` i koden (visas som –), inte som 0.
- **Aug 2026:** kWh-facit 2026-09-01, kostnad (49 876 kr, 2,28 kr/kWh) tillagd 2026-10-04. Prognosavvikelse: se `prognoser.md`.
- **Sep 2026:** kWh från elmätaren, inlagd 2026-10-04. Kostnad (62 294 kr, 2,87 kr/kWh) tillagd 2026-10-08 ur Kraftringens faktura 3199122106.
- **Okt 2026:** kWh inlagd 2026-11-06, justerad 2026-11-09 till fakturans värde (huvudmätare 408 737,96 → 430 548,26 = 21 810,3 kWh; bastu 10 716 plus varmvatten 1 372 = bad 12 088, restaurang 21 810 − 12 088 = 9 722). Kostnad (74 150 kr, 3,40 kr/kWh) tillagd 2026-11-09 ur Kraftringens faktura 3219468000. Från oktober gäller elhandelsavtalet "Rörligt kvartspris" tillsvidare utan bindningstid, med fast påslag 2,50 öre/kWh (tidigare 1,70) och månadsavgift 47,20 kr (tidigare 0 kr).
- **Nov 2026:** kWh inlagd 2026-12-05 ur Kents debiteringsunderlag (huvudmätare 430 548 → 457 056 = 26 508 kWh; bastu 12 590 plus varmvatten 2 908 = bad 15 498; restaurang 26 508 − 15 498 = 11 010). Mätarna lästes av 2026-12-04 och är av Kent justerade till månadsskiftet. Fakturan har 26 508,42 kWh (430 548,26 → 457 056,68), så ingen justering behövs. Kostnad (126 556 kr, 4,77 kr/kWh) tillagd 2026-12-10 ur Kraftringens faktura 3228066506. Avtalet är oförändrat ("Rörligt kvartspris, Tillsvidare", påslag 2,50 öre/kWh, månadsavgift 47,20 kr).
- **Dec 2026:** kWh inlagd 2027-01-02 ur Kents debiteringsunderlag (huvudmätare 457 056 → 486 117 = 29 061 kWh, samma summa som Kraftringens kvartsvärden 29 061,3; bastu 11 606 plus varmvatten 4 105 = bad 15 711; restaurang 29 061 − 15 711 = 13 350). Bastumätarna lästes av 2026-12-31 kl. 15 (herr 94 238,19, dam 83 227,83) och är av Kent uppräknade till hela december (94 272 och 83 260), liksom varmvattenmätaren. Kostnaden kommer med fakturan omkring 10 januari 2027.
- **Bad kWh:** Elförbrukning för bastudelen (uppvärmning, ventilation m.m.).
- **Rest. kWh:** Elförbrukning för restaurangdelen.
- **Bad + Rest. = Totalt** för månader med bad öppet. Under stängningstiden = enbart restaurang.

---

## Kapacitetsdata – bastun

| Period | Platser/bastu | Antal bastuer | Totalt |
|--------|:-------------:|:-------------:|:------:|
| Före ombyggnad (–feb 2025) | 18 | 2 | 36 |
| Efter ombyggnad (aug 2025–) | 27 | 2 | 54 |

Öppettider: 06:00–22:00 (16 tim). Städning ca 2 tim/dag → **14 drifttimmar/dag**.

---

## Hur man lägger till ny månadsdata

1. Lägg till en ny rad i tabellen ovan (i denna fil) med korrekt data.
2. Lägg till motsvarande objekt i `monthlyData`-arrayen i `index.html`.
3. Om månaden tillhör "efter ombyggnad"-perioden, kontrollera om `foreData`/`efterData` i `fore_och_efter_ombyggnad.js` behöver uppdateras.
4. Kontrollräkna: `bad + restaurant = totalKWh`, `kwhPerDay ≈ totalKWh / daysInMonth`, `costPerKwh = cost / totalKWh`.
