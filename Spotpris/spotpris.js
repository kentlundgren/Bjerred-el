/*
  spotpris.js
  Logik för spotpris.html: läser window.SPOTPRIS (data/spotpris_data.js, skapad av berakna_spotpris.py), ritar tabeller och
  diagram (SVG, egen kod) och hanterar inmatningen av Eneas pris, kopiering och utskrift.

  Sidan räknar inte själv spotpriser eller modellen. Det enda som räknas här är skillnaderna i tabell 2 och viktade snitt.
  Ingen kod med ES2023+ används (vanlig ES2015). Inget nätverksanrop görs.

  UPPDATERING 2026-10-07: Första versionen (1.0).
  UPPDATERING 2026-10-08: Eneas pris i tabell 2 fylls i (och tas bort igen) med tre snabba klick på rubriken "Tabell 2"
  (konstanten ENEAS_PRIS_ORE). Ingen synlig ledtråd på sidan, på samma sätt som på jämförelsesidan. Priserna är inte
  hemliga i källkoden, bara dolda på sidan (Kent har godkänt det för jämförelsesidan). Version 1.1.
  UPPDATERING 2026-10-08: September i tabell 9 och 10 (kolumnen "Fel september"), i avläsningsanalysen och i baslastanalysen; texterna som
  nämnde bara juli och augusti är rättade (en del räknas nu ur datan). Avläsningsanalysen nämner september som undantag. Version 1.2.
  UPPDATERING 2026-10-08: Diagram 2 och tabell 7 visar juli–september som vanliga månader (heldragna linjer, ingen "blindprov"-märkning,
  alltid med, nio färger), eftersom diagrammet visar verkliga spotpriser och inte modellens gissning. Version 1.3.
  UPPDATERING 2026-10-08: Tabell 11 har juli, augusti och september som rader och en tredje kolumn med blindprovets fel. Version 1.4.
  UPPDATERING 2026-10-09: texten under avläsningsanalysen hade "för lite/för mycket" tvärtom (månaden före får för mycket, månaden efter för lite). Rättat, versionen oförändrad.
  UPPDATERING 2026-11-06: Oktober 2026 som gissning före faktura: egen rad i tabell 3 (data/gissningar_data.js), ny kolumn "Fakturans totala påslag över spot"
  med summarad, förklaring vid "rörliga kostnader över spot", blänkaren "Oktober i korthet" överst, oktober i diagram 1 (egen skuggning),
  brödsmulor och delningsbild (og). Version 1.5.
  UPPDATERING 2026-11-06: länk från blänkaren till Eneas-sammanfattningen och jämförelsen. Version 1.6.
  UPPDATERING 2026-11-06: korsreferenser ("Se också") till Eneas-sidorna i brödsmulorna (dokument.json, nyckeln se_ocksa). Version 1.7.
  UPPDATERING 2026-11-09: länk till oktoberfakturan i källistan (spotpris.html). Version 1.8.
  UPPDATERING 2026-11-09: rubriken januari–oktober 2026. Blänkaren "Oktober i korthet" (renderBlanka) ersatt av en länk till Månadens flash på elöversikten. Version 1.9.
  UPPDATERING 2026-11-09: oktobers faktura (spot 167,41, rörliga 4,91, påslag 2,50) fylls i Tabell 3 ur data/gissningar_data.js (facit), och "allt elpris" räknas med månadens påslag. Version 2.0.
  UPPDATERING 2026-12-05: diagram 1 visar fakturans spotpris och allt elpris även för gissade månader vars faktura har kommit (oktober),
  bredvid den frusna gissningen. Bildtextens mening om gissningarna skrivs ur datan. Version 2.2.
*/
(function () {
  'use strict';

  // UPPDATERING 2026-12-05: Version 2.1. Novembers gissning (före faktura) tillagd som egen rad i tabell 3.
  // UPPDATERING 2026-12-05: Version 2.2. Diagram 1: oktobers faktura i diagrammet, bildtexten nämner oktober och november.
  // UPPDATERING 2026-12-05: Version 2.3. Diagram 1: orange bakgrund bara för månader utan faktura; oktober ligger i det grå fältet.
  // UPPDATERING 2026-12-05: Version 2.4. Ny delningsbild (november mot oktober); bygg_og_bild_spotpris.py skriver även og-taggarna.
  // UPPDATERING 2026-12-05: Version 2.5. Rubriken januari–november; ankaret fungerar även med tillägg efter det.
  // UPPDATERING 2026-12-05: Version 2.6. Avsnittet "Oktober i korthet" borttaget; hänvisningarna flyttade till inledningen.
  // UPPDATERING 2026-12-10: Version 2.7. Novemberfakturan inlagd (Tabell 3, Diagram 1, delningsbild, källa); texten om gissningarna gäller oktober och november.
  var VERSION = '2.7';
  var VERSIONSDATUM = '2026-12-10';
  var LAGRING = 'spotpris_v1';                    // egen lagringsnyckel för Eneas pris (bara i den här webbläsaren)
  var LAGRING_JAMFORELSE = 'enea_jamforelse_v1';  // jämförelsesidans nyckel; läses (aldrig skrivs) om fältet här är tomt

  // UPPDATERING 2026-10-08: Eneas allt elpris (öre/kWh, exklusive moms) januari–juni 2026, ur Isak Cerwéns (Eneas Services AB)
  // mejl till Kent Lundgren 2026-10-07. Samma värden som ENEAS_ISAK_MEJL.ore i Eneas_Samkop_av_El/enea_jamforelse.js.
  // Visas bara när man klickar tre gånger på rubriken "Tabell 2" (se start()), och försvinner vid tre klick till.
  var ENEAS_PRIS_ORE = { '2026-01': '111,65', '2026-02': '113,62', '2026-03': '91,79', '2026-04': '69,32', '2026-05': '89,75', '2026-06': '104,15' };

  var D = window.SPOTPRIS;
  if (!D) {
    document.querySelector('main').insertAdjacentHTML('afterbegin',
      '<p class="notis"><strong>Datafilen data/spotpris_data.js kunde inte läsas.</strong> Kör berakna_spotpris.py och ladda om sidan.</p>');
    return;
  }

  var MAN = Object.keys(D.manadsnitt).sort();
  var KORT = { '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'Maj', '06': 'Jun', '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Dec' };
  var LANG = { '01': 'Januari', '02': 'Februari', '03': 'Mars', '04': 'April', '05': 'Maj', '06': 'Juni', '07': 'Juli', '08': 'Augusti', '09': 'September', '10': 'Oktober', '11': 'November', '12': 'December' };
  function kort(m) { return KORT[m.slice(5, 7)]; }
  function lang(m) { return LANG[m.slice(5, 7)]; }
  var FARGER = ['#2a7fc4', '#6c8ea4', '#2a9d8f', '#e76f51', '#8e6bbf', '#a3261b'];   // en färg per månad (inte gult)

  // ---------------------------------------------------------------------------------------------------------
  // Hjälpfunktioner: tolkning och formatering
  // ---------------------------------------------------------------------------------------------------------
  function tolka(t) {
    if (t === null || t === undefined) { return null; }
    var s = String(t).replace(/\s/g, '').replace(',', '.');
    if (s === '') { return null; }
    var n = Number(s);
    return (isFinite(n) && n >= 0 && n <= 1000) ? n : null;
  }
  function fmt(n, dec) {
    if (n === null || n === undefined || !isFinite(n)) { return '–'; }
    dec = (dec === undefined) ? 2 : dec;
    var s = Math.abs(n).toFixed(dec);
    var neg = n < 0 && Number(s) !== 0;
    var d = s.split('.');
    return (neg ? '-' : '') + d[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d[1] ? ',' + d[1] : '');
  }
  function fmtT(n, dec) {                        // med plustecken för positiva tal (skillnader)
    var t = fmt(n, dec);
    return (n > 0 && t !== '–' && Number(Math.abs(n).toFixed(dec === undefined ? 2 : dec)) !== 0) ? '+' + t : t;
  }
  function klass(n) { return (n === null || !isFinite(n) || Math.abs(n) < 0.005) ? '' : (n > 0 ? 'pos' : 'neg'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function maxAbs(lista) { var m = 0; lista.forEach(function (x) { if (x !== null && isFinite(x)) { m = Math.max(m, Math.abs(x)); } }); return m; }
  function el(id) { return document.getElementById(id); }

  // ---------------------------------------------------------------------------------------------------------
  // Tillstånd: Eneas pris (bara i den här webbläsaren)
  // ---------------------------------------------------------------------------------------------------------
  var eneas = {};          // månad -> text som den skrevs
  var hamtatFranJamforelse = false;
  var facit = {};          // UPPDATERING 2026-10-07: månad -> {spot, rorliga} (text) som fakturorna för blindprovet (tabell 3)

  function lasEneas() {
    try {
      var s = localStorage.getItem(LAGRING);
      if (s) {
        var o = JSON.parse(s);
        if (o && o.eneas && typeof o.eneas === 'object') { eneas = o.eneas; }
        if (o && o.facit && typeof o.facit === 'object') { facit = o.facit; }
      }
      // Tomma månader fylls (utan att skrivas) från jämförelsesidans inmatning, om den finns i samma webbläsare.
      var j = localStorage.getItem(LAGRING_JAMFORELSE);
      if (j) {
        var oj = JSON.parse(j);
        if (oj && oj.ore && typeof oj.ore === 'object') {
          MAN.forEach(function (m) {
            if ((eneas[m] === undefined || eneas[m] === '') && oj.ore[m]) { eneas[m] = oj.ore[m]; hamtatFranJamforelse = true; }
          });
        }
      }
    } catch (e) { /* lagring blockerad: sidan fungerar ändå */ }
  }
  function sparaEneas() {
    try { localStorage.setItem(LAGRING, JSON.stringify({ eneas: eneas, facit: facit })); } catch (e) { /* ignoreras */ }
  }
  function eneasVarde(m) { return tolka(eneas[m]); }

  // ---------------------------------------------------------------------------------------------------------
  // Förklaringens slutsats (räknas ur datan)
  // ---------------------------------------------------------------------------------------------------------
  function renderForklaring() {
    var mellan = 0;
    MAN.forEach(function (m) {
      var v = D.manadsnitt[m], lo = Math.min(v.m1_ore, v.m2_ore), hi = Math.max(v.m1_ore, v.m2_ore);
      if (v.faktura.spot_ore >= lo && v.faktura.spot_ore <= hi) { mellan += 1; }
    });
    var f1 = MAN.map(function (m) { return D.manadsnitt[m].m1_ore - D.manadsnitt[m].faktura.spot_ore; });
    var f2 = MAN.map(function (m) { return D.manadsnitt[m].m2_ore - D.manadsnitt[m].faktura.spot_ore; });
    el('forklaring-slutsats').innerHTML = 'Fakturans spotpris ligger mellan M1 och M2 i ' + mellan + ' av ' + MAN.length + ' månader. Ingen av de enkla metoderna träffar fakturan: M1 avviker med upp till ' +
      fmt(maxAbs(f1)) + ' och M2 med upp till ' + fmt(maxAbs(f2)) + ' öre/kWh. Fakturan är viktad mot den verkliga förbrukningen. Därför uppskattas förbrukningens fördelning över dygnet (M4b).';
  }

  // ---------------------------------------------------------------------------------------------------------
  // Tabell 1
  // ---------------------------------------------------------------------------------------------------------
  function td(t, k) { return '<td' + (k ? ' class="' + k + '"' : '') + '>' + t + '</td>'; }

  function renderTabell1() {
    var h = '', fm1 = [], fm2 = [], fm4 = [];
    MAN.forEach(function (m) {
      var v = D.manadsnitt[m], fak = v.faktura.spot_ore;
      var e1 = v.m1_ore - fak, e2 = v.m2_ore - fak, e4 = v.m4b.fel_ore;
      fm1.push(e1); fm2.push(e2); fm4.push(e4);
      h += '<tr>' + td(esc(lang(m))) + td(fmt(v.antal_intervall, 0)) + td(fmt(v.antal_negativa, 0)) + td(fmt(v.lagsta_ore)) + td(fmt(v.hogsta_ore)) +
           td(fmt(v.m1_ore)) + td(fmt(v.m2_ore)) + td(fmt(v.m4a.varde_ore)) + td(fmt(v.m4b.varde_ore), 'm4b') + td(fmt(fak)) +
           td(fmtT(e1), klass(e1)) + td(fmtT(e2), klass(e2)) + td(fmtT(e4), 'm4b ' + klass(e4)) + '</tr>';
    });
    document.querySelector('#tab-1 tbody').innerHTML = h;
    document.querySelector('#tab-1 tfoot').innerHTML = '<tr>' + td('Största fel') + td('') + td('') + td('') + td('') + td('') + td('') + td('') + td('') + td('') +
      td(fmt(maxAbs(fm1))) + td(fmt(maxAbs(fm2))) + td(fmt(maxAbs(fm4))) + '</tr>';
  }

  // ---------------------------------------------------------------------------------------------------------
  // Tabell 2 (inmatning av Eneas pris)
  // ---------------------------------------------------------------------------------------------------------
  function byggTabell2() {
    var h = '';
    MAN.forEach(function (m) {
      var f = D.manadsnitt[m].faktura;
      h += '<tr>' + td(esc(lang(m))) + td(fmt(f.spot_ore)) + td(fmt(f.rorliga_ore)) + td(fmt(f.paslag_ore)) + td(fmt(f.allt_elpris_ore)) +
           td(fmt(f.allt_elpris_ore - f.spot_ore)) +
           '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" id="eneas-' + m + '" data-m="' + m + '" aria-label="Eneas allt elpris öre/kWh, ' + esc(lang(m)) + '"></td>' +
           '<td id="e-spot-' + m + '"></td><td id="e-kr-' + m + '"></td></tr>';
    });
    document.querySelector('#tab-2 tbody').innerHTML = h;
    MAN.forEach(function (m) { el('eneas-' + m).value = eneas[m] || ''; });
  }

  function viktat(varde) {                       // snitt över månader vägt med kWh (huvudmätare); varde(m) kan ge null
    var s = 0, w = 0;
    MAN.forEach(function (m) { var v = varde(m); if (v !== null && v !== undefined && isFinite(v)) { var k = D.kraftringen[m].kwh_huvud; s += v * k; w += k; } });
    return w > 0 ? s / w : null;
  }

  function uppdateraTabell2() {
    var fyllda = 0;
    MAN.forEach(function (m) {
      var f = D.manadsnitt[m].faktura, e = eneasVarde(m), c1 = el('e-spot-' + m), c2 = el('e-kr-' + m);
      if (e !== null) { fyllda += 1; }
      c1.textContent = e === null ? '–' : fmtT(e - f.spot_ore);
      c1.className = e === null ? '' : klass(e - f.spot_ore);
      c2.textContent = e === null ? '–' : fmtT(e - f.allt_elpris_ore);
      c2.className = e === null ? '' : klass(e - f.allt_elpris_ore);
      var inp = el('eneas-' + m);
      var v = inp.value.trim();
      inp.classList.toggle('ogiltig', v !== '' && tolka(v) === null);
    });
    var vf = function (g) { return viktat(function (m) { return g(D.manadsnitt[m].faktura); }); };
    var eneasFyllda = function (g) { return viktat(function (m) { var e = eneasVarde(m); return e === null ? null : g(e, D.manadsnitt[m].faktura); }); };
    var ejAlla = fyllda > 0 && fyllda < MAN.length;
    document.querySelector('#tab-2 tfoot').innerHTML = '<tr>' + td('Snitt, vägt med kWh') + td(fmt(vf(function (f) { return f.spot_ore; }))) + td(fmt(vf(function (f) { return f.rorliga_ore; }))) +
      td(fmt(vf(function (f) { return f.paslag_ore; }))) + td(fmt(vf(function (f) { return f.allt_elpris_ore; }))) + td(fmt(vf(function (f) { return f.allt_elpris_ore - f.spot_ore; }))) +
      td(fyllda ? fmt(eneasFyllda(function (e) { return e; })) : '–') +
      td(fyllda ? fmtT(eneasFyllda(function (e, f) { return e - f.spot_ore; })) : '–') +
      td(fyllda ? fmtT(eneasFyllda(function (e, f) { return e - f.allt_elpris_ore; })) : '–') + '</tr>';
    var not = hamtatFranJamforelse ? 'Några fält är förifyllda från jämförelsesidans inmatning i den här webbläsaren. ' : '';
    el('tab-2-not').textContent = not + (fyllda === 0 ? 'Fyll i Eneas allt elpris för att se skillnaderna.' :
      (ejAlla ? 'Eneas snitt gäller de ' + fyllda + ' av ' + MAN.length + ' månader som är ifyllda; Kraftringens snitt gäller alla månader.' : ''));
  }

  // ---------------------------------------------------------------------------------------------------------
  // Tabell 3: förutsagt mot faktura (januari-juni anpassade, juli-september blindprov)
  // ---------------------------------------------------------------------------------------------------------
  var F = window.FORUTSAGELSE;
  var FAST = 1.70;       // fast påslag, öre/kWh (enligt fakturorna)

  function byggTabell3() {
    var sek = el('sektion-tabell3');
    if (!F) { sek.style.display = 'none'; return; }
    var h = '';
    MAN.forEach(function (m) {
      h += '<tr id="t3-' + m + '">' + td(esc(lang(m))) + '<td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
    });
    Object.keys(F.manader).sort().forEach(function (m) {
      h += '<tr id="t3-' + m + '">' + td(esc(lang(m)) + ' <span class="metod uppskattning">blindprov</span>') + td(fmt(F.manader[m].m4b_ore)) +
           td(fmt(F.manader[m].spann_min_ore) + '–' + fmt(F.manader[m].spann_max_ore)) +
           '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" data-f="spot" data-m="' + m + '" aria-label="Fakturans spotpris öre/kWh, ' + esc(lang(m)) + '"></td>' +
           '<td id="t3-fel-' + m + '">–</td>' +
           td(fmt(F.rorliga.snitt_ore) + ' <span class="liten">(' + fmt(F.rorliga.min_ore) + '–' + fmt(F.rorliga.max_ore) + ')</span>') +
           '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" data-f="rorliga" data-m="' + m + '" aria-label="Fakturans rörliga kostnader öre/kWh, ' + esc(lang(m)) + '"></td>' +
           '<td id="t3-pas-' + m + '">–</td>' +
           td(fmt(F.manader[m].m4b_ore + F.rorliga.snitt_ore + FAST)) +
           '<td id="t3-allt-' + m + '">–</td><td id="t3-feliallt-' + m + '">–</td></tr>';
    });
    // UPPDATERING 2026-11-06: gissningar för månader efter blindprovet (oktober 2026 och senare), ur data/gissningar_data.js.
    // De får egna rader men ingår inte i blindprovets analys (tabell 4, 5, 6 och 11), som gäller juli–september.
    var G = window.GISSNINGAR;
    if (G) {
      Object.keys(G.manader).sort().forEach(function (m) {
        var g = G.manader[m];
        h += '<tr id="t3-' + m + '">' + td(esc(lang(m)) + ' <span class="metod uppskattning">gissning före faktura</span>') + td(fmt(g.ver1.spot_ore)) +
             td(fmt(g.ver1.spann_min_ore) + '–' + fmt(g.ver1.spann_max_ore)) +
             '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" data-f="spot" data-m="' + m + '" aria-label="Fakturans spotpris öre/kWh, ' + esc(lang(m)) + '"></td>' +
             '<td id="t3-fel-' + m + '">–</td>' +
             td(fmt(g.rorliga.snitt_ore) + ' <span class="liten">(' + fmt(g.rorliga.min_ore) + '–' + fmt(g.rorliga.max_ore) + ')</span>') +
             '<td><input type="text" inputmode="decimal" autocomplete="off" class="gul" data-f="rorliga" data-m="' + m + '" aria-label="Fakturans rörliga kostnader öre/kWh, ' + esc(lang(m)) + '"></td>' +
             '<td id="t3-pas-' + m + '">–</td>' +
             td(fmt(g.ver1.allt_elpris_ore)) +
             '<td id="t3-allt-' + m + '">–</td><td id="t3-feliallt-' + m + '">–</td></tr>';
      });
    }
    document.querySelector('#tab-3 tbody').innerHTML = h;
    if (G) {
      Object.keys(G.manader).forEach(function (m) {
        var f = facit[m] || {}, gf = G.manader[m].facit || {};
        // UPPDATERING 2026-11-09: inmatat värde går före; annars fakturans värde ur data/gissningar_data.js (facit, från data/utfall_ÅÅÅÅ-MM.json)
        var std = { spot: gf.spot_ore, rorliga: gf.rorliga_ore };
        Array.prototype.forEach.call(document.querySelectorAll('#t3-' + m + ' input'), function (i) {
          var k = i.getAttribute('data-f');
          i.value = f[k] || (std[k] !== undefined ? String(std[k]).replace('.', ',') : '');
        });
      });
    }
    // UPPDATERING 2026-11-06: förklaring vid pekning på "Fakturans rörliga kostnader" (vad posten brukar vara, ur fakturorna).
    (function () {
      var th = document.querySelectorAll('#tab-3 thead th')[6];
      if (!th) { return; }
      var jj = MAN.map(function (m) { return { r: D.kraftringen[m].rorliga_ore, k: D.kraftringen[m].kwh_huvud }; });
      function stat(l) {
        var s = 0, w = 0, mn = Infinity, mx = -Infinity;
        l.forEach(function (x) { s += x.r * x.k; w += x.k; mn = Math.min(mn, x.r); mx = Math.max(mx, x.r); });
        return { snitt: s / w, min: mn, max: mx, enkel: l.reduce(function (t, x) { return t + x.r; }, 0) / l.length };
      }
      var a = stat(jj);
      var tx = 'Raden "Rörliga kostnader" på Kraftringens faktura, öre/kWh utan moms. Den ligger ovanpå spotpriset, som också är rörligt. Fakturan anger inte vad posten innehåller.\n' +
        'Januari–juni 2026: ' + fmt(a.min) + '–' + fmt(a.max) + '. Snittet är ' + fmt(a.snitt) + ' öre/kWh när varje månad väger efter sin förbrukning (enkelt medel av de sex värdena: ' + fmt(a.enkel) + ').\n' +
        'Lägger man till det fasta påslaget på ' + fmt(FAST) + ' blir det totala påslaget över spotpriset ' + fmt(a.snitt + FAST) + ' öre/kWh i snitt. Det är alltså summan av de två och inte de rörliga kostnaderna ensamma.';
      th.innerHTML = 'Fakturans<br><abbr class="ord" tabindex="0" data-forklaring="' + esc(tx) + '">rörliga kostnader</abbr><br>över spot';
      // Kolumnen intill: totalt påslag över spotpris (rörliga + fast), med januari–juni-snittet i en summarad (UPPDATERING 2026-11-06)
      var th7 = document.querySelectorAll('#tab-3 thead th')[7];
      if (th7) {
        var tx7 = 'Totalt påslag över spotpriset: fakturans rörliga kostnader plus det fasta påslaget på ' + fmt(FAST) + ' öre/kWh. Det är allt som Kraftringen tar betalt per kWh utöver spotpriset, utan moms.\n' +
          'Januari–juni 2026: i snitt ' + fmt(a.snitt + FAST) + ' öre/kWh (viktat med förbrukningen), se summaraden.';
        th7.innerHTML = 'Fakturans <abbr class="ord" tabindex="0" data-forklaring="' + esc(tx7) + '">totala påslag</abbr><br>över spot';
      }
      var tfoot = document.querySelector('#tab-3 tfoot');
      if (tfoot) {
        tfoot.innerHTML = '<tr>' + td('Snitt januari–juni, viktat med kWh') + td('') + td('') + td('') + td('') + td('') + td(fmt(a.snitt)) + td(fmt(a.snitt + FAST)) + td('') + td('') + td('') + '</tr>';
      }
    })();
    // Januari-juni: värdena finns redan (modellen anpassades på dem), inga inmatningsfält
    MAN.forEach(function (m) {
      var v = D.manadsnitt[m], c = el('t3-' + m).children, f = v.faktura;
      c[1].textContent = fmt(v.m4b.varde_ore);
      c[2].textContent = 'anpassad';
      c[3].textContent = fmt(f.spot_ore);
      c[4].textContent = fmtT(v.m4b.fel_ore); c[4].className = klass(v.m4b.fel_ore);
      c[5].textContent = '–';
      c[6].textContent = fmt(f.rorliga_ore);
      c[7].textContent = fmt(f.rorliga_ore + FAST);          // UPPDATERING 2026-11-06: totalt påslag över spotpris (rörliga + fast)
      c[8].textContent = fmt(v.m4b.varde_ore + f.rorliga_ore + FAST);
      c[9].textContent = fmt(f.allt_elpris_ore);
      var fa = v.m4b.varde_ore + f.rorliga_ore + FAST - f.allt_elpris_ore;
      c[10].textContent = fmtT(fa); c[10].className = klass(fa);
    });
    Object.keys(F.manader).forEach(function (m) {
      var f = facit[m] || {}, ff = (F.facit || {})[m] || {};
      // Inmatat värde går före; annars fakturans värde ur data/facit_jul_sep.json (UPPDATERING 2026-10-07)
      var standard = { spot: ff.spot_ore, rorliga: ff.rorliga_ore };
      Array.prototype.forEach.call(document.querySelectorAll('#t3-' + m + ' input'), function (i) {
        var k = i.getAttribute('data-f');
        i.value = f[k] || (standard[k] !== undefined ? String(standard[k]).replace('.', ',') : '');
      });
    });
    uppdateraTabell3();
  }

  function uppdateraTabell3() {
    if (!F) { return; }
    var kompletta = 0, stor = 0;
    Object.keys(F.manader).forEach(function (m) {
      var spot = tolka(document.querySelector('#t3-' + m + ' input[data-f="spot"]').value), rl = tolka(document.querySelector('#t3-' + m + ' input[data-f="rorliga"]').value), p = F.manader[m].m4b_ore;
      var cf = el('t3-fel-' + m), ca = el('t3-allt-' + m), cfa = el('t3-feliallt-' + m);
      el('t3-pas-' + m).textContent = rl === null ? '–' : fmt(rl + FAST);      // UPPDATERING 2026-11-06
      cf.textContent = spot === null ? '–' : fmtT(p - spot); cf.className = spot === null ? '' : klass(p - spot);
      if (spot !== null) { kompletta += 1; stor = Math.max(stor, Math.abs(p - spot)); }
      if (spot !== null && rl !== null) {
        var allt = spot + rl + FAST, fa = p + F.rorliga.snitt_ore + FAST - allt;
        ca.textContent = fmt(allt); cfa.textContent = fmtT(fa); cfa.className = klass(fa);
      } else { ca.textContent = '–'; cfa.textContent = '–'; cfa.className = ''; }
      Array.prototype.forEach.call(document.querySelectorAll('#t3-' + m + ' input'), function (i) { i.classList.toggle('ogiltig', i.value.trim() !== '' && tolka(i.value) === null); });
    });
    var grans = D.m4b.primar.kriterier.leave_one_out.grans;
    el('tab-3-not').textContent = 'Förutsägelserna gjordes innan fakturorna lästes in (' + F.metadata.gjord + '). Spannet kommer av osäkerheten i uppdelningen mellan bastu och varmvatten och av de alternativa antagandena. ' +
      'Rörliga kostnader förutsägs inte av någon modell: de är det vägda snittet av januari–juni (' + fmt(F.rorliga.snitt_ore) + ', spann ' + fmt(F.rorliga.min_ore) + '–' + fmt(F.rorliga.max_ore) + '). ' +
      'Sommarens öppettider är antagna lika som januari–juni och är inte kontrollerade. ' +
      (kompletta === 0 ? 'Fyll i fakturans spotpris för att se felen. Gräns att jämföra med: ' + fmt(grans, 1) + ' öre/kWh (leave-one-out).' :
        'Största fel i spotpriset hittills: ' + fmt(stor) + ' öre/kWh (gräns ' + fmt(grans, 1) + ').');
    uppdateraGissningar();     // UPPDATERING 2026-11-06: rader för oktober 2026 och senare i tabell 3
    renderBlindprov();
    renderTabell11();          // UPPDATERING 2026-10-08: tabell 11 visar blindprovets fel för juli–september
  }

  // UPPDATERING 2026-11-06: felen för gissningarna efter blindprovet (ver. 1 i tabellen, ver. 2 i texten under tabellen).
  function uppdateraGissningar() {
    var G = window.GISSNINGAR, notis = el('tab-3-gissning-not');
    if (!G) { return; }
    var text = [];
    Object.keys(G.manader).sort().forEach(function (m) {
      var g = G.manader[m], p = g.ver1.spot_ore;
      var pas = (g.facit && g.facit.paslag_ore !== undefined) ? g.facit.paslag_ore : FAST;      // UPPDATERING 2026-11-09: månadens fasta påslag ur fakturan (oktober 2,50), annars 1,70
      var spot = tolka(document.querySelector('#t3-' + m + ' input[data-f="spot"]').value), rl = tolka(document.querySelector('#t3-' + m + ' input[data-f="rorliga"]').value);
      var cf = el('t3-fel-' + m), ca = el('t3-allt-' + m), cfa = el('t3-feliallt-' + m);
      el('t3-pas-' + m).textContent = rl === null ? '–' : fmt(rl + pas);      // UPPDATERING 2026-11-06 (påslaget per månad från 2026-11-09)
      cf.textContent = spot === null ? '–' : fmtT(p - spot); cf.className = spot === null ? '' : klass(p - spot);
      if (spot !== null && rl !== null) {
        var allt = spot + rl + pas, fa = g.ver1.allt_elpris_ore - allt;
        ca.textContent = fmt(allt); cfa.textContent = fmtT(fa); cfa.className = klass(fa);
      } else { ca.textContent = '–'; cfa.textContent = '–'; cfa.className = ''; }
      Array.prototype.forEach.call(document.querySelectorAll('#t3-' + m + ' input'), function (i) { i.classList.toggle('ogiltig', i.value.trim() !== '' && tolka(i.value) === null); });
      var gjord = g.gjord.replace('T', ' kl ');
      text.push(esc(lang(m)) + ': gissningen gjordes ' + gjord + ', innan fakturan lästes, och är frusen. Raden visar M4b ver. 1 (referensen). M4b ver. 2 gissade spotpriset till ' +
        fmt(g.ver2.spot_ore) + ' (' + fmt(g.ver2.spann_min_ore) + '–' + fmt(g.ver2.spann_max_ore) + ') och fakturan till ' + Math.round(g.ver2.faktura_kr).toLocaleString('sv-SE') +
        ' kr inklusive moms, ver. 1 till ' + Math.round(g.ver1.faktura_kr).toLocaleString('sv-SE') + ' kr. Det enkla medlet av alla kvartar (M1) är ' + fmt(g.m1_ore) + ' och medlet för kl. 06–22 (M2) ' + fmt(g.m2_ore) +
        '. Påslag, skatt och fast nätavgift antogs oförändrade, men elhandelsavtalet gällde bara till och med 2026-09-30: ett fel kan därför bero på nya villkor och inte på modellen.' +
        ((g.facit && g.facit.paslag_ore !== undefined && g.facit.paslag_ore !== FAST) ? ' Fakturans fasta påslag blev ' + fmt(g.facit.paslag_ore) + ' öre/kWh (antaget ' + fmt(FAST) + '), och en ny månadsavgift tillkom på fakturan.' : ''));
    });
    if (notis) { notis.innerHTML = text.join('<br>'); }
  }

  // ---------------------------------------------------------------------------------------------------------
  // Analys av blindprovet (UPPDATERING 2026-10-07)
  // ---------------------------------------------------------------------------------------------------------
  function rmsAv(l) { return l.length ? Math.sqrt(l.reduce(function (a, x) { return a + x * x; }, 0) / l.length) : null; }
  function tecken(x) { return x > 0 ? '+' : (x < 0 ? '−' : '0'); }
  function lag1(l) {                              // korrelation mellan varje fel och nästa månads fel (autokorrelation, fördröjning 1)
    if (l.length < 4) { return null; }
    var a = l.slice(0, -1), b = l.slice(1), ma = a.reduce(function (s, x) { return s + x; }, 0) / a.length, mb = b.reduce(function (s, x) { return s + x; }, 0) / b.length, sab = 0, saa = 0, sbb = 0;
    for (var i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); }
    return (saa > 0 && sbb > 0) ? sab / Math.sqrt(saa * sbb) : null;
  }

  function renderBlindprov() {
    if (!F) { return; }
    var rader = [], h = '';
    Object.keys(F.manader).sort().forEach(function (m) {
      var spot = tolka(document.querySelector('#t3-' + m + ' input[data-f="spot"]').value), d = F.manader[m];
      if (spot === null) { return; }
      var r = { m: m, spot: spot, m1: d.m1_ore, m2: d.m2_ore, m4: d.m4b_ore, i: spot >= d.spann_min_ore && spot <= d.spann_max_ore };
      rader.push(r);
      h += '<tr>' + td(esc(lang(m))) + td(fmt(spot)) + td(fmt(r.m1)) + td(fmt(r.m2)) + td(fmt(r.m4), 'm4b') + td(fmtT(r.m1 - spot), klass(r.m1 - spot)) + td(fmtT(r.m2 - spot), klass(r.m2 - spot)) +
           td(fmtT(r.m4 - spot), 'm4b ' + klass(r.m4 - spot)) + td(r.i ? 'ja' : 'nej') + '</tr>';
    });
    document.querySelector('#tab-blind tbody').innerHTML = h;
    var e = function (g) { return rader.map(g); };
    document.querySelector('#tab-blind tfoot').innerHTML = rader.length ?
      '<tr>' + td('RMS') + td('') + td('') + td('') + td('') + td(fmt(rmsAv(e(function (r) { return r.m1 - r.spot; })))) + td(fmt(rmsAv(e(function (r) { return r.m2 - r.spot; })))) +
      td(fmt(rmsAv(e(function (r) { return r.m4 - r.spot; })))) + td('') + '</tr>' : '';

    // Felets tecken i tur och ordning: januari-juni (anpassningen) och sedan blindprovet
    var felFit = MAN.map(function (m) { return D.manadsnitt[m].m4b.fel_ore; });
    var fel = felFit.concat(e(function (r) { return r.m4 - r.spot; }));
    var namn = MAN.map(kort).concat(e(function (r) { return kort(r.m); }));
    var rf = lag1(fel), rmsFit = rmsAv(felFit);
    var m2fel = MAN.map(function (m) { return D.manadsnitt[m].m2_ore - D.manadsnitt[m].faktura.spot_ore; });
    var m1fel = MAN.map(function (m) { return D.manadsnitt[m].m1_ore - D.manadsnitt[m].faktura.spot_ore; });
    var grans = D.m4b.primar.kriterier.leave_one_out.grans;
    var s = '';
    if (!rader.length) {
      s = '<p>Fyll i fakturans spotpris i tabell 3 för att se hur blindprovet gick.</p>';
    } else {
      var rm4 = rmsAv(e(function (r) { return r.m4 - r.spot; })), rm2 = rmsAv(e(function (r) { return r.m2 - r.spot; })), rm1 = rmsAv(e(function (r) { return r.m1 - r.spot; }));
      var utanfor = rader.filter(function (r) { return !r.i; }).length;
      var inom = rader.filter(function (r) { return Math.abs(r.m4 - r.spot) <= grans; }).length;
      s = '<div class="notis"><p><strong>Blindprovet (' + rader.length + ' månader): RMS-fel M4b ' + fmt(rm4) + ', M2 ' + fmt(rm2) + ' och M1 ' + fmt(rm1) + ' öre/kWh.</strong> På januari–juni, där M4b anpassades, var RMS-felet ' + fmt(rmsFit) +
          ' för M4b, ' + fmt(rmsAv(m2fel)) + ' för M2 och ' + fmt(rmsAv(m1fel)) + ' för M1. M4b blev alltså sämre utanför anpassningen, och ' + inom + ' av ' + rader.length + ' månader låg inom leave-one-out-gränsen ' + fmt(grans, 1) + ' öre/kWh. ' +
          'Spannet för M4b täckte inte utfallet i ' + utanfor + ' av ' + rader.length + ' månader, så det var för smalt.</p>' +
          '<p>Med så få månader säger siffrorna lite. M2 hade fel på upp till ' + fmt(maxAbs(m2fel)) + ' öre/kWh på januari–juni men träffade bäst i blindprovet, så ett bra utfall under en enstaka månad bevisar inte att en metod är bättre.</p></div>';
      s += '<h3>Går felet växelvis plus och minus?</h3><p>Felets tecken i tur och ordning (M4b): ' + namn.map(function (n, i) { return n + ' ' + tecken(fel[i]); }).join(', ') + '. ' +
           (rf === null ? '' : 'Samband mellan ett fel och nästa månads fel (autokorrelation, fördröjning 1): ' + fmt(rf) + '. Med ' + (fel.length - 1) + ' par krävs ett värde utanför cirka ±0,75 för att skiljas från slumpen (5 %-nivå, standardtabell för korrelation). ' +
           (Math.abs(rf) < 0.75 ? 'Det är inte uppnått, så det går inte att säga att felen växlar systematiskt. ' + (Math.abs(rf) > 0.6 ? 'Värdet ligger dock nära gränsen och talar för att det kan finnas ett växlande mönster, främst i de senaste månaderna. ' : '') : 'Det är uppnått. ') +
           'Med så få månader går det inte att avgöra om det är ett mönster eller slump. ') + 'Att mätarna för bastu och varmvatten lästes av på olika dagar förklarar inte växlingen (se <a href="#Avlasning">avläsningstidpunkten</a>).</p>';
      var mek = rader.map(function (r) {
        return lang(r.m) + ': dagtidspriset (M2) ligger ' + fmt(Math.abs(r.m2 - r.m1), 1) + ' öre ' + (r.m2 < r.m1 ? 'under' : 'över') + ' dygnssnittet (M1), fakturan ' + fmt(Math.abs(r.spot - r.m1), 1) + ' öre ' + (r.spot < r.m1 ? 'under' : 'över') +
               ' och M4b ' + fmt(Math.abs(r.m4 - r.m1), 1) + ' öre ' + (r.m4 < r.m1 ? 'under' : 'över') + '.';
      });
      s += '<h3>En möjlig gemensam orsak: M4b följer prisformen för svagt</h3><p>' + mek.join(' ') + ' ' +
           'Fakturan rör sig alltså åt samma håll som dagtidspriset, men mer än M4b. Därför blir felet positivt när dagtid är billigare än dygnet och negativt när dagtid är dyrare: tecknet följer månadens prisform (dagtid mot dygn) och inte kalendern. ' +
           'Förbrukningen verkar i sommarmånaderna ligga mer på dagtid än modellen antar. Det är en tolkning av två månader och inget bevis.</p>';
    }
    document.getElementById('blindprov-sammanfattning').innerHTML = s;

    // Förutsägelse inför september, nedskriven innan fakturan; blir ett test när september fylls i
    var sep = F.manader['2026-09'], inpSep = document.querySelector('#t3-2026-09 input[data-f="spot"]'), spotSep = inpSep ? tolka(inpSep.value) : null;
    var hyp = '';
    if (sep) {
      hyp = '<h3>Förutsägelse inför september (nedskriven 2026-10-07, före fakturan)</h3><p>September: M4b ' + fmt(sep.m4b_ore) + ', M2 ' + fmt(sep.m2_ore) + ', M1 ' + fmt(sep.m1_ore) + ' öre/kWh. ' +
        'Om tolkningen ovan stämmer hamnar fakturans spotpris <strong>över M4b</strong>, närmare M2 (fel för M4b negativt). Är det slump blir tecknet ungefär lika ofta positivt som negativt. Ett utfall säger lite, men testet är nedskrivet innan svaret.</p>';
      if (spotSep !== null) {
        hyp += '<p><strong>Utfall:</strong> fakturans spotpris ' + fmt(spotSep) + ', fel för M4b ' + fmtT(sep.m4b_ore - spotSep) + ', fel för M2 ' + fmtT(sep.m2_ore - spotSep) + '. ' +
               (spotSep > sep.m4b_ore ? 'Utfallet hamnade över M4b, som förutsagt.' : 'Utfallet hamnade inte över M4b, så tolkningen fick inget stöd.') + '</p>';
      }
    }
    document.getElementById('blindprov-analys').innerHTML = hyp;

    // Vilken baslast hade passat varje månad (efterhandsanalys ur data/forutsagelse_data.js)
    var av = F.analys_v || [], t = '';
    var ejNar = av.filter(function (a) { return Math.abs(a.kvarstaende_fel_ore) >= 0.05; }).map(function (a) { return lang(a.manad).toLowerCase(); });   // UPPDATERING 2026-10-08
    av.forEach(function (a) {
      t += '<tr>' + td(esc(lang(a.manad))) + td(fmt(a.V_vald_kw, 0)) + td(fmtT(a.fel_vid_vald_V_ore), klass(a.fel_vid_vald_V_ore)) + td(fmt(a.V_bast_kw, 1)) +
           td(Math.abs(a.kvarstaende_fel_ore) < 0.05 ? '0,00' : fmtT(a.kvarstaende_fel_ore)) + '</tr>';
    });
    document.querySelector('#tab-v tbody').innerHTML = t;
    forklara(document.querySelector('main'));
    el('tab-v-not').textContent = av.length ?'Efterhandsanalys, inte en ny anpassning: vilken jämn baslast V (ventilation och värme) som hade gett bästa träff i varje månad med övriga antaganden oförändrade. ' +
      'Det bästa V hoppar mellan månaderna och följer inte årstiden, så en lägre baslast på sommaren förklarar inte felen. ' +
      // UPPDATERING 2026-10-08: månaderna där inte ens bästa V träffar räknas ur datan (augusti och september), i stället för att nämna bara augusti.
      (ejNar.length ? 'I ' + ejNar.join(' och ') + ' går det inte att nå fakturan ens med största möjliga V, eftersom restens energi då tar slut. ' : '') +
      'Uppdelningen av bad i bastu och varmvatten för juli–september är antagen (23 % varmvatten).' : '';
  }

  // ---------------------------------------------------------------------------------------------------------
  // Diagram (SVG, egen kod)
  // ---------------------------------------------------------------------------------------------------------
  function niceMax(v) { var s = v <= 100 ? 20 : 50; return Math.ceil(v / s) * s; }

  /* Linjediagram. serier: [{namn, varden:[...], farg, streck, tjocklek}], etiketter: x-etiketter (en per värde). */
  /* UPPDATERING 2026-10-07: valfri opt = {tips:true, skugga:{fran:index, text}}.
     tips: värdet visas när man pekar på en punkt, och alla värden för månaden när man pekar i månadens kolumn.
     skugga: markerar månader från index `fran` (t.ex. blindprovet, utanför den anpassningsperiod som används i första hand). */
  function linjediagram(etiketter, serier, ymin, ymax, ytitel, opt) {
    opt = opt || {};
    var W = 900, H = 340, L = 56, R = 16, T = 16, B = 40, pw = W - L - R, ph = H - T - B, n = etiketter.length;
    var o = ['<svg class="diagram" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ytitel) + '">'];
    // UPPDATERING 2026-11-06: opt.inset flyttar första och sista punkten en halv kolumn från kanten, så att sista etiketten inte klipps och sista skuggade månaden får plats.
    var ins = opt.inset && n > 1 ? pw / (2 * n) : 0, stepX = n > 1 ? (pw - 2 * ins) / (n - 1) : 0;
    var X = function (i) { return L + (n === 1 ? pw / 2 : ins + i * stepX); };
    var Y = function (v) { return T + ph - (v - ymin) / (ymax - ymin) * ph; };
    var steg = (ymax - ymin) / 5;
    if (opt.skugga) {                              // grå bakgrund och streckad gräns för månader utanför anpassningsperioden
      var halv = stepX / 2, x0 = X(opt.skugga.fran) - halv;
      o.push('<rect x="' + x0.toFixed(1) + '" y="' + T + '" width="' + (W - R - x0).toFixed(1) + '" height="' + ph + '" fill="#eceff1"/>' +
             '<line x1="' + x0.toFixed(1) + '" y1="' + T + '" x2="' + x0.toFixed(1) + '" y2="' + (T + ph) + '" stroke="#5a6868" stroke-dasharray="4 3"/>' +
             '<text x="' + (x0 + 6).toFixed(1) + '" y="' + (T + 14) + '" font-size="11" fill="#5a6868">' + esc(opt.skugga.text) + '</text>');
    }
    if (opt.skugga2) {                             // UPPDATERING 2026-11-06: egen skuggning för gissningar före faktura (oktober), ljusorange så att den skiljs från blindprovet
      var halv2 = stepX / 2, x2 = X(opt.skugga2.fran) - halv2;
      o.push('<rect x="' + x2.toFixed(1) + '" y="' + T + '" width="' + (W - R - x2).toFixed(1) + '" height="' + ph + '" fill="#fdf1e7"/>' +
             '<line x1="' + x2.toFixed(1) + '" y1="' + T + '" x2="' + x2.toFixed(1) + '" y2="' + (T + ph) + '" stroke="#d9822b" stroke-dasharray="4 3"/>' +
             '<text x="' + (x2 + 6).toFixed(1) + '" y="' + (T + 14) + '" font-size="11" fill="#a35a12">' + esc(opt.skugga2.text) + '</text>');
    }
    for (var k = 0; k <= 5; k++) {
      var v = ymin + k * steg, y = Y(v);
      o.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" stroke="#e3e8e7"/><text x="' + (L - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="12" fill="#5a6868">' + fmt(v, 0) + '</text>');
    }
    etiketter.forEach(function (e, i) { o.push('<text x="' + X(i).toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="12" fill="#5a6868">' + esc(e) + '</text>'); });
    o.push('<text x="12" y="' + (T + ph / 2) + '" transform="rotate(-90 12 ' + (T + ph / 2) + ')" text-anchor="middle" font-size="12" fill="#5a6868">' + esc(ytitel) + '</text>');
    serier.forEach(function (s) {
      var pts = [];
      s.varden.forEach(function (val, i) { if (val !== null && isFinite(val)) { pts.push([X(i), Y(val)]); } });
      if (pts.length > 1) {
        o.push('<polyline fill="none" stroke="' + s.farg + '" stroke-width="' + (s.tjocklek || 2) + '"' + (s.streck ? ' stroke-dasharray="' + s.streck + '"' : '') +
               ' points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>');
      }
      if (s.punkter !== false) { pts.forEach(function (p) { o.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="' + s.farg + '"/>'); }); }
    });
    if (opt.tips) {
      // Kolumn per månad: alla värden. Ritas före punkterna så att en punkt går först när man pekar rakt på den.
      var kol = n > 1 ? stepX : pw;
      etiketter.forEach(function (e, i) {
        var rader = [e];
        serier.forEach(function (s) { if (s.varden[i] !== null && s.varden[i] !== undefined && isFinite(s.varden[i])) { rader.push(s.namn + ': ' + fmt(s.varden[i]) + ' öre/kWh'); } });
        o.push('<rect class="ord" x="' + (X(i) - kol / 2).toFixed(1) + '" y="' + T + '" width="' + kol.toFixed(1) + '" height="' + ph + '" fill="transparent" data-forklaring="' + esc(rader.join('\n')) + '"/>');
      });
      serier.forEach(function (s) {
        s.varden.forEach(function (val, i) {
          if (val !== null && val !== undefined && isFinite(val)) {
            o.push('<circle class="ord" cx="' + X(i).toFixed(1) + '" cy="' + Y(val).toFixed(1) + '" r="7" fill="transparent" data-forklaring="' + esc(etiketter[i] + '\n' + s.namn + ': ' + fmt(val) + ' öre/kWh') + '"/>');
          }
        });
      });
    }
    o.push('<rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="none" stroke="#9aa6a5" pointer-events="none"/></svg>');
    return o.join('');
  }
  function teckenforklaring(poster) {
    return poster.map(function (p) { return '<span style="--c:' + p[1] + '">' + esc(p[0]) + '</span>'; }).join('');
  }

  // Blindprovsmånader (juli, augusti, ...) med fakturans spotpris ifyllt i tabell 3 (UPPDATERING 2026-10-07)
  function blindManader() {
    var ut = [];
    if (!F) { return ut; }
    Object.keys(F.manader).sort().forEach(function (m) {
      var inp = document.querySelector('#t3-' + m + ' input[data-f="spot"]'), rl = document.querySelector('#t3-' + m + ' input[data-f="rorliga"]');
      var spot = inp ? tolka(inp.value) : null, rorl = rl ? tolka(rl.value) : null;
      if (spot !== null) { ut.push({ m: m, d: F.manader[m], spot: spot, allt: rorl !== null ? spot + rorl + FAST : null }); }
    });
    return ut;
  }

  function renderDiagramManad() {
    // Blindprovsmånaderna ritas på grå bakgrund, utanför de sex månader (januari-juni) som antagandena anpassades på.
    // M1, M2 och M4b gäller bara spotpriset; "allt elpris" är spotpris + rörliga kostnader + fast påslag.
    var blind = blindManader();
    // UPPDATERING 2026-11-06: månader med gissning före faktura (oktober 2026 och senare), ur data/gissningar_data.js. M1 och M2 är
    // verkliga medelvärden av månadens spotpriser och ritas i sina vanliga serier. M4b och allt elpris är förutsägelser och ritas som egna streckade serier.
    var G = window.GISSNINGAR, gm = G ? Object.keys(G.manader).sort() : [], gg = gm.map(function (m) { return G.manader[m]; });
    var tom = function () { return gg.map(function () { return null; }); };
    var M = function (g, gb, gny) { return MAN.map(function (m) { return g(D.manadsnitt[m]); }).concat(blind.map(gb)).concat(gny ? gg.map(gny) : tom()); };
    // UPPDATERING 2026-12-05: fakturans värden för gissade månader. Läses ur de gula fälten i tabell 3 (inmatat värde, annars
    // facit ur data/gissningar_data.js), på samma sätt som för blindprovet. Saknas faktura blir värdet null (ingen punkt).
    var utfall = gm.map(function (m, k) {
      var inp = document.querySelector('#t3-' + m + ' input[data-f="spot"]'), rl = document.querySelector('#t3-' + m + ' input[data-f="rorliga"]');
      var spot = inp ? tolka(inp.value) : null, rorl = rl ? tolka(rl.value) : null, fc = gg[k].facit || {};
      var pas = fc.paslag_ore !== undefined ? fc.paslag_ore : FAST;      // månadens fasta påslag ur fakturan (oktober 2,50)
      return { m: m, spot: spot, allt: spot !== null && rorl !== null ? spot + rorl + pas : null };
    });
    var serier = [
      { namn: 'M1 spotpris, dygnet runt', varden: M(function (v) { return v.m1_ore; }, function (b) { return b.d.m1_ore; }, function (x) { return x.m1_ore; }), farg: '#6c8ea4', streck: '5 4' },
      { namn: 'M2 spotpris, kl. 06–22', varden: M(function (v) { return v.m2_ore; }, function (b) { return b.d.m2_ore; }, function (x) { return x.m2_ore; }), farg: '#8e6bbf', streck: '5 4' },
      { namn: 'M4b spotpris, uppskattad', varden: M(function (v) { return v.m4b.varde_ore; }, function (b) { return b.d.m4b_ore; }), farg: '#e76f51' },
      { namn: 'Fakturans spotpris', varden: M(function (v) { return v.faktura.spot_ore; }, function (b) { return b.spot; }, function (x, k) { return utfall[k].spot; }), farg: '#1c2a2a', tjocklek: 3 },
      { namn: 'Kraftringens allt elpris (spot + rörliga + påslag)', varden: M(function (v) { return v.faktura.allt_elpris_ore; }, function (b) { return b.allt; }, function (x, k) { return utfall[k].allt; }), farg: '#2a9d8f' }
    ];
    var antalFore = MAN.length + blind.length;
    if (gg.length && antalFore > 0) {
      // Förutsägelserna börjar i sista faktura-månaden så att den streckade linjen hakar i de heldragna.
      var prog = function (basserie, gny) {
        var v = serier[basserie].varden.map(function () { return null; });
        v[antalFore - 1] = serier[basserie].varden[antalFore - 1];
        gg.forEach(function (x, k) { v[antalFore + k] = gny(x); });
        return v;
      };
      serier.push({ namn: 'M4b spotpris, förutsagd (före faktura)', varden: prog(2, function (x) { return x.ver1.spot_ore; }), farg: '#e76f51', streck: '3 3', tjocklek: 2.5 });
      serier.push({ namn: 'Kraftringens allt elpris, förutsagt (före faktura)', varden: prog(4, function (x) { return x.ver1.allt_elpris_ore; }), farg: '#2a9d8f', streck: '3 3', tjocklek: 3 });
    }
    var harEneas = MAN.some(function (m) { return eneasVarde(m) !== null; });
    if (harEneas) { serier.push({ namn: 'Eneas allt elpris', varden: MAN.map(function (m) { return eneasVarde(m); }).concat(blind.map(function () { return null; })).concat(tom()), farg: '#2a7fc4', tjocklek: 2.5 }); }
    var alla = [];
    serier.forEach(function (s) { s.varden.forEach(function (v) { if (v !== null) { alla.push(v); } }); });
    var opt = { tips: true, inset: gg.length > 0 };
    if (blind.length) { opt.skugga = { fran: MAN.length, text: 'Förutsagt i förväg, faktura finns' }; }
    var forstaUtan = utfall.map(function (u) { return u.spot === null; }).indexOf(true);   // första gissade månaden utan faktura
    if (forstaUtan >= 0) { opt.skugga2 = { fran: antalFore + forstaUtan, text: 'Bara gissning' }; }
    // UPPDATERING 2026-12-05: bildtextens mening om gissade månader, uppdelad på om fakturan har kommit eller inte.
    var namnen = function (lista) { return lista.map(function (u) { return lang(u.m).toLowerCase(); }).join(' och '); };
    var storst = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var harFaktura = utfall.filter(function (u) { return u.spot !== null; }), vantar = utfall.filter(function (u) { return u.spot === null; });
    var txt = '';
    if (gg.length) {
      txt = storst(namnen(utfall)) + ' gissades före fakturan: de streckade linjerna märkta ”förutsagd” och ”förutsagt” är gissningarna för spotpriset (M4b ver. 1) och för Kraftringens allt elpris. M1 och M2 är verkliga medelvärden av månadens spotpriser.';
      if (harFaktura.length) { txt += ' Fakturan för ' + namnen(harFaktura) + ' har kommit, och dess värden visas med heldragna linjer.'; }
      if (vantar.length) { txt += ' Fakturan för ' + namnen(vantar) + ' har inte kommit, så där finns bara gissningen (orange bakgrund).'; }
    }
    el('diag1-gissning').textContent = txt;
    el('diagram-manad').innerHTML = linjediagram(MAN.map(lang).concat(blind.map(function (b) { return lang(b.m); })).concat(gm.map(lang)), serier, 0, niceMax(Math.max.apply(null, alla)), 'öre/kWh', opt);
    el('tf-manad').innerHTML = teckenforklaring(serier.map(function (s) { return [s.namn, s.farg]; }));
  }

  var FARGER_TIMME = ['#2a7fc4', '#6c8ea4', '#2a9d8f', '#e76f51', '#8e6bbf', '#a3261b', '#c77d0a', '#3f7d20', '#d6336c'];   // en färg per månad (inte gult). UPPDATERING 2026-10-08: nio färger så att september inte får samma färg som januari

  function renderDiagramTimme() {
    var h = [];
    for (var i = 0; i < 24; i++) { h.push(('0' + i).slice(-2)); }
    // UPPDATERING 2026-10-08: Diagram 2 visar verkliga spotpriser per klockslag, inte modellens gissning. Juli–september ritas därför
    // som vanliga månader (heldragna linjer, ingen "blindprov"-märkning) och alltid, oberoende av om fakturans spotpris är ifyllt i tabell 3.
    var fler = F ? Object.keys(F.manader).sort().filter(function (m) { return F.manader[m].timprofil_ore; }) : [];   // hoppar över om en gammal cachad datafil saknar timprofilen
    var lista = MAN.map(function (m) { return { m: m, profil: D.manadsnitt[m].timprofil_ore }; })
      .concat(fler.map(function (m) { return { m: m, profil: F.manader[m].timprofil_ore }; }));
    var serier = lista.map(function (x, i) {
      return { namn: lang(x.m), varden: x.profil, farg: FARGER_TIMME[i % FARGER_TIMME.length], tjocklek: 2, punkter: false, streck: null };
    });
    var alla = [];
    serier.forEach(function (s) { s.varden.forEach(function (v) { alla.push(v); }); });
    el('diagram-timme').innerHTML = linjediagram(h.map(function (x) { return 'kl. ' + x; }), serier, 0, niceMax(Math.max.apply(null, alla)), 'öre/kWh (klockslag, lokal tid)', { tips: true });
    el('tf-timme').innerHTML = teckenforklaring(serier.map(function (s) { return [s.namn, s.farg]; }));

    // Tabell över dygnets form: natt, middag, kväll
    var medel = function (p, a, b2) { var s = 0; for (var k = a; k <= b2; k++) { s += p[k]; } return s / (b2 - a + 1); };
    var rader = '', dipp = [], utanDipp = [];
    lista.forEach(function (x) {
      var natt = medel(x.profil, 0, 5), midd = medel(x.profil, 11, 14), kvall = medel(x.profil, 18, 21);
      var lagst = 0, hogst = 0;
      for (var k = 1; k < 24; k++) { if (x.profil[k] < x.profil[lagst]) { lagst = k; } if (x.profil[k] > x.profil[hogst]) { hogst = k; } }
      var harDipp = midd < natt;
      (harDipp ? dipp : utanDipp).push(lang(x.m).toLowerCase());
      rader += '<tr>' + td(esc(lang(x.m))) + td(fmt(natt, 0)) + td(fmt(midd, 0)) + td(fmt(kvall, 0)) +
               td(fmtT(midd - natt, 0), klass(midd - natt)) + td('kl. ' + ('0' + lagst).slice(-2)) + td('kl. ' + ('0' + hogst).slice(-2)) + td(harDipp ? 'middagsdipp' : 'ingen middagsdipp') + '</tr>';
    });
    document.querySelector('#tab-profil tbody').innerHTML = rader;
    el('profil-forklaring').innerHTML = '<div class="notis"><p><strong>Varför skiljer sig ' + utanDipp.join(' och ') + ' från de andra?</strong> ' +
      'I ' + utanDipp.join(' och ') + ' är priset <em>inte</em> lägre mitt på dagen: det är högst på dagen (två toppar, en på förmiddagen och en på eftermiddagen) och lägst på natten. ' +
      'I ' + dipp.join(', ') + ' har priset en tydlig dipp mitt på dagen (lägst kring kl. 13–14) och är dyrast på kvällen. Tabellen nedan visar skillnaden i siffror.</p>' +
      '<p>Det som syns i vår data är mönstret, inte orsaken. En trolig förklaring är solkraft: i södra Sverige (elområde 4) kan solen sommartid ge låga eller till och med negativa priser mitt på dagen och höga priser på kvällen när solen gått ned (<a href="#ref-habbe">Habbe, 2025</a>). ' +
      'På vintern är solen svag och dagen kort, så den dippen uteblir. Vi har inte solkraftens produktion i datan, så förklaringen är inte bevisad här.</p>' +
      '<p>För oss betyder det att <strong>tidpunkten för förbrukningen påverkar månadens pris mycket i månaderna med middagsdipp (' + dipp.join(', ') + ') och lite i ' + utanDipp.join(' och ') + '</strong>. ' +
      'Det är också skälet till att dagtidsmedlet (M2) och dygnsmedlet (M1) skiljer sig så mycket olika månader.</p></div>';
  }

  // Effektkurva: en ruta per månad, staplade delar (trappsteg), grått band och en linje för summan.
  var EFFEKT_FARGER = { baslast: '#6c8ea4', varmvatten: '#2a9d8f', bastu: '#e76f51', drift: '#8e6bbf' };
  var EFFEKT_NAMN = { baslast: 'Ventilation/baslast', varmvatten: 'Varmvatten', bastu: 'Bastu', drift: 'Restaurang (drift)' };

  function effektRuta(m, e, ymax) {
    var W = 360, H = 250, L = 38, R = 8, T = 30, B = 26, pw = W - L - R, ph = H - T - B;
    var X = function (h) { return L + h / 24 * pw; }, Y = function (v) { return T + ph - v / ymax * ph; };
    var steg = function (varden) { var p = []; for (var h = 0; h < 24; h++) { p.push([X(h), Y(varden[h])], [X(h + 1), Y(varden[h])]); } return p; };
    var punkter = function (p) { return p.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' '); };
    var topp = 0, tid = 0;
    for (var h = 0; h < 24; h++) { if (e.summa[h] > topp) { topp = e.summa[h]; tid = h; } }
    var o = ['<svg class="diagram" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Uppskattad effektkurva ' + esc(lang(m)) + '">'];
    o.push('<text x="' + L + '" y="18" font-size="13" font-weight="700" fill="#1c2a2a">' + esc(lang(m)) + ' (medel ' + fmt(e.medeleffekt_kw, 0) + ' kW, topp ' + fmt(topp, 0) + ' kW kl. ' + ('0' + tid).slice(-2) + ')</text>');
    for (var v = 0; v <= ymax; v += 20) { var y = Y(v); o.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" stroke="#e3e8e7"/><text x="' + (L - 5) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6868">' + v + '</text>'); }
    for (var t = 0; t <= 24; t += 3) { o.push('<text x="' + X(t).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#5a6868">' + ('0' + t).slice(-2) + '</text>'); }
    // band: övre kant framåt, nedre kant bakåt
    var band = steg(e.hogsta).concat(steg(e.lagsta).reverse());
    o.push('<polygon points="' + punkter(band) + '" fill="#c9cfcf" opacity="0.7"/>');
    var bas = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    ['baslast', 'varmvatten', 'bastu', 'drift'].forEach(function (k) {
      var ny = bas.map(function (b0, i) { return b0 + e.delar[k][i]; });
      o.push('<polygon points="' + punkter(steg(ny).concat(steg(bas).reverse())) + '" fill="' + EFFEKT_FARGER[k] + '" opacity="0.85"/>');
      bas = ny;
    });
    o.push('<polyline fill="none" stroke="#1c2a2a" stroke-width="1.5" points="' + punkter(steg(e.summa)) + '"/>');
    o.push('<rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="none" stroke="#9aa6a5"/></svg>');
    return o.join('');
  }

  // UPPDATERING 2026-10-07: känslighetsvariant med startpuls när aggregaten slås på. Bastuns dygnsenergi flyttas så att första aktiva timmen får
  // aggregatens full effekt (antal x kW x 1 timme, högst 90 % av dygnets bastu-kWh) och resten sprids jämnt. Samma energi, annan form.
  // Det är en illustration av formen, inte en ny anpassning mot fakturan (se tabellen under diagrammet för vad pulsen gör med träffen).
  var SP = window.STARTPULS;
  function pulsData(kalla) {
    var kw = SP.metadata.aggregat_antal * SP.metadata.aggregat_kw, ut = { markning: kalla.markning };
    MAN.forEach(function (m) {
      var e = kalla[m], bastu = e.delar.bastu, aktiva = [], E = 0, h;
      for (h = 0; h < 24; h++) { E += bastu[h]; if (bastu[h] > 0) { aktiva.push(h); } }
      var puls = Math.min(kw, 0.9 * E), rest = aktiva.length > 1 ? (E - puls) / (aktiva.length - 1) : 0;
      var nytt = bastu.map(function (v, i) { return v > 0 ? (i === aktiva[0] ? puls : rest) : 0; });
      var d = nytt.map(function (v, i) { return v - bastu[i]; });
      ut[m] = { delar: { bastu: nytt, varmvatten: e.delar.varmvatten, baslast: e.delar.baslast, drift: e.delar.drift },
                summa: e.summa.map(function (v, i) { return v + d[i]; }), lagsta: e.lagsta.map(function (v, i) { return v + d[i]; }),
                hogsta: e.hogsta.map(function (v, i) { return v + d[i]; }), medeleffekt_kw: e.medeleffekt_kw };
    });
    return ut;
  }

  function renderEffekt() {
    var val = document.querySelector('input[name="effekt-val"]:checked').value;
    var data = val === 'puls' ? pulsData(D.effekt.primar) : D.effekt[val];
    var ymax = 0;
    MAN.forEach(function (m) { data[m].hogsta.forEach(function (v) { ymax = Math.max(ymax, v); }); });
    ymax = Math.ceil(ymax / 20) * 20;
    el('effekt-rutor').innerHTML = MAN.map(function (m) { return '<figure>' + effektRuta(m, data[m], ymax) + '</figure>'; }).join('');
    el('tf-effekt').innerHTML = teckenforklaring([['Ventilation/baslast', EFFEKT_FARGER.baslast], ['Varmvatten', EFFEKT_FARGER.varmvatten], ['Bastu', EFFEKT_FARGER.bastu],
      ['Restaurang (drift)', EFFEKT_FARGER.drift], ['Alternativa passningar (band)', '#c9cfcf'], ['Summa', '#1c2a2a']]);
    var r = D.m4b[val === 'puls' ? 'primar' : val];
    el('effekt-not').textContent = D.effekt.markning + '. Bandet visar ' + r.antal_i_band + ' alternativa kombinationer som passar fakturan nästan lika bra (RMS högst 1,5 öre/kWh). ' +
      'Tidpunkten och höjden på toppen följer av antagandena (bland annat öppettiderna) och är inget som har mätts. ' +
      'Abonnemanget är 200 A, vilket för 3-fas 400 V motsvarar högst cirka 139 kW (en övre gräns, inte en uppgift om förbrukningen).';
    var pf = el('puls-forklaring'), tp = el('tab-puls');
    if (val === 'puls' && SP) {
      var kw = SP.metadata.aggregat_antal * SP.metadata.aggregat_kw;
      var per = SP.per_manad || [], omanp = SP.omanpassning || [];
      var sämre = per.filter(function (x) { return Math.abs(x.fel_med_puls) > Math.abs(x.fel_utan_puls); }).length;
      var rader1 = per.map(function (x) {
        return '<tr>' + td(esc(lang(x.manad))) + td(fmt(x.bastu_snittpris, 0)) + td(fmt(x.pris_forsta_timmen, 0)) + td(fmtT(x.pris_forsta_timmen - x.bastu_snittpris, 0), klass(x.pris_forsta_timmen - x.bastu_snittpris)) +
               td(fmtT(x.forskjutning), klass(x.forskjutning)) + td(fmtT(x.fel_utan_puls), klass(x.fel_utan_puls)) + td(fmtT(x.fel_med_puls), klass(x.fel_med_puls)) + '</tr>';
      }).join('');
      var rader2 = omanp.map(function (x) {
        return '<tr>' + td(x.puls_kw === 0 ? 'ingen (nuvarande modell)' : fmt(x.puls_kw, 0) + ' kW') + td(fmt(x.rms)) + td(fmt(x.loo_storsta)) + td(String(x.antal_i_band)) + td(fmtT(x.fel_jul), klass(x.fel_jul)) + td(fmtT(x.fel_aug), klass(x.fel_aug)) + td(fmtT(x.fel_sep), klass(x.fel_sep)) + '</tr>';   // UPPDATERING 2026-10-08: september
      }).join('');
      pf.innerHTML = '<div class="notis"><p><strong>Illustration, inte ett resultat.</strong> Bastun har ' + SP.metadata.aggregat_antal + ' aggregat (ett per bastu, Harvia Qube 360, ' + fmt(SP.metadata.aggregat_kw, 0) + ' kW vardera, alltså ' + fmt(kw, 0) + ' kW tillsammans). ' +
        'Här antas båda gå på full effekt under den första timmen efter att bastun slagits på och därefter jämnt, med samma energi per dag som i primärkörningen. Det ger en tydlig topp på morgonen. ' +
        'Hur länge aggregaten verkligen går på full effekt vid uppvärmningen är inte känt, och månadssummorna innehåller inte tidpunkten. Därför visas pulsen som en känslighetsvariant och inte i primärkörningen.</p></div>' +
        '<h3>Varför blir uppskattningen sämre fast formen liknar verkligheten mer? <a class="ankare" href="#Startpuls" id="Startpuls" aria-label="Länk till avsnittet">#</a></h3>' +
        '<ol>' +
        '<li><strong>"Sämre" gäller bara ett tal per månad.</strong> Modellen prövas mot ett enda facit per månad: fakturans spotpris, alltså månadens snittpris för vår förbrukning. Den prövas inte mot en uppmätt effektkurva, för den finns inte. En kurva som liknar verkligheten mer ger därför inte automatiskt ett bättre månadstal.</li>' +
        '<li><strong>Pulsen flyttar energi till timmen kl. 05–06.</strong> Då räknas en del av bastuns kWh med det pris som gällde just den timmen i stället för bastuns genomsnittspris. Om timmen är billigare än bastuns genomsnitt sjunker modellens månadspris, annars stiger det. Tabell 8 visar hur mycket pulsen (72 kW) flyttar modellens värde per månad.</li>' +
        '<li><strong>Förskjutningen följer prisformen, inte felen.</strong> Priset kl. 05–06 jämfört med bastuns snitt skiftar från månad till månad, men modellens fel mot fakturan gör det inte på samma sätt. I ' + sämre + ' av ' + per.length + ' månader flyttar pulsen modellen längre bort från fakturan. Före pulsen låg modellen nära fakturan i januari–mars (fel kring 0), och då kan en förskjutning bara göra det sämre.</li>' +
        '<li><strong>Det beror inte bara på att övriga antaganden var inställda på den platta formen.</strong> När hela sökningen görs om med pulsen inbyggd (Tabell 9) blir den bästa passningen fortfarande sämre: ' + omanp.map(function (x) { return fmt(x.rms); }).join(' → ') + ' öre/kWh i RMS-fel.</li>' +
        '<li><strong>Vad det betyder.</strong> Fakturans månadspris innehåller inte tillräckligt med information för att visa en morgontopp. Toppen kan vara verklig och ändå inte synas i månadens snittpris, eller så är pulsens storlek och längd annorlunda (till exempel längre tid på lägre effekt). Skillnaden mellan ingen puls och ett aggregat (36 kW) är liten jämfört med modellens osäkerhet, så fakturorna säger inte emot en liten puls. Att avgöra den kräver förbrukning per kvart, där en morgontopp syns direkt (fråga 2 i PRD).</li>' +
        '</ol>' +
        '<div class="tabell-wrap"><table><caption id="Tabell8">Tabell 8. Startpuls: hur pulsen flyttar modellvärdet per månad</caption><thead><tr><th>Månad</th><th>Bastuns snittpris<br>(öre/kWh)</th><th>Pris kl. 05–06<br>(öre/kWh)</th><th>Skillnad<br>(öre/kWh)</th><th>Pulsen flyttar<br>modellvärdet (öre/kWh)</th><th>Fel utan puls<br>(öre/kWh)</th><th>Fel med puls<br>(72 kW, öre/kWh)</th></tr></thead><tbody>' + rader1 + '</tbody></table></div>' +
        '<p class="liten">Öre/kWh. Antagandena (U1 från januari–juni) är fixa. Juli, augusti och september är blindprov. Fel = modell minus faktura.</p>' +
        '<div class="tabell-wrap"><table><caption id="Tabell9">Tabell 9. Startpuls: hela sökningen omgjord för varje puls</caption><thead><tr><th>Startpuls<br>(hela sökningen omgjord)</th><th>Bästa RMS-fel<br>(öre/kWh)</th><th>Största leave-one-out-fel<br>(öre/kWh)</th><th>Antal i<br>bandet</th><th>Fel juli<br>(öre/kWh)</th><th>Fel augusti<br>(öre/kWh)</th><th>Fel september<br>(öre/kWh)</th></tr></thead><tbody>' + rader2 + '</tbody></table></div>' +
        '<p class="liten">Här har alla 252 kombinationer av antaganden prövats på nytt för varje puls. Bandet är antalet kombinationer som passar fakturorna nästan lika bra (RMS högst 1,5).</p>' +
        '<p>Tabell 10 nedan visar pulsen med övriga antaganden fixa (samma antaganden som i primärkörningen).</p>';
      tp.hidden = false;
      tp.querySelector('tbody').innerHTML = SP.rader.map(function (x) {
        return '<tr>' + td(x.puls_kw === 0 ? 'ingen (nuvarande modell)' : fmt(x.puls_kw, 0) + ' kW' + (x.puls_kw === kw ? ' (båda aggregaten)' : (x.puls_kw === SP.metadata.aggregat_kw ? ' (ett aggregat)' : ' (överdrivet, visar riktningen)'))) +
               td(fmt(x.rms_anpassning)) + td(fmt(x.storsta_anpassning)) + td(fmtT(x.fel_jul), klass(x.fel_jul)) + td(fmtT(x.fel_aug), klass(x.fel_aug)) + td(fmtT(x.fel_sep), klass(x.fel_sep)) + '</tr>';
      }).join('');
    } else { pf.innerHTML = ''; tp.hidden = true; }
    forklara(document.querySelector('main'));
  }

  // ---------------------------------------------------------------------------------------------------------
  // Noggrannhet
  // ---------------------------------------------------------------------------------------------------------
  function renderNoggrannhet() {
    var r = D.m4b.primar, u = r.u1, p = u.parametrar, loo = r.leave_one_out, k = r.kriterier, k2 = D.m4b.kanslighet;
    var f12 = [];
    MAN.forEach(function (m) { f12.push(D.manadsnitt[m].m1_ore - D.manadsnitt[m].faktura.spot_ore); f12.push(D.manadsnitt[m].m2_ore - D.manadsnitt[m].faktura.spot_ore); });
    var ja = function (b) { return b ? 'uppfylld' : 'ej uppfylld'; };
    el('noggrannhet-text').innerHTML =
      '<div class="notis"><p><strong>Uppskattningen av månadens spotpris för vår förbrukning stämmer inom cirka ' + fmt(Math.ceil(u.storsta_absolutfel * 2) / 2, 1) + ' öre/kWh per månad mot fakturan, och inom cirka ' +
      fmt(Math.ceil(loo.storsta_absolutfel * 2) / 2, 1) + ' öre/kWh när en månad förutsägs utan att ingå i anpassningen.</strong> Det är en uppskattning och inte en mätning. ' +
      'Till jämförelse avviker M1 och M2 med upp till ' + fmt(maxAbs(f12), 1) + ' öre/kWh.</p></div>' +
      '<p>Valda antaganden (det urval som passar fakturan bäst): bastun öppnar ' + esc(p.bo) + ' och slås på ' + fmt(p.pre_timmar, 1) + ' timme före, restaurangens förberedelse är ' + fmt(p.prep_timmar, 0) +
      ' timmar, varmvattnet ' + (p.varm === '24h' ? 'går dygnet runt' : 'följer bastuns och restaurangens tider') + ' och den jämna baslasten är ' + fmt(p.V_kw, 0) + ' kW. RMS-felet är ' + fmt(u.rms) + ' öre/kWh. ' +
      r.antal_giltiga + ' av ' + r.antal_kombinationer + ' kombinationer är giltiga, ' + r.antal_i_band + ' passar nästan lika bra (RMS högst 1,5) och ' + r.antal_med_storsta_fel_max_2 +
      ' har ett största fel på högst 2 öre/kWh. <strong>Profilen är alltså inte entydig.</strong></p>' +
      '<p>Gränserna är ' + fmt(k.passning.grans, 1) + ' öre/kWh för passningen och ' + fmt(k.leave_one_out.grans, 1) + ' för leave-one-out (Kent, 2026-10-07). De sattes efter att utfallet var känt, så de är ett skydd mot försämring och inte ett bevis. ' +
      'Passning: <strong>' + ja(k.passning.uppfyllt) + '</strong> (' + fmt(k.passning.utfall) + '). Leave-one-out: <strong>' + ja(k.leave_one_out.uppfyllt) + '</strong> (' + fmt(k.leave_one_out.utfall) + '). ' +
      'Om bastun i stället slås på 0–6 timmar före öppning (känslighetskörningen) blir RMS-felet ' + fmt(k2.u1.rms) + ' och största leave-one-out-fel ' + fmt(k2.leave_one_out.storsta_absolutfel) + ' öre/kWh, och ' +
      (k2.leave_one_out.antal_saknas ? k2.leave_one_out.antal_saknas + ' månad (mars) går inte att förutsäga. ' : 'alla månader går att förutsäga. ') +
      'Beviset kommer först när förbrukning per kvart finns och M4b kan jämföras mot det förbrukningsviktade snittet (M3).</p>' +
      '<p><strong>Blindprov (UPPDATERING 2026-10-07, utökat 2026-10-08):</strong> juli, augusti och september förutsades innan fakturorna lästes in. Felen blev större än på de månader som anpassningen gjordes på, och spannet var för smalt. ' +
      'Se <a href="#Blindprov">analysen av blindprovet</a>.</p>';
    renderTabell11();
    el('noggrannhet-not').textContent = 'Fel i öre/kWh = modellens värde minus fakturans spotpris. Leave-one-out: antagandena väljs på de andra månaderna och används för att förutsäga den utelämnade. ' +
      'Blindprov: månaden förutsades med antagandena från januari–juni innan fakturan lästes in, så den ingick aldrig i anpassningen (därför "–" i de två första kolumnerna). Samma värden som tabell 4.';
  }

  // UPPDATERING 2026-10-08: Tabell 11 har fått juli–september och en tredje kolumn, "blindprov". Raderna för juli–september följer
  // fakturans spotpris i tabell 3 (inmatat värde eller värdet ur facit), så tabellen anropas också från uppdateraTabell3().
  function renderTabell11() {
    var tb = document.querySelector('#tab-noggrannhet tbody');
    if (!tb || !D.m4b) { return; }
    var u = D.m4b.primar.u1, loo = D.m4b.primar.leave_one_out, h = '';
    MAN.forEach(function (m) {
      var l = loo.fel_per_manad[m];
      h += '<tr>' + td(esc(lang(m))) + td(fmtT(u.fel_per_manad[m]), klass(u.fel_per_manad[m])) + td(typeof l === 'number' ? fmtT(l) : 'saknas', typeof l === 'number' ? klass(l) : '') + td('–') + '</tr>';
    });
    if (F) {
      Object.keys(F.manader).sort().forEach(function (m) {
        var inp = document.querySelector('#t3-' + m + ' input[data-f="spot"]');
        var spot = inp ? tolka(inp.value) : null;                // fakturans spotpris enligt tabell 3
        var fel = spot === null ? null : F.manader[m].m4b_ore - spot;
        h += '<tr>' + td(esc(lang(m))) + td('–') + td('–') + (fel === null ? td('–') : td(fmtT(fel), klass(fel))) + '</tr>';
      });
    }
    tb.innerHTML = h;
  }

  // ---------------------------------------------------------------------------------------------------------
  // Kopiera tabellerna (HTML + text) och skriv ut
  // ---------------------------------------------------------------------------------------------------------
  var C = 'border:1px solid #999;padding:4px 8px;text-align:right;font-family:Arial,sans-serif;font-size:13px;';
  var CV = 'border:1px solid #999;padding:4px 8px;text-align:left;font-family:Arial,sans-serif;font-size:13px;';
  var HD = 'border:1px solid #999;padding:4px 8px;text-align:right;background:#eee;font-family:Arial,sans-serif;font-size:13px;';
  var HV = 'border:1px solid #999;padding:4px 8px;text-align:left;background:#eee;font-family:Arial,sans-serif;font-size:13px;';

  function tabellKopia(rubrik, huvud, rader) {
    var html = '<p style="font-family:Arial,sans-serif;font-size:14px;margin:12px 0 4px;"><b>' + esc(rubrik) + '</b></p><table style="border-collapse:collapse;"><thead><tr>';
    huvud.forEach(function (x, i) { html += '<th style="' + (i === 0 ? HV : HD) + '">' + esc(x) + '</th>'; });
    html += '</tr></thead><tbody>';
    var text = rubrik + '\n' + huvud.join('\t') + '\n';
    rader.forEach(function (r) {
      html += '<tr>' + r.map(function (c, i) { return '<td style="' + (i === 0 ? CV : C) + '">' + esc(c) + '</td>'; }).join('') + '</tr>';
      text += r.join('\t') + '\n';
    });
    return { html: html + '</tbody></table>', text: text + '\n' };
  }

  function byggKopia() {
    var rader1 = MAN.map(function (m) {
      var v = D.manadsnitt[m], f = v.faktura.spot_ore;
      return [lang(m), fmt(v.m1_ore), fmt(v.m2_ore), fmt(v.m4a.varde_ore), fmt(v.m4b.varde_ore) + ' (uppskattning)', fmt(f), fmtT(v.m1_ore - f), fmtT(v.m2_ore - f), fmtT(v.m4b.fel_ore)];
    });
    var t1 = tabellKopia('Tabell 1. Spotpris per månad, SE4 (öre/kWh, utan moms)',
      ['Månad', 'M1 dygnet runt', 'M2 06–22', 'M4a antagen', 'M4b uppskattad', 'Fakturans spotpris', 'Fel M1', 'Fel M2', 'Fel M4b'], rader1);
    var rader2 = MAN.map(function (m) {
      var f = D.manadsnitt[m].faktura, e = eneasVarde(m);
      return [lang(m), fmt(f.spot_ore), fmt(f.rorliga_ore), fmt(f.paslag_ore), fmt(f.allt_elpris_ore), fmt(f.allt_elpris_ore - f.spot_ore),
              e === null ? '–' : fmt(e), e === null ? '–' : fmtT(e - f.spot_ore), e === null ? '–' : fmtT(e - f.allt_elpris_ore)];
    });
    var t2 = tabellKopia('Tabell 2. Kraftringens och Eneas pris i förhållande till spotpriset (öre/kWh, utan moms)',
      ['Månad', 'Spotpris (fakturan)', 'Rörliga kostnader', 'Fast påslag', 'Kraftringens allt elpris', 'Kraftringens tillägg över spot', 'Eneas allt elpris', 'Eneas minus spot', 'Eneas minus Kraftringen'], rader2);
    var not = 'Spotpriser för SE4 från elprisetjustnu.se (utan moms, tillägg och skatter) och Kraftringens poster ur fakturorna. M4b är en uppskattning, inte en mätning. ' +
      'Siffrorna är inte granskade i en tvåstegsgranskning. Kontrollera mot källan innan något återges. Sammanställd av Kent Lundgren. Version ' + VERSION + ', ' + VERSIONSDATUM + '.';
    return { html: '<div style="font-family:Arial,sans-serif;"><p style="font-size:16px;"><b>Spotpris månad för månad, januari–juni 2026</b></p>' + t1.html + t2.html +
             '<p style="font-size:12px;color:#555;">' + esc(not) + '</p></div>', text: 'Spotpris månad för månad, januari–juni 2026\n\n' + t1.text + t2.text + not + '\n' };
  }

  function meddelande(t) {
    var e = el('meddelande');
    e.textContent = t;
    window.clearTimeout(meddelande.timer);
    meddelande.timer = window.setTimeout(function () { e.textContent = ''; }, 6000);
  }

  function kopieraReserv(k) {
    var d = document.createElement('div');
    d.innerHTML = k.html; d.style.position = 'fixed'; d.style.left = '-10000px';
    document.body.appendChild(d);
    var r = document.createRange(); r.selectNodeContents(d);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    s.removeAllRanges(); document.body.removeChild(d);
    return ok;
  }

  function kopiera() {
    var k = byggKopia();
    var klart = function () { meddelande('Tabellerna är kopierade. Klistra in dem i ett mejl.'); };
    var misslyckad = function () { meddelande('Kopieringen misslyckades. Markera tabellerna och kopiera med Ctrl+C.'); };
    if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
      var item = new ClipboardItem({ 'text/html': new Blob([k.html], { type: 'text/html' }), 'text/plain': new Blob([k.text], { type: 'text/plain' }) });
      navigator.clipboard.write([item]).then(klart).catch(function () { (kopieraReserv(k) ? klart : misslyckad)(); });
    } else { (kopieraReserv(k) ? klart : misslyckad)(); }
  }

  // ---------------------------------------------------------------------------------------------------------
  // Avläsningstidpunkt (UPPDATERING 2026-10-07): kan några dagars fel i avläsningen av bastu- och varmvattenmätarna förklara att felen växlar?
  // ---------------------------------------------------------------------------------------------------------
  function renderAvlasning() {
    var A = window.AVLASNING, el1 = document.getElementById('avlasning-text');
    if (!A) { document.getElementById('Avlasning').style.display = 'none'; el1.style.display = 'none'; return; }
    var rader = '', manga = 0, maxTre = 0, maxFel = 0, rimliga = [];
    A.rader.forEach(function (r) {
      var tre = A.metadata.dagar_tankta * r.bastu_kwh_per_dag;
      if (Math.abs(r.dagar_som_kravs) > A.metadata.dagar_tankta) { manga += 1; }
      // UPPDATERING 2026-10-08: månader med ett fel på minst 1 öre/kWh som tre dagars felläsning av bastun skulle räcka för att nollställa (september)
      if (Math.abs(r.fel_nu_ore) >= 1 && Math.abs(r.dagar_som_kravs) <= A.metadata.dagar_tankta) { rimliga.push(lang(r.manad).toLowerCase() + ' (' + fmt(Math.abs(r.dagar_som_kravs), 1) + ' dagar)'); }
      maxTre = Math.max(maxTre, Math.abs(r.effekt_av_tre_dagar_ore)); maxFel = Math.max(maxFel, Math.abs(r.fel_nu_ore));
      rader += '<tr>' + td(esc(lang(r.manad))) + td(fmtT(r.fel_nu_ore), klass(r.fel_nu_ore)) + td(fmt(r.bastu_kwh_per_dag, 0)) + td(fmt(r.varmvatten_kwh_per_dag, 0)) + td(fmt(tre, 0)) +
               td(fmtT(r.effekt_av_tre_dagar_ore)) + td(fmtT(r.kwh_som_kravs, 0) + (r.vid_grans ? ' (minst)' : '')) + td(fmtT(r.dagar_som_kravs, 1)) + '</tr>';
    });
    document.querySelector('#tab-avl tbody').innerHTML = rader;
    var storstKans = A.rader.reduce(function (a, r) { return Math.abs(r.kanslighet_ore_per_100kwh) > Math.abs(a.kanslighet_ore_per_100kwh) ? r : a; }, A.rader[0]);   // UPPDATERING 2026-10-08
    // varmvattnet: störst avvikelse från snittet av grannmånaderna
    var vm = A.rader.map(function (r) { return r.varmvatten_kwh_per_dag; }), bast = 0, bi = -1;
    for (var i = 1; i < vm.length - 1; i++) { var d = vm[i] - (vm[i - 1] + vm[i + 1]) / 2; if (Math.abs(d) > Math.abs(bast)) { bast = d; bi = i; } }
    el1.innerHTML = '<div class="notis"><p><strong>Slutsats:</strong> Avläsningsdagen kan bidra med högst ' + fmt(maxTre) + ' öre/kWh (tre dagars felläsning av bastun, oftast bara några tiondelar) och förklara svängningarna i kWh-fördelningen mellan bad och restaurang. ' +
      'Den förklarar inte varför felen i spotpriset byter tecken i de flesta månader. ' +
      (rimliga.length ? 'Undantaget är ' + rimliga.join(' och ') + ': där räcker en felläsning på högst tre dagar för att nollställa felet, så för den månaden kan avläsningsdagen inte uteslutas. ' : '') +
      'Förklaringen för de övriga ligger troligare i att modellen följer prisformen över dygnet (skillnaden mellan dagtidspriset och dygnssnittet) för svagt, se <a href="#Blindprov">analysen av blindprovet</a>. Det är en tolkning som bygger på tre månader och inget bevis.</p></div>' +
      '<p>Idén: om bastu- och varmvattenmätarna inte läses av exakt vid månadsskiftet, utan till exempel den 2:a eller 3:e, hamnar några dagars kWh i fel månad. Månaden före får då för mycket (den får med de första dagarna av nästa månad) och månaden efter för lite (den börjar några dagar för sent), och det kan se ut som svängningar. ' +
      'Så ser det ut i fördelningen mellan bad och restaurang i elöversikten. Därför har jag prövat om det också kan förklara att modellens fel växlar mellan plus och minus.</p>' +
      '<p><strong>Huvudmätaren är inte ett problem:</strong> Kraftringens fakturor läser av den den 1:a varje månad (kontrollerat på alla ' + A.rader.length + ' fakturor, januari–september), så månadens totala kWh är exakt en kalendermånad. Det som kan vara fel är uppdelningen i bastu, varmvatten och rest, eftersom de mätarna läses av manuellt och avläsningsdagen inte är känd (underlagen visar bara 1:a och sista dagen).</p>' +
      '<p><strong>Resultat:</strong> tre dagars felläsning av bastun flyttar modellens värde med högst ' + fmt(maxTre) + ' öre/kWh i någon månad, medan felen mot fakturan är upp till ' + fmt(maxFel) + ' öre/kWh. ' +
      'För att helt förklara felen skulle bastumätaren behöva ha lästs fel med mer än tre dagar i ' + manga + ' av ' + A.rader.length + ' månader (sökgränsen var 4 000 kWh, cirka 11–14 dagars bastu). ' +
      'Avläsningstidpunkten kan alltså mycket väl förklara svängningarna i fördelningen mellan bad och restaurang (tre dagars bastu är 700–1 400 kWh, runt tio procent av bastuns månad), men den kan inte förklara felen i spotpriset i de flesta månader. Skälet är att prisskillnaden mellan bastuns timmar och restpostens timmar oftast bara är några få till cirka 16 öre/kWh, så att flytta kWh mellan dem ändrar månadens snittpris lite. Känsligheten är störst i ' + lang(storstKans.manad).toLowerCase() + ' (' + fmt(storstKans.kanslighet_ore_per_100kwh, 3) + ' öre/kWh per 100 kWh).</p>' +
      (bi > 0 ? '<p>En sak i varmvattnet sticker ut: ' + lang(A.rader[bi].manad).toLowerCase() + ' har ' + fmt(vm[bi], 0) + ' kWh/dag mot ' + fmt(vm[bi - 1], 0) + ' före och ' + fmt(vm[bi + 1], 0) + ' efter. Det kan vara avläsningsdagen eller ett verkligt högre uttag, och är värt att kontrollera mot datumet för avläsningen.</p>' : '');
    document.getElementById('avlasning-not').textContent = 'Beräknat med antagandena från januari–juni oförändrade och med de verkliga bastu- och varmvattenmätarna för juli–september, så felen för juli, augusti och september skiljer sig något från blindprovets (som byggde på en antagen uppdelning). ' +
      'Känsligheten är hur många öre/kWh månadens modellvärde ändras när 100 kWh flyttas från restposten till bastun. "(minst)" betyder att sökgränsen på 4 000 kWh nåddes.';
  }

  // ---------------------------------------------------------------------------------------------------------
  // Ordförklaringar (UPPDATERING 2026-10-07): fackord får en prickad understrykning och en förklaring vid pekning, fokus eller tryck.
  // Regeln (Kent): förklara förkortningar och facktermer, även där de visas i löptext som skapas av skriptet.
  // ---------------------------------------------------------------------------------------------------------
  var ORD = [
    { re: /RMS/, text: 'RMS (kvadratiskt medelfel, engelska root mean square): man kvadrerar varje månads fel, tar medelvärdet och drar roten ur. Det ger ett typiskt fel i öre/kWh där stora fel väger tyngre än små. RMS 1,35 betyder ungefär 1,35 öre/kWh i typiskt fel.' },
    { re: /leave-one-out/, text: 'Leave-one-out (utelämna en i taget): en månad hålls utanför, antagandena väljs på de andra månaderna och används för att förutsäga den utelämnade. Det är ett ärligare test än passningen, där månaden själv fått styra valet.' },
    { re: /autokorrelation/, text: 'Autokorrelation: samband mellan varje månads fel och nästa månads fel. Nära −1 betyder att felen växlar plus och minus, nära 0 betyder inget samband och nära +1 betyder att felen fortsätter åt samma håll.' },
    { re: /[Bb]lindprov(?:et)?/, text: 'Blindprov: en förutsägelse som gjordes och sparades innan facit (fakturans värde) lästes in, så att utfallet inte kunnat påverka den.' }
  ];
  var ORD_RE = new RegExp(ORD.map(function (o) { return '(' + o.re.source + ')'; }).join('|'), 'g');

  function forklara(rot) {
    var noder = [], w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      var f = n.parentNode;
      if (/^(SCRIPT|STYLE|INPUT|TEXTAREA|ABBR|CODE|PRE|A)$/.test(f.nodeName) || f.closest('.modal-overlay')) { continue; }
      ORD_RE.lastIndex = 0;
      if (ORD_RE.test(n.nodeValue)) { noder.push(n); }
    }
    noder.forEach(function (nod) {
      var frag = document.createDocumentFragment(), text = nod.nodeValue, siste = 0, m;
      ORD_RE.lastIndex = 0;
      while ((m = ORD_RE.exec(text))) {
        var i = 0;
        while (i < ORD.length && m[i + 1] === undefined) { i += 1; }
        frag.appendChild(document.createTextNode(text.slice(siste, m.index)));
        var a = document.createElement('abbr');
        a.className = 'ord'; a.tabIndex = 0; a.setAttribute('data-forklaring', ORD[i].text); a.textContent = m[0];
        frag.appendChild(a);
        siste = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(text.slice(siste)));
      nod.parentNode.replaceChild(frag, nod);
    });
    lankaReferenser(rot);
  }

  // UPPDATERING 2026-10-07: referenser i löptext ("Tabell 3", "Diagram 2") blir länkar till tabellen eller diagrammet, om målet finns på sidan.
  // Rubriker, tabellnamn, länkar, ordförklaringar och modalen lämnas orörda.
  function lankaReferenser(rot) {
    var re = /\b([Tt]abell|[Dd]iagram) (\d{1,2})\b/g, noder = [], w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      var f = n.parentNode;
      if (/^(SCRIPT|STYLE|INPUT|TEXTAREA|ABBR|CODE|PRE|A|H1|H2|H3|CAPTION|TH|BUTTON|LABEL)$/.test(f.nodeName) || f.closest('.modal-overlay') || f.closest('.ankare')) { continue; }
      re.lastIndex = 0;
      if (re.test(n.nodeValue)) { noder.push(n); }
    }
    noder.forEach(function (nod) {
      var frag = document.createDocumentFragment(), text = nod.nodeValue, siste = 0, m, andrad = false;
      re.lastIndex = 0;
      while ((m = re.exec(text))) {
        var id = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() + m[2];
        if (!document.getElementById(id)) { continue; }
        frag.appendChild(document.createTextNode(text.slice(siste, m.index)));
        var a = document.createElement('a');
        a.className = 'refl'; a.href = '#' + id; a.textContent = m[0];
        frag.appendChild(a);
        siste = m.index + m[0].length; andrad = true;
      }
      if (andrad) { frag.appendChild(document.createTextNode(text.slice(siste))); nod.parentNode.replaceChild(frag, nod); }
    });
  }

  var ruta = null;
  function visaRuta(a) {
    if (!ruta) { ruta = document.createElement('div'); ruta.className = 'ordruta'; ruta.setAttribute('role', 'tooltip'); document.body.appendChild(ruta); }
    ruta.textContent = a.getAttribute('data-forklaring');
    ruta.style.display = 'block';
    var r = a.getBoundingClientRect(), bredd = Math.min(320, window.innerWidth - 32);
    ruta.style.width = bredd + 'px';
    ruta.style.left = Math.max(16, Math.min(r.left, window.innerWidth - bredd - 16)) + 'px';
    var hojd = ruta.offsetHeight;
    ruta.style.top = (r.bottom + 8 + hojd > window.innerHeight && r.top - 8 - hojd > 0 ? r.top - 8 - hojd : r.bottom + 8) + 'px';
  }
  function doljRuta() { if (ruta) { ruta.style.display = 'none'; } }
  function ordHandelser() {
    var rot = document.querySelector('main');
    ['mouseover', 'focusin'].forEach(function (h) { rot.addEventListener(h, function (e) { if (e.target.classList && e.target.classList.contains('ord')) { visaRuta(e.target); } }); });
    ['mouseout', 'focusout'].forEach(function (h) { rot.addEventListener(h, function (e) { if (e.target.classList && e.target.classList.contains('ord')) { doljRuta(); } }); });
    rot.addEventListener('click', function (e) { if (e.target.classList && e.target.classList.contains('ord')) { visaRuta(e.target); } else { doljRuta(); } });   // tryck på pekskärm
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { doljRuta(); } });
  }

  // ---------------------------------------------------------------------------------------------------------
  // Start och händelser
  // ---------------------------------------------------------------------------------------------------------
  function start() {
    el('version').textContent = VERSION;
    el('versionsdatum').textContent = VERSIONSDATUM;
    el('datadatum').textContent = D.metadata.genererad;
    lasEneas();
    renderForklaring();
    renderTabell1();
    byggTabell2();
    uppdateraTabell2();
    byggTabell3();
    renderDiagramManad();
    renderDiagramTimme();
    renderEffekt();
    renderNoggrannhet();

    el('tab-3').addEventListener('input', function (e) {
      var m = e.target && e.target.getAttribute && e.target.getAttribute('data-m'), f = e.target.getAttribute('data-f');
      if (!m || !f) { return; }
      facit[m] = facit[m] || {};
      facit[m][f] = e.target.value;
      sparaEneas();
      uppdateraTabell3();
      renderDiagramManad();
      renderDiagramTimme();
    });

    el('tab-2').addEventListener('input', function (e) {
      var m = e.target && e.target.getAttribute && e.target.getAttribute('data-m');
      if (!m) { return; }
      eneas[m] = e.target.value;
      sparaEneas();
      uppdateraTabell2();
      renderDiagramManad();
    });
    // UPPDATERING 2026-10-08: tre snabba klick på rubriken "Tabell 2" fyller i Eneas pris (ENEAS_PRIS_ORE); tre klick till
    // tar bort dem igen, om det som står är precis det som trippelklicket fyllde i. Är något annat redan ifyllt frågar sidan först.
    // Ingen synlig ledtråd på sidan (samma sätt som på jämförelsesidan). e.detail räknar snabba klick i följd.
    el('Tabell2').addEventListener('click', function (e) {
      if (e.detail !== 3) { return; }
      var arIfyllt = MAN.every(function (m) { return !ENEAS_PRIS_ORE[m] || eneas[m] === ENEAS_PRIS_ORE[m]; }) &&
        Object.keys(ENEAS_PRIS_ORE).some(function (m) { return eneas[m] === ENEAS_PRIS_ORE[m]; });
      if (window.getSelection) { window.getSelection().removeAllRanges(); }   // trippelklick markerar rubriken
      if (arIfyllt) {
        // Ta bort: bara de månader som trippelklicket fyllde i töms.
        Object.keys(ENEAS_PRIS_ORE).forEach(function (m) { if (eneas[m] === ENEAS_PRIS_ORE[m]) { eneas[m] = ''; } });
      } else {
        var finns = MAN.some(function (m) { return eneas[m] !== undefined && eneas[m] !== ''; });
        if (finns && !window.confirm('Fylla i Eneas pris? Det ersätter det som redan är ifyllt.')) { return; }
        Object.keys(ENEAS_PRIS_ORE).forEach(function (m) { eneas[m] = ENEAS_PRIS_ORE[m]; });
      }
      hamtatFranJamforelse = false;
      MAN.forEach(function (m) { el('eneas-' + m).value = eneas[m] || ''; });
      sparaEneas();
      uppdateraTabell2();
      renderDiagramManad();
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="effekt-val"]'), function (r) { r.addEventListener('change', renderEffekt); });
    renderAvlasning();
    forklara(document.querySelector('main'));
    ordHandelser();
    el('btn-kopiera').addEventListener('click', kopiera);
    el('btn-skriv').addEventListener('click', function () { window.print(); });

    // Teknik-modal: knapp, stängknapp, klick utanför och Escape
    var ov = el('techOverlay');
    el('techBtn').addEventListener('click', function () { ov.classList.add('show'); });
    el('techClose').addEventListener('click', function () { ov.classList.remove('show'); });
    ov.addEventListener('click', function (e) { if (e.target === ov) { ov.classList.remove('show'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ov.classList.remove('show'); } });
  }

  // UPPDATERING 2026-12-05: gå till avsnittet i adressen även om något står efter ankaret (t.ex. #Diagram1?v=2026-11),
  // och först när tabeller och diagram är ritade, så att sidan inte förskjuts efter hoppet.
  function tillAnkare() {
    var id = window.location.hash.slice(1).split(/[?&]/)[0], mal = id ? document.getElementById(id) : null;
    if (mal) { mal.scrollIntoView(); }
  }

  start();
  tillAnkare();
  window.addEventListener('load', tillAnkare);
  window.addEventListener('hashchange', tillAnkare);
})();
