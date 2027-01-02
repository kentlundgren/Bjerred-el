---
name: bjerred-manadsrutin
description: Huvudchecklista och minnesfil för allt som ska göras när en ny månads underlag kommer i projektet "Elenergiförbrukning – Bjerreds Saltsjöbad" (Kraftringens faktura, bilden på debiteringsunderlaget, kWh från mätaren). Håller reda på vad som är gjort för varje månad hittills, och pekar vidare till skillsen bjerred-elprognos och bjerred-manadsdata för prognos och elöversikten. Använd när Kent säger "ny månad", "fakturan för [månad] har kommit", "vad ska göras för [månad]", "månadsrutinen", "uppdatera Spotpris för [månad]", "intern debitering för [månad]", "lägg in [månad] överallt", eller bifogar en Kraftringen-faktura (PDF) eller en bild på ett debiteringsunderlag.
---

# Bjerreds Saltsjöbad – Månadsrutin (huvudchecklista och minnesfil)

Den här filen är **en levande minnesfil**. Den gör två saker:

1. **Rutinen:** vad som ska göras, i vilken ordning, i vilka filer, när en ny månad kommer.
2. **Loggen:** vad som redan är gjort för varje månad (avsnittet "Läge per månad"). Uppdatera
   den varje gång något läggs in, så att nästa session ser exakt var vi är.

Den **ersätter inte** de andra skillarna, den samlar dem:

| Skill | Gäller | Används i steg |
|-------|--------|----------------|
| `bjerred-elprognos` | Prognos före månadsskiftet, kWh-facit, kostnadsfacit | 0, 1 och 2b |
| `bjerred-manadsdata` | De fyra ordinarie datafilerna (`data.md`, `index.html`, `fore_och_efter_ombyggnad.js`, `data.html`) | 1 och 2b |
| `bjerred-manadsrutin` (den här) | Allt annat som hör till månaden: Spotpris, intern debitering, länkar, versioner | 2c–2e |

Projektfakta (dataformat, konstanter, länkar) finns i `CLAUDE.md`.

## Avtalsläge elhandel och kontroll av avtalsraderna på varje faktura (Kent, 2026-11-23)

**Läget:** elhandelsavtalet "Rörligt kvartspris med bindningstid" gällde **t.o.m. 2026-09-30** (samma slutdatum på varje faktura
januari–september). Oktoberfakturan (3219468000, daterad 2026-11-09) visar **"Rörligt kvartspris", "Tillsvidare", inget "Gäller
t.o.m."**: ett nytt avtal utan bindningstid, med fast påslag 2,50 öre/kWh och månadsavgift 47,20 kr. Elnätsavtalet
(Kraftringen Nät AB) är "Tillsvidare" hela året. **Inte känt:** uppsägningstid och avgift vid byte. De står inte på fakturorna och
är inte bekräftade av Kraftringen, och inget avtalsbrev för det nya avtalet är sett.

**Eneas:** Kent skickade 2026-11-23 oktoberfakturan och en kort sammanfattning till Isak Cerwén på Eneas, med ordförande Hans
Eyrich i kopia, så att Eneas kan säga upp rätt avtal vid rätt tidpunkt (Eneas avtal, bilaga D: tidigaste uppstart är den dag
Kraftringen meddelar efter uppsägningen). Kent avser testa Eneas till 2027-09-30 när brytpunkten är utredd, och väntar på
användarnamn och lösenord till Eneas webbsystem för att läsa av förbrukningen månad för månad. Avtalet är inte bekräftat
undertecknat i den här filen. Frågorna till Kraftringen (avtalsnamn, startdatum, ingen bindningstid, uppsägningstid, avgift)
är ställda via Isak, svaret är inte noterat.

Läs avtalsraderna och alla priser på **varje ny faktura**, i ordning. **Säg till Kent direkt** om fakturan har ett slutdatum,
ett annat avtalsnamn eller en ny leverantör (Eneas eller annan), och stanna vid avvikelse.

Kontrollera i ordning:
1. **Avtalsraderna** på sida 1–2: elnätsavtal, elhandelsavtal, "Gäller t.o.m." för elhandeln, avtalsform. Oktober: "Rörligt
   kvartspris, Tillsvidare", inget slutdatum. Visas ett slutdatum, en bindningstid, ett annat avtalsnamn eller en ny leverantör?
2. **Alla prisrader mot föregående faktura** (november, 3228066506): spotpris (nov 277,69), rörliga kostnader (nov 5,59 öre/kWh,
   okt 4,91), fast påslag (2,50), månadsavgift elhandel (47,20 kr), elöverföring (nov 29,88 öre/kWh, okt 24,36), energiskatt
   (36,00 öre/kWh), fast nätavgift (7 980 kr/mån). Spot, rörliga kostnader och elöverföring varierar varje månad; påslag,
   månadsavgift, skatt och fast avgift är villkor. Avviker något ska det anges och förklaras, inte bara läggas in.
3. **Räkna om fakturan med kod** (inte för hand): kWh × (öre) + fasta avgifter, moms 25 %, och att summa exkl. moms +
   moms = totalbeloppet (öresutjämning högst ±1 kr). Jämför med fakturans egna delsummor.
4. **kWh och mätarställningar:** avläsning 2026-12-01 ska vara 457 056,68 (novemberfakturans slutställning) och
   användningen ska stämma med elmätaren i `index.html` (±1 kWh). Mätarnummer och anläggnings-id ska vara samma
   (3838826777640425, 735 999 133 000 151 451).
5. **Mottagare och uppgifter:** september–november har mottagaren "Föreningen Bjerreds Saltsjöbad, Kerstin Gosse,
   Apotekarevägen 50". Notera om den ändras. Kontrollera även
   fakturadatum, förfallodatum och att beloppet inte är dubbelfakturerat.
6. **Andra steget:** läs PDF:en en gång till som text (inte bara med kod) och jämför varje belopp med steg 3. Skriv
   det som inte kunde kontrolleras som "inte kontrollerat".
7. **Om villkoren har ändrats:** stanna och fråga Kent innan Spotpris tabell 2/3, intern debitering, Eneas-jämförelsen
   och prognosernas kostnad uppdateras. Alla bygger på dagens villkor (se steg 2a ovan).

## Så är den här filen tänkt att användas

- **Börja alltid med att läsa "Läge per månad" nedan.** Då syns vilka steg som redan är gjorda
  för månaden Kent pratar om, och inget görs två gånger.
- **Gå igenom checklistan i ordning** och bocka av i loggen när ett steg är klart och
  verifierat (inte när det är påbörjat).
- **Nya återkommande moment läggs till här** som ett eget numrerat steg, med: vad som görs, vilka
  filer som rörs, hur det kontrolleras, och eventuella fallgropar. Kent har sagt att fler moment
  kommer. Lägg dem under rubriken "Rutin per ny månad", inte i chatten.
- **Fråga hellre än gissa** när en siffra i en bild är oläslig eller två källor säger olika.
- **Committa eller pusha aldrig utan att Kent ber om det.** Terminalen är PowerShell (inga `&&`).
- **Lokal test:** filsökvägen har å/ä, så `file://` fungerar dåligt. Kör `python -m http.server 8765`
  i projektmappen, testa på `http://localhost:8765/...`, och stoppa servern efteråt. Webbläsaren
  cachar JS-filer hårt: ladda om med `fetch(url, {cache:'reload'})` om en ändring inte syns.

## Vilka underlag som kommer

| Underlag | Kommer | Läggs i | Filnamn |
|----------|--------|---------|---------|
| Mätaravläsning (kWh, bad och restaurang) | Månadsskiftet | Chatten eller skärmdump från `data.html` | – |
| **Kraftringens faktura** (PDF) | Kring den 8–10:e månaden efter | `Kraftringen/Fakturor/` | `ÅÅÅÅMM_Kraftringen_<Månad>_<år>_<OCR>.pdf` |
| **Debiteringsunderlag** (bild från Kents Excel) | När Kent har räknat klart | `Kraftringen/Intern_debitering/` | `ÅÅÅÅMM_Intern_debitering.jpg` |

Fakturan och bilden ger tillsammans nästan allt. Ta aldrig siffror ur minnet; läs dem ur filerna.

---

## Rutin per ny månad

### Överblick: två delar med cirka en veckas mellanrum (Kent, 2026-10-08)

Kent ser månaden som två deluppgifter, och steg 0–2 nedan hör ihop så här:

| Del | När | Vad | Steg |
|-----|-----|-----|------|
| **A. Gissa** | De första dagarna i nästa månad (t.ex. 1–5 november), **innan fakturan** (kommer cirka den 10:e) | Månadens kWh är fastställd. M4b används för att förutsäga fakturans spotpris (och därmed allt elpris), och förutsägelsen **skrivs ned med datum innan fakturan öppnas** | 1 (kWh-facit) + **1b** (förutsägelsen) |
| **Diagram och medlemstext** | Efter A och efter B | Diagram 1 och delningsbilden uppdateras och kontrolleras, och Kent får tre textförslag till medlemmarna | **2l**, **2n** och **2m** |
| **B. Facit och analys** | Cirka den 10:e, när fakturan kommit | Fakturan läses och läggs in överallt. Sedan analyseras hur väl M4b gissade, och det beskrivs på Spotpris | 2a–2h, framför allt 2c och **2i** (analysen), samt **2j** (mail till ekonomiansvarig) |

Steg 0 (Kents egen kWh-prognos före månadsskiftet, cirka den 27:e) är ett tredje, tidigare tillfälle och en annan sak:
den gäller kWh, inte priset. Ordningen i tid är alltså 0 → 1 + 1b → 2.

**Verktyg:** båda delarna hanteras av ett skript som körs **varje månad**: `Spotpris/forutsag_manad.py`
(byggt 2026-10-08). Del A: `python forutsag_manad.py ÅÅÅÅ-MM --huvud … --bastu … --varm …`. Del B: samma skript med
`--facit`. Se steg 1b och 2i. (`forutsag_spotpris.py` är det gamla engångsskriptet för blindprovet juli–september och
ska inte köras om.) Spotpris-sidan (`spotpris.html`) visar än så länge bara juli–september, inte de nya månaderna.

### Steg 0 – Före månadsskiftet: prognos
Skillen `bjerred-elprognos`, läge 1. Inget annat i den här filen berörs.

### Steg 1 – Månadsskiftet: kWh-facit
Skillen `bjerred-elprognos`, läge 2a, som i sin tur följer `bjerred-manadsdata`.
`cost` och `costPerKwh` är `null` (inte 0) tills fakturan finns.

### Steg 1b – Del A: gissa fakturan med M4b, före fakturan (skript: `Spotpris/forutsag_manad.py`)
Görs de första dagarna i nästa månad, när steg 1 är klart och **innan fakturan har lästs**. Det som gör det ett
blindprov är att gissningen är nedskriven och daterad före facit. Läs aldrig fakturan först. **Körs varje månad.**

Gör så här (PowerShell, från mappen `Spotpris/`, **decimaltal med punkt**, annars kan PowerShell tappa siffror):
1. `python hamta_spotpris.py ÅÅÅÅ-MM` (hela månaden måste finnas, t.o.m. sista dygnet).
2. `python forutsag_manad.py ÅÅÅÅ-MM --huvud 21000 --bastu 8800 --varm 1500`
   Mätarställningarna (bastu = herr + dam, varmvatten) är bäst. Saknas de: `--bad 10300` (bastu + varmvatten) i stället,
   då antas andelen varmvatten ur tidigare månader (varningen står i filen). Fakturans villkor, om Kent känner till andra:
   `--paslag`, `--skatt`, `--fast`.
3. Läs resultatet och lämna det som det är. Skriptet skriver `data/forutsagelse_ÅÅÅÅ-MM.json` och `.md` (daterade) och vägrar
   skriva över dem eller köra om månaden har facit (`--retrospektivt` och `--skriv-over` finns men markeras/flyttar den gamla).
4. Committa gissningen **före** fakturan öppnas (Kent säger till när), så att datumet går att styrka.

**Vad som gissas** (båda modellversionerna sida vid sida, punkt och spann):
1. **Spotpriset** (öre/kWh), M4b. Jämförs också med M1 och M2.
2. **Allt elpris** (öre/kWh) = spot + rörliga kostnader + påslag. Rörliga kostnader är ingen modell: kWh-vägt snitt och spann av tidigare månader.
3. **Elöverföring** (rörlig nätavgift, öre/kWh) ur sambandet `a + b × allt elpris`, anpassat på tidigare månader
   (januari–september: `15,66 + 0,0503 × allt elpris`, största avvikelse 0,06 öre). Ett empiriskt samband i Kents data,
   inte kontrollerat mot Kraftringens prislista.
4. **Fakturabeloppet** (kr inkl moms) = (fast nätavgift + kWh × (allt elpris + elöverföring + skatt)/100) × 1,25.
   Formeln återger Kents fakturor för januari–september inom 1 kr när alla poster är kända.

**Vad ver. 1 och ver. 2 är:** båda är M4b-modellen med olika antaganden om när bastun öppnar.
Ver. 1 (referensen) är anpassad på januari–juni: bastun öppnar 06.00. Ver. 2 (försök) är anpassad på januari–september: bastun öppnar 07.30.
Allt annat är lika (förvärmning 1 h, restaurangens förberedelse 2 h, varmvatten dygnet runt, jämn baslast 13 kW).
Oktober förutsägs med båda (`data/omanpassning_kriterier.json`); bedömningen görs först efter oktober, november och december.

**Osäkra antaganden, redan flaggade av skriptet:** påslag 1,70, skatt 36,00 och fast nätavgift antas oförändrade från senaste fakturan,
men elhandelsavtalet gällde bara t.o.m. 2026-09-30. Därför kan gissningen för oktober bli fel av skäl som M4b inte
rår för. Skriv det i analysen (steg 2i) i stället för att skylla på modellen.

### Steg 2 – När fakturan har kommit (Del B)
Gör 2a först, eftersom de andra stegen hämtar siffror därifrån.

#### 2a. Läs fakturan med kod (inte för hand)
PyMuPDF (`fitz`) finns installerat. Kör från projektroten (PowerShell, UTF-8 på):

```python
import fitz, re
t = ' '.join(p.get_text() for p in fitz.open('Kraftringen/Fakturor/ÅÅÅÅMM_....pdf'))
t = re.sub(r'\s+', ' ', t)
for k in ['Avser', 'Avläsning', r'Spotpris \(', r'Rörliga kostnader', r'Fast påslag',
          r'Elöverföring', r'Energiskatt', r'Månadsavgift', r'Summa exkl', r'OCR-nummer']:
    for m in re.finditer(k + r'.{0,90}', t):
        print(m.group(0))
```

Det man behöver: fakturans **totalbelopp** (rubriken "Avser <månad> N kr"), **OCR-/fakturanummer**,
**kWh enligt fakturan**, och öre/kWh för **spotpris**, **rörliga kostnader**, **fast påslag (1,70)**,
**elöverföring (rörlig nätavgift)** och **energiskatt (36,00)**.

- **Fast nätavgift** (raden "Fast avgift (1.00 mån à N kr/mån)"). Den var 8 824 kr/mån januari–juni men
  7 980 kr/mån juli–september. Läs den varje månad, anta den inte (behövs i `enea_jamforelse.js`, steg 2f).
- **Avtalsraderna** (rubriken "Avtal": elnät och "Elhandel Rörligt kvartspris med bindningstid, Gäller t.o.m. …").
  Elhandelsavtalet är sedan oktober "Rörligt kvartspris, Tillsvidare" (se "Avtalsläge" överst), så en ny faktura kan ha nya villkor:
  fast påslag (okt 2,50 öre/kWh), rörliga kostnader, månadsavgift (okt 47,20 kr), eller en annan leverantör. Jämför
  raderna med föregående månad. Avviker något: stanna och fråga Kent, eftersom Spotpris tabell 2, intern
  debitering och Eneas-jämförelsen bygger på dagens villkor.
- *Allt elpris* (Kraftringens "El inkl elcert" / "El (spot + rörliga + påslag)") = spot + rörliga + påslag.
- Kontrollera att kWh enligt fakturan stämmer med månadens kWh i `index.html` (±1 kWh).

#### 2b. Kostnaden i de fyra ordinarie filerna
`cost` = fakturans totalbelopp i hela kronor (t.ex. 49 876), `costPerKwh = cost / totalKWh`
(2 decimaler). Följ `bjerred-elprognos` läge 2b / `bjerred-manadsdata`, inklusive `prognoser.js`
och `prognoser.md`.

#### 2c. Spotpris-sidan, tabell 3 (Förutsagt mot faktura)
Sidan: `Spotpris/spotpris.html`. **Obs, förväxlingsrisk:** det som fylls i är **tabell 3**, de gula
fälten "Fakturans spot" och "Fakturans rörliga kostnader". Tabell 2 (Kraftringens och Eneas pris
mot spotpriset) är något annat, se "Ännu inte gjort / öppna beslut".

1. Lägg till månaden i `Spotpris/data/facit_jul_sep.json` under `manader`, med nyckeln `"ÅÅÅÅ-MM"`:
   `{"spot_ore": 128.09, "rorliga_ore": 4.80, "paslag_ore": 1.70, "kwh_faktura": 21688.74}`.
   Uppdatera också `metadata.kalla` (vilken faktura, och att den lästes efter förutsägelsen).
2. (Gäller bara blindprovet juli–september och dess sida; för oktober och senare används `forutsag_manad.py`, steg 1b och 2i,
   och punkt 2–3 här hoppas över.) Kör om `forutsag_spotpris.py` **från mappen `Spotpris/`** (`python forutsag_spotpris.py`).
   Det skriver om `data/forutsagelse_data.js` och `data/forutsagelse_jul_sep.json`. Förutsägelserna ska
   vara **oförändrade** (kontrollera med `git diff`); det som tillkommer är `facit`-blocket och en rad i `analys_v`.
3. **Skriptet stämplar om `"gjord"` till dagens datum.** Sätt tillbaka till datumet förutsägelsen
   gjordes (`2026-10-07`) i båda filerna, annars ser det ut som att förutsägelsen gjordes efter fakturan.
4. Verifiera på sidan (lokal server): rätt värden i de två rutorna, felen räknas ut, tabell 4 och 6
   har fått en rad, och sidans text om september (blindprovet) visar utfallet.
5. Ta bort `Spotpris/__pycache__/` om den skapats.
6. **Synka beskrivande texter** (annars blir de föråldrade, vilket hände med september):
   - `Spotpris/README.md`, avsnittet "Blindprov": vilka månader, felen, RMS, och om någon ren förutsägelse återstår.
   - `Spotpris/PRD.md`: statusraden överst, rubriken och tabellen i avsnitt 4.6 (en ny rad per månad), punkterna
     under tabellen (RMS, spann, tecken, rörliga, debiteringsunderlag) och stegen i listan i slutet.
   - Räkna om RMS och autokorrelation med **samma metod** som förut. RMS = rotmedelvärdet av felen för
     M4b. Autokorrelationen = Pearson-korrelationen mellan fel *t* och fel *t+1* (reproducerar −0,74 för åtta
     månader). Citera inte en siffra som inte går att reproducera.
   - Skriv det som mäts (siffrorna) skilt från tolkningen, och påstå inte mer än vad några få månader ger.
   - `grep` efter "återstående", "juli–augusti", "åtta månader" för att hitta sådant som blivit gammalt.

Obs: filnamnet `facit_jul_sep.json` och texterna "juli–september" är historiska. Blindprovet gällde
bara juli–september 2026. Hur oktober och senare ska hanteras är inte beslutat (se öppna beslut).

#### 2d. Intern debitering
Sidan: `Eneas_Samkop_av_El/intern_debitering.html`. Siffrorna ligger i `intern_underlag.js`
(arrayen `STANDARD`, fasta månader) och **inte** bara i webbläsarens localStorage. Annars syns inte
månaden för någon annan än Kent, och ingående mätarställning blir fel i en ren webbläsare.

1. **Läs bilden** `Kraftringen/Intern_debitering/ÅÅÅÅMM_Intern_debitering.jpg` (öppna den med Read-verktyget).
   Hämta de fyra **utgående** mätarställningarna (huvudmätare, bastu herr, bastu dam, varmvatten),
   rörlig nätavgift, el-pris, energiskatt, "Hela fakturan", fakturanummer och **"Totalt"** (= `facit`).
2. **Kedjekontroll:** bildens *ingående* ställningar ska vara lika med föregående månads *utgående*
   i `STANDARD`. Om inte: stanna och fråga.
3. Lägg till ett objekt sist i `STANDARD` (mönster: se septemberposten):
   `{ key:'ÅÅÅÅ-MM', faktura:'62294', nr:'3199122106', kwhFaktura:'21688,74', facit:24849, s:{}, e:{huvud, herr, dam, varm}, p:{rorlig:'22,39', el:'134,59', skatt:'36,00'} }`
   (kommatecken som decimaltecken i textfälten; `facit` som heltal).
4. Kontrollera att siffrorna **överensstämmer med fakturan** (2a): `nr`, `faktura`, `kwhFaktura`, öre/kWh.
5. Sätt `var valt` (standardmånad) till den nya månaden, och uppdatera texterna "Januari–[månad] 2026
   är fasta månader" (två ställen i `knappInfo`/kommentaren) och i teknikrutan i `intern_debitering.html`
   ("Januari–[månad] är förifyllda …") samt raden för filen i `Eneas_Samkop_av_El/README.md`.
6. Lägg en kommentar `// UPPDATERING ÅÅÅÅ-MM-DD: ...` ovanför.
7. **Verifiera lokalt:** sidan ska visa "✓ Huvudmätarens förbrukning … stämmer med fakturan" och
   "✓ Totalt N kr mot tidigare debiterat N kr". Avvikelse upp till 5 kr är normal och godtas av sidan (den räknar med heltalsställningar
   från bilden, Kents Excel med decimaler; november 2026 gav +3 kr). Över 5 kr visar sidan en varning: leta då efter en felläst siffra.
   Pröva också att öppna med en tom, sparad månad i localStorage (en tom `extra`-månad ska ersättas av
   de fasta värdena, se `las()` i `intern_underlag.js`).

#### 2e. Länkar och version på intern debitering (se Kents bild 2026-10-08)
På `intern_debitering.html`, avsnittet "Källor", och i sidfoten:

1. **Kraftringen-fakturan:** lägg till en länk för den nya månaden sist i listan "Fakturor:" (filen i
   `../Kraftringen/Fakturor/`). Uppdatera även rubrikens period ("januari–september 2026").
2. **Debiteringsunderlaget:** lägg till en länk för bilden sist i listan (filen i
   `../Kraftringen/Intern_debitering/`). Uppdatera även perioden.
3. **Ny version:** höj `VERSION` (och `VERSIONSDATUM`) i `intern_debitering.js`. Versionsraden i sidfoten
   hämtas därifrån.
4. Granskningsmeningen i sidans topp gäller bara januari–juni (tvåstegsgranskade). Ändra inte den till
   att gälla senare månader utan att granskningen gjorts.

#### 2f. Eneas jämförelsesida, tabell 1 (forts.) (Kents önskemål 2026-10-08)
Sidan `Eneas_Samkop_av_El/enea_jamforelse.html` jämför bara januari–juni med Eneas, och det ska den
fortsätta göra. Månader efter juni visas ändå under tabell 1 i en egen tabell ("Tabell 1 (forts.)").

1. Lägg ett objekt sist i `MANADER_JUL_SEP` i `enea_jamforelse.js` (**inte** i `MANADER`, annars hamnar månaden i
   tabell 2, summorna och det som kopieras). Fälten: `kwh`, `fakturaKr`, `krOre` (spot + rörliga + 1,70 påslag),
   `natOre`, `skattOre`, `fastNatKr`. Läs **fast nätavgift ur fakturan**: den var 8 824 kr/mån januari–juni men
   7 980 kr/mån från juli.
2. Lägg en fakturalänk i källistan i `enea_jamforelse.html`, uppdatera rubriken/perioden i den nya tabellen vid behov
   (ändra rubrik och text om fler än tre månader), och höj `VERSION`/`VERSIONSDATUM`.
3. Verifiera lokalt (dubbelklicka på ordet "Kraftringen" för att visa tabell 1) att kolumnerna ligger rakt under
   januari–juni-tabellen och att summaraden stämmer.

#### 2g. Källistor och fakturalänkar på sidorna (kontrollera efter 2c–2f)
Fakturalänkarna ska finnas i källistan på **alla** sidor som använder fakturan:
- `Eneas_Samkop_av_El/enea_jamforelse.html` (klart jul–sep, steg 2f) och `intern_debitering.html` (klart, steg 2e).
- `Spotpris/spotpris.html`, källan "Kraftringen (2026) E-faktura … januari–september 2026": fakturorna för
  juli–september inlagda 2026-10-08 (de används i tabell 3). **Nästa månad: lägg till fakturan här också.**
- `Eneas_Samkop_av_El/kvalitetsgranskning.html` gäller bara januari–juni och ska inte ändras.

#### 2i. Analys: hur väl gissade M4b? (Del B, direkt efter att fakturan lagts in)
Målet är en kort, ärlig beskrivning av hur gissningen från steg 1b stämde med fakturan. Gör så här:
1. Kör (PowerShell, `Spotpris/`, decimaltal med punkt):
   `python forutsag_manad.py ÅÅÅÅ-MM --facit --spot 95.12 --rorliga 4.80 --natoverf 20.45 --fast 7980 --faktura 51234 --kwh-faktura 21000.12`
   Värdena kommer från fakturan (steg 2a). Skriptet läser den **frusna** gissningen, skriver `data/utfall_ÅÅÅÅ-MM.json` och `.md`
   (gissat, facit, fel och om fakturan låg inom spannet, för spot, allt elpris, elöverföring och fakturabelopp, båda versionerna)
   och kontrollräknar fakturan ur posterna. Stor avvikelse i kontrollräkningen betyder att en post ändrats (t.ex. nytt påslag).
   Utfallsfilen används sedan som underlag för nästa månads rörliga kostnader.
2. Jämför mot den **nedskrivna** gissningen, inte mot en ny körning: tecknet på felet, om fakturan låg inom spannet,
   och hur det står sig mot M1 och M2. Skilj på fel som beror på M4b (spotpriset) och fel som beror på antaganden om
   avtal och nätavgift (allt elpris, elöverföring, fakturabelopp).
3. **Spotpris-sidans Tabell 3, raden för månaden (görs varje månad när fakturan kommit):** kör `python bygg_gissningar_data.py` från `Spotpris/`.
   Skriptet läser `data/utfall_ÅÅÅÅ-MM.json` (från punkt 1) och lägger fakturans spot, rörliga kostnader, fasta påslag och kWh som `facit` i
   `data/gissningar_data.js`. De gula fälten i raden fylls då i av sig själva, felen räknas ut och "allt elpris" räknas med månadens verkliga påslag
   (oktober 2,50 öre/kWh). Gissningen i filen är frusen och oförändrad (kontrollera med `git diff`: bara `facit`-blocket ska tillkomma). Verifiera på
   lokal server att raden visar fakturans värden och att felen stämmer med `utfall_ÅÅÅÅ-MM.md`. Höj `VERSION` i `spotpris.js` om sidans text eller beräkning ändrats.
   Spotpris-sidan visar bara månader som har en gissning (`forutsagelse_ÅÅÅÅ-MM.json`), så Del A (steg 1b) måste ha gjorts före fakturan.
4. Uppdatera "Blindprovet: hur gick det" på `spotpris.html` (numera räknas mycket ur datan) och de statiska texter som
   räknar månader (se "Ännu inte gjort": känslighetsanalyserna, steg 2h).
5. **Bedöm inte efter en enda månad.** Kriterierna i `data/omanpassning_kriterier.json` säger att ver. 1 och ver. 2 först
   jämförs efter oktober, november och december. Skriv "en månad säger lite" och peka på antalet månader.
6. Skriv det som inte kunde kontrolleras som "inte kontrollerat".
7. Lägg månadens nyckeltal i loggen nedan (rad 1b och 2i) och ta bort `__pycache__`.

#### 2j. Mail till föreningens ekonomiansvarig (skickas med fakturan, cirka den 10:e)
Varje månad skickar Kent debiteringsunderlaget för el till föreningens ekonomiansvarig. Mailet har tre bilagor:
(1) debiteringsunderlaget som sammanfattande PDF, (2) underlaget i Excel (hela underlagsfilen) och (3) Kraftringens faktura.
Det avslutas med en jämförelse av månadens kWh mot månaden före, och en länk till `index.html`.

**Utkasten skrivs med den lokala skillen `bjerred-ekonommail`.** Den ligger bara på Kents dator (den är medvetet utesluten
ur git, eftersom repot är publikt) och innehåller mallen, händelserna som gör att en längre variant behövs, och en logg över
skickade mail. Säg "mail till ekonomiansvarig" (eller "mail till Minna") när fakturan är inlagd, så får Kent två förslag:
ett kort och ett längre. Gör steg 2a–2d först, så att månadens kWh, kostnad och spotpris är kända och kontrollerade.
Saknas skillen på datorn (t.ex. i en ny kopia av repot): fråga Kent om mallen, skriv inte om den från minnet.

Skicka inte mailet innan Kent har tittat på det. Notera i skillens logg när det skickats.

#### 2k. Månadens flash på `index.html` (när fakturan är inlagd)
`index.html` visar en kort nyhet i ett hörn när sidan öppnas (cirka 8 sekunder, en gång per besökare och nyhet).
Den kan hämtas igen via knappen "Månadens flash" i menyn, där också tidigare månader finns. Direktlänken
`https://kentlundgren.github.io/Bjerred-el/index.html#flash` öppnar fönstret med senaste flashen direkt (att skicka vidare). Nyheterna ligger i
`manadens_flash_data.js` (UPPDATERING 2026-10-09: infört, första inlägget är september 2026).
1. Lägg ett nytt inlägg **först** i listan `window.MANADENS_FLASH`. `id` är unikt och på formen `ÅÅÅÅ-MM`. Ett nytt `id`
   gör att besökare som redan sett förra månadens flash får se den nya, och "Ny"-märket tänds igen.
2. Skriv utkastet av samma kontrollerade siffror som mailet i 2j (kWh, kostnad, spotpris). Rubrik som säger vad som hände,
   en nyckelrad (visas i den korta rutan), två korta stycken, en "Bra att veta"-ruta som lär ut ett begrepp, och en länk.
3. Texten är offentlig och läses av alla i föreningen: följ regeln `offentlig-text`, inga personnamn och ingen Eneas-pris
   (Eneas hör bara hemma på jämförelsesidorna). Skriv inga orsaker som inte går att belägga.
4. Visa utkastet för Kent innan det läggs in. Kontrollräkna varje siffra mot `data.md` och `facit_jul_sep.json`.
5. Testa på lokal server med `?flash=1` (tvingar fram rutan) och rensa `localStorage` (`bjerredFlashSett`, `bjerredFlashOppnad`)
   efteråt. Stoppa servern.

**Flashen på utetemperatursidan** (`temperatur/ute/`): samtidigt läggs ett inlägg i `temperatur/ute/flash_data.js` om det som utmärkte
månaden i utetemperatur, energi och effekt. Först uppdateras underlaget: timvärdena i `Kraftringen/Forbrukning/`,
`temperatur/ute/data/temp_2026.json` och `temp_manad.json` (slutdatumet i `bygg_temperatur.py`), därefter
`python bygg_temperatur.py`. Höj versionen på temperatursidan och testa med `temperatur/ute/?flash=1`.
Bastusidan (`temperatur/bastu/bastu_data.js`) får samtidigt månadens kWh för bastuaggregaten och utetemperaturen.
Kontrollera att talen i samlingssidans tabell (`temperatur/index.html`) fortfarande stämmer.

#### 2l. Diagram 1 på Spotpris (görs två gånger per månad: efter Del A och efter Del B)
[Diagram 1](https://kentlundgren.github.io/Bjerred-el/Spotpris/spotpris.html#Diagram1) skickas till medlemmar och ska kunna läsas utan förklaring.
Det ritas ur `data/gissningar_data.js`, så det uppdateras med `python bygg_gissningar_data.py` (från `Spotpris/`):
- **Efter Del A (steg 1b):** den nya månaden syns som gissning på orange bakgrund ("Bara gissning").
- **Efter Del B (steg 2i):** månaden får fakturans heldragna linjer (spotpris och allt elpris) och flyttas till det grå fältet. Den streckade gissningen ligger kvar för jämförelse.

Kontrollera sedan, helst i webbläsare:
1. Orange bakgrund täcker bara månader utan faktura.
2. De heldragna linjerna når sista månaden med faktura, och värdena stämmer med `data/utfall_ÅÅÅÅ-MM.md`.
3. Bildtexten nämner rätt månader. Meningen om gissningarna skrivs av `spotpris.js`; resten står i `spotpris.html`, där påslaget och
   uppgiften om blindprovet kontrolleras för hand (ändras påslaget igen måste texten ändras).
4. Har sidans text eller kod ändrats: höj `VERSION` och `VERSIONSDATUM` i `spotpris.js`.
5. Efter Kents push: den publicerade sidan visar rätt version (ladda om med Ctrl+F5) innan länken skickas.

Säg vad som är testat och hur. Ett test av koden är inte samma sak som att ha sett diagrammet.

#### 2n. Delningsbilden för Spotpris (og-bilden; efter 2l, före 2m)
Bilden och texten som visas när länken till Spotpris delas. Görs **både efter Del A och efter Del B**, direkt efter `bygg_gissningar_data.py`:
1. `python bygg_og_bild_spotpris.py` (från `Spotpris/`). Skriptet ritar `og-spotpris.jpg` och skriver `og:`- och `twitter:`-taggarna i `spotpris.html`.
   Redigera inte de taggarna för hand.
2. Öppna `og-spotpris.jpg` och titta: rätt två månader, "faktura" respektive "gissning", värdena lika med diagrammets, ingen text som krockar.
3. Höj `VERSION`/`VERSIONSDATUM` i `spotpris.js` (sidan har ändrats).
4. Efter Kents push: en delningstjänst kan visa en sparad förhandsvisning. Bildadressen byts av sig själv (`?v=ÅÅÅÅ-MM`, med `-faktura` när fakturan finns),
   men ett redan skickat inlägg ändras normalt inte. Klistra in länken på nytt, eller hämta om den i LinkedIn Post Inspector.

#### 2o. Generell regel: allt som nämner månad eller period uppdateras (varje gång en månad läggs in)
En ny månad är inte klar förrän rubriker, titlar, beskrivningar och länktexter stämmer med datan. Det gäller både efter Del A och efter Del B.

| Var | Hur det uppdateras |
|-----|--------------------|
| Spotpris: rubrik, `meta description`, filhuvud och rubriken i `Spotpris/README.md` (period t.o.m. senaste månaden, även gissad) | Av `bygg_og_bild_spotpris.py` (2n) |
| Spotpris: delningsbild och `og:`/`twitter:`-taggar | Av samma skript |
| Spotpris: Diagram 1 och dess bildtext | 2l |
| Spotpris: källan "E-faktura …, januari–[månad]" och fakturalänken (bara månader med faktura) | För hand, 2g |
| Intern debitering: perioder i källor, teknikruta och `intern_underlag.js` | För hand, 2d och 2e |
| Eneas jämförelsesida: tabell 1 (forts.), rubrik och källor för månader efter juni | För hand, 2f |
| `data.md`: raden "Dataperiod" | För hand, 2b / `bjerred-manadsdata` |
| Länktexter mellan sidorna (till exempel Eneas-sidornas länkar till Spotpris) | Skrivs utan månadsnamn och behöver då inte ändras |

**Sök alltid efter rester** innan månaden kallas klar, med föregående månads namn:
`git grep -niE "januari.{1,3}oktober|oktober i korthet|mot september"` (byt månader efter behov). Avgör för varje träff om den ska ändras:
perioder som bygger på fakturor ska inte nämna en månad utan faktura, och historiska perioder (till exempel januari–juni för anpassningen
och Eneas-jämförelsen) ändras inte.

**Länk till ett avsnitt:** ett tillägg i adressen skrivs **före** ankaret: `spotpris.html?v=2026-11#Diagram1`. Länken utan tillägg
(`spotpris.html#Diagram1`) räcker normalt.

#### 2m. Förslag på text till medlemmarna om månadens elpris
Ge Kent **tre förslag** när diagrammet (2l) och delningsbilden (2n) är kontrollerade. Kent väljer och skickar själv.
1. **Länkar i varje förslag:** Diagram 1 och en extern sida om månadens elpriser i SE4. Sök upp en ny varje månad (till exempel ett elbolag i SE4 eller
   en branschnyhet), läs den i originaltexten, kontrollera länken och säg vem avsändaren är. Ange gärna en reservkälla.
2. **Tre olika upplägg:** (a) kort: vad som hände och två länkar, (b) med orsakerna enligt källan, (c) vad det betyder för badet (kWh och fakturabelopp mot föregående månad).
3. **Siffror:** läs dem ur filerna och källan. Säg om beloppet är fakturans eller en gissning. Håll isär månadens enkla spotprissnitt (det källorna brukar ange)
   och badets förbrukningsvägda pris. Beloppet gäller hela fakturan (bad och restaurang).
4. **Språk och innehåll:** enkel svenska, Kent som avsändare, inga personnamn utöver hans, inget Eneas-pris i texten, inga orsaker utan källa.
5. **Efter förslagen:** rekommendera ett, och påpeka sådant i diagrammet eller siffrorna som kan missförstås.

Före fakturan går det att skicka med gissningen, om texten säger att den är en gissning.

### Steg 3 – Avslut varje månad
1. Verifiera alla berörda sidor på en lokal server (Spotpris, intern debitering, `index.html`).
2. Stoppa servern. Ta bort `__pycache__`.
3. Uppdatera **Läge per månad** nedan.
4. Fråga Kent om han vill att du committar och pushar. Gör det inte oombedd.

---

## Läge per månad (loggen)

Förklaring: ✓ klart och verifierat, ✗ inte gjort, – gäller inte. Datum = när det gjordes.

| Steg | Jul 2026 | Aug 2026 | Sep 2026 |
|------|----------|----------|----------|
| 1. kWh i de fyra ordinarie filerna | ✓ | ✓ | ✓ 2026-10-04 |
| 2a. Faktura läst (PDF → siffror) | ✓ 2026-10-07 | ✓ 2026-10-07 | ✓ 2026-10-08 |
| 2b. Kostnad i de fyra ordinarie filerna | ✓ | ✓ | ✓ 2026-10-08 (62 294 kr, 2,87 kr/kWh) |
| 2c. Spotpris, tabell 3 (`facit_jul_sep.json`) | ✓ 2026-10-07 | ✓ 2026-10-07 | ✓ 2026-10-08 |
| 2c-doc. Blindprovstexter i `Spotpris/README.md` och `PRD.md` | ✓ 2026-10-08 | ✓ 2026-10-08 | ✓ 2026-10-08 |
| 2d. Intern debitering (`STANDARD`) | ✓ 2026-10-08 | ✓ 2026-10-08 | ✓ 2026-10-08 |
| 2e. Källlänkar och version (intern debitering) | ✓ 2026-10-08 (v1.4) | ✓ 2026-10-08 (v1.4) | ✓ 2026-10-08 (v1.4) |
| 2f. Eneas jämförelsesida, tabell 1 (forts.) | ✓ 2026-10-08 (v2.3) | ✓ 2026-10-08 (v2.3) | ✓ 2026-10-08 (v2.3) |
| 1b. Del A: M4b-gissning nedskriven före fakturan (från oktober: `forutsag_manad.py`) | ✓ 2026-10-07 (blindprov) | ✓ 2026-10-07 (blindprov) | ✓ 2026-10-07 (blindprov) |
| 2i. Del B: analys av hur väl M4b gissade | ✓ 2026-10-07 | ✓ 2026-10-07 | ✓ 2026-10-08 |
| 2j. Mail till ekonomiansvarig (lokal skill `bjerred-ekonommail`) | okänt (före loggen) | ✓ (skickat före skillen) | ✓ 2026-10-09 (längre variant) |
| 2k. Månadens flash på `index.html` (`manadens_flash_data.js`) | – | – | ✓ 2026-10-09 (första inlägget, testat i webbläsare) |
| 2g. Fakturalänkar i källistan på Spotpris | ✓ 2026-10-08 | ✓ 2026-10-08 | ✓ 2026-10-08 |
| 2h. Känslighetsanalyser (`kanslighet_*.py`, tabell 9 och 10, avläsning) med månaden | ✓ 2026-10-08 | ✓ 2026-10-08 | ✓ 2026-10-08 |
| 0. Prognos i `prognoser.md`/`prognoser.js` | ✗ (ingen loggad) | ✓ (avräknad 2026-09-01) | ✗ (ingen loggad, fråga Kent) |

Januari–juni 2026 lades in vid bygget av Eneas-sidorna och Spotpris-sidan (2026-10-06 och 2026-10-07)
och hanteras i `kraftringen.json` (Spotpris) och `STANDARD` (intern debitering).

### Det som gjordes den 2026-10-08, kort
- Spotpris tabell 3: septembers fakturaspot 128,09 öre/kWh och rörliga 4,80 öre/kWh inlagda. Felet för
  M4b blev −4,41 öre/kWh (gräns 4,5), och fakturan hamnade utanför det förutsagda spannet.
- Intern debitering: juli, augusti och september inlagda som fasta månader (september 24 849 kr).
  Tabellen "Restaurangens andel januari–juni 2026" och jämförelsen med Eneas priser togs bort från
  den sidan (de hör hemma på Eneas-sidan och förvillade). Version 1.4.
- Kostnaden för september (62 294 kr, 2,87 kr/kWh) inlagd i `index.html`, `data.html`, `data.md` och
  `fore_och_efter_ombyggnad.js` (`prognoser.*` berörs inte, de gäller kWh).
- **Omanpassning av M4b** (Kent bad om den): nytt skript `omanpassa_m4b.py` med tester `test_omanpassning.py`,
  kriterier skrivna före körningen (`data/omanpassning_kriterier.json`), indata ur debiteringsunderlagen
  (`data/omanpassning_indata.json`) och en extrasida `Spotpris/omanpassning.html` (länkad från `spotpris.html`).
  Resultat: ver. 2 = bastun öppnar 07.30, RMS 1,99 mot 2,26 på nio månader; K1 ej uppfyllt (3,23 > 3,0),
  K2 och K3 uppfyllda. Ver. 1 med verklig bastu/varmvatten-fördelning ger i september −3,75, inte −4,41
  (blindprovet antog 23 % varmvatten, verkligt är 11 %).
- Texterna som beskrev september som "återstående" uppdaterades i `Spotpris/README.md` och `Spotpris/PRD.md`
  (avsnitt 4.6, steg 7). Autokorrelationen räknades om med samma metod som tidigare (korrelationen mellan
  på varandra följande fel): −0,74 med åtta månader, −0,00 med nio.

### Det som gjordes den 2026-11-06, kort (oktober 2026)
- **Steg 1, kWh-facit:** oktober 2026 inlagd i `data.md`, `index.html`, `data.html` och `fore_och_efter_ombyggnad.js`:
  totalt 21 818 kWh (huvudmätare 408 739 → 430 557), bad 12 088 (bastu 10 716 plus varmvatten 1 372 enligt debiteringsunderlaget), restaurang 9 730,
  704 kWh/dag. Kostnad är `null` tills fakturan kommit (cirka 10 november). Mätardifferensen för varmvatten är 1 371 (696 618 − 695 247) men
  underlaget anger 1 372, och 1 372 är använt. Syntaxkontroll med `node --check` av de tre kodfilerna gick igenom.
- **Steg 1b, Del A:** `python hamta_spotpris.py 2026-10` och `python forutsag_manad.py 2026-10 --huvud 21818 --bastu 10716 --varm 1372`.
  Frusen gissning (`Spotpris/data/forutsagelse_2026-10.json` och `.md`, kl 14:13, innan fakturan lästes): faktura inkl moms
  72 317 kr (ver. 1) och 72 785 kr (ver. 2), spot 162,58 respektive 164,21 öre/kWh, allt elpris 168,45 respektive 170,08.
  Antar oförändrat påslag, skatt och fast nätavgift trots att elhandelsavtalet gällde till och med 2026-09-30.
- **Fel rättat i `hamta_spotpris.py`:** dygnet då sommartiden slutar (2026-10-25, 100 kvartar) avvisades som osorterat eftersom tidpunkterna
  jämfördes som text (`+01:00` sorteras före `+02:00`). Jämförelsen görs nu på verkliga tidpunkter. `test_spotpris.py` skriver OK.
- **Spotpris-sidan:** oktober visas som egen rad i Tabell 3 (`spotpris.html`, `spotpris.js`, `data/gissningar_data.js`, byggd av `bygg_gissningar_data.py`).
  Testad lokalt: raden visas, felen räknas när fakturans värden fylls i, och blindprovets tre rader och analys är oförändrade.
- **Kvar för oktober:** läs fakturan extra noga (avtalsraderna, alla priser mot septemberfakturan), kostnaden i de fyra filerna (steg 2b),
  Del B (`forutsag_manad.py 2026-10 --facit ...`), spot tabell 3 om Kent vill, intern debitering, mail till ekonomiansvarig, månadens flash.

### Det som gjordes den 2026-11-09, kort (oktober 2026, faktura 3219468000)
- **Steg 2a och 2b:** fakturan läst med kod och kontrollräknad (summa exkl moms 59 320,11 + moms 14 830,05 = 74 150 kr, öresutjämning −0,16). kWh enligt faktura 21 810,3
  (408 737,96 → 430 548,26), så oktober i de fyra filerna är 21 810 kWh (restaurang 9 722), kostnad 74 150 kr, 3,40 kr/kWh.
- **Nya villkor från oktober:** elhandel "Rörligt kvartspris", gäller tillsvidare (ingen bindningstid); fast påslag 2,50 öre/kWh (sep 1,70); månadsavgift 47,20 kr (sep 0 kr);
  rörliga kostnader 4,91 (sep 4,80); spot 167,41; elöverföring 24,36 (sep 22,39); energiskatt 36,00 och fast nätavgift 7 980 kr oförändrade. Mottagare som i september.
- **Steg 2i:** `forutsag_manad.py 2026-10 --facit …` körd: fakturan 74 150 kr mot gissning 72 317 (ver. 1, −1 833) och 72 785 (ver. 2, −1 365); spot −4,83 respektive −3,20 öre/kWh.
  Kontrollräkningen ger −58 kr, vilket är månadsavgiften (47,20 × 1,25) som skriptet inte räknar med.
- **Steg 2d och 2e:** oktober inlagd i `STANDARD` (`intern_underlag.js`) med egen ingående huvudmätare `s: { huvud: '408738' }`, eftersom septembers utgående är 408 739 i Kents underlag
  (fakturan 408 737,96). `startText()` använder nu en fast månads eget `s` före föregående månads utgående. Oktober visar 9 722 kWh och 28 580 kr mot Kents 28 582 (−2 kr, avrundade ställningar). Version 1.5.
- **Steg 2f och 2g:** oktober i `MANADER_JUL_SEP` (Eneas-sidan v2.6) och fakturalänk på Eneas-sidan, intern debitering och Spotpris (v1.8).
- **Kents regel för underlaget:** hyresgästen betalar ingen fast avgift (raden visas bara), och elhandelns månadsavgift (47,20 kr från oktober) redovisas inte under hyresgästens andel. Påslaget ingår i "El inkl elcert".
- **Gissningen för oktober är frusen** med 21 818 kWh; fakturan har 21 810,3. Den ändras inte.
- **Steg 2j:** mail till ekonomiansvarig skickat 2026-11-09, längre variant (loggat i `bjerred-ekonommail`).
- **Steg 2k:** flashen för oktober inlagd först i `manadens_flash_data.js` (id `2026-10`), godkänd av Kent 2026-11-09 och testad lokalt med `?flash=1` och `#flash` (september i arkivet, inga konsolfel).
- **Känslighetsanalyserna (2h) görs en gång efter december 2026** (beslut Kent 2026-11-09), när oktober, november och december finns, inte varje månad. Då läggs fakturans värden i `facit_jul_sep.json` och mätardifferenserna i båda skripten.
- **Spotpris Tabell 3, oktober (2026-11-09):** raden har fakturans värden inlagda via `bygg_gissningar_data.py` (facit ur `utfall_2026-10.json`): spot 167,41, rörliga 4,91, fel −4,83 respektive −6,37 öre/kWh i allt elpris. Sidan räknar nu med månadens påslag (2,50). Spotpris v2.0.
- **Kvar:** känslighetsanalyserna enligt ovan.

### Det som gjordes den 2026-11-09, hörnval på `index.html`
- Knapparna nere till vänster (förmodade värden, detaljerad tabell) och nere till höger (Prompt, Teknik) är ersatta av tre diskreta hörnval enligt mönstret i `AI-teknik/Presentationer/Nr1`:
  `{ } GitHub` vänster, `visa detaljerad tabell` mitten (på smal skärm en rad högre) och `</> teknik` höger. Knappen och funktionen för förmodade värden är borttagna (`showExpectedValues` är alltid false).
  Prompt-modalens text ligger som avsnitt "Projektinstruktioner (prompt)" i teknik-modalen. `index.html` har ingen versionsrad.

### Det som gjordes den 2026-11-23, avtalsläget hos Kraftringen och Eneas
- Avtalsraderna på alla tio fakturor (januari–oktober 2026, `Kraftringen/Fakturor/`) lästa med `pdftotext`. Januari–september: "Rörligt kvartspris med bindningstid",
  gäller t.o.m. 2026-09-30. Oktober: "Rörligt kvartspris", "Tillsvidare", inget slutdatum. Uppsägningstid och avgift vid byte står inte på fakturorna.
- Kent skickade oktoberfakturan till Isak Cerwén på Eneas (kopia Hans Eyrich) med ett kort mejl om vad fakturan visar och en begäran att Eneas kontrollerar
  uppsägningstid och avgift hos Kraftringen innan Eneas säger upp avtalet. Kent har också skrivit att han ser fram emot användarnamn och lösenord till Eneas
  webbsystem för att läsa av förbrukningen månad för månad. Avsnittet "Avtalsläge" överst och `CLAUDE.md` beskriver läget.
- De publika sidorna `Eneas_Samkop_av_El/sammanfattning.html` och `alternativ.html` säger fortfarande att oktoberfakturan väntas och att läget sedan 1 oktober är osäkert.
  Inte ändrade (kräver version och datum enligt regel 19). Kent avgör om de ska uppdateras.

### Det som gjordes den 2026-12-05, kort (november 2026, före fakturan)
- **Steg 1, kWh:** november 2026 inlagd i `data.md`, `index.html`, `data.html` och `fore_och_efter_ombyggnad.js` ur Kents debiteringsunderlag: huvudmätare 430 548 → 457 056 = 26 508 kWh,
  bastu 12 590 plus varmvatten 2 908 = bad 15 498, restaurang 11 010, 884 kWh/dag, `cost: null`. Mätarna lästes av 2026-12-04 och är av Kent justerade till månadsskiftet, så kWh är en
  uppskattning som kan justeras mot fakturan (som oktober gjordes). Ingen egen prognos (steg 0) gjordes för november, och ingen `preliminär: true` sattes. Testat: `node --check`, inga fel i konsolen,
  kWh-LÅT går t.o.m. november (310 162 kWh), kostnads-LÅT väntar (nov 2025–okt 2026).
- **Steg 1b, Del A:** `hamta_spotpris.py 2026-11` (30 dygn, 2 880 kvartar, inga avvikelser; elprisetjustnu.se behövde läggas till som tillåten värd i molnmiljön) och
  `forutsag_manad.py 2026-11 --huvud 26508 --bastu 12590 --varm 2908 --paslag 2.50` kl 09:07, före fakturan. Frusen gissning (`Spotpris/data/forutsagelse_2026-11.json` och `.md`):
  faktura inkl moms 125 069 kr (ver. 1, spann 124 694–126 575) och 126 229 kr (ver. 2); spot 274,92 respektive 278,25 öre/kWh (simpelt månadsmedel 264 öre mot 157 i oktober).
  Skriptet räknar inte med månadsavgiften 47,20 kr (cirka 59 kr inkl moms), vilket gav −58 kr i oktober. Spotpris tabell 3 har en novemberrad (v2.1).
- **Kvar för november (cirka 10 december):** läs fakturan extra noga (avtalsraderna och alla priser mot oktober), steg 2a–2k, Del B (`forutsag_manad.py 2026-11 --facit ...`),
  `bygg_gissningar_data.py`, och justera kWh om fakturan avviker från uppskattningen.

### Diagram 1 och medlemstext, november 2026 (före fakturan, 2026-12-05)
- **2l:** Diagram 1 visar oktobers faktura och novembers gissning; orange bakgrund bara för november (Spotpris v2.3). Testat i Node, inte sett i webbläsare av Claude.
- **2m:** tre textförslag givna med länk till Diagram 1 och Falkenberg Energis artikel om novemberpriserna. Om och vad Kent skickat är inte noterat.
- **2n:** delningsbilden visar november (gissning) mot oktober (faktura), og-taggarna skrivna av skriptet (Spotpris v2.4). Bilden är tittad på; förhandsvisningen i delningstjänst är inte testad.
- **2o:** Spotpris-rubrikerna går t.o.m. november (v2.5). Ankaret i adressen är testat som textlogik, inte i webbläsare. Länkarna mellan Eneas-sidorna och Spotpris är skrivna utan månadsnamn (Eneas 2.7 och 1.5, Spotpris 2.6), och Spotpris har inget månadsavsnitt överst.
- **Kvar efter fakturan:** 2l, 2n och 2o en gång till, och 2m om Kent vill ha en ny text.

### Det som gjordes den 2026-12-10, kort (november 2026, faktura 3228066506)
- **Steg 2a:** fakturan (daterad 2026-12-08, förfaller 2027-01-07) läst med kod och kontrollräknad: summa exkl moms 101 245,16 + moms 25 311,30 = 126 556 kr
  (öresutjämning −0,46). kWh 26 508,42 (430 548,26 → 457 056,68), samma som de 26 508 kWh som lades in 2026-12-05, så ingen justering.
  Avtalet oförändrat ("Rörligt kvartspris, Tillsvidare", inget slutdatum), samma mottagare, mätare och anläggnings-id. Villkoren oförändrade (påslag 2,50,
  månadsavgift 47,20, skatt 36,00, fast nätavgift 7 980). Rörliga poster: spot 277,69 (okt 167,41), rörliga kostnader 5,59 (okt 4,91), elöverföring 29,88 (okt 24,36;
  fakturans belopp ger 29,876). Det empiriska sambandet för elöverföring ger 30,03.
- **Steg 2b:** kostnad 126 556 kr, 4,77 kr/kWh i `index.html`, `data.html`, `data.md` och `fore_och_efter_ombyggnad.js`. `prognoser.*` berörs inte (ingen prognos för november).
- **Steg 2i:** `forutsag_manad.py 2026-11 --facit …`: fakturan 126 556 kr mot gissning 125 069 (ver. 1, −1 487) och 126 229 (ver. 2, −327); spot −2,77 respektive +0,56 öre/kWh
  (ver. 1 inom spannet, ver. 2 strax utanför); M1 −13,62, M2 +13,57. Kontrollräkningen −57 kr är månadsavgiften (som i oktober). `bygg_gissningar_data.py` körd: bara `facit`-blocket
  för november tillkom i `gissningar_data.js`. Ver. 1 och ver. 2 bedöms efter december.
- **Steg 2d och 2e:** november i `STANDARD` (`intern_underlag.js`), kedjan stämmer (ingående = oktobers utgående). Kents bild heter
  `202611_Intern_debitering_när_priserna_är_klara.jpg` (och en tidigare `…_innan_priserna_är_klara.jpg`). Sidan räknar med heltalsställningar: bastu 12 589 (Excel 12 590),
  restaurang 11 011 kWh och 48 402 kr mot Kents 48 399 kr (+3 kr). Gränsen för varningen är 5 kr (beslut Kent 2026-12-10, tidigare 2 kr), så november visar ✓. Version 1.6.
- **Steg 2f och 2g:** november i `MANADER_JUL_SEP` (Eneas-sidan v2.8, rubriken juli–november) och fakturalänk på Eneas-sidan, intern debitering och Spotpris.
- **Steg 2l, 2n, 2o:** Diagram 1 får novembers faktura via `gissningar_data.js`; delningsbilden visar november (faktura) 285,78 mot oktober (faktura) 174,82; texten vid Tabell 3 gäller
  oktober och november; Spotpris v2.7. Bilden är tittad på. Sidorna är **inte** testade i webbläsare (lokal server kunde inte startas i sessionen); `node --check` på alla ändrade JS-filer gick igenom.
- **Kvar för november:** 2j mail till ekonomiansvarig (lokal skill), 2k flash (utkast visat för Kent), 2m medlemstexter, och webbläsartest.

### Det som gjordes den 2027-01-02 (december 2026, före fakturan)

- **Steg 1:** kWh för december i de fyra datafilerna (29 061 kWh, bad 15 711, restaurang 13 350, kostnad `null`).
- Uppskattningen 27 882 kWh (omkring 26 december) loggad i `prognoser.md` och `prognoser.js`.
- `temperatur/bastu_sankning/` räknad om på hela december (version 2.4).
- **Steg 2k:** tidig flash före fakturan (`id: '2026-12-prel'`). Ersätt den med `'2026-12'` när fakturan är inlagd.
- **Kvar (cirka 10 januari):** fakturan och steg 2a–2o, Del B, Wondr-passeringar för december i inpasseringsdatan, och känslighetsanalyserna (2h) efter december.

## Ännu inte gjort / öppna beslut

Här samlas sådant som Kent har sagt ska göras men som inte är gjort, eller som inte är avgjort.
Stryk eller flytta upp till rutinen när det är avgjort.

- **Eneas test till 2027-09-30:** Kent avser testa Eneas när brytpunkten hos Kraftringen är utredd (uppsägningstid, avgift, startdatum för Eneas).
  Svar från Kraftringen via Isak är inte noterat. När inloggning till Eneas webbsystem kommit: förbrukningen (kWh) kan läsas där månad för månad,
  och Eneas månadspris läggs till jämförelsen. Fråga Kent om hur månadsrutinen ska ändras (steg 1 och 2) innan något byggs.

- **Omanpassningen av M4b är gjord 2026-10-08** (se `Spotpris/omanpassning.html`, `omanpassa_m4b.py`,
  `Spotpris/PRD.md` avsnitt 4.7). Den gjordes **separat**: `kraftringen.json`, `m4b_resultat.json`,
  `forutsagelse_*` och Spotpris-sidans tabell 1–6 är oförändrade, så att blindprovet förblir orört.
  Utfall: ver. 2 (bastun öppnar 07.30, övrigt som ver. 1) är ett **försök**, eftersom kriterium K1
  (största fel ≤ 3,0) missades med 3,23 i augusti. **Ver. 1 är fortsatt referens.** Flytta *inte*
  juli–september till `kraftringen.json` utan ett nytt beslut av Kent: det skulle ändra tabell 1, 2, 4 och 6
  och göra blindprovet obrukbart.
- **Oktober: gissning med både ver. 1 och ver. 2, före fakturan.** Bestämt i `data/omanpassning_kriterier.json`
  (beslutsregeln) och **byggt 2026-10-08**: `Spotpris/forutsag_manad.py` (steg 1b och 2i). Provkört bakåt på september
  (värdena för M4b stämde med `omanpassning_resultat.json`: ver. 1 124,34 och ver. 2 125,48 öre/kWh, kontrollräkningen av fakturan −0,34 kr).
  Körd på oktober 2026-11-06 kl 14:13 (Del A, se "Det som gjordes den 2026-11-06"); facit (Del B) kördes 2026-11-09. Bedöm först efter oktober, november och december
  (tre månader). En månad räcker inte. Samma kriterier-före-körning-princip gäller för varje ny omanpassning.
- **Gissningarna syns inte på Spotpris-sidan än.** De ligger som filer i `data/forutsagelse_*` och `data/utfall_*`
  (json och md). Om Kent vill visa dem på sidan (t.ex. en tabell "Gissning mot facit, per månad") är det ett separat uppdrag.
- **`--bad` är provkört** (2026-10-08, augusti med `--retrospektivt --utmapp <tillfällig mapp>`): M4b ver. 1 gav 80,27 öre/kWh
  mot 80,26 i det ursprungliga blindprovet. Det används bara om bastu- och varmvattenmätarna inte kunnat läsas av.
- **Fråga till Kent (underlag saknas):** när började bastun öppna 07.30? Om det kan beläggas kan öppettiden
  anges per månad i stället för att anpassas (se `omanpassning.html`, "Tolkning").
- **Nya månader och omanpassningssidan:** `omanpassning.html` visar Jan–Sep. När fler månader kommit och
  en ny omanpassning görs: kör om `omanpassa_m4b.py` med de nya månaderna (kräver att skriptet byggs ut från
  nio månader, där Jul–Sep läses ur `omanpassning_indata.json` och `facit_jul_sep.json`), behåll gamla
  resultat som versioner, och skriv kriterierna först.
- **Spotpris, tabell 1 och 2** bygger på `data/kraftringen.json` (januari–juni) och modellen ver. 1.
  Juli–september ligger bara i `facit_jul_sep.json` (tabell 3, 4 och 6).
- **Oktober och senare på Spotpris:** blindprovet gällde juli–september. Oktober 2026 och senare månader visas som en egen rad
  i Tabell 3 ("gissning före faktura", ver. 1 i raden, ver. 2 i texten under tabellen), beslutat av Kent 2026-11-06. Raderna läses ur
  `data/gissningar_data.js`, som `python bygg_gissningar_data.py` skriver ur de frusna `data/forutsagelse_ÅÅÅÅ-MM.json`. Kör skriptet efter
  Del A för varje ny månad. Raderna ingår inte i blindprovets analys (tabell 4, 5, 6 och 11). Fakturans spot och rörliga kostnader fylls i
  de gula fälten i raden, och felen räknas ut. Fakturans värden fylls i av sig själva sedan 2026-11-09: efter Del B (`forutsag_manad.py --facit`) körs `python bygg_gissningar_data.py`,
  som läser `data/utfall_ÅÅÅÅ-MM.json` (steg 2i, punkt 3).
- **Känslighetsanalyserna (`kanslighet_avlasning.py`, `kanslighet_startpuls.py`) är hårdkodade på månader.**
  September lades in 2026-10-08 (tabell 9 och 10, avläsningsanalysen, baslastanalysen; Spotpris v1.2).
  Körs inte om automatiskt när tabell 3 får en ny månad. För oktober: lägg månadens mätardifferenser
  (huvud, bastu, varmvatten) i `FACIT_JUL_AUG` i båda skripten (namnet är historiskt, det är jul–sep och senare), kör dem,
  lägg en kolumn i tabell 9 och 10 (`spotpris.html`, `spotpris.js`) och läs igenom texterna som nämner
  "juli, augusti och september". Kontrollera att gamla månader är oförändrade i de nya datafilerna.
  **Obs, `forutsag_spotpris.py` ska inte köras om:** det skriver över blindprovets frusna förutsägelse.
- **September förändrar bilden för avläsningsdagen:** där räcker 2,8 dagars felläsning av bastun för att
  nollställa felet (−3,75). Sidan säger det nu som ett undantag. Det är en hypotes att kontrollera mot det
  verkliga avläsningsdatumet, inte ett resultat.
- **Eneas jämförelsesida** (`enea_jamforelse.*`): jämförelsen med Eneas (tabell 2) gäller fortfarande bara
  januari–juni. Juli–september visas sedan 2026-10-08 under tabell 1 (se steg 2f), utan att ingå i jämförelsen.
- **Granskning:** juli–september på intern debitering är inte tvåstegsgranskade.
- **Fler månadsmoment kommer.** Kent har sagt att fler saker ska göras varje månad. Lägg dem som nya steg
  under "Rutin per ny månad".

## Bakgrund

Skapad 2026-10-08 på Kents begäran efter att Spotpris tabell 3 och intern debitering uppdaterats
för september. Syftet: att månadsrutinen inte ska ligga i chatthistoriken. Placeringen bredvid
`bjerred-elprognos` och `bjerred-manadsdata` följer projektets vana att ha en skill per återkommande
procedur; den här är den överordnade checklistan som pekar på de andra.
