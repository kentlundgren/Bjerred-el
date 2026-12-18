// Temperaturen och eleffekten 2026. Version 2.0, 2026-12-14.
// UPPDATERING 2026-12-14: badet och restaurangen var för sig per månad (undermätarna).
// UPPDATERING 2026-12-18: sammanfattningen anger även kWh per timme och per månad.
(function () {
  "use strict";

  var DATA = window.TEMPERATUR_DATA;
  var MANADER = window.TEMPERATUR_MANADER;
  var DAGAR = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
  var MAN = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti",
    "september", "oktober", "november", "december"];
  var KLASSER = [
    { namn: "Under 0 °C", fran: -99, till: 0 },
    { namn: "0 till 5 °C", fran: 0, till: 5 },
    { namn: "5 till 10 °C", fran: 5, till: 10 },
    { namn: "10 till 15 °C", fran: 10, till: 15 },
    { namn: "15 °C eller mer", fran: 15, till: 99 }
  ];

  DATA.forEach(function (p) {
    var d = new Date(p.datum + "T12:00:00");
    p.veckodag = DAGAR[d.getDay()];
    p.namn = d.getDate() + " " + MAN[d.getMonth()];
  });

  function tal(x, decimaler) {
    return x.toLocaleString("sv-SE", {
      minimumFractionDigits: decimaler || 0,
      maximumFractionDigits: decimaler || 0
    });
  }

  function medel(lista, falt) {
    return lista.reduce(function (s, p) { return s + p[falt]; }, 0) / lista.length;
  }

  function tabellKlasser() {
    document.getElementById("klassrader").innerHTML = KLASSER.map(function (k) {
      var u = DATA.filter(function (p) { return p.temp >= k.fran && p.temp < k.till; });
      if (!u.length) { return ""; }
      return '<tr><th scope="row">' + k.namn + "</th><td>" + u.length + "</td><td>" +
        tal(medel(u, "kwh")) + "</td><td>" + tal(medel(u, "max")) + "</td><td>" +
        tal(medel(u, "kvall")) + "</td><td>" + tal(medel(u, "natt")) + "</td></tr>";
    }).join("");
  }

  function tabellKallaste() {
    var kalla = DATA.slice().sort(function (a, b) { return a.temp - b.temp; }).slice(0, 12);
    document.getElementById("kallrader").innerHTML = kalla.map(function (p) {
      return '<tr><th scope="row">' + p.namn + "</th><td>" +
        p.veckodag + "</td><td>" + tal(p.temp, 1) + "</td><td>" + tal(p.kwh) + "</td><td>" +
        tal(p.max) + "</td><td>" + tal(p.kvall) + "</td><td>" + tal(p.natt) + "</td></tr>";
    }).join("");
  }

  function manadsnamn(nyckel) {
    return MAN[Number(nyckel.slice(5)) - 1] + " " + nyckel.slice(0, 4);
  }

  // Rät linje genom punkterna (minsta kvadratmetoden) och förklaringsgrad.
  function linje(lista, falt) {
    var mt = medel(lista, "temp");
    var mv = medel(lista, falt);
    var sxy = 0;
    var sxx = 0;
    var syy = 0;
    lista.forEach(function (p) {
      sxy += (p.temp - mt) * (p[falt] - mv);
      sxx += (p.temp - mt) * (p.temp - mt);
      syy += (p[falt] - mv) * (p[falt] - mv);
    });
    var k = sxy / sxx;
    return { k: k, m: mv - k * mt, r2: sxy * sxy / (sxx * syy) };
  }

  function tabellManader() {
    document.getElementById("manadsrader").innerHTML = MANADER.map(function (p) {
      return '<tr><th scope="row">' + manadsnamn(p.manad) + "</th><td>" + tal(p.temp, 1) + "</td><td>" +
        tal(p.bad) + "</td><td>" + tal(p.rest) + "</td></tr>";
    }).join("");
  }

  function diagramManader() {
    var x = function (t) { return 60 + (t + 3) / 23 * 645; };
    var y = function (v) { return 320 - v / 700 * 275; };
    var svg = '<svg viewBox="0 0 720 370" role="img" aria-label="Badets och restaurangens förbrukning ' +
      'per dygn mot månadens medeltemperatur.">';
    for (var v = 0; v <= 700; v += 100) {
      svg += '<line x1="60" x2="705" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="52" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    }
    for (var t = 0; t <= 20; t += 5) {
      svg += '<text x="' + x(t) + '" y="343" text-anchor="middle">' + t + "</text>";
    }
    svg += '<text x="382" y="366" text-anchor="middle">Månadens medeltemperatur, °C</text>' +
      '<text x="4" y="14">kWh per dygn</text>';
    [["bad", "#14568c"], ["rest", "#d0661f"]].forEach(function (s) {
      var l = linje(MANADER, s[0]);
      svg += '<line x1="' + x(-1) + '" y1="' + y(l.m - l.k) + '" x2="' + x(18) + '" y2="' + y(l.m + 18 * l.k) +
        '" stroke="' + s[1] + '" stroke-width="2" stroke-dasharray="6 4"/>';
    });
    MANADER.forEach(function (p) {
      var fore = p.manad < "2025-02";
      svg += '<circle cx="' + x(p.temp) + '" cy="' + y(p.rest) + '" r="5" class="punkt-os"/>' +
        '<circle cx="' + x(p.temp) + '" cy="' + y(p.bad) + '" r="5" class="' +
        (fore ? "punkt-fore" : "punkt-mt") + '"/>';
    });
    var ruta = document.getElementById("diagram1");
    ruta.innerHTML = svg + '</svg><div class="tips" hidden></div>';
    var punkter = [];
    MANADER.forEach(function (p) {
      ["bad", "rest"].forEach(function (f) {
        punkter.push({ x: x(p.temp), y: y(p[f]), text: "<strong>" + manadsnamn(p.manad) +
          "</strong><br>Ute " + tal(p.temp, 1) + " °C<br>Badet " + tal(p.bad) +
          " kWh per dygn<br>Restaurangen " + tal(p.rest) + " kWh per dygn" });
      });
    });
    visaVarden(ruta, punkter);
  }

  // Punktdiagram: dygnets medeltemperatur vågrätt, valt mått lodrätt.
  function diagram(id, falt, enhet, steg) {
    var tMin = -10;
    var tMax = 25;
    var topp = Math.ceil(Math.max.apply(null, DATA.map(function (p) { return p[falt]; })) / steg) * steg;
    var x = function (t) { return 60 + (t - tMin) / (tMax - tMin) * 645; };
    var y = function (v) { return 320 - v / topp * 275; };
    var svg = '<svg viewBox="0 0 720 370" role="img" aria-label="Punktdiagram: ' + enhet +
      ' per dygn mot utetemperaturen.">';
    for (var v = 0; v <= topp; v += steg) {
      svg += '<line x1="60" x2="705" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#d5dde5"/>' +
        '<text x="52" y="' + (y(v) + 5) + '" text-anchor="end">' + tal(v) + "</text>";
    }
    for (var t = tMin; t <= tMax; t += 5) {
      svg += '<text x="' + x(t) + '" y="343" text-anchor="middle">' + tal(t) + "</text>";
    }
    svg += '<text x="382" y="366" text-anchor="middle">Dygnets medeltemperatur, °C</text>' +
      '<text x="4" y="14">' + enhet + "</text>";
    var punkter = [];
    DATA.forEach(function (p) {
      svg += '<circle class="punkt-mt" cx="' + x(p.temp).toFixed(1) + '" cy="' + y(p[falt]).toFixed(1) +
        '" r="3"/>';
      punkter.push({ x: x(p.temp), y: y(p[falt]), text: "<strong>" + p.namn + " (" + p.veckodag +
        ")</strong><br>Ute " + tal(p.temp, 1) + " °C<br>" + tal(p.kwh) +
        " kWh under dygnet<br>Högsta timme " + tal(p.max) + " kW" });
    });
    var ruta = document.getElementById(id);
    ruta.innerHTML = svg + '</svg><div class="tips" hidden></div>';
    visaVarden(ruta, punkter);
  }

  // Pekning eller tryck visar närmaste punkt.
  function visaVarden(ruta, punkter) {
    var svg = ruta.querySelector("svg");
    var tips = ruta.querySelector(".tips");
    function visa(e) {
      var r = svg.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width * 720;
      var py = (e.clientY - r.top) / r.height * 370;
      var bast = null;
      var avstand = 400;
      punkter.forEach(function (p) {
        var a = Math.pow(p.x - px, 2) + Math.pow(p.y - py, 2);
        if (a < avstand) { avstand = a; bast = p; }
      });
      if (!bast) { tips.hidden = true; return; }
      tips.innerHTML = bast.text;
      tips.hidden = false;
      var vanster = bast.x / 720 * r.width + 10;
      if (vanster + tips.offsetWidth > r.width) { vanster -= tips.offsetWidth + 20; }
      tips.style.left = Math.max(0, vanster) + "px";
    }
    svg.addEventListener("pointermove", visa);
    svg.addEventListener("pointerdown", visa);
    svg.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") { tips.hidden = true; }
    });
  }

  function svaret() {
    var bad = linje(MANADER, "bad");
    var rest = linje(MANADER, "rest");
    var utan = linje(MANADER.filter(function (p) { return p.manad !== "2026-01" && p.manad !== "2026-02"; }), "rest");
    document.getElementById("svaret").textContent =
      "Temperaturen påverkar främst badet. Varje grad kallare månad har i snitt gett badet cirka " +
      tal(-bad.k) + " kWh mer per dygn, det vill säga cirka " + tal(-bad.k / 24, 1) +
      " kWh per timme och cirka " + tal(Math.round(-bad.k * 30 / 10) * 10) +
      " kWh på en månad. För restaurangen är det cirka " + tal(-rest.k) + " kWh per dygn (" +
      tal(-rest.k / 24, 1) + " per timme, cirka " + tal(Math.round(-rest.k * 30 / 10) * 10) +
      " på en månad). Utan januari och februari 2026 syns nästan inget samband för restaurangen.";
    document.getElementById("grad").textContent =
      "Förklaringsgraden (1 betyder att temperaturen följer skillnaderna mellan månaderna helt, 0 inte " +
      "alls) är " + tal(bad.r2, 2) + " för badet och " + tal(rest.r2, 2) + " för restaurangen, och " +
      tal(utan.r2, 2) + " för restaurangen utan januari och februari 2026.";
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

  svaret();
  tabellManader();
  tabellKlasser();
  tabellKallaste();
  diagramManader();
  diagram("diagram2", "kwh", "kWh per dygn", 400);
  diagram("diagram3", "max", "kW, högsta timmen", 20);
  startaAnkare();
  startaTeknik();
  var mal = location.hash && document.getElementById(location.hash.slice(1));
  if (mal) { mal.scrollIntoView(); }
})();
