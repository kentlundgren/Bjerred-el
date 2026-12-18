// Temperaturen i bastun och elen. SKAPAD 2026-12-18, version 1.2.
// UPPDATERING 2026-12-18: per månad, valbar förbrukning och elpris, årsvärden vid pekning.
// UPPDATERING 2026-12-18: tabellen för ändrad måltemperatur.
// UPPDATERING 2026-12-18: avsvalningen i grader per timme i Tabell 2.
// UPPDATERING 2026-12-18: kurvan för avsvalningen över natten (Diagram 2, Tabell 5).
// UPPDATERING 2026-12-18: formlerna för kurvorna vid pekning och som text.
(function () {
  "use strict";

  var AVLASNINGAR = window.BASTU_AVLASNINGAR;
  var MANADER = window.BASTU_MANADER;

  function tal(x, decimaler) {
    return x.toLocaleString("sv-SE", {
      minimumFractionDigits: decimaler || 0,
      maximumFractionDigits: decimaler || 0
    });
  }

  function perDygn(p) {
    return p.kwh / p.dagar;
  }

  // Rät linje genom punkterna (minsta kvadratmetoden).
  function linje() {
    var mt = 0;
    var mv = 0;
    var sxy = 0;
    var sxx = 0;
    MANADER.forEach(function (p) {
      mt += p.ute / MANADER.length;
      mv += perDygn(p) / MANADER.length;
    });
    MANADER.forEach(function (p) {
      sxy += (p.ute - mt) * (perDygn(p) - mv);
      sxx += (p.ute - mt) * (p.ute - mt);
    });
    var k = sxy / sxx;
    return { k: k, m: mv - k * mt };
  }

  // Klockslaget ur texten "2026-12-18, omkring kl. 01.00", som minuter från ett datum.
  function minuter(tid) {
    var m = /(\d{4})-(\d\d)-(\d\d).*kl\. (\d\d)\.(\d\d)/.exec(tid);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : null;
  }

  // Grader per timme sedan förra avläsningen. Minus betyder att bastun svalnar.
  function takt(nu, fore, nyckel) {
    if (!fore) { return "–"; }
    var timmar = (minuter(nu.tid) - minuter(fore.tid)) / 60;
    if (!(timmar > 0)) { return "–"; }
    var v = (nu[nyckel] - fore[nyckel]) / timmar;
    return (v === 0 ? "0" : (v < 0 ? "−" : "+") + tal(Math.abs(v), 1));
  }

  function tabellAvlasningar() {
    document.getElementById("avlasningsrader").innerHTML = AVLASNINGAR.map(function (a, i) {
      var fore = i > 0 ? AVLASNINGAR[i - 1] : null;
      return '<tr><th scope="row">' + a.tid + "</th><td>" + a.dam + "</td><td>" + a.herr +
        "</td><td>" + takt(a, fore, "dam") + "</td><td>" + takt(a, fore, "herr") +
        "</td></tr>";
    }).join("");
  }

  // Kurvan för en bastu: temperatur efter t timmar från stängning.
  function kurva(m, s, t) {
    return m.ute + (s.start - m.ute) * Math.exp(-s.k * t);
  }

  // Timmar från stängning 21.45 till en avläsning, ur klockslaget i texten. Efter midnatt räknas
  // klockslaget som nästa dygn.
  function efterStangning(tid) {
    var m = /kl\. (\d\d)\.(\d\d)/.exec(tid);
    if (!m) { return null; }
    var c = +m[1] + +m[2] / 60;
    return (c < 12 ? c + 24 : c) - 21.75;
  }

  // Formeln för en kurva: T(t) = ute + (start - ute) · e^(-k · t), t i timmar efter stängning.
  function formelHtml(M, ser) {
    var s = M[ser];
    return "T(t) = " + tal(M.ute) + " + " + tal(s.start - M.ute) + " · e<sup>−" + tal(s.k, 4) + " · t</sup>";
  }

  function formelText(M, ser) {
    var s = M[ser];
    return "T(t) = " + tal(M.ute) + " + " + tal(s.start - M.ute) + " · e upphöjt till −" + tal(s.k, 4) +
      " gånger t, där t är timmar efter stängning 21.45";
  }

  function startaKurvtips(M) {
    var tips = document.getElementById("kurvtips");
    var tecken = { dam: "Dambastun", herr: "Herrbastun" };
    function visa(e) {
      var ser = e.target.getAttribute("data-ser");
      if (!ser) { return; }
      tips.innerHTML = "<strong>" + tecken[ser] + "</strong><br>" + formelHtml(M, ser) +
        "<br>T i °C, t i timmar efter 21.45";
      tips.hidden = false;
      var r = e.target.getBoundingClientRect();
      var px = e.clientX || (r.left + r.right) / 2;
      var py = e.clientY || (r.top + r.bottom) / 2;
      tips.style.left = Math.max(8, Math.min(px - tips.offsetWidth / 2, window.innerWidth - tips.offsetWidth - 8)) + "px";
      tips.style.top = Math.max(8, py - tips.offsetHeight - 14) + "px";
    }
    function dolj() { tips.hidden = true; }
    document.querySelectorAll(".kurvtraff").forEach(function (el) {
      el.addEventListener("pointermove", visa);
      el.addEventListener("pointerdown", visa);
      el.addEventListener("focus", visa);
      el.addEventListener("blur", dolj);
      el.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") { dolj(); }
      });
    });
    document.addEventListener("pointerdown", function (e) {
      if (!e.target.closest || !e.target.closest(".kurvtraff")) { dolj(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { dolj(); } });
    window.addEventListener("scroll", dolj, { passive: true });
  }

  function natt() {
    var M = window.BASTU_MODELL;
    var T = M.timmar;
    var x = function (t) { return 52 + t / T * 640; };
    var y = function (v) { return 300 - v / 80 * 260; };
    var svg = '<svg viewBox="0 0 720 395" role="img" aria-label="Beräknad temperatur i dambastun och ' +
      'herrbastun från stängning 21.45 till start 07.30, med avläsningarna.">';
    for (var v = 0; v <= 80; v += 10) {
      svg += '<line x1="52" x2="692" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="44" y="' + (y(v) + 5) + '" text-anchor="end">' + v + "</text>";
    }
    [["22.00", 0.25], ["00.00", 2.25], ["02.00", 4.25], ["04.00", 6.25], ["06.00", 8.25]].forEach(function (k) {
      svg += '<text x="' + x(k[1]) + '" y="322" text-anchor="middle">' + k[0] + "</text>";
    });
    svg += '<text x="4" y="16">°C</text>' +
      '<text x="372" y="346" text-anchor="middle">Klockslag, natten efter stängning</text>' +
      '<line x1="' + x(0) + '" x2="' + x(0) + '" y1="34" y2="300" stroke="#8695a4"/>' +
      '<text x="' + (x(0) + 5) + '" y="32">21.45 stängning</text>' +
      '<line x1="' + x(T) + '" x2="' + x(T) + '" y1="34" y2="300" stroke="#8695a4"/>' +
      '<text x="' + (x(T) - 5) + '" y="32" text-anchor="end">07.30 start</text>' +
      '<line x1="52" x2="692" y1="' + y(M.ute) + '" y2="' + y(M.ute) + '" stroke="#8695a4" stroke-dasharray="2 4"/>' +
      '<text x="' + (x(T) - 5) + '" y="' + (y(M.ute) - 6) + '" text-anchor="end">ute ' + M.ute + " °C</text>";
    [["dam", "#14568c"], ["herr", "#d0661f"]].forEach(function (b) {
      var punkter = [];
      for (var t = 0; t < T; t += 0.25) { punkter.push(x(t) + "," + y(kurva(M, M[b[0]], t))); }
      punkter.push(x(T) + "," + y(kurva(M, M[b[0]], T)));
      svg += '<polyline fill="none" stroke="' + b[1] + '" stroke-width="2.5" points="' + punkter.join(" ") + '"/>';
    });
    AVLASNINGAR.forEach(function (a) {
      var t = efterStangning(a.tid);
      if (t === null || t < 0 || t > T) { return; }
      [["dam", "#14568c"], ["herr", "#d0661f"]].forEach(function (b) {
        svg += '<circle cx="' + x(t) + '" cy="' + y(a[b[0]]) + '" r="5" fill="' + b[1] + '" stroke="#fff" stroke-width="1.5"><title>' +
          (b[0] === "dam" ? "Dambastun " : "Herrbastun ") + a.tid + ": " + a[b[0]] + " °C, beräknat " +
          tal(kurva(M, M[b[0]], t), 1) + " °C</title></circle>";
      });
    });
    svg += '<line x1="52" x2="82" y1="372" y2="372" stroke="#14568c" stroke-width="2.5"/>' +
      '<text x="88" y="377">dambastun</text>' +
      '<line x1="200" x2="230" y1="372" y2="372" stroke="#d0661f" stroke-width="2.5"/>' +
      '<text x="236" y="377">herrbastun</text>' +
      '<circle cx="358" cy="372" r="5" fill="#8695a4"/><text x="370" y="377">avläsning</text>';
    // Osynliga, bredare träffytor över kurvorna, så att formeln går att nå med mus, tangent och tryck.
    [["dam", "Dambastun"], ["herr", "Herrbastun"]].forEach(function (b) {
      var punkter = [];
      for (var t = 0; t < T; t += 0.25) { punkter.push(x(t) + "," + y(kurva(M, M[b[0]], t))); }
      punkter.push(x(T) + "," + y(kurva(M, M[b[0]], T)));
      svg += '<polyline class="kurvtraff" data-ser="' + b[0] + '" tabindex="0" fill="none" stroke="transparent" ' +
        'stroke-width="20" pointer-events="stroke" points="' + punkter.join(" ") + '" aria-label="' + b[1] +
        ": " + formelText(M, b[0]) + '"/>';
    });
    document.getElementById("diagram2").innerHTML = svg + "</svg>";
    startaKurvtips(M);
    document.getElementById("formler").innerHTML = [["dam", "Dambastun"], ["herr", "Herrbastun"]].map(function (b) {
      return "<li><strong>" + b[1] + ":</strong> " + formelHtml(M, b[0]) + "</li>";
    }).join("");

    document.getElementById("nattrader").innerHTML = [["21.45", 0], ["23.00", 1.25], ["01.00", 3.25],
      ["03.00", 5.25], ["05.00", 7.25], ["07.30", T]].map(function (r) {
      return '<tr><th scope="row">' + r[0] + "</th><td>" + tal(kurva(M, M.dam, r[1])) + "</td><td>" +
        tal(kurva(M, M.herr, r[1])) + "</td></tr>";
    }).join("");
    document.getElementById("halvtid-dam").textContent = tal(Math.LN2 / M.dam.k, 1);
    document.getElementById("halvtid-herr").textContent = tal(Math.LN2 / M.herr.k, 1);
    document.getElementById("slut-dam").textContent = tal(kurva(M, M.dam, T));
    document.getElementById("slut-herr").textContent = tal(kurva(M, M.herr, T));
  }

  function tabellManader() {
    document.getElementById("manadsrader").innerHTML = MANADER.map(function (p) {
      return '<tr><th scope="row">' + p.manad + " 2026</th><td>" + tal(p.ute, 1) + "</td><td>" +
        tal(p.kwh) + "</td><td>" + tal(perDygn(p)) + "</td></tr>";
    }).join("");
  }

  // kWh per dygn och grad: el per dygn delat med skillnaden mellan bastun och luften ute.
  function tabellGrad() {
    var falt = document.getElementById("drift");
    var t = Number(falt.value);
    var rader = document.getElementById("gradrader");
    if (!(t >= 60 && t <= 100)) {
      rader.innerHTML = '<tr><td colspan="4">Ange en temperatur mellan 60 och 100 °C.</td></tr>';
      return;
    }
    rader.innerHTML = MANADER.slice(-2).map(function (p) {
      return '<tr><th scope="row">' + p.manad.slice(0, 3) + " 2026</th><td>" + tal(perDygn(p)) + "</td><td>" +
        tal(t - p.ute, 1) + "</td><td><strong>" + tal(perDygn(p) / (t - p.ute), 1) + "</strong></td></tr>";
    }).join("");
  }

  // Ändrad måltemperatur. Per månad: vald månads el delad med skillnaden mellan 75 grader
  // och luften ute ger kWh per grad. Priserna är öppettidssidans, utan moms.
  var MAL = 75;
  var PRISER = window.OPPETTIDER_DATA;
  var NAMN = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti",
    "september", "oktober", "november", "december"];

  function prisnamn(nyckel) {
    return NAMN[Number(nyckel.slice(5)) - 1];
  }

  // Normalt pris: medel för maj–oktober 2026, månaderna före pristoppen i november.
  function prisFor(nyckel) {
    if (nyckel !== "normal") { return PRISER[nyckel].medelpris; }
    var n = ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"];
    return n.reduce(function (s, m) { return s + PRISER[m].medelpris; }, 0) / n.length;
  }

  function fyllVal() {
    document.getElementById("forbrukning").innerHTML = MANADER.map(function (p, i) {
      return '<option value="' + i + '">' + p.manad.toLowerCase() + " 2026</option>";
    }).join("");
    var nycklar = Object.keys(PRISER).sort();
    var val = document.getElementById("prismanad");
    val.innerHTML = nycklar.map(function (n) {
      return '<option value="' + n + '">' + prisnamn(n) + " 2026</option>";
    }).join("") + '<option value="normal">normalt, maj–oktober 2026</option>';
    val.value = nycklar[nycklar.length - 1];
  }

  function tecken(x) {
    return (x > 0 ? "+" : "−") + tal(Math.abs(x));
  }

  // Hela kronor avrundade till tiotal, kWh på ett år till hundratal.
  function tio(x) {
    return Math.round(x / 10) * 10;
  }

  function hundra(x) {
    return Math.round(x / 100) * 100;
  }

  function cell(varde, arstext, kostnad) {
    return '<td tabindex="0" data-ar="' + arstext + '"' + (kostnad && varde < 0 ? ' class="minus"' : "") +
      ">" + tecken(varde) + "</td>";
  }

  function tabellAndring() {
    var p = MANADER[Number(document.getElementById("forbrukning").value)];
    var nyckel = document.getElementById("prismanad").value;
    var pris = prisFor(nyckel);
    var perGradManad = p.kwh / (MAL - p.ute);
    var kwh = 0;
    var dagar = 0;
    var ute = 0;
    MANADER.forEach(function (m) {
      kwh += m.kwh;
      dagar += m.dagar;
      ute += m.ute * m.dagar;
    });
    var perGradAr = kwh / dagar / (MAL - ute / dagar) * 365;

    document.getElementById("priset").textContent = "Elpris i räkningen, " +
      (nyckel === "normal" ? "normalt (medel maj–oktober 2026): " : "som i " + prisnamn(nyckel) + " 2026: ") + tal(pris, 2) + " kr per kWh utan moms (" + tal(pris * 1.25, 2) + " kr med moms).";
    document.getElementById("andringsrader").innerHTML = [76, 74, 73, 72, 71, 70].map(function (t) {
      var el = (t - MAL) * perGradManad;
      var elAr = (t - MAL) * perGradAr;
      var kr = -el * pris;
      var krAr = -elAr * pris;
      return '<tr><th scope="row">' + t + " °C</th>" +
        cell(tio(el), "På ett år: " + tecken(hundra(elAr)) + " kWh", false) +
        cell(tio(kr), "På ett år: " + tecken(hundra(krAr)) + " kr utan moms", true) +
        cell(tio(kr * 1.25), "På ett år: " + tecken(hundra(krAr * 1.25)) + " kr med moms", true) + "</tr>";
    }).join("");
    document.getElementById("arstips").hidden = true;
  }

  // Årsvärdet visas vid pekning, tryck och tangentbordsfokus.
  function startaArstips() {
    var rader = document.getElementById("andringsrader");
    var tips = document.getElementById("arstips");
    function visa(e) {
      var td = e.target.closest("td[data-ar]");
      if (!td) { return; }
      tips.textContent = td.getAttribute("data-ar");
      tips.hidden = false;
      var r = td.getBoundingClientRect();
      var vanster = Math.min(r.right - tips.offsetWidth, window.innerWidth - tips.offsetWidth - 8);
      tips.style.left = Math.max(8, vanster) + "px";
      tips.style.top = (r.top - tips.offsetHeight - 4) + "px";
    }
    function dolj() { tips.hidden = true; }
    rader.addEventListener("pointerover", visa);
    rader.addEventListener("focusin", visa);
    rader.addEventListener("click", visa);
    rader.addEventListener("pointerout", function (e) {
      if (e.pointerType === "mouse") { dolj(); }
    });
    rader.addEventListener("focusout", dolj);
    window.addEventListener("scroll", dolj, { passive: true });
  }

  function diagram() {
    var x = function (t) { return 60 + (t + 3) / 23 * 645; };
    var y = function (v) { return 320 - v / 500 * 275; };
    var l = linje();
    var svg = '<svg viewBox="0 0 720 370" role="img" aria-label="Bastuaggregatens el per dygn mot ' +
      'månadens medeltemperatur ute, januari till november 2026.">';
    for (var v = 0; v <= 500; v += 100) {
      svg += '<line x1="60" x2="705" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="52" y="' + (y(v) + 5) + '" text-anchor="end">' + v + "</text>";
    }
    for (var t = 0; t <= 20; t += 5) {
      svg += '<text x="' + x(t) + '" y="343" text-anchor="middle">' + t + "</text>";
    }
    svg += '<text x="382" y="366" text-anchor="middle">Månadens medeltemperatur ute, °C</text>' +
      '<text x="4" y="14">kWh per dygn</text>' +
      '<line x1="' + x(-1) + '" y1="' + y(l.m - l.k) + '" x2="' + x(18) + '" y2="' + y(l.m + 18 * l.k) +
      '" stroke="#14568c" stroke-width="2" stroke-dasharray="6 4"/>';
    MANADER.forEach(function (p) {
      svg += '<circle class="punkt-mt" cx="' + x(p.ute) + '" cy="' + y(perDygn(p)) + '" r="5"><title>' +
        p.manad + ": ute " + tal(p.ute, 1) + " °C, " + tal(perDygn(p)) + " kWh per dygn</title></circle>";
    });
    document.getElementById("diagram1").innerHTML = svg + "</svg>";
    document.getElementById("lutning").textContent = tal(-l.k);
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

  tabellAvlasningar();
  tabellManader();
  diagram();
  natt();
  tabellGrad();
  fyllVal();
  tabellAndring();
  startaArstips();
  document.getElementById("forbrukning").addEventListener("change", tabellAndring);
  document.getElementById("prismanad").addEventListener("change", tabellAndring);
  document.getElementById("drift").addEventListener("input", tabellGrad);
  startaAnkare();
  startaTeknik();
  var mal = location.hash && document.getElementById(location.hash.slice(1));
  if (mal) { mal.scrollIntoView(); }
})();
