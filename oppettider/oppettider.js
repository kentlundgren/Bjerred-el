// Senare öppning av badet. Version 1.8, 2026-12-14.
// UPPDATERING 2026-12-13: valbar uppvärmningstid före öppning, räkningen vid Diagram 3.
// UPPDATERING 2026-12-14: sammanfattningen skrivs som scenario. Version 1.6.
// UPPDATERING 2026-12-14: högsta uppmätta timme i Diagram 3. Version 1.7.
// UPPDATERING 2026-12-14: topplinjen gäller alla dagar 2026. Version 1.8.
// UPPDATERING 2026-12-13: dygnsdiagrammet visar det troliga utfallet, ytorna och effekten vid pekning.
// UPPDATERING 2026-12-13: januari–februari 2027, använt pris, andel av badets el.
// UPPDATERING 2026-12-13: stapeldiagram även för kronor.
// Data: oppettider_data.js (skapas av bygg_profiler.py).
(function () {
  "use strict";

  var DATA = window.OPPETTIDER_DATA;
  var NAMN = {
    "2026-05": "maj 2026", "2026-06": "juni 2026", "2026-07": "juli 2026",
    "2026-08": "augusti 2026", "2026-09": "september 2026",
    "2026-10": "oktober 2026", "2026-11": "november 2026"
  };
  var ANDEL = { lag: 0.5, trolig: 0.75, hog: 1 };
  var STEG = [];
  for (var s = 0.5; s <= 6; s += 0.5) { STEG.push(s); }
  var START = 14; // halvtimme nr 14 = 07.00, då uppvärmningen startar i dag

  var valOppnar = document.getElementById("oppnar");
  var valManad = document.getElementById("manad");
  var valForv = document.getElementById("forvarmning");

  // Så många timmar uppvärmningen flyttas. I dag börjar den 30 minuter före öppning.
  function skift(timmar) {
    return Math.max(0, timmar - (Number(valForv.value) - 0.5));
  }

  function klocka(timmar) {
    var halvor = Math.round((7.5 + timmar) * 2);
    var h = Math.floor(halvor / 2);
    return (h < 10 ? "0" : "") + h + (halvor % 2 ? ".30" : ".00");
  }

  function tal(x) {
    return Math.round(x).toLocaleString("sv-SE");
  }

  function hundra(x) {
    return tal(Math.round(x / 100) * 100);
  }

  function tio(x) {
    return tal(Math.round(x / 10) * 10);
  }

  // Dygnets 48 halvtimmar i kW, i dag och med öppningen framflyttad.
  function profiler(m, timmar) {
    var idag = [];
    for (var i = 0; i < 48; i++) { idag.push(m.profil[Math.floor(i / 2)]); }
    var ny = idag.slice();
    var n = skift(timmar) * 2;
    var toppen = [idag[START], idag[START + 1]];
    for (var j = 0; j < n; j++) { ny[START + j] = m.natt; }
    ny[START + n] = toppen[0];
    ny[START + n + 1] = toppen[1];
    return { idag: idag, ny: ny };
  }

  // Högsta besparingen per månad: kWh och kronor utan moms.
  function rakna(m, timmar) {
    var p = profiler(m, timmar);
    var kwh = 0;
    var kr = 0;
    for (var i = 0; i < 48; i++) {
      var skillnad = (p.idag[i] - p.ny[i]) / 2;
      kwh += skillnad;
      kr += skillnad * (m.spot[Math.floor(i / 2)] + m.avgifter) / 100;
    }
    return { kwh: kwh * m.dagar, kr: kr * m.dagar };
  }

  function sammanfatta(m, namn, timmar) {
    var r = rakna(m, timmar);
    var kwh = r.kwh * ANDEL.trolig;
    var exkl = r.kr * ANDEL.trolig;
    document.getElementById("kwh").textContent = tio(kwh);
    document.getElementById("exkl").textContent = hundra(exkl);
    document.getElementById("inkl").textContent = hundra(exkl * 1.25);
    document.getElementById("sammanfattning").textContent =
      "Scenario, inget är beslutat: tillfälligt reducerade öppettider i januari och februari 2027, räknat med förbrukning och " +
      "elpriser från " + namn + ". Om badet öppnade " + klocka(timmar) + " i stället för 07.30 skulle det kunna spara " +
      "i storleksordningen " + tio(kwh) + " kWh per månad (spann " + tio(r.kwh * ANDEL.lag) + "–" +
      tio(r.kwh * ANDEL.hog) + "). Det motsvarar cirka " + hundra(exkl) + " kr exklusive moms (spann " +
      hundra(r.kr * ANDEL.lag) + "–" + hundra(r.kr * ANDEL.hog) + " kr), eller cirka " +
      hundra(exkl * 1.25) + " kr inklusive moms.";

    var pris = r.kwh ? r.kr / r.kwh : m.medelpris;
    var medel = m.medelpris;
    document.getElementById("priset").textContent =
      "Elpris i räkningen: i medel " + kronor(pris) + " kr per kWh exklusive moms (" + kronor(pris * 1.25) +
      " inklusive). Det är spotpriset för de timmar som faller bort i " + namn + " plus nät, skatt och " +
      "påslag. Månadens genomsnitt över alla timmar var " + kronor(medel) + " kr exklusive moms, som " +
      "skulle ge cirka " + hundra(kwh * medel) + " kr per månad.";
    document.getElementById("badetsel").textContent = tal(m.kwhBad);
    vinter(r);
  }

  function kronor(x) {
    return x.toLocaleString("sv-SE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function procent(del, hel) {
    return (del / hel * 100).toLocaleString("sv-SE", { maximumFractionDigits: 1 }) + " %";
  }

  // r är högsta besparingen i vald månad; dagsvärdet räknas om till januari och februari 2027.
  function vinter(r) {
    var dagar = DATA[valManad.value].dagar;
    var kwhDag = r.kwh * ANDEL.trolig / dagar;
    var krDag = r.kr * ANDEL.trolig / dagar;
    var perioder = [
      ["Per dag", 1, null],
      ["Januari (31 dagar)", 31, 18836],
      ["Februari (28 dagar)", 28, 15660],
      ["Totalt januari och februari", 59, 18836 + 15660]
    ];
    document.getElementById("vinterrader").innerHTML = perioder.map(function (p, i) {
      var kwh = kwhDag * p[1];
      var kr = krDag * p[1];
      var avrunda = i === 0 ? tio : hundra;
      return "<tr" + (i === 3 ? ' class="vald"' : "") + "><td>" + p[0] + "</td>" +
        "<td>" + tio(kwh) + "</td>" +
        "<td>" + avrunda(kr) + "</td>" +
        "<td>" + avrunda(kr * 1.25) + "</td>" +
        "<td>" + (p[2] ? procent(kwh, p[2]) : "–") + "</td></tr>";
    }).join("");
  }

  function tabell(m, vald) {
    var rader = STEG.map(function (t) {
      var r = rakna(m, t);
      var kwh = r.kwh * ANDEL.trolig;
      return "<tr" + (t === vald ? ' class="vald"' : "") + ">" +
        "<td>" + klocka(t) + "</td>" +
        "<td>" + tio(kwh) + "</td>" +
        "<td>" + tio(r.kwh * ANDEL.lag) + "–" + tio(r.kwh * ANDEL.hog) + "</td>" +
        "<td>" + hundra(r.kr * ANDEL.trolig) + "</td>" +
        "<td>" + hundra(r.kr * ANDEL.trolig * 1.25) + "</td>" +
        "<td>" + procent(kwh, m.kwhBad) + "</td>" +
        "</tr>";
    });
    document.getElementById("tabellrader").innerHTML = rader.join("");
  }

  // falt: "kwh" eller "kr" (utan moms).
  function diagramStaplar(m, vald, falt, id, etikett) {
    var alla = STEG.map(function (t) { return { t: t, v: rakna(m, t)[falt] }; });
    var max = Math.max.apply(null, alla.map(function (a) { return a.v; }));
    var grov = max / 5;
    var bas = Math.pow(10, Math.floor(Math.log10(grov)));
    var steg = bas * [1, 2, 5, 10].filter(function (k) { return k * bas >= grov; })[0];
    var topp = Math.ceil(max / steg) * steg;
    var y = function (v) { return 280 - v / topp * 260; };
    var svg = '<svg viewBox="0 0 720 320" role="img" aria-label="' + etikett + '">';
    for (var v = 0; v <= topp; v += steg) {
      svg += '<line x1="72" x2="715" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="66" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    }
    alla.forEach(function (a, i) {
      var x = 78 + i * 53;
      svg += '<rect x="' + x + '" y="' + y(a.v * ANDEL.trolig) + '" width="40" height="' +
        (280 - y(a.v * ANDEL.trolig)) + '" fill="' + (a.t === vald ? "#14568c" : "#8db8dc") + '"/>' +
        '<line x1="' + (x + 20) + '" x2="' + (x + 20) + '" y1="' + y(a.v * ANDEL.hog) +
        '" y2="' + y(a.v * ANDEL.lag) + '" stroke="#1c2833" stroke-width="2"/>';
      if (i % 2 === 1) {
        svg += '<text x="' + (x + 20) + '" y="304" text-anchor="middle">' + klocka(a.t) + "</text>";
      }
    });
    document.getElementById(id).innerHTML = svg + "</svg>";
  }

  // Dygnet i det troliga utfallet: den andel som inte sparas läggs som längre
  // uppvärmning direkt efter den nya toppen, upp till toppens effekt.
  function troligtDygn(m, vald) {
    var p = profiler(m, vald);
    var ny = p.ny.slice();
    var hogst = 0;
    for (var i = 0; i < 48; i++) { hogst += (p.idag[i] - p.ny[i]) / 2; }
    var kvar = hogst * (1 - ANDEL.trolig) * 2; // i kW gånger halvtimmar
    for (var k = START + skift(vald) * 2 + 2; k < 44 && kvar > 0; k++) {
      var plats = Math.max(0, Math.min(kvar, p.idag[START] - ny[k]));
      ny[k] += plats;
      kvar -= plats;
    }
    return { idag: p.idag, ny: ny };
  }

  function en(x) {
    return x.toLocaleString("sv-SE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function halvtimme(i) {
    var h = Math.floor(i / 2);
    return (h < 10 ? "0" : "") + h + (i % 2 ? ".30" : ".00");
  }

  function diagramDygn(m, vald) {
    // Skriver ut årets högsta timme vid dess klockslag.
    function toppetikett() {
      var hog = Math.max.apply(null, window.OPPETTIDER_TOPPAR);
      var h = window.OPPETTIDER_TOPPAR.indexOf(hog);
      return '<text x="' + x(h * 2 + 1).toFixed(1) + '" y="' + (y(hog) - 5).toFixed(1) +
        '" text-anchor="middle" fill="#b03a2e" style="fill:#b03a2e;font-weight:600">' + tal(hog) + " kW</text>";
    }
    var p = troligtDygn(m, vald);
    var hogst = p.idag.map(function (v, i) { return window.OPPETTIDER_TOPPAR[Math.floor(i / 2)]; });
    var max = Math.max.apply(null, p.idag.concat(p.ny, hogst));
    p.hogst = hogst;
    var topp = Math.ceil(max / 20) * 20;
    var y = function (v) { return 260 - v / topp * 240; };
    var x = function (i) { return 50 + i * 13.8; };
    function linje(varden, farg, bredd) {
      var d = varden.map(function (v, i) {
        return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1) + "H" + x(i + 1).toFixed(1);
      }).join("");
      return '<path d="' + d + '" fill="none" stroke="' + farg + '" stroke-width="' + bredd + '"/>';
    }
    var svg = '<svg viewBox="0 0 720 300" tabindex="0" role="img" aria-label="Effekt över dygnet före och efter. ' +
      'Piltangenterna visar värdet för varje halvtimme.">';
    for (var v = 0; v <= topp; v += 20) {
      svg += '<line x1="50" x2="713" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="44" y="' + (y(v) + 5) + '" text-anchor="end">' + v + "</text>";
    }
    var bort = 0;
    var till = 0;
    for (var i = 0; i < 48; i++) {
      var skillnad = p.idag[i] - p.ny[i];
      if (skillnad > 0) { bort += skillnad / 2; } else { till -= skillnad / 2; }
      if (Math.abs(skillnad) > 0.01) {
        svg += '<rect x="' + x(i).toFixed(1) + '" y="' + y(Math.max(p.idag[i], p.ny[i])).toFixed(1) +
          '" width="13.9" height="' + (Math.abs(skillnad) / topp * 240).toFixed(1) +
          '" fill="' + (skillnad > 0 ? "#8fd19e" : "#f2a477") + '"/>';
      }
    }
    for (var h = 0; h <= 24; h += 4) {
      svg += '<text x="' + Math.min(50 + h * 27.6, 700) + '" y="284" text-anchor="middle">' + h + "</text>";
    }
    svg += linje(p.hogst, "#b03a2e", 1.5).replace("<path ", '<path stroke-dasharray="5 4" ') +
      linje(p.idag, "#99a3ad", 5) + linje(p.ny, "#14568c", 2.5) + toppetikett() +
      '<line id="markor" y1="20" y2="260" stroke="#1c2833" stroke-dasharray="4 3" visibility="hidden"/></svg>';

    var ruta = document.getElementById("diagram3");
    ruta.innerHTML = svg + '<div class="tips" hidden></div>';
    var netto = bort - till;
    document.getElementById("yta").innerHTML =
      "<strong>Sparat = grön yta minus orange yta</strong><br>" +
      '<span class="ruta gron"></span> Faller bort: ' + en(bort) + " kWh per dag<br>" +
      '<span class="ruta orange"></span> Tillkommer (ny topp och längre uppvärmning): −' + en(till) +
      " kWh per dag<br>" +
      "<strong>Netto: " + en(netto) + " kWh per dag, gånger " + m.dagar + " dagar = " + tio(netto * m.dagar) +
      " kWh per månad</strong>, cirka " + hundra(rakna(m, vald).kr * ANDEL.trolig) +
      " kr exklusive moms.<br>Badet öppnar " + klocka(vald) + " och värmen sätts på " +
      klocka(skift(vald) - 0.5) + " (i dag omkring 07.00).";
    visaVarden(ruta, p, x, vald);
  }

  // Effekten för en halvtimme visas vid pekning, tryck och med piltangenterna.
  function visaVarden(ruta, p, x, vald) {
    var svg = ruta.querySelector("svg");
    var tips = ruta.querySelector(".tips");
    var markor = svg.querySelector("#markor");
    var aktuell = 16;
    function visa(i) {
      aktuell = Math.max(0, Math.min(47, i));
      var mitt = x(aktuell) + 6.9;
      markor.setAttribute("x1", mitt);
      markor.setAttribute("x2", mitt);
      markor.setAttribute("visibility", "visible");
      tips.innerHTML = "<strong>kl. " + halvtimme(aktuell) + "–" + halvtimme(aktuell + 1) + "</strong><br>" +
        "I dag: " + tal(p.idag[aktuell]) + " kW<br>Öppnar " + klocka(vald) + ": " + tal(p.ny[aktuell]) + " kW<br>Högst 2026, alla dagar: " +
        tal(p.hogst[aktuell]) + " kW";
      tips.hidden = false;
      var bredd = svg.getBoundingClientRect().width;
      var vanster = mitt / 720 * bredd + 8;
      if (vanster + tips.offsetWidth > bredd) { vanster -= tips.offsetWidth + 16; }
      tips.style.left = Math.max(0, vanster) + "px";
    }
    function dolj() {
      tips.hidden = true;
      markor.setAttribute("visibility", "hidden");
    }
    function peka(e) {
      var r = svg.getBoundingClientRect();
      visa(Math.floor(((e.clientX - r.left) / r.width * 720 - 50) / 13.8));
    }
    svg.addEventListener("pointermove", peka);
    svg.addEventListener("pointerdown", peka);
    svg.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { dolj(); } });
    svg.addEventListener("focus", function () { visa(aktuell); });
    svg.addEventListener("blur", dolj);
    svg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        visa(aktuell + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
  }

  function rita() {
    var timmar = Number(valOppnar.value);
    var m = DATA[valManad.value];
    sammanfatta(m, NAMN[valManad.value], timmar);
    tabell(m, timmar);
    diagramStaplar(m, timmar, "kwh", "diagram1", "Sparade kWh per månad för varje öppningstid");
    diagramStaplar(m, timmar, "kr", "diagram2", "Sparade kronor per månad för varje öppningstid, exklusive moms");
    diagramDygn(m, timmar);
  }

  // Adressen bär valet, så att en länk visar samma scenario.
  function adress(ankare) {
    var q = "?oppnar=" + klocka(Number(valOppnar.value)).replace(".", ":") + "&manad=" + valManad.value +
      "&forvarmning=" + valForv.value;
    return location.href.split(/[?#]/)[0] + q + (ankare ? "#" + ankare : "");
  }

  function meddela(text) {
    var ruta = document.getElementById("meddelande");
    ruta.textContent = text;
    ruta.hidden = false;
    clearTimeout(meddela.timer);
    meddela.timer = setTimeout(function () { ruta.hidden = true; }, 3500);
  }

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
        var url = adress(el.id);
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

  function start() {
    var q = new URLSearchParams(location.search);
    STEG.forEach(function (t) {
      valOppnar.add(new Option(klocka(t), t));
    });
    Object.keys(DATA).forEach(function (k) {
      valManad.add(new Option(NAMN[k], k));
    });
    var onskad = STEG.filter(function (t) { return klocka(t).replace(".", ":") === q.get("oppnar"); })[0];
    valOppnar.value = onskad || 4.5;
    valManad.value = DATA[q.get("manad")] ? q.get("manad") : "2026-11";
    if (["0.5", "1", "1.5"].indexOf(q.get("forvarmning")) >= 0) { valForv.value = q.get("forvarmning"); }
    function byt() {
      history.replaceState(null, "", adress(location.hash.slice(1)));
      rita();
    }
    valOppnar.addEventListener("change", byt);
    valManad.addEventListener("change", byt);
    valForv.addEventListener("change", byt);
    startaAnkare();
    startaTeknik();
    rita();
    var mal = location.hash && document.getElementById(location.hash.slice(1));
    if (mal) { mal.scrollIntoView(); }
  }

  start();
})();
