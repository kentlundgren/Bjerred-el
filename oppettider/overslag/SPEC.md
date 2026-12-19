# SPEC: från ett grovt överslag till den uppmätta modellen

Version 0.3 · 2026-12-19 · utkast för gemensam granskning · Kent Lundgren

Specifikation för sidan `oppettider/overslag/`. Sidan visar steg för steg hur ett överslag
(timmar × kostnad per timme) skiljer sig från den uppmätta modellen på
[`oppettider/`](https://kentlundgren.github.io/Bjerred-el/oppettider/). Inget om öppettiderna är beslutat.
Kraven finns i [`../PRD.md`](../PRD.md); här står formler, indata, gränsfall och facit som testet jämför mot.

Beloppen visas **exklusive moms** som förval, med inklusive moms i en egen kolumn. Besparingar och
sparade kWh är positiva tal. Alla tal står med enhet (kWh per månad, kr per månad, timmar per dag).

## 1. Frågan

Sidan börjar med frågan så som den ställts, utan namn och utan ordagrant citat.
Namnet förkortas **HE** där det behövs.

> HE räknar grovt: bastun har 13 öppna timmar om dagen, alltså 390 timmar i månaden. Föreningens andel av
> novemberräkningen uppskattas till cirka 70 000 kr. Stängt till kl 14 skulle ge 7,5 öppna timmar per dag
> (225 timmar i månaden) och en besparing på cirka 26 000 kr i månaden. Stängt till kl 12 skulle ge cirka
> 30 000 kr i månaden. Är tänkesättet rätt?

Svaret på frågan är: **tänkesättet pekar åt rätt håll (senare öppning sparar el), men ger ett högsta tak.**
Sidan visar varför, i fyra steg (avsnitt 5).

## 2. Definitioner

<a id="tabell-1"></a>

**Tabell 1. Begrepp**

| Begrepp | Betydelse | Exempel (öppnar kl 12) |
|---|---|---|
| Öppnar | Klockslag då badet öppnar. Dagens öppning är 07.30 | 12.00 |
| Timmar som tas bort (h) | `öppnar − 07.30`, i timmar per dag | 4,5 timmar per dag |
| Förvärmning (v) | Tid före öppning då aggregaten startar. Dagens är 0,5 timme | 1 timme |
| Uppvärmningen startar | `öppnar − v` | 11.00 |
| Aggregaten av extra (s) | `h − (v − 0,5)`, i timmar per dag. Så många timmar flyttas uppvärmningen | 4,0 timmar per dag |
| Öppna timmar i dag (T) | Öppna timmar per dag i dag. Webbplatsen anger 07.30–22.00, alltså 14,5 timmar | 14,5 timmar per dag |
| Underlag (U) | Kostnaden eller förbrukningen som resonemanget räknar på | 15 498 kWh eller cirka 70 000 kr i november |
| Nattnivå (N) | Förbrukningen när badet är stängt, medel för natten i vald månad | 11,3 kW i november |
| Andel som sparas (f) | Hur stor del av den teoretiska besparingen som blir verklig | 0,75 (spann 0,5–1,0) |

Webbplatsen anger att bastun stänger 21.45 och badet 22.00 ([bjerredskallbadhus.se/badet](https://bjerredskallbadhus.se/badet/),
läst 2026-10-07 och 2026-10-15). T är därför ett val med förvalet 14,5 timmar.

## 3. Indata och förval

Alla indata är gula fält på sidan. Förvalen gör att sidan visar ett fullständigt exempel direkt.

<a id="tabell-2"></a>

**Tabell 2. Indata**

| Fält | Förval | Värden | Märkning |
|---|---|---|---|
| Månad (pris och profil) | november 2026 | maj–november 2026 | Mätt |
| Öppnar | 12.00 | 08.00–20.00 i steg om 30 minuter, kl 14.00 finns med | Val |
| Förvärmning (v) | 1 timme | 0,5 / 1 / 1,5 timmar | 0,5 mätt i dag, övriga antagna |
| Andel som sparas (f) | 0,75 | 0,5–1,0 | Antagande |
| Underlag för HE:s metod | HE:s uppskattning, 70 000 kr | HE:s uppskattning eller räknat ur fakturan (kWh × månadens pris) | HE:s tal är en uppskattning |
| Kronor för underlaget | inklusive moms (HE:s tal antas vara det) | inklusive eller exklusive moms | Antagande, ska bekräftas |
| Öppna timmar i dag (T) | 14,5 timmar per dag | 13–14,5 timmar per dag. 13 är HE:s tal | Webbplatsen 14,5, HE 13 |

Direktlänk: valen ligger i adressen, till exempel `?oppnar=12:00&manad=2026-11&forv=1#trappan`.

## 4. Formler

Alla formler räknar per månad och använder vald månads data ur [`../oppettider_data.js`](../oppettider_data.js)
(profil, natt, spot, avgifter, dagar). Profilen är medelvärdet för måndagar och tisdagar i månaden,
då restaurangen är stängd (PRD avsnitt 0).

### 4.1 HE:s metod

```
kWh_HE = U_kWh × h / T            (kWh per månad)
kr_HE  = U_kr  × h / T            (kr per månad)
```

Vid U = 15 498 kWh och T = 14,5 timmar per dag blir en borttagen timme per dag 15 498 / 14,5 ≈ 1 069 kWh
per månad. HE:s egna siffror (13 timmar, 70 000 kr) visas först exakt som de är skrivna, därefter med de
värden som webbplatsen anger (se 4.6).

### 4.2 Den uppmätta modellen

Samma beräkning som `rakna` i [`../oppettider.js`](../oppettider.js), uppdelad i tre steg så att varje steg går att visa.
Profilen har 48 halvtimmar, där halvtimme `i` hör till timme `⌊i/2⌋`, och uppvärmningen startar i halvtimme 14 (07.00).

| Steg | Beräkning, per dag | Namn på sidan |
|---|---|---|
| a | `Σ profil[i] / 2` över de halvtimmar som tas bort (07.30 till öppnar), alltså `i = 15 … 15 + 2h − 1` | Allt som drogs under de timmarna |
| b | `a − N × h` | Bara det som ligger över nattnivån |
| c | `Σ (idag[i] − ny[i]) / 2`, där `ny[i] = N` för de `2s` halvtimmarna från halvtimme 14, och toppen (07.00–08.00) återkommer vid uppvärmningens nya start | Med uppvärmningen som kommer tillbaka |
| d | `c × f` | Troligt värde (andel som sparas) |

Steg c delas i två ytor, som Diagram 2 visar: **sparas** (grön, halvtimmar där dagens effekt är högre än scenariots) och
**tillkommer** (orange, halvtimmar där scenariots effekt är högre, det vill säga uppvärmningstoppen som flyttas).
`sparas − tillkommer = steg c`. November 2026, öppnar 12.00, förvärmning 1 timme: sparas 3 552 kWh per månad
(118,4 kWh per dag), tillkommer 822 kWh per månad (27,4 kWh per dag), skillnaden 2 730 kWh per månad, och med
f = 0,75 blir det 2 047 kWh per månad.

Månadsvärde = dagsvärde × antal dagar i månaden. Steg c är identiskt med `rakna(...).kwh` på huvudsidan och
ska ge samma tal. Steg c är högsta besparingen (f = 1).

Kronor: `kr = Σ ((idag[i] − ny[i]) / 2 × (spot[⌊i/2⌋] + avgifter) / 100) × dagar × f`, exklusive moms. Spot och avgifter
är i öre per kWh. Inklusive moms: × 1,25.

### 4.3 Hur kedjan visas (trappan)

Fem staplar i Diagram 1 och en tabell (Tabell 2 på sidan), per vald öppning:

1. **HE:s metod** (4.1)
2. **Efter nattnivån** (steg b)
3. **Med uppvärmningen som kommer tillbaka** (steg c)
4. **Troligt värde** (steg d)

Steg 1 och 2 räknas på olika underlag (HE:s kostnad för hela bastun och varmvattnet mot uppmätt effekt hela
anläggningen en måndag eller tisdag). Därför visar sidan steg a bredvid, som visar att timmarna i sig
inte skiljer mycket: för kl 14 ger HE:s metod cirka 6 950 kWh per månad och uppmätt förbrukning under
de timmarna cirka 7 180 kWh per månad. Skillnaden uppstår i steg b till d.

### 4.4 Pris och moms

- Kronor per kWh, exklusive moms, för bortfallna timmar: `(spot[tim] + avgifter) / 100`, som i huvudsidan.
  November 2026: avgifter 73,97 öre per kWh (nät 29,88, skatt 36,00, rörliga 5,59 och påslag 2,50 öre).
- Månadens snittpris, exklusive moms, för jämförelse: `medelpris` (november 3,52 kr per kWh).
- Fast nätavgift (7 980 kr) och månadsavgift (47,20 kr) ändras inte av öppettiderna och ingår inte i någon besparing.
- Moms 25 %. Förvalet är exklusive moms. Om HE:s 70 000 kr är inklusive moms motsvarar det 56 000 kr exklusive moms.

### 4.5 Teckenregel

Besparing = nuvarande kostnad minus scenariots kostnad, positiv när scenariot är billigare. Sparade kWh visas
som positiva tal. Konventionen står som en kort rad vid varje tabell och diagram.

### 4.6 HE:s tal, så som de står

HE:s förutsättningar är 13 öppna timmar per dag, 390 timmar i månaden och 70 000 kr.
Sidan visar tre rader (Tabell 4), utan att peka ut något som fel:

<a id="tabell-4"></a>

**Tabell 4. HE:s metod med olika timmar (november 2026, kr per månad)**

| Rad | Timmar som tas bort | Öppna timmar | Så räknat | Besparing, inklusive moms (kr per månad) | Besparing, exklusive moms (kr per månad) |
|---|---|---|---|---|---|
| Kl 14, som HE skrivit | 5,5 timmar per dag | 7,5 timmar per dag | 165 / 390 × 70 000 | 29 600 | 23 700 |
| Kl 12, som HE skrivit | 5,5 timmar per dag | 7,5 timmar per dag | 165 / 390 × 70 000 | 29 600 | 23 700 |
| Kl 12, samma metod med dagens öppning 07.30 | 4,5 timmar per dag | 10 timmar per dag | 4,5 / 14,5 × 70 000 | 21 700 | 17 400 |
| Kl 14, samma metod med dagens öppning 07.30 | 6,5 timmar per dag | 8 timmar per dag | 6,5 / 14,5 × 70 000 | 31 400 | 25 100 |

Rad 1 och 2 visar att 165 timmar ger samma belopp för båda tiderna. Rad 3 och 4 ger olika belopp eftersom timmarna
skiljer sig. HE:s kvarvarande kostnad vid 225 öppna timmar skrivs som cirka 44 000 kr (och besparingen som
cirka 26 000 kr). 225 / 390 × 70 000 är 40 400 kr, vilket ger en besparing på 29 600 kr. Sidan visar den
räkningen i en rad.

## 5. Uppvärmningens starttid

Bastun startar i dag cirka 30 minuter före öppning (07.00 vid öppning 07.30). Det syns som toppen kl 07–08
i timvärdena. Efter längre stängning är bastun kallare, och hur mycket längre uppvärmningen då tar är inte mätt.
Därför är förvärmningen ett val.

<a id="tabell-5"></a>

**Tabell 5. Uppvärmningens starttid och aggregaten av extra (november 2026)**

| Öppnar | Förvärmning | Uppvärmningen startar | Aggregaten av extra | Besparing, troligt värde (kWh per månad) |
|---|---|---|---|---|
| 07.30 (i dag) | 0,5 timme | 07.00 | 0 timmar per dag | 0 |
| 12.00 | 0,5 timme | 11.30 | 4,5 timmar per dag | 2 330 |
| 12.00 | 1 timme (förval) | 11.00 | 4,0 timmar per dag | 2 050 |
| 12.00 | 1,5 timmar | 10.30 | 3,5 timmar per dag | 1 770 |
| 14.00 | 0,5 timme | 13.30 | 6,5 timmar per dag | 3 420 |
| 14.00 | 1 timme (förval) | 13.00 | 6,0 timmar per dag | 3 140 |
| 14.00 | 1,5 timmar | 12.30 | 5,5 timmar per dag | 2 880 |

Sidan visar raden "Öppnar 12.00, uppvärmningen startar 11.00" intill öppningsvalet, så att läsaren
alltid ser starttiden.

## 6. Dubbel försiktighet

Förvärmningen (explicit, extra tid och effekt) och andelen som sparas (f = 0,75) fångar delvis samma sak:
att värme tas igen efter en kall start. Tillsammans ger de ett försiktigt spann. Sidan säger det rakt ut.
Avläsning i MySentio av bastuns temperatur vid stängning och strax före start, helst för båda aggregaten under
flera dygn, kan skilja de två åt (PRD avsnitt 4.4 och 7).

## 7. Mätt och antaget

<a id="tabell-6"></a>

**Tabell 6. Vad som är mätt och vad som är antaget**

| Uppgift | Status | Källa |
|---|---|---|
| Bastu, 12 590 kWh, och varmvatten, 2 908 kWh, i november 2026 | Mätt | Mätarställningar, [`data.md`](../../data.md) |
| Priser: spot 277,69, nät 29,88, skatt 36,00, rörliga 5,59 och påslag 2,50 öre per kWh | Ur faktura | [Kraftringens faktura 3228066506](../../Kraftringen/Fakturor/202611_Kraftringen_Nov_2026_3228066506.pdf) |
| Timprofil per veckodag och månad | Mätt | [`Kraftringen/Forbrukning/`](https://github.com/kentlundgren/Bjerred-el/tree/main/Kraftringen/Forbrukning) |
| Förvärmning 0,5 timme | Mätt (toppen 07–08) | Timvärdena |
| Förvärmning över 0,5 timme | Antaget | PRD avsnitt 4.4 |
| Andel som sparas, 0,5–1,0 | Antaget | PRD avsnitt 4.2 |
| HE:s 70 000 kr och 13 öppna timmar | HE:s uppskattning | Inte bekräftat. Fråga till HE: vad avser 13 timmar, och är 70 000 kr inklusive moms? |

## 8. Gränsfall

- **Öppnar senare än 14.00:** tillåts till 20.00. Över 14.00 sägs det att månadens profil bara har mätdata för
  dagens öppningstid, och att resultatet är en förlängning av modellen.
- **Öppnar 07.30:** alla steg ger 0.
- **Förvärmning minus 0,5 timme är minst lika stor som h:** aggregaten av extra (s) blir 0 och inget sparas.
- **Förvärmning mindre än 0,5 timme:** inte ett val.
- **Månader med 30 eller 31 dagar:** dagsvärdet multipliceras med månadens dagar (`dagar` i datafilen).
- **Månad utan mätdata:** inte valbar. Januari–april hade öppning 06.00 och har en annan profil.
- **Underlag:** kWh är alltid bastu plus varmvatten i vald månad (`kwhBad`). "HE:s uppskattning" är bara valbart för november och slår över till fakturan för andra månader.
- **T mindre än timmarna som tas bort:** stoppas med en förklaring.

## 9. Facit för testet

Testet jämför sidans funktioner med dessa tal. Dagsvärdena kommer ur `oppettider_data.js`,
november 2026 (30 dagar, nattnivå 11,3 kW, avgifter 73,97 öre per kWh).

<a id="tabell-7"></a>

**Tabell 7. Facit, november 2026**

| Öppnar | Förvärmning | Steg a (kWh per månad) | Steg b (kWh per månad) | Steg c, högsta (kWh per månad) | Steg d, troligt (kWh per månad) | Troligt exkl. moms (kr per månad) | Troligt inkl. moms (kr per månad) |
|---|---|---|---|---|---|---|---|
| 08.30 | 1 timme | 1 461 | 1 122 | 340 | 255 | 881 | 1 101 |
| 12.00 | 0,5 timme | 5 038 | 3 512 | 3 107 | 2 330 | 8 541 | 10 676 |
| 12.00 | 1 timme | 5 038 | 3 512 | 2 730 | 2 047 | 7 577 | 9 471 |
| 12.00 | 1,5 timmar | 5 038 | 3 512 | 2 359 | 1 769 | 6 598 | 8 248 |
| 14.00 | 0,5 timme | 7 179 | 4 974 | 4 554 | 3 416 | 12 097 | 15 122 |
| 14.00 | 1 timme | 7 179 | 4 974 | 4 192 | 3 144 | 11 218 | 14 023 |
| 14.00 | 1,5 timmar | 7 179 | 4 974 | 3 838 | 2 878 | 10 361 | 12 952 |

HE:s metod i samma tabell (underlag 15 498 kWh och 70 000 kr inklusive moms, 56 000 kr exklusive moms):

| Öppnar | T | kWh per månad | Kronor inkl. moms | Kronor exkl. moms |
|---|---|---|---|---|
| 12.00 | 13 timmar per dag | 5 365 | 24 231 | 19 385 |
| 14.00 | 13 timmar per dag | 7 749 | 35 000 | 28 000 |
| 12.00 | 14,5 timmar per dag | 4 810 | 21 724 | 17 379 |
| 14.00 | 14,5 timmar per dag | 6 947 | 31 379 | 25 103 |

Raden för 08.30 är en kontroll mot huvudsidan (255 kWh per månad, troligt värde).

## 10. Sidans ordning

Sidans tabeller numreras i läsordning (Tabell 1–4 på sidan) och följer inte numren i den här filen.

1. **Frågan** (avsnitt 1).
2. **Förutsättningar** i gula fält (Tabell 2 i den här filen), med knappar för HE:s två alternativ och en rad om timmarna:
   "Öppnar 12.00: 4,5 timmar bort, uppvärmningen startar 11.00".
3. **Kort svar:** en mening och tre tal (HE:s metod, uppmätt modell i kr och i kWh).
4. **Så har HE räknat** (Tabell 1 på sidan).
5. **Trappan** (Diagram 1, Tabell 2 på sidan): fem staplar från HE:s metod till det troliga värdet.
6. **Uppvärmningen** (Tabell 3 på sidan) och dubbel försiktighet (avsnitt 6).
7. **Dygnsdiagram** (Diagram 2) för vald öppning. Till skillnad från huvudsidan utan pekning.
8. **Mätt och antaget** (Tabell 4 på sidan), frågor till HE och källor.

Alla valda värden räknas om direkt. Varje rubrik, tabell och diagram har ett stabilt `#`-ankare.
Hörnlänkarna `{ } GitHub` och `</> teknik`, versionsrad och brödsmulor kopieras från `Presentationer/Nr1/` och
`kent-bygg-sidor` (regel 6).

## 11. Öppna frågor

<a id="tabell-8"></a>

**Tabell 8. Öppna frågor**

| Nr | Fråga | Förslag |
|---|---|---|
| 1 | Vad avser HE:s 13 öppna timmar? | Fråga HE. Sidan visar hans tal som de står och räknar även med webbplatsens 14,5 timmar |
| 2 | Är HE:s 70 000 kr inklusive moms? | Antas vara det. Fråga HE |
| 3 | Är 5,5 timmar för kl 12 avsett som det står? | Visa båda (Tabell 4) |
| 4 | Ska varmvattnet ingå i underlaget? | Ja (HE:s 70 000 kr och `kwhBad`). Ett val för bara bastu finns inte, eftersom varmvatten saknas per månad |
| 5 | Ska priset för andra månader än november gälla med novembers profil? | Nej. Månaden styr både pris och profil |

## 12. Test och acceptans

- Steg c ska ge samma kWh och kr som `rakna` i `oppettider.js` för varje rad i Tabell 7 (avvikelse högst 1 kWh).
- HE:s metod ska ge de belopp som står i Tabell 4 och Tabell 7, med avrundning till hela kronor.
- Öppnar 07.30 ger 0 i alla steg.
- Förvärmning minus 0,5 timme minst lika stor som h ger 0.
- Sidan fungerar från fil utan nätverk och i 375 px bredd, och varje rubrik, tabell och diagram har ett ankare.
- Alla belopp har enhet och märkning exklusive eller inklusive moms.

## Ändringslogg

- 0.3 (2026-12-19): steg c delas i ytorna sparas och tillkommer (Diagram 2), med facit.
- 0.2 (2026-12-19): sidan byggd. Valen "förbrukning i underlaget" och "visa belopp" utgår, sidans ordning och tabellnumrering beskrivs, underlaget för HE:s metod är bara valbart för november.
- 0.1 (2026-12-19): första utkastet.
