// Temperaturen i bastun och elen. SKAPAD 2026-12-18, version 1.1.
// UPPDATERING 2026-12-18: tabellen för ändrad måltemperatur.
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

  function tabellAvlasningar() {
    document.getElementById("avlasningsrader").innerHTML = AVLASNINGAR.map(function (a) {
      return '<tr><th scope="row">' + a.tid + "</th><td>" + a.dam + "</td><td>" + a.herr +
        "</td><td>" + a.lage + "</td></tr>";
    }).join("");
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

  // Ändrad måltemperatur: kWh per grad ur hela perioden, räknat från 75 grader.
  function tabellAndring() {
    var mal = 75;
    var kwh = 0;
    var dagar = 0;
    var ute = 0;
    MANADER.forEach(function (p) {
      kwh += p.kwh;
      dagar += p.dagar;
      ute += p.ute * p.dagar;
    });
    var grad = kwh / dagar / (mal - ute / dagar);
    var pris = Number(document.getElementById("pris").value);
    function tecken(x, decimaler) {
      return (x > 0 ? "+" : "−") + tal(Math.abs(x), decimaler);
    }
    document.getElementById("andringsrader").innerHTML = [77, 76, 74, 73, 70].map(function (t) {
      var dygn = (t - mal) * grad;
      var ar = Math.round(dygn * 365 / 100) * 100;
      var kr = Math.round(-ar * pris / 100) * 100;
      return '<tr><th scope="row">' + t + " °C</th><td>" + tecken(dygn, 1) + "</td><td>" + tecken(ar) +
        '</td><td' + (kr < 0 ? ' class="minus"' : "") + ">" + (pris > 0 ? tecken(kr) : "–") + "</td></tr>";
    }).join("");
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
  tabellGrad();
  tabellAndring();
  document.getElementById("pris").addEventListener("input", tabellAndring);
  document.getElementById("drift").addEventListener("input", tabellGrad);
  startaAnkare();
  startaTeknik();
  var mal = location.hash && document.getElementById(location.hash.slice(1));
  if (mal) { mal.scrollIntoView(); }
})();
