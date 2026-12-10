/*
  enea_jamforelse.js
  Logik för enea_jamforelse.html (sidan som Isak på Eneas får): två tabeller (idag hos
  Kraftringen, och med Eneas priser), beräkning, sparande i webbläsaren och kopiering
  till mejl.

  Gemensamma hjälpfunktioner (tolkning, talformat) finns i enea_hjalp.js, som måste
  laddas före den här filen.

  Ingen kod med ES2023+ används. Allt är vanlig JavaScript (ES2015) som körs i alla
  vanliga webbläsare. Inget nätverksanrop görs.

  UPPDATERING 2026-10-06: Första versionen (1.0), Del 1 i PRD:n.
  UPPDATERING 2026-10-06: Tabell 3 och dess data borttagna ur filen,
  hjälpfunktionerna flyttade till enea_hjalp.js. Version 1.1.
  UPPDATERING 2026-10-06: Kraftringens pris i tabell 1 markeras (klassen "markerad") när
  Eneas pris för samma månad är ifyllt. Version 1.2.
  UPPDATERING 2026-10-06: Bara en månad i taget markeras (den som fyllts i eller fått fokus). Version 1.3.
  UPPDATERING 2026-10-06: Markeringen försvinner när man lämnar prisfälten. Version 1.4.
  UPPDATERING 2026-10-06: Summaraden heter "Summa / vägt snitt" (kWh och faktura är summor,
  "El inkl elcert" är kWh-vägt snitt). Version 1.5.
  UPPDATERING 2026-10-06: Tabell 1 är dold som standard och visas med en diskret knapp ("···").
  Ett enda val överst (TABELL1_SYNLIG_SOM_STANDARD) går tillbaka till alltid synlig. Version 1.6.
  UPPDATERING 2026-10-06: Dubbelklick på ordet "Kraftringen" i rubriken visar/döljer också tabell 1. Version 1.7.
  UPPDATERING 2026-10-06: Ruta "Vad jämförelsen förutsätter" och förtydligad text om vad priset ska omfatta (granskning 2). Version 1.8.
  UPPDATERING 2026-10-06: Upplysningen om siffrorna ändrad från "är inte kvalitetssäkrade" till "kontrollräknade
  mot dem. Antagandena i jämförelsen är inte avgjorda" (på sidan och i det som kopieras). Version 1.9.
  UPPDATERING 2026-10-06: Kolumnrubriken "El inkl elcert" heter nu "Allt elpris" och har en förklaring vid hovring
  (HTML/CSS). Rubriken i det som kopieras och i fältens aria-label är ändrad på samma sätt. Version 2.0.
  UPPDATERING 2026-10-07: Kolumnen "Skillnad mot idag" heter "(kr inkl. moms, inkl. fast avgift)" och under tabell 2 visas totalen med och utan moms,
  uppdelad på lägre pris per kWh och Eneas månadsavgift (ruta "tab-eneas-total", även i det som kopieras). Version 2.2.
  UPPDATERING 2026-10-07: Tre snabba klick (trippelklick) på rubriken "Tabell 2. Med Eneas priser" fyller i Eneas pris, månadsavgift,
  prismodell, fritext och underskrift ur Isak Cerwéns mejl (konstanten ENEAS_ISAK_MEJL). Ingen synlig ledtråd på sidan, på samma sätt
  som dubbelklicket på "Kraftringen". Uppgifterna ligger i den här filen och går alltså att läsa i källkoden (Kent har godkänt det). Version 2.1.
  UPPDATERING 2026-10-08: Under tabell 1 (januari–juni) visas juli–september 2026 i en egen tabell (konstanten MANADER_JUL_SEP).
  De tre månaderna ligger medvetet UTANFÖR MANADER, så jämförelsen med Eneas (tabell 2, summor, kopiering) gäller fortfarande bara
  januari–juni. Tabellen visas och döljs tillsammans med tabell 1. Version 2.3.
  UPPDATERING 2026-11-09: Oktober 2026 tillagd i MANADER_JUL_SEP (nytt påslag och månadsavgift, se kommentaren vid posten). Version 2.6.
  UPPDATERING 2026-12-10: November 2026 tillagd i MANADER_JUL_SEP. Version 2.8.
*/
(function () {
  'use strict';

  var H = window.EneaHjalp;
  var tolka = H.tolka, fmt = H.fmt, fmtTecken = H.fmtTecken;
  var klassForSkillnad = H.klassForSkillnad, htmlEscape = H.htmlEscape;
  var MOMS = H.MOMS, LAGRINGSNYCKEL = H.LAGRINGSNYCKEL, MAX_ORE = H.MAX_ORE;

  // ===================================================================
  // 1. Version
  // ===================================================================
  // UPPDATERING 2026-12-05: Version 2.7. Länken "Se också" till Spotpris utan månadsnamn.
  var VERSION = '2.8';              // UPPDATERING 2026-12-10: november 2026 under tabell 1. UPPDATERING 2026-11-06: korsreferens "Se också" till Spotpris-sidan i brödsmulorna (2.4: länkar till avtalet och sammanställningen, brödsmulor i stället för knappen "← Elöversikt"; 2.3: juli–september under tabell 1)
  var VERSIONSDATUM = '2026-12-10';

  // ===================================================================
  // Uppgifter ur Isak Cerwéns mejl (Eneas Services AB), "Sv: Elhandel Kraftringen och Eneas", mottaget av Kent Lundgren och införda 2026-10-07.
  // Isak kan inte öppna GitHub-sidan från sin arbetsdator (interna säkerhetsriktlinjer) och skickade uppgifterna i ett mejl.
  // Visas först när man klickar tre gånger på rubriken i tabell 2. Priserna är öre/kWh exklusive moms (tabellen i mejlet anger ingen enhet,
  // Kent har bekräftat tolkningen). Årsarvodet 4 990 kr / 12 = 415,83 kr per månad, exklusive moms.
  // Datumet är det Kent angav ("dagens datum" när uppgifterna fördes in), inte mejlets egna datum, som inte syns i det vi har.
  // ===================================================================
  var ENEAS_ISAK_MEJL = {
    ore: { '2026-01': '111,65', '2026-02': '113,62', '2026-03': '91,79', '2026-04': '69,32', '2026-05': '89,75', '2026-06': '104,15' },
    avgift: '415,83',
    modell: 'Prissäkrad portfölj (samköp)',
    namn: 'Isak Cerwén, Eneas (uppgifterna ur hans mejl, införda av Kent Lundgren)',
    datum: '2026-10-07',
    omfattar: [
      'Uppgifterna är hämtade ur Isak Cerwéns (Eneas Services AB) mejl till Kent Lundgren, 2026-10-07 ("Sv: Elhandel Kraftringen och Eneas"). ' +
        'Isak kan inte öppna den här sidan från sin arbetsdator på grund av interna säkerhetsriktlinjer och har därför skickat uppgifterna i mejl.',
      '',
      'Priset (SE4, "Eneas pris", januari–juni 2026) är inlagt i tabell 2 som öre/kWh exklusive moms. Mejlets tabell anger ingen enhet.',
      '',
      'Isak skriver att priset omfattar:',
      '- Eneas förvaltade pris (avräkningen är kvartspris, samma som Bjerreds Saltsjöbad har idag).',
      '- Påslag: 0,5 öre/kWh.',
      '- Elcertifikat: 1 öre/kWh.',
      '- Årsarvode: 4 990 kr (415,83 kr per månad). Inlagt som fast månadsavgift exklusive moms.',
      '- Riskpremie: 2,8 EUR/MWh.',
      '- Elpriset inkluderar även 100 % CO2-fri el.',
      '- Allt utöver årsarvodet och moms ingår i priset i tabellen.',
      '',
      'Isak skriver också: exemplet visar genomsnittligt fakturerat pris för ett urval av Eneas-kunder under angiven period. ' +
        'Siffrorna är korrigerade för prisområde och genomsnittsviktning. Historiska besparingar är ingen garanti för framtida besparingar. ' +
        'Samtliga siffror och presentationer är framtagna i bästa syfte, men avvikelser eller fel kan förekomma. ' +
        'Mejlet beskriver alltså inte priserna som ett pris offererat till Bjerreds Saltsjöbad.',
      '',
      'Isak Cerwén, Eneas Services AB, 2026-10-07'
    ].join('\n')
  };

  // ===================================================================
  // UTSEENDE-VAL: ska tabell 1 (det som betalades till Kraftringen) vara synlig från start?
  //
  //   false = tabell 1 är dold. Ett diskret klick på "···" (nästan osynlig knapp ovanför
  //           tabell 2) visar den, och ett klick till döljer den igen.      <-- nuvarande val
  //   true  = tabell 1 är alltid synlig, precis som i version 1.5. Knappen försvinner.
  //
  //   För att gå tillbaka: ändra false till true på raden nedan. Inget annat behöver ändras.
  //   OBS: Det här döljer bara tabellen på skärmen. Siffrorna finns kvar i sidans källkod,
  //   och kolumnerna "Skillnad mot idag" i tabell 2 visar fortfarande skillnaden.
  // UPPDATERING 2026-10-06: Tillagt (version 1.6).
  // ===================================================================
  var TABELL1_SYNLIG_SOM_STANDARD = false;

  // Är tabell 1 synlig just nu? Startar enligt valet ovan; kan växlas med knappen "···".
  var tabell1Synlig = TABELL1_SYNLIG_SOM_STANDARD;

  // ===================================================================
  // 2. Referensdata: Kraftringens faktiska utfall januari–juni 2026
  //    Källa: Kraftringens fakturor (se källistan på sidan). Granskad 2026-10-06 (tvåstegsgranskning).
  //    kwh        = användning enligt fakturan (med decimaler, används i beräkningen)
  //    fakturaKr  = fakturabelopp inkl moms, hela kronor (avrundat enligt fakturan)
  //    krOre      = "El inkl elcert" = spotpris + rörliga kostnader + 1,70 öre/kWh fast påslag
  //    natOre     = rörlig nätavgift (elöverföring), öre/kWh
  //    skattOre   = energiskatt, öre/kWh
  //    fastNatKr  = fast nätavgift, kr/månad (Kraftringen Nät AB, kan inte bytas)
  // ===================================================================
  var MANADER = [
    { key: '2026-01', namn: 'Jan', kwh: 35422.14, fakturaKr: 90779, krOre: 122.24, natOre: 21.87, skattOre: 36.00, fastNatKr: 8824 },
    { key: '2026-02', namn: 'Feb', kwh: 32002.14, fakturaKr: 82794, krOre: 121.56, natOre: 21.84, skattOre: 36.00, fastNatKr: 8824 },
    { key: '2026-03', namn: 'Mar', kwh: 28073.52, fakturaKr: 63389, krOre: 92.87,  natOre: 20.33, skattOre: 36.00, fastNatKr: 8824 },
    { key: '2026-04', namn: 'Apr', kwh: 26671.14, fakturaKr: 52186, krOre: 68.29,  natOre: 19.16, skattOre: 36.00, fastNatKr: 8824 },
    { key: '2026-05', namn: 'Maj', kwh: 23941.02, fakturaKr: 56338, krOre: 95.00,  natOre: 20.39, skattOre: 36.00, fastNatKr: 8824 },
    { key: '2026-06', namn: 'Jun', kwh: 20609.34, fakturaKr: 53134, krOre: 106.45, natOre: 20.99, skattOre: 36.00, fastNatKr: 8824 }
  ];

  // UPPDATERING 2026-10-08: Juli–september 2026, för visning under tabell 1.
  //   Ingår INTE i MANADER och därmed inte i jämförelsen med Eneas, som bara gäller januari–juni.
  //   Källa: Kraftringens fakturor för juli (3165925102), augusti (3185333204) och september (3199122106) 2026,
  //   kontrollräknade: (fast + kWh × (nät + el + skatt)) × 1,25 ger fakturabeloppet (augusti och september exakt, juli 1 kr lägre
  //   eftersom öre-priserna på fakturan är avrundade; fakturabeloppet är det som står på fakturan).
  //   krOre = spot + rörliga kostnader + fast påslag 1,70 öre/kWh (t.ex. juli 79,21 + 5,10 + 1,70 = 86,01).
  //   OBS: fast nätavgift är 7 980 kr/mån från juli (8 824 kr/mån januari–juni, enligt fakturorna).
  var MANADER_JUL_SEP = [
    { key: '2026-07', namn: 'Jul', kwh: 21584.28, fakturaKr: 48277, krOre: 86.01,  natOre: 19.95, skattOre: 36.00, fastNatKr: 7980 },
    { key: '2026-08', namn: 'Aug', kwh: 21835.32, fakturaKr: 49876, krOre: 90.02,  natOre: 20.17, skattOre: 36.00, fastNatKr: 7980 },
    { key: '2026-09', namn: 'Sep', kwh: 21688.74, fakturaKr: 62294, krOre: 134.59, natOre: 22.39, skattOre: 36.00, fastNatKr: 7980 },
    // UPPDATERING 2026-11-09: oktober, faktura 3219468000 (21 810,30 kWh, 74 150 kr). krOre = spot 167,41 + rörliga 4,91 + påslag 2,50.
    //   Nytt från oktober: påslag 2,50 (tidigare 1,70) och månadsavgift 47,20 kr exkl moms (har ingen kolumn, ingår i fakturabeloppet).
    { key: '2026-10', namn: 'Okt', kwh: 21810.30, fakturaKr: 74150, krOre: 174.82, natOre: 24.36, skattOre: 36.00, fastNatKr: 7980 },
    // UPPDATERING 2026-12-10: november, faktura 3228066506 (26 508,42 kWh, 126 556 kr). krOre = spot 277,69 + rörliga 5,59 + påslag 2,50.
    //   Villkoren som i oktober (påslag 2,50, månadsavgift 47,20 kr exkl moms, fast nätavgift 7 980 kr).
    { key: '2026-11', namn: 'Nov', kwh: 26508.42, fakturaKr: 126556, krOre: 285.78, natOre: 29.88, skattOre: 36.00, fastNatKr: 7980 }
  ];

  // ===================================================================
  // 3. Inmatat tillstånd (det Isak fyller i)
  // ===================================================================
  // Den månad vars prisfält senast fick fokus eller ändrades. Bara den månadens pris markeras i tabell 1.
  var aktivNyckel = null;

  var tillstand = {
    ore: {},          // { '2026-01': '95,5', ... } som text, precis som det skrevs
    avgift: '',       // Eneas fasta månadsavgift, kr/mån exkl moms
    modell: '',
    omfattar: '',
    namn: '',
    datum: ''
  };

  // ===================================================================
  // 4. Beräkning
  // ===================================================================

  // Beräknar allt som visas, utifrån MANADER och tillstand.
  function berakna() {
    var avgift = tolka(tillstand.avgift);
    if (avgift === null) { avgift = 0; }

    var rader = [];
    var tot = {
      kwhAlla: 0, fakturaAlla: 0, kwhOreAlla: 0,       // alla sex månader (tabell 1)
      antal: 0, kwhIfyllda: 0, idagIfyllda: 0, eneasSumma: 0, kwhOreEneas: 0,
      prisExkl: 0, avgiftExkl: 0                         // UPPDATERING 2026-10-07: delar av skillnaden, kr exkl moms
    };

    MANADER.forEach(function (m) {
      var ore = tolka(tillstand.ore[m.key]);
      if (ore !== null && ore > MAX_ORE) { ore = null; }
      var rad = { m: m, eneasOre: ore, eneasFaktura: null, diffKr: null, diffPct: null };

      tot.kwhAlla += m.kwh;
      tot.fakturaAlla += m.fakturaKr;
      tot.kwhOreAlla += m.kwh * m.krOre;

      if (ore !== null) {
        // Fakturan med Eneas = faktura idag + (prisskillnad × kWh + månadsavgift) × moms.
        // Räknat från Kraftringens faktiska fakturabelopp så att baslinjen stämmer exakt.
        var deltaExkl = (ore - m.krOre) / 100 * m.kwh + avgift;
        rad.eneasFaktura = Math.round(m.fakturaKr + deltaExkl * MOMS);
        rad.diffKr = rad.eneasFaktura - m.fakturaKr;
        rad.diffPct = rad.diffKr / m.fakturaKr * 100;

        tot.antal += 1;
        tot.kwhIfyllda += m.kwh;
        tot.idagIfyllda += m.fakturaKr;
        tot.eneasSumma += rad.eneasFaktura;
        tot.kwhOreEneas += m.kwh * ore;
        tot.prisExkl += (ore - m.krOre) / 100 * m.kwh;
        tot.avgiftExkl += avgift;
      }
      rader.push(rad);
    });

    tot.snittIdag = tot.kwhAlla ? tot.kwhOreAlla / tot.kwhAlla : null;
    tot.snittEneas = tot.kwhIfyllda ? tot.kwhOreEneas / tot.kwhIfyllda : null;
    tot.diffKr = tot.antal ? tot.eneasSumma - tot.idagIfyllda : null;
    tot.diffPct = tot.antal ? tot.diffKr / tot.idagIfyllda * 100 : null;
    tot.diffExkl = tot.antal ? tot.prisExkl + tot.avgiftExkl : null;   // total skillnad exkl moms (priset + månadsavgiften)
    return { rader: rader, tot: tot, avgift: avgift };
  }

  // ===================================================================
  // 5. Bygg tabellerna (en gång) och uppdatera siffrorna (vid varje ändring)
  // ===================================================================

  function td(text, klass, id) {
    return '<td' + (klass ? ' class="' + klass + '"' : '') + (id ? ' id="' + id + '"' : '') + '>' + text + '</td>';
  }

  function byggTabeller() {
    // --- Tabell 1: idag (inget är ändringsbart) ---
    var r1 = '';
    MANADER.forEach(function (m) {
      // Kraftringens pris får ett id så att det kan markeras när Eneas pris för samma månad fylls i.
      r1 += '<tr>' + td(m.namn) + td(fmt(m.kwh)) + td(fmt(m.fakturaKr)) + td(fmt(m.krOre, 2), null, 'k-el-' + m.key) +
            td(fmt(m.natOre, 2)) + td(fmt(m.skattOre, 2)) + td(fmt(m.fastNatKr)) + '</tr>';
    });
    document.querySelector('#tab-idag tbody').innerHTML = r1;

    // --- Tabell 1 (forts.): juli–september. Samma kolumner, egen summarad. Inte med i jämförelsen. ---
    // UPPDATERING 2026-10-08
    var r1b = '';
    MANADER_JUL_SEP.forEach(function (m) {
      r1b += '<tr>' + td(m.namn) + td(fmt(m.kwh)) + td(fmt(m.fakturaKr)) + td(fmt(m.krOre, 2)) +
             td(fmt(m.natOre, 2)) + td(fmt(m.skattOre, 2)) + td(fmt(m.fastNatKr)) + '</tr>';
    });
    document.querySelector('#tab-idag-jul-sep tbody').innerHTML = r1b;
    var kwhJS = 0, fakJS = 0, kwhOreJS = 0;
    MANADER_JUL_SEP.forEach(function (m) { kwhJS += m.kwh; fakJS += m.fakturaKr; kwhOreJS += m.kwh * m.krOre; });
    document.querySelector('#tab-idag-jul-sep tfoot').innerHTML =
      '<tr>' + td('Summa / vägt snitt') + td(fmt(kwhJS)) + td(fmt(fakJS)) + td(fmt(kwhOreJS / kwhJS, 2)) + td('') + td('') + td('') + '</tr>';

    // --- Tabell 2: med Eneas. Inmatningsfältet skapas här en gång så att fokus inte tappas. ---
    var r2 = '';
    MANADER.forEach(function (m) {
      r2 += '<tr>' + td(m.namn) + td(fmt(m.kwh)) +
            td('', null, 'e-fak-' + m.key) +
            '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" ' +
              'data-key="' + m.key + '" id="ore-' + m.key + '" aria-label="Eneas allt elpris öre/kWh, ' + m.namn + '"></td>' +
            td(fmt(m.natOre, 2)) + td(fmt(m.skattOre, 2)) + td(fmt(m.fastNatKr)) +
            td('', null, 'e-dkr-' + m.key) + td('', null, 'e-dpc-' + m.key) + '</tr>';
    });
    document.querySelector('#tab-eneas tbody').innerHTML = r2;
  }

  function satt(id, text, klass) {
    var el = document.getElementById(id);
    if (!el) { return; }
    el.textContent = text;
    if (klass !== undefined) { el.className = klass; }
  }

  // Total skillnad med och utan moms, uppdelad på pris och fast månadsavgift (UPPDATERING 2026-10-07).
  function totalText(b) {
    var t = b.tot;
    if (t.antal === 0) { return null; }
    var prisInkl = Math.round(t.prisExkl * MOMS), avgInkl = Math.round(t.avgiftExkl * MOMS);
    var manader = t.antal === MANADER.length ? 'alla sex månader' : 'de ' + t.antal + ' ifyllda månaderna';
    return {
      rubrik: 'Total skillnad mot idag, ' + manader + ', inklusive Eneas fasta månadsavgift',
      inkl: fmtTecken(t.diffKr) + ' kr inklusive moms',
      exkl: fmtTecken(Math.round(t.diffExkl)) + ' kr exklusive moms',
      delar: 'Av det är ' + (b.avgift > 0 ? 'prisskillnaden per kWh ' + fmtTecken(prisInkl) + ' kr och Eneas fasta månadsavgift ' + fmtTecken(avgInkl) + ' kr (inklusive moms)'
        : 'hela skillnaden pris per kWh, eftersom ingen fast månadsavgift är angiven')
    };
  }

  function uppdatera() {
    var b = berakna();
    var t = b.tot;

    // Tabell 1: summarad
    document.querySelector('#tab-idag tfoot').innerHTML =
      '<tr>' + td('Summa / vägt snitt') + td(fmt(t.kwhAlla)) + td(fmt(t.fakturaAlla)) + td(fmt(t.snittIdag, 2)) + td('') + td('') + td('') + '</tr>';

    // Tabell 2: rader
    b.rader.forEach(function (r) {
      var k = r.m.key;
      // Markera Kraftringens pris i tabell 1 (fetstil + grön bakgrund) för den månad man just
      // fyller i (bara en månad i taget), så att man direkt ser vad som jämförs.
      var kEl = document.getElementById('k-el-' + k);
      if (kEl) { kEl.classList.toggle('markerad', k === aktivNyckel && r.eneasOre !== null); }
      satt('e-fak-' + k, r.eneasFaktura === null ? '–' : fmt(r.eneasFaktura));
      satt('e-dkr-' + k, r.diffKr === null ? '–' : fmtTecken(r.diffKr), klassForSkillnad(r.diffKr));
      satt('e-dpc-' + k, r.diffPct === null ? '–' : fmtTecken(r.diffPct, 1), klassForSkillnad(r.diffKr));
    });

    // Tabell 2: summarad (bara ifyllda månader; kWh och skillnad räknas på samma månader)
    document.querySelector('#tab-eneas tfoot').innerHTML = t.antal === 0
      ? '<tr>' + td('Summa / vägt snitt') + td('–') + td('–') + td('–') + td('') + td('') + td('') + td('–') + td('–') + '</tr>'
      : '<tr>' + td('Summa / vägt snitt') + td(fmt(t.kwhIfyllda)) + td(fmt(t.eneasSumma)) + td(fmt(t.snittEneas, 2)) + td('') + td('') + td('') +
        td(fmtTecken(t.diffKr), klassForSkillnad(t.diffKr)) + td(fmtTecken(t.diffPct, 1), klassForSkillnad(t.diffKr)) + '</tr>';

    // Ruta med totalen under tabell 2
    var tot = totalText(b), rutan = document.getElementById('tab-eneas-total');
    if (!tot) { rutan.hidden = true; rutan.innerHTML = ''; }
    else {
      rutan.hidden = false;
      rutan.innerHTML = '<p><strong>' + tot.rubrik + ':</strong> ' + tot.inkl + ' (' + tot.exkl + '). ' + tot.delar + '.' +
        (b.avgift > 0 ? ' Månadsavgiften är ' + fmt(b.avgift, 2) + ' kr per månad exklusive moms.' : '') + ' Minustecken betyder att det hade blivit billigare med Eneas.</p>';
    }

    // Beloppen "idag" i förklaringen visas bara när tabell 1 är synlig.
    var idagDel = tabell1Synlig ? ' Idag för samma månader: ' + fmt(t.idagIfyllda) + ' kr.' : '';
    satt('tab-eneas-not',
      t.antal === 0 ? 'Fyll i de gula fälten för att se jämförelsen.'
      : (t.antal < MANADER.length
          ? 'Summaraden gäller de ' + t.antal + ' av ' + MANADER.length + ' månader som är ifyllda (kWh, kr och snitt räknas på samma månader).' + idagDel
          : 'Summaraden gäller alla sex månader.' + (tabell1Synlig ? ' Idag: ' + fmt(t.idagIfyllda) + ' kr.' : '') + ' Med Eneas: ' + fmt(t.eneasSumma) + ' kr.'));
  }

  // Visar eller döljer tabell 1 och byter de texter som hänvisar till den.
  // Originaltexten (när tabell 1 är synlig) sparas första gången i en JavaScript-egenskap.
  function visaTabell1(synlig) {
    tabell1Synlig = synlig;
    var innehall = document.getElementById('tabell1-innehall');
    var knapp = document.getElementById('tabell1-vaxel');
    innehall.hidden = !synlig;
    knapp.hidden = TABELL1_SYNLIG_SOM_STANDARD;             // knappen finns bara när tabell 1 är dold som standard
    knapp.setAttribute('aria-expanded', synlig ? 'true' : 'false');
    var texter = document.querySelectorAll('[data-text-dold]');
    for (var i = 0; i < texter.length; i++) {
      var e = texter[i];
      if (e._originalHtml === undefined) { e._originalHtml = e.innerHTML; }
      e.innerHTML = synlig ? e._originalHtml : e.getAttribute('data-text-dold');
    }
  }

  // ===================================================================
  // 6. Spara och läsa tillbaka från webbläsaren (localStorage)
  //    Allt inom try/catch: privat läge, blockerad lagring m.m. ska aldrig stoppa sidan.
  // ===================================================================

  function spara() {
    try {
      // Läs först det som redan ligger så att inget annat fält på den delade nyckeln skrivs över.
      var gammalt = {};
      var s = localStorage.getItem(LAGRINGSNYCKEL);
      if (s) { gammalt = JSON.parse(s) || {}; }
      var ny = {};
      Object.keys(gammalt).forEach(function (k) { ny[k] = gammalt[k]; });
      Object.keys(tillstand).forEach(function (k) { ny[k] = tillstand[k]; });
      localStorage.setItem(LAGRINGSNYCKEL, JSON.stringify(ny));
    } catch (e) { /* ignoreras */ }
  }

  function las() {
    try {
      var s = localStorage.getItem(LAGRINGSNYCKEL);
      if (!s) { return; }
      var o = JSON.parse(s);
      if (o && typeof o === 'object') {
        tillstand.ore = (o.ore && typeof o.ore === 'object') ? o.ore : {};
        tillstand.avgift = o.avgift || '';
        tillstand.modell = o.modell || '';
        tillstand.omfattar = o.omfattar || '';
        tillstand.namn = o.namn || '';
        tillstand.datum = o.datum || '';
      }
    } catch (e) { /* ignoreras */ }
  }

  // Skriver tillståndet till fälten (vid start och efter rensning).
  function tillFalt() {
    MANADER.forEach(function (m) {
      var el = document.getElementById('ore-' + m.key);
      if (el) { el.value = tillstand.ore[m.key] || ''; markeraOgiltigt(el); }
    });
    var a = document.getElementById('avgift'); a.value = tillstand.avgift; markeraOgiltigt(a);
    document.getElementById('modell').value = tillstand.modell;
    document.getElementById('omfattar').value = tillstand.omfattar;
    document.getElementById('namn').value = tillstand.namn;
    document.getElementById('datum').value = tillstand.datum;
  }

  // Röd ram om texten inte går att tolka som ett rimligt tal.
  function markeraOgiltigt(el) {
    var v = el.value.trim();
    var ogiltig = false;
    if (v !== '') {
      var n = tolka(v);
      ogiltig = (n === null) || (el.id !== 'avgift' && n > MAX_ORE);
    }
    el.classList.toggle('ogiltig', ogiltig);
  }

  // ===================================================================
  // 7. Kopiera tabellerna (HTML + text) och skriv ut
  // ===================================================================

  var CELL = 'border:1px solid #999;padding:4px 8px;text-align:right;font-family:Arial,sans-serif;font-size:13px;';
  var CELL_V = 'border:1px solid #999;padding:4px 8px;text-align:left;font-family:Arial,sans-serif;font-size:13px;';
  var HEAD = 'border:1px solid #999;padding:4px 8px;text-align:right;background:#eee;font-family:Arial,sans-serif;font-size:13px;';
  var HEAD_V = 'border:1px solid #999;padding:4px 8px;text-align:left;background:#eee;font-family:Arial,sans-serif;font-size:13px;';
  var GUL = 'background:#FFF9C4;';

  // Bygger en HTML-tabell med inline-stilar (så att den ser rätt ut när den klistras in i ett mejl)
  // och motsvarande tabbseparerad text.
  function tabellKopia(rubrik, huvud, rader, gulKolumn) {
    var html = '<p style="font-family:Arial,sans-serif;font-size:14px;margin:12px 0 4px;"><b>' + htmlEscape(rubrik) + '</b></p>' +
               '<table style="border-collapse:collapse;"><thead><tr>';
    huvud.forEach(function (h, i) { html += '<th style="' + (i === 0 ? HEAD_V : HEAD) + '">' + htmlEscape(h) + '</th>'; });
    html += '</tr></thead><tbody>';
    var text = rubrik + '\n' + huvud.join('\t') + '\n';
    rader.forEach(function (rad) {
      html += '<tr>';
      rad.forEach(function (c, i) {
        html += '<td style="' + (i === 0 ? CELL_V : CELL) + (i === gulKolumn ? GUL : '') + '">' + htmlEscape(c) + '</td>';
      });
      html += '</tr>';
      text += rad.join('\t') + '\n';
    });
    html += '</tbody></table>';
    return { html: html, text: text + '\n' };
  }

  function byggKopia() {
    var b = berakna();
    var t = b.tot;

    // Tabell 1
    var h1 = ['Månad', 'Totalt kWh', 'Faktura inkl moms (kr)', 'Allt elpris (öre/kWh)', 'Rörlig nätavgift (öre/kWh)', 'Energiskatt (öre/kWh)', 'Fast avgift (kr/månad)'];
    var r1 = MANADER.map(function (m) { return [m.namn, fmt(m.kwh), fmt(m.fakturaKr), fmt(m.krOre, 2), fmt(m.natOre, 2), fmt(m.skattOre, 2), fmt(m.fastNatKr)]; });
    r1.push(['Summa / vägt snitt', fmt(t.kwhAlla), fmt(t.fakturaAlla), fmt(t.snittIdag, 2) + ' (vägt snitt)', '', '', '']);
    var k1 = tabellKopia('Tabell 1. Idag: det som betalades till Kraftringen, januari–juni 2026', h1, r1, -1);

    // Tabell 2
    var h2 = h1.concat(['Skillnad mot idag (kr inkl moms, inkl fast avgift)', 'Skillnad (%)']);
    var r2 = b.rader.map(function (r) {
      var m = r.m;
      return [m.namn, fmt(m.kwh), fmt(r.eneasFaktura), r.eneasOre === null ? '–' : fmt(r.eneasOre, 2), fmt(m.natOre, 2), fmt(m.skattOre, 2), fmt(m.fastNatKr),
              r.diffKr === null ? '–' : fmtTecken(r.diffKr), r.diffPct === null ? '–' : fmtTecken(r.diffPct, 1)];
    });
    r2.push(t.antal === 0
      ? ['Summa / vägt snitt', '–', '–', '–', '', '', '', '–', '–']
      : ['Summa / vägt snitt (' + t.antal + ' av ' + MANADER.length + ' månader)', fmt(t.kwhIfyllda), fmt(t.eneasSumma), fmt(t.snittEneas, 2) + ' (vägt snitt)', '', '', '', fmtTecken(t.diffKr), fmtTecken(t.diffPct, 1)]);
    var k2 = tabellKopia('Tabell 2. Med Eneas priser (gula fält ifyllda av Eneas)', h2, r2, 3);

    // Total skillnad (UPPDATERING 2026-10-07)
    var tt = totalText(b);
    var totHtml = tt ? '<p style="font-family:Arial,sans-serif;font-size:13px;"><b>' + htmlEscape(tt.rubrik) + ':</b> ' + htmlEscape(tt.inkl) + ' (' + htmlEscape(tt.exkl) + '). ' + htmlEscape(tt.delar) + '.</p>' : '';
    var totText = tt ? tt.rubrik + ': ' + tt.inkl + ' (' + tt.exkl + '). ' + tt.delar + '.\n\n' : '';

    // Anteckningar
    var rader = [
      ['Fast månadsavgift Eneas (kr/mån exkl moms)', tillstand.avgift || '–'],
      ['Prismodell', tillstand.modell || '–'],
      ['Vad priset omfattar', tillstand.omfattar || '–'],
      ['Ifylld av', tillstand.namn || '–'],
      ['Datum', tillstand.datum || '–']
    ];
    var an = '<p style="font-family:Arial,sans-serif;font-size:14px;margin:12px 0 4px;"><b>Förklaring av Eneas pris</b></p><table style="border-collapse:collapse;">';
    var anText = 'Förklaring av Eneas pris\n';
    rader.forEach(function (r) {
      an += '<tr><td style="' + HEAD_V + '">' + htmlEscape(r[0]) + '</td><td style="' + CELL_V + GUL + '">' + htmlEscape(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
      anText += r[0] + ':\t' + r[1].replace(/\n/g, ' ') + '\n';
    });
    an += '</table>';

    var not = 'Siffrorna är hämtade ur Kraftringens fakturor januari–juni 2026 och kontrollräknade mot dem. Antagandena i jämförelsen är inte avgjorda. Kontrollera mot källan innan något återges. ' +
              'Sammanställd av Kent Lundgren. Jämförelsen är gjord i efterhand: nät, energiskatt och fast nätavgift är oförändrade, bara elhandeln byts ut. ' +
              'Version ' + VERSION + ', ' + VERSIONSDATUM + '.';

    return {
      html: '<div style="font-family:Arial,sans-serif;">' +
            '<p style="font-family:Arial,sans-serif;font-size:16px;"><b>Elkostnad januari–juni 2026: Kraftringen och Eneas</b></p>' +
            (tabell1Synlig ? k1.html : '') + k2.html + totHtml + an +
            '<p style="font-family:Arial,sans-serif;font-size:12px;color:#555;">' + htmlEscape(not) + '</p></div>',
      text: 'Elkostnad januari–juni 2026: Kraftringen och Eneas\n\n' + (tabell1Synlig ? k1.text : '') + k2.text + totText + anText + '\n' + not + '\n'
    };
  }

  function visaMeddelande(text) {
    var el = document.getElementById('meddelande');
    el.textContent = text;
    window.clearTimeout(visaMeddelande.timer);
    visaMeddelande.timer = window.setTimeout(function () { el.textContent = ''; }, 6000);
  }

  // Reservlösning om webbläsaren inte tillåter ClipboardItem: markera en dold kopia och kör "copy".
  function kopieraReserv(kopia) {
    var behallare = document.createElement('div');
    behallare.innerHTML = kopia.html;
    behallare.style.position = 'fixed';
    behallare.style.left = '-10000px';
    document.body.appendChild(behallare);
    var intervall = document.createRange();
    intervall.selectNodeContents(behallare);
    var val = window.getSelection();
    val.removeAllRanges();
    val.addRange(intervall);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    val.removeAllRanges();
    document.body.removeChild(behallare);
    return ok;
  }

  function kopiera() {
    var kopia = byggKopia();
    // Moderna webbläsare: lägg både HTML och text på urklipp.
    if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
      var item = new ClipboardItem({
        'text/html': new Blob([kopia.html], { type: 'text/html' }),
        'text/plain': new Blob([kopia.text], { type: 'text/plain' })
      });
      navigator.clipboard.write([item]).then(function () {
        visaMeddelande('Tabellerna är kopierade. Klistra in dem i ett mejl.');
      }).catch(function () {
        visaMeddelande(kopieraReserv(kopia) ? 'Tabellerna är kopierade. Klistra in dem i ett mejl.'
                                            : 'Kopieringen misslyckades. Markera tabellerna och kopiera med Ctrl+C.');
      });
    } else {
      visaMeddelande(kopieraReserv(kopia) ? 'Tabellerna är kopierade. Klistra in dem i ett mejl.'
                                          : 'Kopieringen misslyckades. Markera tabellerna och kopiera med Ctrl+C.');
    }
  }

  // ===================================================================
  // 8. Händelser
  // ===================================================================

  function kopplaHandelser() {
    // Gula prisfält i tabell 2 (delegerat på tabellen)
    document.getElementById('tab-eneas').addEventListener('input', function (e) {
      var el = e.target;
      if (el && el.getAttribute('data-key')) {
        aktivNyckel = el.getAttribute('data-key');
        tillstand.ore[aktivNyckel] = el.value;
        markeraOgiltigt(el);
        spara();
        uppdatera();
      }
    });
    // Klickar man i ett prisfält flyttas markeringen i tabell 1 till den månaden.
    document.getElementById('tab-eneas').addEventListener('focusin', function (e) {
      var el = e.target;
      if (el && el.getAttribute && el.getAttribute('data-key')) {
        aktivNyckel = el.getAttribute('data-key');
        uppdatera();
      }
    });
    // Lämnar man prisfälten (klickar någon annanstans) försvinner markeringen. Går fokus till ett
    // annat prisfält tar focusin ovan över och markerar den månaden i stället.
    document.getElementById('tab-eneas').addEventListener('focusout', function (e) {
      var till = e.relatedTarget;
      if (!till || !till.getAttribute || !till.getAttribute('data-key')) {
        aktivNyckel = null;
        uppdatera();
      }
    });

    document.getElementById('avgift').addEventListener('input', function (e) {
      tillstand.avgift = e.target.value; markeraOgiltigt(e.target); spara(); uppdatera();
    });
    document.getElementById('modell').addEventListener('change', function (e) { tillstand.modell = e.target.value; spara(); });
    document.getElementById('omfattar').addEventListener('input', function (e) { tillstand.omfattar = e.target.value; spara(); });
    document.getElementById('namn').addEventListener('input', function (e) { tillstand.namn = e.target.value; spara(); });
    document.getElementById('datum').addEventListener('input', function (e) { tillstand.datum = e.target.value; spara(); });

    document.getElementById('btn-kopiera').addEventListener('click', kopiera);
    document.getElementById('btn-skriv').addEventListener('click', function () { window.print(); });
    document.getElementById('btn-rensa').addEventListener('click', function () {
      if (!window.confirm('Rensa allt som är ifyllt?')) { return; }
      tillstand = { ore: {}, avgift: '', modell: '', omfattar: '', namn: '', datum: '' };
      spara(); tillFalt(); uppdatera();
      visaMeddelande('Inmatningen är rensad.');
    });

    // Diskret omkopplare för tabell 1 ("···")
    document.getElementById('tabell1-vaxel').addEventListener('click', function () {
      visaTabell1(!tabell1Synlig);
      uppdatera();
    });
    // Dubbelklick på ordet "Kraftringen" i rubriken visar eller döljer också tabell 1.
    // Fungerar bara när tabell 1 är dold som standard. Ingen synlig ledtråd på sidan.
    document.getElementById('kraftringen-ord').addEventListener('dblclick', function () {
      if (TABELL1_SYNLIG_SOM_STANDARD) { return; }
      visaTabell1(!tabell1Synlig);
      uppdatera();
      if (tabell1Synlig) {
        // Visa tabellen i bild, eftersom den ligger en bit ned på sidan.
        document.getElementById('TabellIdag').scrollIntoView({ block: 'start' });
      }
    });

    // Trippelklick på rubriken i tabell 2 fyller i uppgifterna ur Isaks mejl (se ENEAS_ISAK_MEJL). Ingen synlig ledtråd på sidan.
    // Är något redan ifyllt som skulle ersättas frågar sidan först.
    // UPPDATERING 2026-10-07: ett nytt trippelklick tar bort uppgifterna igen (om det som står är precis det som trippelklicket fyllde i),
    // och ett tredje fyller i dem på nytt, och så vidare.
    document.getElementById('TabellEneas').addEventListener('click', function (e) {
      if (e.detail !== 3) { return; }
      var arIfyllt = Object.keys(ENEAS_ISAK_MEJL.ore).every(function (k) { return tillstand.ore[k] === ENEAS_ISAK_MEJL.ore[k]; }) &&
        tillstand.avgift === ENEAS_ISAK_MEJL.avgift && tillstand.namn === ENEAS_ISAK_MEJL.namn;
      if (arIfyllt) {
        tillstand = { ore: {}, avgift: '', modell: '', omfattar: '', namn: '', datum: '' };
        spara(); tillFalt(); uppdatera();
        document.getElementById('omfattar').rows = 4;
        if (window.getSelection) { window.getSelection().removeAllRanges(); }
        visaMeddelande('Uppgifterna är borttagna.');
        return;
      }
      var finns =tillstand.avgift || tillstand.omfattar || tillstand.namn || Object.keys(tillstand.ore).some(function (k) { return tillstand.ore[k]; });
      if (finns && !window.confirm('Fylla i uppgifterna ur Isaks mejl? Det ersätter det som redan är ifyllt.')) { return; }
      tillstand.ore = {};
      Object.keys(ENEAS_ISAK_MEJL.ore).forEach(function (k) { tillstand.ore[k] = ENEAS_ISAK_MEJL.ore[k]; });
      tillstand.avgift = ENEAS_ISAK_MEJL.avgift;
      tillstand.modell = ENEAS_ISAK_MEJL.modell;
      tillstand.omfattar = ENEAS_ISAK_MEJL.omfattar;
      tillstand.namn = ENEAS_ISAK_MEJL.namn;
      tillstand.datum = ENEAS_ISAK_MEJL.datum;
      spara(); tillFalt(); uppdatera();
      document.getElementById('omfattar').rows = 16;
      if (window.getSelection) { window.getSelection().removeAllRanges(); }     // trippelklick markerar rubriken
      visaMeddelande('Uppgifterna ur Isaks mejl är ifyllda.');
    });

    H.kopplaTeknikModal();
  }

  // ===================================================================
  // 9. Start
  // ===================================================================
  function start() {
    document.getElementById('version').textContent = VERSION;
    document.getElementById('versionsdatum').textContent = VERSIONSDATUM;
    byggTabeller();
    las();
    tillFalt();
    kopplaHandelser();
    visaTabell1(TABELL1_SYNLIG_SOM_STANDARD);
    uppdatera();
  }

  start();
})();
