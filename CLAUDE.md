# CLAUDE.md – Instruktioner för AI-assistenter

Den här filen ger kontext och riktlinjer för AI-assistenter som arbetar med projektet
"Elenergiförbrukning – Bjerreds Saltsjöbad".

## Molnsession eller lokal session: säg till först (Kent, 2026-12-05)

Kent är van vid att Claude Code arbetar direkt i mappen `Bjerred-el` på hans dator (Windows, `D:\VåraFiler_primära_på_SSD\Kent_dokument\Data\HTML\kentlundgren_se\program\Bjerred\El`),
och att han sedan själv committar och pushar i Cursor. En **molnsession** fungerar annorlunda, och det ska aldrig komma som en överraskning.

**Gör i sessionens första svar, innan något annat arbete (och inte i varje meddelande):**
1. **Avgör var sessionen körs** med ett kommando, gissa inte: `echo "$CLAUDE_CODE_REMOTE"`. Svaret `true` betyder molnsession. Tom rad betyder att sessionen körs lokalt.
   Sökvägar som börjar med `/home/user/` och en gren som heter `claude/…` pekar också på molnet.
2. **Är det en molnsession, säg det tydligt och kort till Kent**, på svenska:
   - Att sessionen körs i molnet och **inte** ser hans lokala mapp. Claude arbetar i en egen kopia, klonad från GitHub.
   - Att ändringar hamnar på en egen gren (`claude/…`), att Kent skapar en pull request (PR) på GitHub, granskar och mergar, och sedan kör `git pull` i Cursor.
   - Att lokala filer inte är tillgängliga (till exempel skillen `bjerred-ekonommail` och filer som inte ligger på GitHub), och att nätverket är begränsat till tillåtna webbadresser.
   - **Fördelarna**: sessionen fortsätter när datorn är avstängd, flera uppgifter kan köra parallellt, allt körs isolerat (inte på hans dator), PR:en är ett granskningssteg före `main`, och starten är ren från GitHub.
   - Att han kan välja lokal session i stället (starta Claude Code i Cursor i mappen) om han vill jobba som förut, utan grenar.
   - Länk till förklaringen: https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html (källa i `Arbetssatt/README.md`).
3. **Är det en lokal session, kontrollera sökvägen och säg var du arbetar.** Kör `git rev-parse --show-toplevel` och jämför med sökvägen överst i det här avsnittet
   (`/` och `\` räknas som samma tecken, versaler och gemener spelar ingen roll).
   - **Sökvägen stämmer:** skriv överst i första svaret `LOKAL SESSION – som vanligt: jag arbetar i din lokala mapp <sökvägen>`. Arbeta direkt i mappen och lämna commit och push till Kent.
   - **Sökvägen avviker** (till exempel en annan kopia av repot eller en worktree, alltså en extra arbetskopia): **stanna**, visa både den förväntade och den faktiska sökvägen, och vänta på Kents besked innan något annat görs.
4. **Fråga om arbetssätt innan arbetet startar** om uppgiften beror på något som bara finns lokalt (Excel-underlag, lokala skills, mejlutkast). Då är lokal session det rätta valet.

Den här regeln gäller i just det här repot. Vill Kent ha samma påminnelse i alla projekt hör den hemma i hans personliga `CLAUDE.md` eller i skillen `kent-meta-regler`
(regel 5, mappkontroll vid sessionsstart). Dessa ligger utanför repot och ändras inte härifrån utan Kents godkännande.

## Vad projektet är

Ett HTML/CSS/JavaScript-projekt (inga ramverk, ingen byggprocess) som visualiserar
elförbrukning och badstatistik för Bjerreds Saltsjöbad (kallbadhus och bastu i Bjärred).
Alla filer är fristående – öppnas direkt i webbläsaren.

## Viktiga filer

| Fil | Innehåll |
|-----|----------|
| `index.html` | Allt-i-en: CSS + JS + data inline. Elöversikt med diagram och tabeller. |
| `data.html` | Administrativt verktyg för att generera ny `monthlyData`-kod. |
| `data.md` | **Backup och referens** – Markdown-tabell med all månadsdata (kWh, kostnad). Ska alltid hållas aktuell. |
| `fore_och_efter_ombyggnad.html` | Analyssida: före vs efter ombyggnad 2025. |
| `fore_och_efter_ombyggnad.css` | Styling för analyssidan. |
| `fore_och_efter_ombyggnad.js` | All logik för analyssidan. |
| `prognoser.html` | Sida: träffsäkerhet för Kents egna elprognoser (prognos vs utfall). |
| `prognoser.css` | Styling för prognossidan. |
| `prognoser.js` | Logik + inline `prognosData` för prognossidan. |
| `prognoser.md` | **Backup och referens** – logg över prognoser, utfall och avvikelser. |
| `images/elforbrukning-og.png` / `bygg_og_bild.py` | Delningsbilden (1200×630) som visas när `index.html` delas i sociala medier (`og:`/`twitter:`-taggar i `<head>`). Bilden har inga månadssiffror och behöver inte göras om varje månad. |
| `oppettider/` | Scenarioanalys: vad senare öppning skulle betyda för elkostnaden (egen README och PRD). |
| `temperatur/` | Samlingssida om temperaturen och elen. Gamla djuplänkar skickas vidare till `temperatur/ute/`. |
| `temperatur/ute/` | Utetemperaturen mot förbrukning och effekt 2026. Datafilen byggs av `temperatur/ute/bygg_temperatur.py` (egen README). |
| `temperatur/bastu/` | Temperaturen i bastun mot elen: avläsningar ur MySentio och bastuaggregatens el (egen README). |
| `manadens_flash_data.js` | Månadens flash: nyheterna (nyast först). Ett nytt inlägg per månad, se steg 2k i skillen `bjerred-manadsrutin`. |
| `Arbetssatt/` | Förklaring av molnsession + pull request mot lokal mapp (`molnsession_pr.html/.css/.js`, `README.md`), med skärmbilder ur `Bilder/`. Live: https://kentlundgren.github.io/Bjerred-el/Arbetssatt/molnsession_pr.html |
| `manadens_flash.js` / `manadens_flash.css` | Logik och stil för flashen (ruta i hörnet ~8 s, menyknapp, arkiv). `?flash=1` visar rutan igen. `index.html#flash` öppnar fönstret direkt (länk att skicka vidare). |

## Prognosuppföljning

Kent gör en egen prognos för varje månads elförbrukning några dagar före
månadsskiftet (läser av mätaren, skriver fram till hela månaden). Prognoser och
deras träffsäkerhet hanteras separat från den faktiska månadsdatan:

- Prognoser loggas i `prognoser.md` + `prognosData` i `prognoser.js`.
- En preliminär prognos läggs in i `monthlyData` (`index.html`) med
  `cost: null, costPerKwh: null, preliminär: true` (beslut 2026-08-29, ändrat
  samma dag från "läggs inte in alls"). Flaggan `preliminär: true` gör att raden:
  - hålls utanför baslinjerna i "förmodad förbrukning"-modellen
    (`calculateExpectedValues`)
  - hålls utanför LÅT-summorna (`updateSummary` / `latWindow`)
  - markeras i diagrammen (lila punkt, streckad linje) och i tabellen ("(preliminär)",
    "–" i kostnadskolumnerna)
- `data.md` har en egen sektion "Preliminära prognoser (ännu utan facit)".
- Facit sker i **två steg** (se tidslinjen nedan): först kWh, sedan kostnad.
  Vid kWh-facit räknas avvikelsen ut, `preliminär`-flaggan tas bort, och månaden
  förs in via den vanliga fyrfilsproceduren med `cost: null` tills fakturan kommit.

Hela flödet – registrera prognos och stämma av mot facit – sköts av skillen
**`bjerred-elprognos`** (`.cursor/skills/bjerred-elprognos/SKILL.md`), som triggas
av t.ex. "lägg in prognos för september" eller "facit för augusti".

## Tidslinje för en el-månad

Så här kommer uppgifterna i praktiken, och så ska de läggas in:

1. **Några dagar före månadsskiftet** – Kent gör en prognos (mätaravläsning +
   linjär framskrivning). Läggs in med `preliminär: true`.
2. **Vid månadsskiftet / de första dagarna i nästa månad** – kWh-facit från
   elmätaren. Byter ut den preliminära raden mot faktisk förbrukning. Kostnad
   lämnas `null`.
3. **Kring den 10:e i månaden efter** – elfakturan kommer (t.ex. augusti-fakturan
   runt **10 september**). Då fylls `cost` och `costPerKwh` i.

**Allt annat som hör till en ny månad** (Spotpris tabell 3, intern debitering, källlänkar och
version, samt en logg över vad som är gjort per månad och vad som återstår) samlas i skillen
**`bjerred-manadsrutin`** (`.cursor/skills/bjerred-manadsrutin/SKILL.md`). Läs den först när Kent
säger "ny månad" eller bifogar en Kraftringen-faktura eller ett debiteringsunderlag. Den är en
levande minnesfil: uppdatera dess logg när något läggs in.

**Avtalsläge elhandel (Kent, 2026-11-23):** elhandelsavtalet med bindningstid gällde t.o.m. 2026-09-30. Oktoberfakturan
(3219468000, daterad 2026-11-09) visar ett nytt avtal, "Rörligt kvartspris, Tillsvidare", utan slutdatum och alltså utan
bindningstid. Uppsägningstid och avgift vid byte står inte på fakturorna och är inte bekräftade av Kraftringen. Kent skickade
fakturan till Isak Cerwén på Eneas (kopia ordförande Hans) och avser testa Eneas till 2027-09-30 när brytpunkten är utredd;
han väntar på inloggning till Eneas webbsystem för att läsa av förbrukningen månad för månad. Vid varje ny faktura:
läs avtalsraderna och alla priser mot föregående faktura, och stanna vid avvikelser. Checklistan finns överst i skillen
`bjerred-manadsrutin`.

**Viktigt:** tills fakturan finns ska `cost` vara `null`, inte `0`. kWh-LÅT
inkluderar månaden så fort förbrukningen är fastställd; kostnads-LÅT och
genomsnittspriset väntar tills `cost != null` (så att årskostnaden inte blir 0 kr
för den månaden).

## Månadsdata – format

Huvuddatan finns i `monthlyData`-arrayen i `index.html` (~rad 965):

```javascript
{ month: "Maj 2026", fullMonth: "Maj 2026", totalKWh: 23941,
  daysInMonth: 31, kwhPerDay: 772, type: "Restaurang och bad",
  bad: 11511, restaurant: 12430, cost: 56338, costPerKwh: 2.35 }
```

- `bad + restaurant` ska alltid summera till `totalKWh`
- `kwhPerDay` = `totalKWh / daysInMonth` (avrundat)
- `costPerKwh` = `cost / totalKWh` (avrundat till 2 decimaler)
- `type`: `"Restaurang och bad"` | `"Bara restaurang"` | `"Badet stängde i februari"` | `"Badet öppnade igen i mitten av juli"`

## Analyssidan – nyckelkonstanter

```javascript
KAPACITET_FORE  = 36   // 18 badare/bastu × 2 bastuer (gammal)
KAPACITET_EFTER = 54   // 27 badare/bastu × 2 bastuer (ny, efter ombyggnad 2025)
TIMMAR_PER_DAG  = 14   // 16 öppettimmar (öppen 06–22) − 2 städtimmar
TIMMAR_PER_DAG_FRAN_2026_05 = 14.5 // från 2026-05-01: öppen 07:30–22:00, städning före öppning (inget avdrag)
```

`standardTimmarPerDag(ar, manIdx)` ger rätt värde per månad. Källa: https://bjerredskallbadhus.se/badet/
(läst 2026-10-15). Alla 6 jämförbara par ligger före 2026-05, så nuvarande diagram är oförändrade.

## Analyssidan – inpasseringsdata

Hämtas live från Firebase REST API (ingen autentisering krävs):
```
GET https://skylt-e0c45-default-rtdb.europe-west1.firebasedatabase.app/bjerred-inpasseringar/data.json
```

Fallback BASE_DATA finns inbakad i `fore_och_efter_ombyggnad.js`.
Firebase-strukturen är nästlad och inkonsekvent mellan år – se `parseFirebaseData()`.

Källdata för inpasseringar: https://kentlundgren.github.io/foreningar/BjerredsSaltsjobad/inpasseringar/

## Analyssidan – jämförbara månadspar

Dessa 6 par kan jämföras direkt (samma kalendermånad, ett år isär):

| Månad | Före | Efter |
|-------|------|-------|
| Aug | Aug 2024 | Aug 2025 |
| Sep | Sep 2024 | Sep 2025 |
| Okt | Okt 2024 | Okt 2025 |
| Nov | Nov 2024 | Nov 2025 |
| Dec | Dec 2024 | Dec 2025 |
| Jan | Jan 2025 | Jan 2026 |

Feb–Maj 2026 saknar "före"-par (badet var stängt feb–jul 2025).

## Beläggningsgrad – formel

```
herrar_per_timme = (inpasseringar / 2) / (TIMMAR_PER_DAG × dagar)
beläggningsgrad  = herrar_per_timme × vistelsetid / (maxKap / 2) × 100
```

Beläggningsgraden är proportionell mot antagen vistelsetid (default 1 timme).

## Uppdatera månadsdata

Varje gång ny månadsdata läggs till ska **alla fyra** filerna uppdateras
(`data.md`, `index.html`, `fore_och_efter_ombyggnad.js`, `data.html`) och värdena
kontrollräknas.

Den fullständiga steg-för-steg-proceduren – inklusive avläsning av skärmdump,
kontrollformler, exakta filpositioner och kommentarsmönster – finns i skillen
**`bjerred-manadsdata`** (`.cursor/skills/bjerred-manadsdata/SKILL.md`). Den triggas
automatiskt när du säger t.ex. "lägg in data för [månad]".

`data.md` är den lättlästa backup-referensen och ska alltid spegla det aktuella dataläget.

## Användarregler att följa

- Dela alltid upp kod i separata HTML/CSS/JS-filer (gäller nya sidor – index.html är legacy)
- Gul bakgrund (`#FFF9C4`) på alla inmatningsfält. Gult är *reserverat* för fält där användaren
  fyller i något: använd aldrig gult till noteringar, varningar, markeringar eller bakgrunder
  (använd t.ex. blått för en notering, grönt för en markering, grått för låsta eller beräknade värden).
  Se regel 12 i skillen `kent-bygg-sidor`.
- Kommentera tydligt – särskilt vid uppdateringar: `// UPPDATERING ÅÅÅÅ-MM-DD: ...`
- **Version och datum höjs med varje ändring av en sida** (regel 19 i skillen `kent-bygg-sidor`): `VERSION` och `VERSIONSDATUM` ligger i sidans JS
  (`Spotpris/spotpris.js`, `Spotpris/omanpassning.js`, `Eneas_Samkop_av_El/enea_jamforelse.js`, `Eneas_Samkop_av_El/alternativ.js` som även gäller
  `sammanfattning.html`, `Eneas_Samkop_av_El/intern_debitering.js`). Kontrollera med `grep -n "VERSION"` innan en sida kallas klar.
- Fråga alltid om befintlig fil ska uppdateras eller om ny fil (`_verX`) ska skapas
- PowerShell används – undvik `&&` i terminalen, dela upp kommandon
- Ingen ES2023+ utan att kommentera det i koden

## Externa länkar

- Huvudsida: https://kentlundgren.github.io/foreningar/BjerredsSaltsjobad/
- Elöversikt live: https://kentlundgren.github.io/Bjerred-el/
- Analyssida live: https://kentlundgren.github.io/Bjerred-el/fore_och_efter_ombyggnad.html
- Inpasseringar: https://kentlundgren.github.io/foreningar/BjerredsSaltsjobad/inpasseringar/
- GitHub-repo: https://github.com/kentlundgren/Bjerred-el
