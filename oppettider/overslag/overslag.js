// Från överslag till uppmätt modell. Version 1.1, 2026-12-19.
// UPPDATERING 2026-12-19: Diagram 2 visar ytorna sparas (grön) och tillkommer (orange) med kWh. Version 1.1.
// Beräkningen ligger i kalkyl.js (OVERSLAG), data i ../oppettider_data.js.
// Valen ligger i adressen, så att en länk visar samma scenario.
(function () {
  "use strict";

  var K = window.OVERSLAG;
  var DATA = window.OPPETTIDER_DATA;
  var NAMN = {
    "2026-05": "maj 2026", "2026-06": "juni 2026", "2026-07": "juli 2026",
    "2026-08": "augusti 2026", "2026-09": "september 2026",
    "2026-10": "oktober 2026", "2026-11": "november 2026"
  };
  var HE_KR = 70000;      // HE:s uppskattning av föreningens andel av novemberräkningen
  var HE_TIMMAR = 390;    // 13 öppna timmar × 30 dagar
  var HE_BORTA = 165;     // 5,5 timmar × 30 dagar, så som HE skrivit
  var STEG = [];
  for (var s = 0.5; s <= 12.5; s += 0.5) { STEG.push(s); }

  function el(id) { return document.getElementById(id); }
  var val = {
    oppnar: el("oppnar"), forv: el("forvarmning"), andel: el("andel"), manad: el("manad"),
    timmar: el("timmar"), underlag: el("underlag"), moms: el("moms")
  };

  function tal(x) { return Math.round(x).toLocaleString("sv-SE"); }
  function hundra(x) { return tal(Math.round(x / 100) * 100); }
  function tio(x) { return tal(Math.round(x / 10) * 10); }
  function dec(x) {
    return x.toLocaleString("sv-SE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function nuLage() {
    var h = Number(val.oppnar.value);
    var m = DATA[val.manad.value];
    var T = Number(val.timmar.value);
    var f = Number(val.andel.value);
    var forv = Number(val.forv.value);
    // HE:s underlag: 70 000 kr (inkl. eller exkl. moms) eller kWh × månadens pris
    var kr;
    if (val.underlag.value === "he") {
      kr = val.moms.value === "inkl" ? HE_KR / K.MOMS : HE_KR;
    } else {
      kr = m.kwhBad * m.medelpris;
    }
    return {
      h: h, m: m, T: T, f: f, forv: forv, underlagKrExkl: kr,
      he: K.heMetod(kr, m.kwhBad, h, T),
      steg: K.profilsteg(m, h, forv, f),
      namn: NAMN[val.manad.value]
    };
  }

  function rad(celler, rubrikForst) {
    return "<tr>" + celler.map(function (c, i) {
      return (i === 0 && rubrikForst ? "<th scope=\"row\">" : "<td>") + c +
        (i === 0 && rubrikForst ? "</th>" : "</td>");
    }).join("") + "</tr>";
  }

  function timrad(L) {
    var s = K.skift(L.h, L.forv);
    el("timrad").innerHTML =
      "<strong>Öppnar " + K.klocka(L.h) + " i stället för 07.30: " + dec(L.h) + " timmar bort per dag.</strong> " +
      "Uppvärmningen startar " + K.startTid(L.h, L.forv) + ", så aggregaten står av " + dec(s) +
      " timmar längre varje dag än i dag (då de startar 07.00).";
  }

  function sammanfatta(L) {
    var d = L.steg.d;
    var c = L.steg.c;
    el("sammanfattning").textContent =
      "Om badet öppnade " + K.klocka(L.h) + " i stället för 07.30 (" + dec(L.h) + " timmar per dag), räknat med " +
      "förbrukning och priser från " + L.namn + ": HE:s metod ger cirka " + hundra(L.he.kr) + " kr per månad exklusive moms " +
      "(" + tio(L.he.kwh) + " kWh per månad). Den uppmätta modellen ger cirka " + hundra(d.kr) + " kr per månad exklusive moms (" +
      tio(d.kwh) + " kWh per månad), eller " + hundra(d.kr * K.MOMS) + " kr inklusive moms. HE:s metod ger alltså " +
      (d.kr > 0 ? "cirka " + (L.he.kr / d.kr).toLocaleString("sv-SE", { maximumFractionDigits: 1 }) + " gånger " : "") +
      "så mycket som den uppmätta modellen.";
    el("nk1").textContent = hundra(L.he.kr);
    el("nk2").textContent = hundra(d.kr);
    el("nk3").textContent = tio(d.kwh);
    el("spann").textContent = "Spann i den uppmätta modellen, andelen 50–100 %: " + hundra(c.kr * 0.5) + "–" + hundra(c.kr) +
      " kr per månad exklusive moms (" + tio(c.kwh * 0.5) + "–" + tio(c.kwh) + " kWh per månad). Uppskattning, inte mätning.";
  }

  function heTabell(L) {
    var uKr = val.moms.value === "inkl" ? HE_KR : HE_KR * K.MOMS; // 70 000 kr som HE:s belopp inklusive moms
    function celler(namn, bort, kvar, sa, kr) {
      return [namn, bort, kvar, sa, hundra(kr / K.MOMS), hundra(kr)];
    }
    var t = [
      celler("1. Kl 14, som HE skrivit", "5,5", "7,5", "165 / 390 × 70 000", uKr * HE_BORTA / HE_TIMMAR),
      celler("2. Kl 12, som HE skrivit", "5,5", "–", "165 / 390 × 70 000", uKr * HE_BORTA / HE_TIMMAR),
      celler("3. Kl 12, samma metod med dagens öppning 07.30", "4,5", "10", "4,5 / 14,5 × 70 000", uKr * 4.5 / 14.5),
      celler("4. Kl 14, samma metod med dagens öppning 07.30", "6,5", "8", "6,5 / 14,5 × 70 000", uKr * 6.5 / 14.5)
    ];
    el("herader").innerHTML = t.map(function (r) { return rad(r, true); }).join("");
  }

  function trappa(L) {
    var s = L.steg;
    var he = L.he;
    var namn = ["1. HE:s metod", "2. Uppmätt förbrukning, samma timmar", "3. Över nattnivån",
      "4. Med uppvärmningen som kommer tillbaka", "5. Troligt värde (andel som sparas)"];
    var varden = [{ kwh: he.kwh, kr: he.kr }, s.a, s.b, s.c, s.d];
    el("trapprader").innerHTML = varden.map(function (v, i) {
      return rad([namn[i], tio(v.kwh), hundra(v.kr), hundra(v.kr * K.MOMS),
        he.kwh > 0 ? Math.round(v.kwh / he.kwh * 100) + " %" : "–"], true);
    }).join("");
    return { namn: ["HE:s metod", "Uppmätt förbrukning", "Över nattnivån", "Efter uppvärmning", "Troligt värde"], varden: varden };
  }

  function starttider(L) {
    var rader = [{ h: 0, forv: 0.5 }];
    [4.5, 6.5].forEach(function (h) {
      [0.5, 1, 1.5].forEach(function (forv) { rader.push({ h: h, forv: forv }); });
    });
    el("starttider").innerHTML = rader.map(function (r) {
      var x = K.profilsteg(L.m, r.h, r.forv, L.f);
      var forvText = r.forv === 1 ? "1 timme" : r.forv === 1.5 ? "1,5 timmar" : "30 minuter";
      return rad([r.h === 0 ? "07.30 (i dag)" : K.klocka(r.h), forvText,
        K.startTid(r.h, r.forv), dec(K.skift(r.h, r.forv)), tio(x.d.kwh), hundra(x.d.kr)], true);
    }).join("");
  }

  // SVG-hjälpare
  function svgText(x, y, text, ankare, klass) {
    return "<text x=\"" + x + "\" y=\"" + y + "\" text-anchor=\"" + (ankare || "middle") + "\"" +
      (klass ? " class=\"" + klass + "\"" : "") + ">" + text + "</text>";
  }

  function diagramTrappa(T) {
    var b = 640;
    var hojd = 320;
    var topp = Math.max.apply(null, T.varden.map(function (v) { return v.kwh; }));
    var skala = (hojd - 110) / (topp || 1);
    var farger = ["#9aa7b4", "#c4ccd4", "#7fb0d8", "#3f86c4", "#14568c"];
    var ut = "<svg viewBox=\"0 0 " + b + " " + hojd + "\" role=\"img\" aria-label=\"Sparade kWh per månad, fem staplar\">";
    ut += "<line x1=\"10\" y1=\"" + (hojd - 60) + "\" x2=\"" + (b - 10) + "\" y2=\"" + (hojd - 60) + "\" stroke=\"#8a96a3\"/>";
    T.varden.forEach(function (v, i) {
      var x = 20 + i * 122;
      var h = Math.max(1, v.kwh * skala);
      var y = hojd - 60 - h;
      ut += "<rect x=\"" + x + "\" y=\"" + y + "\" width=\"96\" height=\"" + h + "\" fill=\"" + farger[i] + "\"/>";
      ut += svgText(x + 48, y - 8, tio(v.kwh) + " kWh", "middle", "rubrik");
      var ord = T.namn[i].split(" ");
      var mitt = Math.ceil(ord.length / 2);
      [ord.slice(0, mitt).join(" "), ord.slice(mitt).join(" ")].forEach(function (rad2, k) {
        ut += svgText(x + 48, hojd - 38 + k * 22, rad2, "middle", "rubrik");
      });
    });
    ut += "</svg>";
    el("diagram1").innerHTML = ut;
  }

  // Diagram 2: grå linje i dag, blå linje med vald öppning. Grön yta = el som faller bort (sparas),
  // orange yta = el som tillkommer när uppvärmningstoppen flyttas. Sparas minus tillkommer = steg c.
  function diagramDygn(L) {
    var p = L.steg.profil;
    var b = 640, hojd = 300, vm = 50, hm = 14, bt = 40;
    var topp = Math.ceil(Math.max.apply(null, p.idag) / 20) * 20;
    var x = function (i) { return vm + i * (b - vm - hm) / 48; };
    var y = function (v) { return hojd - bt - v / topp * (hojd - bt - 20); };
    function trappa2(vard, farg, bredd) {
      var pkt = [];
      vard.forEach(function (v, i) { pkt.push(x(i).toFixed(1) + "," + y(v).toFixed(1), x(i + 1).toFixed(1) + "," + y(v).toFixed(1)); });
      return "<polyline fill=\"none\" stroke=\"" + farg + "\" stroke-width=\"" + bredd + "\" points=\"" + pkt.join(" ") + "\"/>";
    }
    var ut = "<svg viewBox=\"0 0 " + b + " " + hojd + "\" role=\"img\" aria-label=\"Effekt över dygnet i dag och med vald öppning, med sparad och tillkommande el markerad\">";
    for (var g = 0; g <= topp; g += 20) {
      ut += "<line x1=\"" + vm + "\" y1=\"" + y(g) + "\" x2=\"" + (b - hm) + "\" y2=\"" + y(g) + "\" stroke=\"#e1e6eb\"/>";
      ut += svgText(vm - 6, y(g) + 5, Math.round(g), "end", "rubrik");
    }
    for (var t = 0; t <= 24; t += 4) {
      ut += svgText(x(t * 2) + (t === 24 ? -8 : 0), hojd - bt + 22, (t < 10 ? "0" : "") + t, "middle", "rubrik");
    }
    // Ytor, en halvtimme i taget
    var gron = [], orange = [];
    p.idag.forEach(function (v, i) {
      var diff = v - p.ny[i];
      if (Math.abs(diff) < 0.01) { return; }
      var farg = diff > 0 ? "#8fd19e" : "#f2a477";
      ut += "<rect x=\"" + x(i).toFixed(1) + "\" y=\"" + y(Math.max(v, p.ny[i])).toFixed(1) + "\" width=\"" +
        (x(i + 1) - x(i)).toFixed(1) + "\" height=\"" + (Math.abs(y(v) - y(p.ny[i]))).toFixed(1) + "\" fill=\"" + farg + "\"/>";
      (diff > 0 ? gron : orange).push({ i: i, diff: Math.abs(diff), mitt: (v + p.ny[i]) / 2 });
    });
    ut += trappa2(p.idag, "#8a96a3", 5) + trappa2(p.ny, "#14568c", 3);
    function plats(lista) {
      var tot = 0, xs = 0;
      lista.forEach(function (e) { tot += e.diff; xs += (e.i + 0.5) * e.diff; });
      return tot ? xs / tot : 0;
    }
    if (gron.length) {
      ut += svgText(x(plats(gron)), y(topp * 0.3), "sparas", "middle", "rubrik gronText");
    }
    if (orange.length) {
      var oi = plats(orange);
      var hogerut = x(oi) < b - 150;
      ut += svgText(x(oi) + (hogerut ? 22 : -22), y(p.ny[Math.round(oi - 0.5)]) + 4, "tillkommer", hogerut ? "start" : "end", "rubrik orangeText");
    }
    ut += "<text x=\"" + (b / 2) + "\" y=\"" + (hojd - 6) + "\" text-anchor=\"middle\" class=\"rubrik\">Klockan (timme)</text>";
    ut += "</svg>";
    el("diagram2").innerHTML = ut;

    // Räkningen under diagrammet
    var y2 = L.steg.ytor;
    var netto = y2.spar - y2.till;
    el("ytor").innerHTML =
      "<span class=\"ruta gron\"></span> <strong>Sparas:</strong> " + tio(y2.spar) + " kWh per månad (" + tal(y2.sparDag) +
      " kWh per dag) &nbsp; <span class=\"ruta orange\"></span> <strong>Tillkommer:</strong> " + tio(y2.till) + " kWh per månad (" +
      tal(y2.tillDag) + " kWh per dag).<br>" +
      "Sparas minus tillkommer = <strong>" + tio(netto) + " kWh per månad</strong> (högsta värdet, steg 4 i Tabell 2). " +
      "Med andelen " + Math.round(L.f * 100) + " % blir det <strong>" + tio(netto * L.f) + " kWh per månad</strong>, det troliga värdet.";
  }

  function rita() {
    var L = nuLage();
    timrad(L);
    sammanfatta(L);
    heTabell(L);
    var T = trappa(L);
    diagramTrappa(T);
    starttider(L);
    diagramDygn(L);
  }

  // Underlaget "HE:s uppskattning" gäller bara november.
  function underlagGiltigt() {
    var heAlt = val.underlag.querySelector("option[value=he]");
    var nov = val.manad.value === "2026-11";
    heAlt.disabled = !nov;
    if (!nov && val.underlag.value === "he") { val.underlag.value = "faktura"; }
  }

  function adress(ankare) {
    var q = [];
    q.push("oppnar=" + K.klocka(Number(val.oppnar.value)).replace(".", ":"));
    q.push("forv=" + val.forv.value);
    q.push("andel=" + Math.round(Number(val.andel.value) * 100));
    q.push("manad=" + val.manad.value);
    q.push("T=" + val.timmar.value);
    q.push("underlag=" + val.underlag.value);
    q.push("moms=" + val.moms.value);
    return location.href.split(/[?#]/)[0] + "?" + q.join("&") + (ankare ? "#" + ankare : "");
  }

  function meddela(text) {
    var ruta = el("meddelande");
    ruta.textContent = text;
    ruta.hidden = false;
    clearTimeout(meddela.timer);
    meddela.timer = setTimeout(function () { ruta.hidden = true; }, 3500);
  }

  function startaAnkare() {
    document.querySelectorAll("h1[id], h2[id], caption[id], figcaption[id]").forEach(function (e) {
      var a = document.createElement("a");
      a.href = "#" + e.id;
      a.className = "ankarlank";
      a.textContent = "#";
      a.setAttribute("aria-label", "Direktlänk till avsnittet");
      e.classList.add("harankare");
      e.appendChild(a);
      e.addEventListener("click", function (ev) {
        ev.preventDefault();
        var url = adress(e.id);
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
    var overlay = el("techOverlay");
    el("techBtn").addEventListener("click", function () { overlay.classList.add("show"); });
    el("techClose").addEventListener("click", function () { overlay.classList.remove("show"); });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) { overlay.classList.remove("show"); }
    });
  }

  // Hänvisningar som "Tabell 2" och "Diagram 1" i löptext blir länkar (regel 14).
  function lankaReferenser() {
    var mal = {};
    document.querySelectorAll("caption[id], figcaption[id]").forEach(function (c) { mal[c.id] = true; });
    var walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
    var noder = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (/(Tabell|Diagram) \d/.test(n.nodeValue) && !n.parentNode.closest("a, caption, figcaption, th, script")) { noder.push(n); }
    }
    noder.forEach(function (n) {
      var delar = n.nodeValue.split(/((?:Tabell|Diagram) \d)/);
      if (delar.length < 2) { return; }
      var frag = document.createDocumentFragment();
      delar.forEach(function (d) {
        var id = d.replace(" ", "");
        if (/^(Tabell|Diagram) \d$/.test(d) && mal[id]) {
          var a = document.createElement("a");
          a.href = "#" + id;
          a.textContent = d;
          frag.appendChild(a);
        } else {
          frag.appendChild(document.createTextNode(d));
        }
      });
      n.parentNode.replaceChild(frag, n);
    });
  }

  function start() {
    var q = new URLSearchParams(location.search);
    STEG.forEach(function (t) { val.oppnar.add(new Option(K.klocka(t), t)); });
    Object.keys(DATA).forEach(function (k) { val.manad.add(new Option(NAMN[k], k)); });
    var onskad = STEG.filter(function (t) { return K.klocka(t).replace(".", ":") === q.get("oppnar"); })[0];
    val.oppnar.value = onskad || 4.5;
    val.manad.value = DATA[q.get("manad")] ? q.get("manad") : "2026-11";
    var sattVal = [["forv", ["0.5", "1", "1.5"]], ["andel", ["50", "60", "75", "90", "100"]],
      ["T", ["14.5", "13"]], ["underlag", ["he", "faktura"]], ["moms", ["inkl", "exkl"]]];
    sattVal.forEach(function (sv) {
      var v = q.get(sv[0]);
      if (sv[1].indexOf(v) < 0) { return; }
      if (sv[0] === "forv") { val.forv.value = v; }
      if (sv[0] === "andel") { val.andel.value = String(Number(v) / 100); }
      if (sv[0] === "T") { val.timmar.value = v; }
      if (sv[0] === "underlag") { val.underlag.value = v; }
      if (sv[0] === "moms") { val.moms.value = v; }
    });
    underlagGiltigt();
    function byt() {
      underlagGiltigt();
      history.replaceState(null, "", adress(location.hash.slice(1)));
      rita();
    }
    Object.keys(val).forEach(function (k) { val[k].addEventListener("change", byt); });
    el("kl12").addEventListener("click", function () { val.oppnar.value = 4.5; byt(); });
    el("kl14").addEventListener("click", function () { val.oppnar.value = 6.5; byt(); });
    startaAnkare();
    startaTeknik();
    rita();
    lankaReferenser();
    var mal = location.hash && document.getElementById(location.hash.slice(1));
    if (mal) { mal.scrollIntoView(); }
  }

  start();
})();
