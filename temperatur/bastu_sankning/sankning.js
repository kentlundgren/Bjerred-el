// Syns sänkningen av bastutemperaturen i elen? SKAPAD 2026-12-23, version 1.0.
// UPPDATERING 2026-12-26: timvärden till 25 december, julen, bastumätarna (Tabell 4). Version 1.1.
// UPPDATERING 2026-12-26: Diagram 3, staplarna ligger inte över y-axelns siffror. Version 1.2.
// UPPDATERING 2026-12-26: temperaturjämförelsen ligger i texten i index.html. Version 1.3.
// UPPDATERING 2026-12-26: Diagram 4, effekt per kvart före och efter 17 december. Version 1.4.
// UPPDATERING 2026-12-26: delningsbild med Diagram 4. Version 1.5.
// UPPDATERING 2027-01-02: hela december, Diagram 3 för 17 dygn, nyårsafton. Version 2.0.
// UPPDATERING 2027-01-02: julveckans öppettider, jämförelsen 28–29 december. Version 2.1.
// UPPDATERING 2027-01-02: Diagram 5 och Tabell 5–6, effekten per timme efter öppettid. Version 2.2.
// UPPDATERING 2027-01-02: väntat värde 31 december sänkt för bastuns stängning kl. 17. Version 2.4.
// UPPDATERING 2027-01-02: sammanfattningen av nyårsafton i inledningen. Version 2.5.
// Visar tabeller och diagram ur resultat.js (skapas av analys.py). Inget nätverksanrop, inget sparas hos besökaren.
(function () {
  "use strict";

  var R = window.RESULTAT;
  var VDAG = ["mån", "tis", "ons", "tors", "fre", "lör", "sön"];
  var MAN = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

  function tal(x, d) {
    return x.toLocaleString("sv-SE", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }

  function tecken(x, d) {
    var r = Math.round(Math.abs(x) * Math.pow(10, d || 0)) / Math.pow(10, d || 0);
    return (r === 0 ? "" : (x < 0 ? "−" : "+")) + tal(Math.abs(x), d || 0);
  }

  function runda5(x) { return Math.round(x / 5) * 5; }

  function satt(id, text) {
    var e = document.getElementById(id);
    if (e) { e.textContent = text; }
  }

  function datumtext(iso) {
    var p = iso.split("-");
    return (+p[2]) + " " + MAN[+p[1] - 1];
  }

  function dagnamn(iso) {
    var p = iso.split("-");
    return VDAG[(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay() + 6) % 7];
  }

  function svg(vb, etikett, inre) {
    return '<svg viewBox="0 0 ' + vb + '" role="img" aria-label="' + etikett + '">' + inre + "</svg>";
  }

  // ---------------------------------------------------------------- sammanfattning och text
  var STEG17 = R.steg.filter(function (s) { return s.matt === "hela" && s.start === R.andring; })[0];
  var SYN = R.synlighet;
  var M = R.modell;

  function texter() {
    satt("s-efter", String(STEG17.efter));
    satt("n-efter", String(STEG17.efter));
    satt("s-minsta", tal(runda5(STEG17.minsta)));
    satt("n-minsta", "≈ " + tal(runda5(STEG17.minsta)));
    satt("u-dygn", String(R.antal_dygn));
    satt("y-helg", tal(runda5((M.b[4] + M.b[5]) / 2)));
    satt("m-n", String(M.n));
    satt("m-rest", tal(runda5(M.rest)));
    satt("l-grad", tal(-M.b[1]));
    satt("r-n", String(M.n));
    satt("k-jan", tal(runda5(SYN.nivaer[2].minsta)));
    satt("u-sista", datumtext(R.sista));
    satt("u-huvud", tal(R.huvud_dec));
    satt("u-jul", tecken(R.utan_julen.steg));
    satt("u-jul-se", tal(R.utan_julen.se));
    satt("u-steg", tecken(STEG17.steg));
    var N = R.nyar;
    var SP = R.stangning;
    satt("sa-kwh", tal(runda5(SP.kwh)));
    satt("sa-timme", tal(SP.kwh / SP.timmar.length));
    satt("sa-forsta", tal(runda5(SP.timmar[0])));
    satt("sa-sista", tal(runda5(SP.timmar[SP.timmar.length - 1])));
    satt("st-son", tal(runda5(SP.kwh)));
    satt("st-son2", tal(runda5(SP.kwh)));
    satt("st-mantis", tal(runda5(SP.kwh_mot_man_tis)));
    var O = R.oppet, typ = O.typer;
    satt("op-lunch", tal(typ[typ.length - 1].kwh));
    satt("op-stangd", tal(typ[0].kwh));
    satt("op-dag", tal(runda5(O.skillnad_8_17)));
    satt("ny-fore", tal(N.kw_fore));
    satt("ny-efter", tal(N.kw_efter));
    satt("ny-vanlig", tal(N.vanlig_kw_efter));
    satt("ny-kwh", tal(runda5(N.minskning_kwh)));
    satt("b-mellan1", tal(runda5(R.mellan[0].per_dygn)));
    satt("b-mellan2", tal(runda5(R.mellan[1].per_dygn)));
  }

  // ---------------------------------------------------------------- Tabell 1
  function tabell1() {
    var rader = [
      ["Utgångsnivå: måndag–tisdag, 0 °C ute", M.b[0], M.se[0], 0, false],
      ["Onsdag–torsdag, jämfört med måndag–tisdag", M.b[2], M.se[2], 0, true],
      ["Fredag", M.b[3], M.se[3], 0, true],
      ["Lördag", M.b[4], M.se[4], 0, true],
      ["Söndag", M.b[5], M.se[5], 0, true],
      ["1 °C kallare ute", -M.b[1], M.se[1], 1, true],
      ["Abonnerad kväll (två dygn)", M.b[6], M.se[6], 0, true],
      ["Efter 17 december (steget)", M.b[7], M.se[7], 0, true]
    ];
    document.getElementById("modellrader").innerHTML = rader.map(function (r) {
      return '<tr><th scope="row">' + r[0] + "</th><td>" + (r[4] ? tecken(r[1], r[3]) : tal(r[1], r[3])) +
        "</td><td>" + tal(r[2], r[3]) + "</td></tr>";
    }).join("");
  }

  // ---------------------------------------------------------------- Tabell 2
  function tabell2() {
    var senaste = "";
    document.getElementById("stegrader").innerHTML = R.steg.map(function (s) {
      var forst = s.namn !== senaste;
      senaste = s.namn;
      return "<tr><th scope=\"row\">" + (forst ? s.namn : "") + "</th><td>" + datumtext(s.start) + "</td><td>" +
        tecken(s.steg) + "</td><td>" + tal(s.se) + "</td><td>" + tal(s.minsta) + "</td><td>" + s.efter + "</td></tr>";
    }).join("");
    var h = R.steg.filter(function (s) { return s.matt === "hela" && s.start === R.andring; })[0];
    var d = R.steg.filter(function (s) { return s.matt === "dagtid" && s.start === R.andring; })[0];
    var u = R.steg.filter(function (s) { return s.matt === "uppvarmning" && s.start === R.andring; })[0];
    document.getElementById("steg-text").innerHTML =
      "Räknat från 17 december är skillnaden " + tecken(h.steg) + " ± " + tal(h.se) + " kWh per dygn för hela dygnet, " +
      tecken(d.steg) + " ± " + tal(d.se) + " för dagtid och " + tecken(u.steg) + " ± " + tal(u.se) +
      " för uppvärmningen kl. 07–09. Plustecken betyder mer el än väntat. Alla tre " +
      "ligger inom två gånger osäkerheten, alltså inom vanlig variation mellan dygn.";
  }

  // ---------------------------------------------------------------- Tabell 3
  function tabell3() {
    var n = SYN.nivaer;
    document.getElementById("synhuvud").innerHTML = "<tr><th scope=\"col\">Sänkning, °C</th>" +
      "<th scope=\"col\">Väntad minskning, kWh per dygn</th>" +
      n.map(function (x) {
        return "<th scope=\"col\">" + x.namn + " (" + x.efter + " dygn efter, gräns ≈ " + tal(runda5(x.minsta)) +
          " kWh per dygn)</th>";
      }).join("") + "</tr>";
    document.getElementById("synrader").innerHTML = SYN.tabell.map(function (r) {
      return "<tr><td>" + r.grad + "</td><td>" + tal(r.lag) + "–" + tal(r.hog) + "</td>" +
        n.map(function (x) { return "<td>" + r[x.namn] + "</td>"; }).join("") + "</tr>";
    }).join("");
    satt("syn-text", "Gränsen för fler dygn är en uppskattning. Den räknar med att osäkerheten följer antalet dygn " +
      "efter ändringen och att dygnens spridning är oförändrad.");
  }

  // ---------------------------------------------------------------- diagram
  function diagram1() {
    var B = 720, v0 = 52, hog = 10, topp = 28, botten = 262, max = 1400;
    var dagar = R.dagar, n = dagar.length, steg = (B - v0 - hog) / n, bw = steg * 0.76;
    var y = function (v) { return botten - v / max * (botten - topp); };
    var s = "";
    [0, 400, 800, 1200].forEach(function (v) {
      s += '<line x1="' + v0 + '" x2="' + (B - hog) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="' + (v0 - 6) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    });
    s += '<text x="4" y="14">kWh per dygn</text>';
    var andringsindex = 0;
    dagar.forEach(function (d, i) {
      var abon = R.abonnerad.indexOf(d.datum) >= 0;
      var farg = abon ? "#1f8a70" : (d.stangd ? "#8db4d6" : "#14568c");
      var x = v0 + i * steg + (steg - bw) / 2;
      var text = dagnamn(d.datum) + " " + datumtext(d.datum) + ": " + tal(d.kwh) + " kWh, ute " + tal(d.ute, 1) + " °C" +
        (abon ? ", restaurangen abonnerad" : "");
      s += '<rect class="stapel" tabindex="0" data-tips="' + text + '" x="' + x + '" y="' + y(d.kwh) +
        '" width="' + bw + '" height="' + (botten - y(d.kwh)) + '" fill="' + farg + '"><title>' + text + "</title></rect>";
      if (d.datum === R.andring) { andringsindex = i; }
      if (d.vdag === 6) {
        s += '<text x="' + (x + bw / 2) + '" y="' + (botten + 16) + '" text-anchor="middle" font-size="12">' + datumtext(d.datum) + "</text>";
      }
    });
    var xl = v0 + andringsindex * steg;
    s += '<line x1="' + xl + '" x2="' + xl + '" y1="' + (topp - 6) + '" y2="' + botten + '" stroke="#1c2833" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '<text x="' + (xl - 5) + '" y="' + (topp - 10) + '" text-anchor="end" font-size="13">17 december</text>';
    s += '<g class="teckenforklaring" font-size="13">' +
      '<rect x="52" y="290" width="12" height="12" fill="#8db4d6"/><text x="70" y="300">Restaurangen stängd</text>' +
      '<rect x="230" y="290" width="12" height="12" fill="#14568c"/><text x="248" y="300">Restaurangen öppen</text>' +
      '<rect x="408" y="290" width="12" height="12" fill="#1f8a70"/><text x="426" y="300">Abonnerad kväll</text></g>';
    document.getElementById("diagram1").innerHTML = svg("720 312",
      "Stapeldiagram över elen per dygn från 1 november till 31 december 2026, med ett streck vid 17 december.", s);
  }

  function diagram2() {
    var mt = R.mantis, p = mt.punkter;
    var x = function (t) { return 60 + (t + 6) / 16 * 640; };
    var y = function (v) { return 280 - (v - 400) / 800 * 250; };
    var s = "";
    for (var v = 400; v <= 1200; v += 200) {
      s += '<line x1="60" x2="700" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="52" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    }
    for (var t = -6; t <= 10; t += 2) {
      s += '<text x="' + x(t) + '" y="302" text-anchor="middle">' + t + "</text>";
    }
    s += '<text x="380" y="326" text-anchor="middle">Dygnets medeltemperatur ute, °C</text><text x="4" y="14">kWh per dygn</text>' +
      '<line x1="' + x(-5) + '" y1="' + y(mt.skarning + mt.lutning * -5) + '" x2="' + x(10) + '" y2="' + y(mt.skarning + mt.lutning * 10) +
      '" stroke="#14568c" stroke-width="2" stroke-dasharray="6 4"/>';
    p.forEach(function (q) {
      var text = dagnamn(q.datum) + " " + datumtext(q.datum) + ": " + tal(q.kwh) + " kWh, ute " + tal(q.ute, 1) + " °C";
      s += '<circle class="stapel" tabindex="0" data-tips="' + text + '" cx="' + x(q.ute) + '" cy="' + y(q.kwh) + '" r="6" fill="' +
        (q.efter ? "#fff" : "#14568c") + '" stroke="' + (q.efter ? "#d0661f" : "#14568c") + '" stroke-width="' + (q.efter ? 3 : 1) +
        '"><title>' + text + "</title></circle>";
    });
    s += '<g class="teckenforklaring" font-size="13"><circle cx="70" cy="346" r="6" fill="#14568c"/><text x="82" y="351">Före 17 december</text>' +
      '<circle cx="250" cy="346" r="6" fill="#fff" stroke="#d0661f" stroke-width="3"/><text x="262" y="351">Från 17 december</text>' +
      '<line x1="430" x2="460" y1="346" y2="346" stroke="#14568c" stroke-width="2" stroke-dasharray="6 4"/><text x="468" y="351">Anpassad linje</text></g>';
    document.getElementById("diagram2").innerHTML = svg("720 362",
      "Punktdiagram: elen per dygn mot utetemperatur för måndagar och tisdagar. Kallare dygn har mer el.", s);
    var efter = p.filter(function (q) { return q.efter; });
    document.getElementById("text-diagram2").innerHTML =
      "Dygn med stängd restaurang (måndag, tisdag, julafton och juldagen) är den renaste jämförelsen: elen kommer från badet och varmvattnet. " +
      "Linjen är anpassad på de " + mt.n_fore + " dygnen före den 15 december och visar ungefär " + tal(-mt.lutning) +
      " kWh per dygn mer för varje grad kallare. Av de " + efter.length + " dygnen efter ändringen (" +
      efter.map(function (q) { return datumtext(q.datum); }).join(", ") + ") ligger de flesta nära linjen. " +
      "Så få punkter räcker inte för en slutsats.";
  }

  function diagram3() {
    var P = R.prognos, rad = P.rader, band = 2 * P.rest;
    var lucka = 620 / rad.length, halv = lucka * 0.38;
    var x = function (i) { return 66 + lucka * (i + 0.5); };
    var y = function (v) { return 270 - (v - 500) / 700 * 240; };
    var s = "";
    for (var v = 500; v <= 1200; v += 100) {
      s += '<line x1="60" x2="700" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="52" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    }
    s += '<text x="4" y="14">kWh per dygn</text>';
    rad.forEach(function (r, i) {
      var text = dagnamn(r.datum) + " " + datumtext(r.datum) + ": faktiskt " + tal(r.faktisk) + " kWh, väntat " + tal(r.vantat) +
        " kWh (" + tecken(r.diff) + ")";
      s += '<rect x="' + (x(i) - halv) + '" y="' + y(r.vantat + band) + '" width="' + (2 * halv) + '" height="' + (y(r.vantat - band) - y(r.vantat + band)) +
        '" fill="#e3ebf3"/><line x1="' + (x(i) - halv) + '" x2="' + (x(i) + halv) + '" y1="' + y(r.vantat) + '" y2="' + y(r.vantat) +
        '" stroke="#566573" stroke-width="2"/><circle class="stapel" tabindex="0" data-tips="' + text + '" cx="' + x(i) + '" cy="' + y(r.faktisk) +
        '" r="6" fill="' + (r.efter ? "#d0661f" : "#14568c") + '"><title>' + text + "</title></circle>" +
        '<text x="' + x(i) + '" y="294" text-anchor="middle" font-size="11">' + dagnamn(r.datum) + '</text><text x="' + x(i) + '" y="308" text-anchor="middle" font-size="11">' + (+r.datum.slice(8)) + "</text>";
    });
    var delare = (x(1) + x(2)) / 2;
    s += '<line x1="' + delare + '" x2="' + delare + '" y1="24" y2="276" stroke="#1c2833" stroke-dasharray="5 4"/>' +
      '<text x="' + (delare + 6) + '" y="38" font-size="13">Från 17 december</text>';
    s += '<g class="teckenforklaring" font-size="13"><rect x="60" y="326" width="24" height="12" fill="#e3ebf3"/><text x="90" y="336">Väntat ± 2 × restspridning</text>' +
      '<line x1="290" x2="314" y1="332" y2="332" stroke="#566573" stroke-width="2"/><text x="320" y="336">Väntat</text>' +
      '<circle cx="410" cy="332" r="6" fill="#14568c"/><text x="422" y="336">Faktiskt före</text>' +
      '<circle cx="540" cy="332" r="6" fill="#d0661f"/><text x="552" y="336">Faktiskt efter</text></g>';
    document.getElementById("diagram3").innerHTML = svg("720 350",
      "Elen per dygn 15 till 31 december mot vad modellen väntade, med ett band för vanlig variation.", s);
    var efter = rad.filter(function (r) { return r.efter; });
    var medel = efter.reduce(function (a, r) { return a + r.diff; }, 0) / efter.length;
    document.getElementById("text-diagram3").innerHTML =
      "Modellen är här anpassad på tiden före den 15 december (" + P.n_fore + " dygn). Bandet är ±2 gånger restspridningen (±" +
      tal(runda5(band)) + " kWh per dygn), där de flesta vanliga dygn hamnar. Under 17–31 december ligger elen i genomsnitt " +
      tal(Math.abs(medel)) + " kWh per dygn " + (medel < 0 ? "under" : "över") + " det väntade. Fram till den 24 december följer " +
      "den modellen väl utom den 23, då restaurangen hade lunchöppet i stället för kvällsöppet. Den 25–27 ligger elen högre" +
      ". För nyårsafton är det väntade sänkt med " + tal(runda5(R.stangning.kwh)) + " kWh, eftersom bastun stängde kl. 17. Siffrorna under prickarna är datum i december.";
  }

  // ---------------------------------------------------------------- Diagram 4: effekt per kvart
  function diagram4() {
    var E = R.effekt;
    var fore = E[document.querySelector('input[name="fore"]:checked').value === "alla" ? "fore_alla" : "fore_lika"];
    var efter = E[document.getElementById("utan-jul").checked ? "efter_utan_jul" : "efter"];
    var v0 = 56, bredd = 650, topp = 22, botten = 270, ymax = 120;
    var x = function (i) { return v0 + i * bredd / 96; };
    var y = function (v) { return botten - v / ymax * (botten - topp); };
    function bana(serie) {
      var d = "";
      serie.forEach(function (v, i) {
        d += (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(v).toFixed(1) + " L" + x(i + 1).toFixed(1) + " " + y(v).toFixed(1) + " ";
      });
      return d;
    }
    var s = "";
    for (var v = 0; v <= ymax; v += 20) {
      s += '<line x1="' + v0 + '" x2="' + (v0 + bredd) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="' + (v0 - 6) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + "</text>";
    }
    for (var t = 0; t <= 24; t += 4) {
      s += '<text x="' + x(t * 4) + '" y="' + (botten + 18) + '" text-anchor="middle">' + t + "</text>";
    }
    s += '<text x="4" y="14">kW</text><text x="' + (v0 + bredd / 2) + '" y="' + (botten + 38) + '" text-anchor="middle">Klockslag</text>';
    s += '<path d="' + bana(fore.max) + '" fill="none" stroke="#14568c" stroke-width="1.6" stroke-dasharray="6 4"/>' +
      '<path d="' + bana(efter.max) + '" fill="none" stroke="#d0661f" stroke-width="1.6" stroke-dasharray="6 4"/>' +
      '<path d="' + bana(fore.medel) + '" fill="none" stroke="#14568c" stroke-width="2.6"/>' +
      '<path d="' + bana(efter.medel) + '" fill="none" stroke="#d0661f" stroke-width="2.6"/>';
    function kl(i) {
      var h = Math.floor(i / 4), m = (i % 4) * 15;
      return (h < 10 ? "0" : "") + h + "." + (m < 10 ? "0" : "") + m;
    }
    for (var i = 0; i < 96; i++) {
      var text = "Kl. " + kl(i) + ". Före: medel " + tal(fore.medel[i], 1) + " kW, max " + tal(fore.max[i], 1) +
        " kW. Efter: medel " + tal(efter.medel[i], 1) + " kW, max " + tal(efter.max[i], 1) + " kW";
      s += '<rect class="stapel" data-tips="' + text + '" x="' + x(i) + '" y="' + topp + '" width="' + (bredd / 96) + '" height="' + (botten - topp) +
        '" fill="transparent"><title>' + text + "</title></rect>";
    }
    var ly = botten + 56;
    s += '<g class="teckenforklaring" font-size="13">' +
      '<line x1="56" x2="84" y1="' + ly + '" y2="' + ly + '" stroke="#14568c" stroke-width="2.6"/><text x="90" y="' + (ly + 4) + '">Före, medel</text>' +
      '<line x1="200" x2="228" y1="' + ly + '" y2="' + ly + '" stroke="#14568c" stroke-width="1.6" stroke-dasharray="6 4"/><text x="234" y="' + (ly + 4) + '">Före, max</text>' +
      '<line x1="340" x2="368" y1="' + ly + '" y2="' + ly + '" stroke="#d0661f" stroke-width="2.6"/><text x="374" y="' + (ly + 4) + '">Efter, medel</text>' +
      '<line x1="490" x2="518" y1="' + ly + '" y2="' + ly + '" stroke="#d0661f" stroke-width="1.6" stroke-dasharray="6 4"/><text x="524" y="' + (ly + 4) + '">Efter, max</text></g>';
    document.getElementById("diagram4").innerHTML = svg("720 " + (ly + 14),
      "Effekt per kvart på dygnet i kW, före och efter 17 december. Fyra kurvor: medeleffekt och maxeffekt för varje period.", s);

    var dUte = efter.ute - fore.ute;
    var vader = dUte * R.modell.b[1];              // kWh per dygn, b[1] är kWh per grad (negativ)
    var skillnad = efter.dygnsmedel - fore.dygnsmedel;
    document.getElementById("text-diagram4").innerHTML =
      "<strong>Före</strong> (" + fore.namn + ", " + fore.dygn + " dygn, " + tal(fore.ute, 1) + " °C ute): medeleffekt över dygnet " +
      tal(fore.dygnsmedel, 1) + " kW, högsta kvartseffekt " + tal(fore.hogsta) + " kW. <strong>Efter</strong> (" + efter.namn + ", " + efter.dygn +
      " dygn, " + tal(efter.ute, 1) + " °C ute): " + tal(efter.dygnsmedel, 1) + " kW och " + tal(efter.hogsta) + " kW. Medeleffekten är " +
      tal(Math.abs(skillnad), 1) + " kW " + (skillnad < 0 ? "lägre" : "högre") + " efter, alltså ungefär " + tal(Math.abs(skillnad) * 24) + " kWh per dygn. " +
      "Perioderna har olika väder: efter är det " + tal(Math.abs(dUte), 1) + " °C " + (dUte >= 0 ? "varmare" : "kallare") +
      ", och enligt <a href=\"#Tabell1\">Tabell 1</a> förklarar det ungefär " + tal(Math.abs(vader) / 24, 1) + " kW (" + tal(Math.abs(vader)) +
      " kWh per dygn) " + (vader <= 0 ? "lägre" : "högre") + " effekt. Det mesta av skillnaden går alltså att förklara med vädret, och diagrammet säger inte hur mycket bastuerna bidrar med. " +
      "Maxeffekten bygger på " + efter.dygn + " dygn, och ett enda dygn kan styra den.";
  }

  // ---------------------------------------------------------------- Diagram 5 och Tabell 5-6: öppettiderna
  // Färgen följer dygnstypen. Lunchdygnen är måndag-tisdag och har därför samma blå, men streckad linje.
  var SERIEFARG = { mantis: "#257de0", onstors: "#f47230", fre: "#00b894", lor: "#f2a600", son: "#ee7fac", lunch: "#257de0" };
  var FRAN_START = ["mantis", "onstors", "lor", "lunch"];

  function kl2(h) { return (h < 10 ? "0" : "") + h; }

  function diagram5() {
    var valda = R.oppet.typer.filter(function (t) { return document.getElementById("serie-" + t.nyckel).checked; });
    var v0 = 56, bredd = 650, topp = 22, botten = 270, ymax = 90;
    var x = function (h) { return v0 + h * bredd / 24; };
    var y = function (v) { return botten - v / ymax * (botten - topp); };
    var s = "";
    for (var v = 0; v <= ymax; v += 30) {
      s += '<line x1="' + v0 + '" x2="' + (v0 + bredd) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="' + (v0 - 6) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + "</text>";
    }
    for (var t = 0; t <= 24; t += 4) {
      s += '<text x="' + x(t) + '" y="' + (botten + 20) + '" text-anchor="middle">' + t + "</text>";
    }
    s += '<text x="4" y="14">kW</text><text x="' + (v0 + bredd / 2) + '" y="' + (botten + 44) + '" text-anchor="middle">Klockslag</text>';
    valda.forEach(function (serie) {
      var d = serie.kw.map(function (v, h) {
        return (h === 0 ? "M" : "L") + x(h).toFixed(1) + " " + y(v).toFixed(1) + " L" + x(h + 1).toFixed(1) + " " + y(v).toFixed(1);
      }).join(" ");
      s += '<path d="' + d + '" fill="none" stroke="' + SERIEFARG[serie.nyckel] + '" stroke-width="2.4" stroke-linejoin="round"' +
        (serie.nyckel === "lunch" ? ' stroke-dasharray="7 4"' : "") + "/>";
    });
    for (var h = 0; h < 24; h++) {
      var text = "Kl. " + kl2(h) + "–" + kl2(h + 1) + ". " + (valda.length ? valda.map(function (serie) {
        return serie.namn + ": " + tal(serie.kw[h]) + " kW";
      }).join(". ") : "Ingen dygnstyp är vald");
      s += '<rect class="stapel" data-tips="' + text + '" x="' + x(h) + '" y="' + topp + '" width="' + (bredd / 24) + '" height="' +
        (botten - topp) + '" fill="transparent"><title>' + text + "</title></rect>";
    }
    document.getElementById("diagram5").innerHTML = svg("720 " + (botten + 52),
      "Linjediagram över medeleffekten i kW timme för timme för de valda dygnstyperna. Värdena finns i Tabell 6.", s);
  }

  function oppettider() {
    var typer = R.oppet.typer;
    document.getElementById("serieval").insertAdjacentHTML("beforeend", typer.map(function (t) {
      return '<label><input type="checkbox" id="serie-' + t.nyckel + '"' + (FRAN_START.indexOf(t.nyckel) >= 0 ? " checked" : "") + ">" +
        '<span class="streck' + (t.nyckel === "lunch" ? " streckad" : "") + '" style="border-color:' + SERIEFARG[t.nyckel] + '"></span>' +
        t.namn + ", " + (t.oppet === "stängt" ? "stängt" : "öppet " + t.oppet) + "</label>";
    }).join(""));
    document.getElementById("oppetrader").innerHTML = typer.map(function (t) {
      return '<tr><th scope="row">' + t.namn + "</th><td>" + t.oppet + "</td><td>" + tal(t.kwh) + "</td><td>" + t.dygn + "</td></tr>";
    }).join("");
    document.getElementById("timhuvud").innerHTML = '<tr><th scope="col">Timme</th>' + typer.map(function (t) {
      return '<th scope="col">' + t.namn + ", kW</th>";
    }).join("") + "</tr>";
    var rader = "";
    for (var h = 0; h < 24; h++) {
      rader += '<tr><th scope="row">' + kl2(h) + "–" + kl2(h + 1) + "</th>" + typer.map(function (t) {
        return "<td>" + tal(t.kw[h]) + "</td>";
      }).join("") + "</tr>";
    }
    document.getElementById("timrader").innerHTML = rader;
    document.getElementById("serieval").addEventListener("change", diagram5);
    diagram5();
  }

  // En länk till Tabell 6 öppnar den hopfällda tabellen.
  function oppnaTimvarden() {
    if (location.hash === "#Tabell6") {
      document.getElementById("timvarden").open = true;
      document.getElementById("Tabell6").scrollIntoView();
    }
  }

  function startaVal() {
    document.querySelectorAll('input[name="fore"], #utan-jul').forEach(function (e) {
      e.addEventListener("change", diagram4);
    });
  }

  // ---------------------------------------------------------------- Tabell 4 och texten om bastumätarna
  function bastu() {
    var B = R.bastu, S = B.sambandet;
    function rad(namn, kwh, per, nov) {
      return "<tr><th scope=\"row\">" + namn + "</th><td>" + tal(kwh) + "</td><td>" + tal(per) + "</td><td>" + nov + "</td></tr>";
    }
    document.getElementById("bastu-rader").innerHTML =
      rad("Dambastun", B.dam, B.dam / B.dygn, "–") +
      rad("Herrbastun", B.herr, B.herr / B.dygn, "–") +
      rad("Bastuerna tillsammans", B.tot, B.per_dygn, tal(B.november_per_dygn)) +
      rad("Varmvattnet", B.varmvatten, B.varmvatten_per_dygn, "–");
    satt("b-dygn", tal(B.dygn, 1));
    satt("b-vantat-fore", tal(runda5(B.vantat_fore)));
    satt("b-ute-fore", tal(B.ute_fore, 1));
    satt("b-fore-dygn", tal(B.fore_dygn));
    satt("b-efter-dygn", tal(B.efter_dygn));
    satt("b-efter", tal(runda5(B.efter_per_dygn)));
    satt("b-vantat-efter", tal(runda5(B.vantat_efter)));
    satt("b-ute-efter", tal(B.ute_efter, 1));
    satt("b-skillnad", tal(-B.skillnad));
    satt("b-skillnad2", tal(-B.skillnad));
    satt("b-osaker", tal(runda5(B.osaker)));
    satt("b-samband-k", tal(S.konstant));
    satt("b-samband-g", tal(-S.per_grad, 1));
    satt("b-rest", tal(S.rest));
    satt("b-huvud", tecken(B.huvud_steg));
    satt("b-huvud-se", tal(B.huvud_se));
    satt("b-sigma", tal(B.avstand_sigma, 1));
    satt("b-nov", tal(B.november_per_dygn));
    satt("b-per", tal(B.per_dygn));
  }

  // ---------------------------------------------------------------- värde vid pekning, direktlänkar, teknik
  function startaTips() {
    var tips = document.getElementById("stapeltips");
    function visa(e) {
      var t = e.target.getAttribute && e.target.getAttribute("data-tips");
      if (!t) { return; }
      tips.textContent = t;
      tips.hidden = false;
      var r = e.target.getBoundingClientRect();
      tips.style.left = Math.max(8, Math.min(window.innerWidth - tips.offsetWidth - 8, r.left + r.width / 2 - tips.offsetWidth / 2)) + "px";
      tips.style.top = Math.max(8, r.top - tips.offsetHeight - 8) + "px";
    }
    function dolj() { tips.hidden = true; }
    ["diagram1", "diagram2", "diagram3", "diagram4", "diagram5"].forEach(function (id) {
      var d = document.getElementById(id);
      d.addEventListener("pointerover", visa);
      d.addEventListener("pointerout", dolj);
      d.addEventListener("focusin", visa);
      d.addEventListener("focusout", dolj);
      d.addEventListener("pointerdown", visa);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { dolj(); } });
  }

  function meddela(text) {
    var ruta = document.getElementById("meddelande");
    ruta.textContent = text;
    ruta.hidden = false;
    clearTimeout(meddela.timer);
    meddela.timer = setTimeout(function () { ruta.hidden = true; }, 3500);
  }

  // Klick på en rubrik eller ett tabell- eller diagramnamn kopierar direktlänken.
  function startaAnkare() {
    document.querySelectorAll("h1[id], h2[id], caption[id], figcaption[id]").forEach(function (el) {
      var a = document.createElement("a");
      a.href = "#" + el.id;
      a.className = "ankarlank";
      a.textContent = "#";
      a.setAttribute("aria-label", "Direktlänk till avsnittet");
      el.classList.add("harankare");
      el.appendChild(a);
      el.addEventListener("click", function (e) {
        e.preventDefault();
        var url = location.href.split("#")[0] + "#" + el.id;
        history.replaceState(null, "", url);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(
            function () { meddela("Direktlänk kopierad: " + url); },
            function () { meddela("Direktlänken står i adressfältet."); });
        } else {
          meddela("Direktlänken står i adressfältet.");
        }
      });
    });
  }

  function startaTeknik() {
    var overlay = document.getElementById("techOverlay");
    document.getElementById("techBtn").addEventListener("click", function () { overlay.classList.add("show"); });
    document.getElementById("techClose").addEventListener("click", function () { overlay.classList.remove("show"); });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) { overlay.classList.remove("show"); }
    });
  }

  texter();
  bastu();
  tabell1();
  tabell2();
  tabell3();
  diagram1();
  diagram2();
  diagram3();
  diagram4();
  oppettider();
  window.addEventListener("hashchange", oppnaTimvarden);
  startaVal();
  startaTips();
  startaAnkare();
  startaTeknik();
  var mal = location.hash && document.getElementById(location.hash.slice(1));
  if (mal) { mal.scrollIntoView(); }
  oppnaTimvarden();
})();
