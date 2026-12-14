// Temperaturen och eleffekten 2026. Version 1.0, 2026-12-14.
(function () {
  "use strict";

  var DATA = window.TEMPERATUR_DATA;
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
    p.stangd = d.getDay() === 1 || d.getDay() === 2;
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

  function tabellKlasser(id, stangd) {
    document.getElementById(id).innerHTML = KLASSER.map(function (k) {
      var u = DATA.filter(function (p) {
        return p.stangd === stangd && p.temp >= k.fran && p.temp < k.till;
      });
      if (!u.length) { return ""; }
      return '<tr><th scope="row">' + k.namn + "</th><td>" + u.length + "</td><td>" +
        tal(medel(u, "kwh")) + "</td><td>" + tal(medel(u, "max")) + "</td><td>" +
        tal(medel(u, "kvall")) + "</td><td>" + tal(medel(u, "natt")) + "</td></tr>";
    }).join("");
  }

  function tabellKallaste() {
    var kalla = DATA.slice().sort(function (a, b) { return a.temp - b.temp; }).slice(0, 12);
    document.getElementById("kallrader").innerHTML = kalla.map(function (p) {
      return "<tr" + (p.stangd ? ' class="stangd"' : "") + '><th scope="row">' + p.namn + "</th><td>" +
        p.veckodag + "</td><td>" + tal(p.temp, 1) + "</td><td>" + tal(p.kwh) + "</td><td>" +
        tal(p.max) + "</td><td>" + tal(p.kvall) + "</td><td>" + tal(p.natt) + "</td></tr>";
    }).join("");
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
    DATA.forEach(function (p, i) {
      svg += '<circle data-i="' + i + '" class="' + (p.stangd ? "punkt-mt" : "punkt-os") +
        '" cx="' + x(p.temp).toFixed(1) + '" cy="' + y(p[falt]).toFixed(1) + '" r="3.5"/>';
    });
    var ruta = document.getElementById(id);
    ruta.innerHTML = svg + '</svg><div class="tips" hidden></div>';
    visaVarden(ruta, x, y, falt);
  }

  // Pekning eller tryck visar närmaste dygn.
  function visaVarden(ruta, x, y, falt) {
    var svg = ruta.querySelector("svg");
    var tips = ruta.querySelector(".tips");
    function visa(e) {
      var r = svg.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width * 720;
      var py = (e.clientY - r.top) / r.height * 370;
      var bast = null;
      var avstand = 400;
      DATA.forEach(function (p) {
        var a = Math.pow(x(p.temp) - px, 2) + Math.pow(y(p[falt]) - py, 2);
        if (a < avstand) { avstand = a; bast = p; }
      });
      if (!bast) { tips.hidden = true; return; }
      tips.innerHTML = "<strong>" + bast.namn + " (" + bast.veckodag + ")</strong><br>Ute " +
        tal(bast.temp, 1) + " °C<br>" + tal(bast.kwh) + " kWh under dygnet<br>Högsta timme " +
        tal(bast.max) + " kW";
      tips.hidden = false;
      var vanster = x(bast.temp) / 720 * r.width + 10;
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
    var kalla = DATA.filter(function (p) { return p.temp < 0; });
    var milda = DATA.filter(function (p) { return p.temp >= 15; });
    function okning(stangd) {
      var a = medel(kalla.filter(function (p) { return p.stangd === stangd; }), "kwh");
      var b = medel(milda.filter(function (p) { return p.stangd === stangd; }), "kwh");
      return Math.round((a / b - 1) * 100);
    }
    document.getElementById("svaret").textContent =
      "Ja, temperaturen har stor betydelse. Under dygn med en medeltemperatur under 0 °C har förbrukningen " +
      "i snitt varit ungefär " + okning(true) + "–" + okning(false) + " % högre än under dygn med 15 °C eller mer.";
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
  tabellKlasser("klasser-mt", true);
  tabellKlasser("klasser-os", false);
  tabellKallaste();
  diagram("diagram1", "kwh", "kWh per dygn", 400);
  diagram("diagram2", "max", "kW, högsta timmen", 20);
  startaAnkare();
  startaTeknik();
  var mal = location.hash && document.getElementById(location.hash.slice(1));
  if (mal) { mal.scrollIntoView(); }
})();
