# PRD: simulering av kortare öppettider på badet

Version 0.20 · 2026-12-19 · utkast för gemensam planering · Kent Lundgren

Inga ändrade öppettider är beslutade. Dokumentet beskriver ett räkneverktyg.

**Version 1.12 av sidan finns** ([index.html](index.html)) och räknar enligt avsnitt 0.
Tabell 5 och 6 längre ned är tidigare, grövre räkneexempel med bastumätarens medeleffekt.

## 0. Metoden i sidans version 1.4

- **Profil:** måndagar och tisdagar i vald månad (maj–november 2026), då restaurangen är stängd.
- **Besparing:** uppvärmningstoppen kl. 07 flyttas lika mycket som öppningen, och de följande
  timmarnas förbrukning utöver nattnivån faller bort. Nästan två års timvärden finns, men
  sidan använder bara månader med dagens öppningstid 07.30.
- **Andel som sparas:** 50 % (försiktigt), 75 % (troligt), 100 % (högt). Antaganden.
- **Kronor:** timme för timme med månadens medelspotpris per klockslag och fakturans avgifter.
- **Öppningstid:** 08.00–13.30 i steg om 30 minuter.
- **Ännu inte byggt:** från- och till-datum, val per veckodag, intäktsbortfall, CSV-fil,
  jämförelse av flera scenarier, tidigare stängning och stängningsdag.
- Sidan byggdes före `SPEC.md`, för att ett underlag behövdes 2026-12-13.

## 1. Syfte

Visa ungefär hur många kWh och kronor som kan sparas per dag och per månad om badet
under en begränsad tid har kortare öppettider, till exempel medan elpriset är högt.
Flera scenarier ska kunna jämföras mot nuläget. Nuläget ändras aldrig av simuleringen.

Verktyget ska ge styrelsen och ordföranden ett underlag, i text, tabeller och diagram.
Ett förslag som diskuteras är att under en tid med höga elpriser öppna klockan 12.00 i
stället för 07.30.

Verktyget ska svara på:

1. Hur många kWh sparas per dag och per månad i varje scenario?
2. Vad är det värt i kronor vid en viss månads elpris?
3. Hur många öppettimmar tas bort, och hur många kWh ger varje borttagen timme?
4. Hur säker är siffran?

## 2. Utgångsläge

**Tabell 1. Utgångsläge**

| Uppgift | Värde | Källa | Säkerhet |
|---|---|---|---|
| Badets öppettider | 07.30–22.00 alla dagar, bastun stänger 21.45 | [Badets webbplats](https://bjerredskallbadhus.se/badet/), läst 2026-10-07 och 2026-10-15 | Ska bekräftas, webbplatsen svarade inte 2026-12-13 |
| Bastuaggregat | 2 st, 36 kW vardera (72 kW) | [`Spotpris/README.md`](../Spotpris/README.md) | Uppgift i projektet |
| Bastuns elmätare, november 2026 | 12 590 kWh, cirka 420 kWh per dag | [`data.md`](../data.md) | Mätt |
| Förbrukning timme för timme, hela anläggningen, november 2026 | 8 015 timvärden januari–november 2026, summa 280 146 kWh | Excelfiler från elnätsföretaget i [`Kraftringen/Forbrukning/`](https://github.com/kentlundgren/Bjerred-el/tree/main/Kraftringen/Forbrukning) | Mätt. Månadssummorna avviker högst 12 kWh från `data.md`; en timme saknas vid höstens tidsomställning |
| Förbrukning timme för timme 2025 | hela året, 242 312 kWh | [`Kraftringen/Forbrukning/`](https://github.com/kentlundgren/Bjerred-el/tree/main/Kraftringen/Forbrukning) | Mätt. Badet stängt mitten av februari till mitten av juli |
| Varmvatten, november 2026 | 2 908 kWh | [`data.md`](../data.md) | Mätt |
| Värde av en sparad kWh, november 2026 | cirka 4,40 kr inklusive moms (spotpris 277,69, rörliga 5,59, påslag 2,50, elöverföring 29,88 och energiskatt 36,00 öre, plus 25 % moms) | [Kraftringens faktura 3228066506](../Kraftringen/Fakturor/202611_Kraftringen_Nov_2026_3228066506.pdf) | Fakturans månadssnitt |

Fakturan för november har ingen effektavgift. Fast avgift och månadsavgift påverkas
inte av öppettiderna.

## 3. Avgränsning

**Ingår:** badet (bastu), med varmvatten som ett tillval.

**Ingår inte i första versionen:** restaurangens öppettider, ändrad bastutemperatur,
effekten på medlemsantal och intäkter.

## 4. Beräkningsmodell

### 4.1 Varför timmar gånger effekt inte räcker

En varm bastu som stängs slutar att förlora värme till omgivningen i samma takt, men
stenar och rum måste värmas upp igen. Hur stor del av elen under en stängd timme som
faktiskt sparas beror på när timmen tas bort:

- **Senare öppning eller tidigare stängning:** nästan hela effekten för att hålla värmen sparas.
- **Stängt mitt på dagen:** en del går tillbaka i återuppvärmningen.
- **Stängt en hel dag:** störst besparing per tillfälle, men uppvärmningen från kallt kostar något.

### 4.2 Formel

`besparing (kWh per dag) = P × h × f`

| Beteckning | Betydelse | Startvärde |
|---|---|---|
| P | medeleffekt (kW) för att hålla bastun igång | cirka 28 kW (420 kWh delat på 15 timmar, klockan 07–22) |
| h | borttagna timmar per dag | ges av scenariot |
| f | andel som faktiskt sparas, 0–1 | antagande: 0,5–1,0 beroende på typ av stängning, tills en mätning finns |

Resultatet visas alltid som ett spann (lågt, troligt, högt).

**Grov storleksordning för en borttagen timme per dag, november 2026:**
14–27 kWh per dag, 400–800 kWh per månad, cirka 1 800–3 600 kr per månad.
Det är en uppskattning, inte en mätning.

### 4.3 Vad timvärdena visar

**Tabell 2. Medeleffekt i kW för hela anläggningen, 2026**

| Klockslag | Januari–april | Maj–september | Oktober–november |
|---|---|---|---|
| 00–05 (natt) | 16 | 9 | 10 |
| 05–06 | 66 | 9 | 10 |
| 06–07 | 39 | 10 | 12 |
| 07–08 | 39 | 54 | 60 |
| 08–12 | 40–51 | 30–40 | 36–40 |
| 12–17 | 53–58 | 41–42 | 43–51 |
| 17–21 | 58–64 | 44–49 | 52–57 |
| 21–22 | 46 | 37 | 38 |
| 22–24 | 19–23 | 10–13 | 11–14 |

- **Uppvärmningen följer öppettiden.** Januari–april kommer toppen 05–06, från maj 07–08.
  Det stämmer med att badet tidigare öppnade 06.00 och nu öppnar 07.30, och visar att en
  tidsstämpel i filen avser början på timmen.
- **Nattförbrukningen beror på årstiden:** cirka 20 kW i januari och februari, 8–12 kW
  resten av året. Den finns kvar när badet är stängt och kan inte räknas som besparing.
- Timvärdena gäller hela anläggningen. Restaurangen ingår.

**Vad säger året om f?**

- **April mot maj (öppningen flyttad 1,5 timme):** timmarna 05–09 gav cirka 50 kWh lägre
  förbrukning per dag, omkring 30 kWh per timme. Väder och annat skiljer också månaderna.
- **Enstaka dagar med avbrott eller sen start** (11 och 12 september, 24 oktober och
  19 november, orsaker okända): förmiddagen gav 60–110 kWh lägre förbrukning än samma
  veckodag veckorna runt om, men hela dygnet bara 0–85 kWh lägre. En del tas alltså
  igen senare på dagen.

Enskilda dagar varierar för mycket för att ge ett säkert värde på f. Spannet 0,5–1,0 för
stängning i kanten behålls tills en planerad provvecka har gjorts.

### 4.4 En kallare bastu efter längre avstängning

Vid senare öppning står bastun avstängd längre och värms från en lägre temperatur.
Uppvärmningen återställer då värmen som gått förlorad, men en sval bastu förlorar
mindre per timme än en varm. Därför sparas det fortfarande el för varje senarelagd timme,
dock mindre än hela effekten. Det är detta andelen f ska fånga. Någon fysikalisk modell
av avsvalningen finns inte, eftersom bastuns temperatur inte mäts.

Bastuns temperatur kan läsas i appen MySentio. En grov uppskattning är då
`f = 1 − (T_morgon − T_rum) / (T_drift − T_rum)`, där T_morgon är temperaturen strax före
start, T_drift temperaturen i drift och T_rum temperaturen i utrymmet runt bastun. Med till
exempel 30 °C på morgonen, 80 °C i drift och 15 °C runt om blir f cirka 0,77. Temperaturen
vid stängning och strax före start, helst båda aggregaten under flera dygn, visar hur fort
bastun svalnar. Uppvärmningen behöver troligen starta något
tidigare efter en lång avstängning. Fakturan saknar effektavgift, så en högre
uppvärmningstopp kostar inte extra.

### 4.5 Utetemperaturen

Utetemperaturen (modellerade timvärden för Bjärred från
[Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api), inte en mätstation)
förklarar en stor del av skillnaden mellan dagar:

- För augusti 2025–november 2026 ger varje grad under 17 °C ungefär 21 kWh mer per dygn.
- Temperatur och veckodag förklarar 68 % av variationen i dygnsförbrukningen, veckodag
  ensam 14 %. En del av detta kan vara annat som följer årstiden.

**Tabell 3. Hösten 2025 och 2026**

| Månad | 2025 kWh per dag | 2025 °C | 2026 kWh per dag | 2026 °C |
|---|---|---|---|---|
| September | 718 | 15,3 | 723 | 15,4 |
| Oktober | 761 | 10,3 | 704 | 11,4 |
| November | 914 | 5,8 | 884 | 4,2 |

Hösten 2025 startade uppvärmningen klockan 05, hösten 2026 klockan 07. Justerat för
temperaturen skiljer september ingenting, oktober cirka 35 kWh och november cirka 65 kWh
per dag. Jämförelsen mellan år är alltså osäker och ger inget eget värde på f.

**I simulatorn** matas ingen temperatur in. Vald månads uppmätta profil och bastumätare
innehåller redan månadens temperatur. Temperaturen visas som förklaring i ett diagram.

### 4.6 Pris

- **Nivå 1:** månadens snittpris ur fakturan (Tabell 1).
- **Nivå 2:** spotpriset för just de borttagna timmarna, ur
  [`Spotpris/data/`](../Spotpris/data/). En kvällstimme och en förmiddagstimme kan vara
  olika mycket värda.

## 5. Scenarier

**Tabell 4. Scenarier**

| Nr | Scenario | Exempel | Typ av stängning |
|---|---|---|---|
| S0 | Nuläge | 07.30–22.00 alla dagar | jämförelsebas, låst |
| S1 | Senare öppning, i steg om 30 minuter | 08.30, 09.00 … 12.00–22.00 | i kanten |
| S2 | Tidigare stängning | 07.30–20.00 | i kanten |
| S3 | Stängt mitt på dagen | stängt 11.00–14.00 | mitt på dagen |
| S4 | En stängningsdag i veckan | stängt måndagar | hel dag |
| S5 | En bastu avstängd vid få besök | vissa timmar eller dagar | halv effekt |
| S6 | Eget scenario | fria tider per veckodag | blandat |

S5 kräver att det går att ordna för damer och herrar, vilket är en verksamhetsfråga.
Version 1 har ett reglage för senare öppning, med 08.30 och 12.00 förvalda, samt S2 och S4.

### 5.1 Räkneexempel: november 2026

**Tabell 5. Besparing per scenario med novembers spotpriser**

| Scenario | Borttagna timmar | kWh per dag | kWh per månad | Kronor per kWh | Kronor per månad |
|---|---|---|---|---|---|
| S1: öppna 08.30 | 1 per dag | 14–28 | 420–840 | 4,49 | 1 900–3 800 |
| S1: öppna 09.00 | 1,5 per dag | 21–42 | 630–1 260 | 4,62 | 2 900–5 800 |
| S1: öppna 12.00 | 4,5 per dag | 63–126 | 1 890–3 780 | 4,49 | 8 500–17 000 |
| S2: stäng 20.00 | 2 per dag | 28–56 | 840–1 680 | 4,29 | 3 600–7 200 |
| S4: stängt måndagar (5 dagar) | 15 per stängd dag | 290–420 per stängd dag | 1 470–2 100 | 5,16 | 7 600–10 800 |

Besparingen visas som positiva tal. Kronor inklusive moms. P = 28 kW; f = 0,5–1,0 för
S1 och S2 och 0,7–1,0 för S4 (antaganden). Priset är spotpriset för just de borttagna
timmarna plus fakturans rörliga poster. Restaurangens förbrukning ingår inte.

**Tabell 6. Senare öppning i november 2026, med och utan moms**

| Öppnar | kWh per månad (mitt) | Kronor inklusive moms | Kronor exklusive moms | Andel av anläggningens el | Andel av bastumätaren |
|---|---|---|---|---|---|
| 08.30 | 420–840 (630) | 1 900–3 800 (2 800) | 1 500–3 000 (2 300) | 2,4 % | 5 % |
| 12.00 | 1 890–3 780 (2 840) | 8 500–17 000 (12 700) | 6 800–13 600 (10 200) | 11 % | 23 % |

Andelarna gäller mittvärdet. Spannet är ungefär ±33 % kring mitten och kommer bara av
antagandet om f. Priset är 4,49 kr per kWh inklusive moms och 3,59 kr exklusive moms.
Får föreningen dra av hela momsen är beloppet exklusive moms det som gäller.

### 5.2 Sidans utformning

Uppifrån och ned:

1. **Val av underlag:** månad (januari–november 2026), vilken styr profil och pris.
2. **Öppettider:** en rad per veckodag med nuläget i låsta fält och scenariot i gula fält.
3. **Resultat:** kWh och kronor per dag, per månad och för vald period, som spann.
4. **Dygnsdiagram:** nulägets uppmätta profil och scenariots uppskattade profil i samma diagram.
5. **Jämförelse:** upp till fyra scenarier i tabell och stapeldiagram.
6. **Netto:** besparingen plus ett eventuellt intäktsbortfall, som användaren själv
   uppskattar och anger som negativt tal.
7. **Antaganden och mätdata:** P, f, förvärmning och länkar till mätfilerna.

## 6. Funktionella krav

**Tabell 7. Funktionella krav**

| Nr | Krav |
|---|---|
| F1 | Nuläget (S0) finns förifyllt och kan inte skrivas över av ett scenario. |
| F2 | Öppnings- och stängningstid anges per veckodag. En dag kan markeras stängd. |
| F3 | Antagandena P, f och förvärmningstid går att ändra. Inmatningsfält har gul bakgrund. |
| F4 | En giltighetsperiod anges (från och till), eftersom sänkningen är tillfällig. |
| F5 | Resultat per dag, per månad och för hela perioden, i kWh och kr, som spann. |
| F6 | Upp till fyra scenarier visas sida vid sida i en tabell och ett stapeldiagram. |
| F7 | Ett scenario kan delas med en länk (inställningarna ligger i adressen). |
| F8 | Varje siffra märks som mätt, hämtad ur faktura eller antagen. |
| F9 | Ett mätläge: inmatning av bastumätarens ställning vid provveckor, som räknar fram P och f. |
| F10 | Nuläget bygger på vald månads uppmätta medelprofil per veckodag och timme. |
| F11 | Netto per månad: besparing plus angivet intäktsbortfall (negativt). |
| F12 | Mätdata timme för timme finns öppet: originalfilerna och en CSV-fil som GitHub visar som tabell, länkade från sidan. |
| F13 | Senare öppning väljs i steg om 30 minuter, 0–6 timmar. Sidan visar både timmarna och klockslaget. |
| F14 | Varje avsnitt, tabell och diagram har en egen länk, och länken bär med sig valt scenario, till exempel `?oppnar=12:00#besparing`. |
| F15 | En sammanfattning för styrelsen: kort text, en tabell över besparing för varje steg och två diagram (kWh och kronor per steg, samt dygnsprofil före och efter). |

Teckenregel: kostnader skrivs som negativa tal. Besparingen är scenariots kostnad minus
nulägets kostnad och blir positiv när scenariot är billigare. Sparade kWh visas som
positiva tal. Konventionen står vid varje tabell på sidan.

## 7. Så blir siffrorna säkrare

1. **Timvärden.** Januari–november 2026 finns. December läggs till när månaden är slut.
2. **Nattavläsning.** Bastuns elmätare läses vid stängning och före uppvärmning några dygn.
3. **Provvecka.** En vecka med till exempel en timme senare öppning jämförs med en vanlig
   vecka. Utetemperaturen noteras, eftersom den påverkar förbrukningen.

## 8. Teknik och placering

Fristående sida utan ramverk, i en egen mapp: `oppettider/` med `index.html`,
`oppettider.css`, `oppettider.js` och `README.md`. Beräkningen ligger i en egen funktion
så att den kan testas.

Skriptet `bygg_profiler.py` läser mätfilerna, skriver medelprofilerna (månad × veckodag ×
timme) till `oppettider_data.js` och skriver CSV-filen (F12).

Mätfilerna publiceras i repot (beslut 2026-12-13), så att den som vill kan kontrollera
underlaget. Befintliga sidor ändras inte, utöver en länk när sidan är klar.

## 9. Acceptanskriterier

- S0 jämfört med sig självt ger 0 kWh och 0 kr.
- En borttagen timme varje dag ger P × f × antal dagar.
- Ett scenario som tar bort mer än bastuns uppmätta förbrukning stoppas med en förklaring.
- Sidan fungerar från fil, utan nätverk, och i 375 px bredd.

## 10. Kontrollpunkt före kod: SPEC.md

Innan sidan byggs skrivs `SPEC.md` med exakta formler, datafält, gränsfall (dag stängd,
förvärmning som går förbi midnatt, månader med olika antal dagar) och räkneexempel som
testerna kan jämföra mot.

## 11. Öppna frågor

**Tabell 8. Öppna frågor**

| Nr | Fråga | Förslag |
|---|---|---|
| 1 | Vad hände de avvikande dagarna (11 och 12 september, 24 oktober, 19 november)? | Okänt för 19 november. Ingen mer utredning krävs för version 1. |
| 2 | Styrs aggregaten av timer, och vilka tider är inställda? | Timvärdena tyder på start strax före öppning. Bekräfta med den som sköter anläggningen. |
| 3 | Vilka scenarier är praktiskt möjliga? | S1, S2 och S4 först. |
| 4 | Ska varmvattnet räknas som möjlig besparing? | Nej i första versionen. |
| 5 | Får föreningen dra av momsen? | Visa båda. Bekräfta med kassören om momsen får dras av helt, delvis eller inte alls. |
| 6 | Finns besöken per timme? | Utan dem går det inte att säga hur många besökare som berörs. |
| 7 | Ska sidan vara öppen eller intern? | Repot är publikt. Förslag om kortare öppettider kan väcka frågor bland medlemmarna. |
| 8 | Hur länge ska de kortare öppettiderna gälla? | Användaren anger från- och till-datum. |
| 9 | Gäller de alla veckodagar? | Ja som förval, med möjlighet att välja per dag. |
| 10 | Vilka temperaturer visar MySentio vid stängning, strax före start och i drift? | Avläses några dygn, för båda bastuerna (avsnitt 4.4). |

## 12. Steg

1. Svar på frågorna i avsnitt 11.
2. `SPEC.md`.
3. Version 1: S0–S4 och S6, månadens snittpris, spann.
4. Mätning (avsnitt 7) och uppdaterade P och f.
5. Version 2: spotpris per timme och S5.

## Ändringslogg

- 0.20 (2026-12-19): sidan 1.13 länkar till [`overslag/`](overslag/README.md), som går igenom ett grovt överslag mot modellen (specifikation i `overslag/SPEC.md`).
- 0.19 (2026-12-14): sidan 1.12. Måndagar och tisdagar innehåller även restaurangens dygnet runt-förbrukning. Badets del mäts med undermätare för två bastuaggregat och varmvatten.
- 0.18 (2026-12-14): sidan 1.11 länkar till den nya sidan om temperaturen och eleffekten (`temperatur/`).
- 0.17 (2026-12-14): sidan 1.10. Tabell 3 visar utetemperaturen (Open-Meteo, 55,72 N 13,03 Ö) de tio högsta timmarna.
- 0.16 (2026-12-14): sidan 1.9. Avsnittet om effekttoppar har fått rubriken ”så hög har effekten varit 2026”.
- 0.15 (2026-12-14): sidan 1.8. Topplinjen i Diagram 3 gäller alla dagar januari–november 2026, så att årets högsta timme (117,1 kW) syns.
- 0.14 (2026-12-14): sidan 1.7. Diagram 3 visar högsta uppmätta timme, och Tabell 3 listar de tio högsta timmarna 2026 med länk till underlaget. Topparna ingår inte i besparingen.
- 0.13 (2026-12-14): sidan 1.6. Rubriker, knappen på elöversikten och delningsbilden beskriver en analys av scenarier; läsaren ska inte få intrycket att öppettiderna ska ändras.
- 0.12 (2026-12-13): sidan 1.5 med delningsbild för öppning 12.00 i januari–februari.
- 0.11 (2026-12-13): sidan 1.4. Vid senare öppning sätts värmen på valbar tid före öppning (30 minuter, 1 eller 1,5 timmar, förval 1 timme; i dag omkring 30 minuter). Räkningen grön minus orange yta står vid Diagram 3. Öppning 12.00 i november ger då cirka 2 050 kWh per månad.
- 0.10 (2026-12-13): sidan 1.3, dygnsdiagrammet visar det troliga utfallet med sparad och tillkommande el och effekt vid pekning. Att prova: andelen som sparas kan vara lägre än 75 %, eftersom effekten den 24 oktober låg förhöjd cirka fyra timmar efter en sen start (en enda dag, okänd orsak).
- 0.9 (2026-12-13): sidan 1.2 med januari–februari 2027, utskrivet elpris och andel av badets el (bastu och varmvatten); länk från elöversikten.
- 0.8 (2026-12-13): sidan 1.1 med diagram i kronor. Besparingen vid öppning 12.00 är ungefär lika stor i kWh november–februari (1 800–2 600 kWh, troligt värde), trots att januari och februari drar mer el totalt.
- 0.7 (2026-12-13): sidans version 1.0 byggd; metoden bygger på måndags- och tisdagsprofilen i timvärdena.
- 0.6 (2026-12-13): belopp med och utan moms och andelar (Tabell 6), bastuns temperatur ur MySentio.
- 0.5 (2026-12-13): förslaget om öppning 12.00, steg om 30 minuter, avsnitt om avkylning och utetemperatur, 2025 års data, krav F13–F15.
- 0.4 (2026-12-13): mätfilerna publiceras, räkneexempel för november, sidans utformning, krav F11 och F12.
- 0.3 (2026-12-13): timvärden januari–november, omarbetat avsnitt 4.3 och krav F10.
- 0.2 (2026-12-13): timvärden för november inlagda i underlaget, ny Tabell 5.
- 0.1 (2026-12-13): första utkastet.
