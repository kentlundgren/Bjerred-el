/* manadens_flash_data.js
   Texterna till "Månadens flash" på index.html. Det är den ENDA filen som ändras varje månad.

   SKAPAD 2026-10-09 (version 1.0).

   Så här läggs en ny månad till (se även steg 2k i .cursor/skills/bjerred-manadsrutin/SKILL.md):
     1. Lägg en ny post FÖRST i listan nedan (nyaste först). Sidan visar alltid den första posten som månadens flash,
        och resten ligger i arkivet ("Tidigare månader").
     2. `id` ska vara unikt (ÅÅÅÅ-MM). Webbläsaren använder det för att komma ihåg att besökaren har sett posten.
     3. Skriv för läsaren av sidan (föreningens medlemmar), inte som svar i en chatt. Bara siffror som går att belägga
        ur fakturan eller månadsdatan. Skriv inte orsaker som inte är kända. Nämn inte Eneas priser.
     4. Kontrollräkna varje siffra mot fakturan och data.md innan posten publiceras.

   Fält:
     id         unikt id, ÅÅÅÅ-MM
     manad      visningsnamn, t.ex. "September 2026"
     publicerad datum då flashen lades in, ÅÅÅÅ-MM-DD
     rubrik     en rubrik på cirka 12 ord. Visas i den lilla rutan och som rubrik i arkivet.
     nyckelrad  en rad med en nyckelsiffra. Visas under rubriken i den lilla rutan.
     text       lista med stycken (visas i "Läs mer")
     lar        valfritt: en rad "Bra att veta" (pedagogisk, en sak per månad)
     lank       valfritt: { text: "...", href: "..." } till en sida med mer
     kalla      valfritt: var siffrorna kommer från
*/
window.MANADENS_FLASH = [
  // UPPDATERING 2027-01-02: tidig flash för december 2026, före fakturan. Id '2026-12-prel', så att den slutliga
  // posten ('2026-12') visas som ny när priset är klart. Ersätt då den här posten.
  {
    id: '2026-12-prel',
    manad: 'December 2026 (före fakturan)',
    publicerad: '2027-01-02',
    rubrik: 'December: 29 061 kWh. Priset per kWh är inte klart',
    nyckelrad: '937 kWh per dygn. Kostnaden vet vi omkring den 10 januari.',
    text: [
      'Vi vet nu hur mycket el som gick åt i december, men ännu inte vad den kostar. Priset per kWh kommer med fakturan omkring den 10 januari.',
      'Förbrukningen blev 29 061 kWh, eller 937 kWh per dygn. November hade 884 kWh per dygn. Jämfört med december 2025 ' +
        '(30 015 kWh) är det 954 kWh mindre.',
      'Öppettiderna märks tydligt. Före julveckan gick det åt 777 kWh en vanlig måndag eller tisdag, när restaurangen är stängd, ' +
        'och 1 038 kWh en lördag. Vädret märks också: en grad kallare ute har betytt ungefär 25 kWh mer per dygn.',
      'Temperaturen i bastun sänktes i mitten av december. Någon tydlig minskning syns ännu inte i elmätaren, som mäter hela ' +
        'anläggningen. En liten minskning kan gömma sig i den vanliga variationen mellan dygnen.',
      'Fem grader lägre i bastun sparar ungefär lika mycket som en timmes kortare öppettid per dag, omkring 35 kWh. ' +
        'Vi antar då att temperaturen sänktes från 75 till 70 °C i båda bastuarna. I teorin ger det 30–50 kWh per dygn, ' +
        'med novembers rörliga elpriser cirka 100–180 kr per dygn exkl. moms. Det är beräknat, inte uppmätt.',
      'Kortare öppettid märks. På nyårsafton stängde bastun kl. 17 i stället för kl. 22. Under de fem timmarna gick det åt ' +
        'ungefär 165 kWh mindre än en vanlig söndagskväll, alltså omkring 33 kWh per timme. Det bygger på en enda kväll, ' +
        'så se det som en fingervisning. Eventuell extra el för att värma upp bastun nästa morgon är inte med.',
      'Tumregel: räkna med att bastun och varmvattnet drar omkring 35 kWh per timme. Med novembers rörliga elpriser är det ' +
        'cirka 120 kr per timme, exkl. moms. Decembers pris är inte klart än.'
    ],
    lar: 'kWh (kilowattimme) är mängden el, det som vi betalar för. En apparat på 1 kW som är på i en timme använder 1 kWh.',
    lank: { text: 'Syns sänkningen av bastutemperaturen i elen?', href: 'temperatur/bastu_sankning/index.html' },
    kalla: 'Elnätets kvartsvärden och avläsningen av huvudmätaren, december 2026.'
  },
  // UPPDATERING 2026-12-10: november 2026 (faktura 3228066506).
  {
    id: '2026-11',
    manad: 'November 2026',
    publicerad: '2026-12-10',
    rubrik: 'November: 71 % dyrare faktura, både mer el och högre pris',
    nyckelrad: 'Elbörsens pris steg från 167,41 till 277,69 öre/kWh.',
    text: [
      'Fakturan för november blev 126 556 kr mot 74 150 kr i oktober, alltså 52 406 kr (cirka 71 %) mer.',
      'Förbrukningen steg till 26 508 kWh från 21 810 kWh i oktober (+22 %). Med oktobers pris per kWh hade den ökningen kostat ' +
        'cirka 16 000 kr. Resten, cirka 36 000 kr, beror på att varje kWh blev dyrare: 4,77 kr mot 3,40 kr i oktober. ' +
        'Spotpriset på fakturan var 277,69 öre/kWh mot 167,41 öre/kWh i oktober.',
      'Villkoren i elavtalet är desamma som i oktober (fast påslag 2,50 öre/kWh och månadsavgift 47,20 kr exkl. moms).'
    ],
    lar: 'Kronor per kWh är hela fakturan delad med förbrukningen: spotpris, påslag, nätavgifter, energiskatt och moms. ' +
         'Därför är den betydligt högre än spotpriset.',
    lank: { text: 'Spotpris månad för månad', href: 'Spotpris/spotpris.html' },
    kalla: 'Kraftringens fakturor för oktober och november 2026.'
  },
  {
    id: '2026-10',
    manad: 'Oktober 2026',
    publicerad: '2026-11-09',
    rubrik: 'Oktober: 19 % dyrare el, nästan samma förbrukning',
    nyckelrad: 'Elbörsens pris steg från 128,09 till 167,41 öre/kWh.',
    text: [
      'Fakturan för oktober blev 74 150 kr mot 62 294 kr i september, alltså 11 856 kr (cirka 19 %) mer.',
      'Förbrukningen var i stort sett oförändrad (21 810 kWh mot 21 689 kWh i september, +0,6 %), så ökningen beror mest på priset: ' +
        'spotpriset på fakturan var 167,41 öre/kWh i oktober mot 128,09 öre/kWh i september.',
      'Från oktober gäller elhandelsavtalet "Rörligt kvartspris" tillsvidare, utan bindningstid. Det fasta påslaget är 2,50 öre/kWh ' +
        '(tidigare 1,70) och en månadsavgift på 47,20 kr exkl. moms har tillkommit (tidigare 0 kr). Tillsammans motsvarar det ' +
        'cirka 300 kr av ökningen, inklusive moms.'
    ],
    lar: 'Ett fast påslag är elhandlarens ersättning per kWh och växer med förbrukningen. En månadsavgift är en fast summa per månad, ' +
         'oavsett hur mycket el som används.',
    lank: { text: 'Spotpris månad för månad', href: 'Spotpris/spotpris.html' },
    kalla: 'Kraftringens fakturor för september och oktober 2026.'
  },
  {
    id: '2026-09',
    manad: 'September 2026',
    publicerad: '2026-10-09',
    rubrik: 'September: 25 % dyrare el, men samma förbrukning',
    nyckelrad: 'Elbörsens pris steg från 83,72 till 128,09 öre/kWh.',
    text: [
      'Fakturan för september blev 62 294 kr mot 49 876 kr i augusti, alltså 12 418 kr (cirka 25 %) mer.',
      'Förbrukningen var i stort sett oförändrad (21 689 kWh mot 21 835 kWh i augusti, −0,7 %), så ökningen beror på priset: ' +
        'spotpriset på fakturan var 128,09 öre/kWh i september mot 83,72 öre/kWh i augusti.'
    ],
    lar: 'Spotpriset är elbörsens pris för elområde SE4. Det är bara en del av fakturan: därtill kommer elhandlarens påslag och rörliga kostnader, ' +
         'nätavgiften (fast och rörlig), energiskatten och moms.',
    lank: { text: 'Spotpris månad för månad', href: 'Spotpris/spotpris.html' },
    kalla: 'Kraftringens fakturor för augusti och september 2026.'
  }
];
