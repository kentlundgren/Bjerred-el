// Beräkningskärna för oppettider/overslag/. Version 1.1, 2026-12-19.
// UPPDATERING 2026-12-19: profilsteg ger även ytorna sparas och tillkommer (Diagram 2). Version 1.1.
// Ren funktionsfil utan DOM, så att test_overslag.js kan köra den i Node.
// Formlerna står i SPEC.md (avsnitt 4). Profilen är medel för måndagar och tisdagar i månaden,
// 24 timvärden i kW, och uppvärmningen startar i halvtimme 14 (07.00).
(function (rot) {
  "use strict";

  var START = 14;          // halvtimme nr 14 = 07.00, då uppvärmningen startar i dag
  var FORSTA_BORTTAGNA = 15; // halvtimme nr 15 = 07.30, dagens öppning
  var MOMS = 1.25;

  // Så många timmar per dag som uppvärmningen flyttas. I dag startar den 0,5 timme före öppning.
  function skift(h, forv) {
    return Math.max(0, h - (forv - 0.5));
  }

  // Klockslag som text, ur timmar efter 07.30. klocka(4.5) = "12.00".
  function klocka(h) {
    var halvor = Math.round((7.5 + h) * 2);
    var tim = Math.floor(halvor / 2);
    return (tim < 10 ? "0" : "") + tim + (halvor % 2 ? ".30" : ".00");
  }

  // Klockslag då uppvärmningen startar: öppningen minus förvärmningen.
  function startTid(h, forv) {
    return klocka(h - forv);
  }

  // Dygnets 48 halvtimmar i kW, i dag och med öppningen framflyttad.
  function profiler(m, h, forv) {
    var idag = [];
    for (var i = 0; i < 48; i++) { idag.push(m.profil[Math.floor(i / 2)]); }
    var ny = idag.slice();
    var n = Math.round(skift(h, forv) * 2);
    var toppen = [idag[START], idag[START + 1]];
    for (var j = 0; j < n; j++) { ny[START + j] = m.natt; }
    ny[START + n] = toppen[0];
    ny[START + n + 1] = toppen[1];
    return { idag: idag, ny: ny };
  }

  function pris(m, i) {
    return (m.spot[Math.floor(i / 2)] + m.avgifter) / 100; // kr per kWh exklusive moms
  }

  // Stegen a till d (SPEC 4.2) per månad. Kronor exklusive moms.
  // h = timmar som tas bort, forv = förvärmning i timmar, f = andel som sparas (0–1).
  function profilsteg(m, h, forv, f) {
    var p = profiler(m, h, forv);
    var a = { kwh: 0, kr: 0 };
    var b = { kwh: 0, kr: 0 };
    var c = { kwh: 0, kr: 0 };
    var i;
    for (i = FORSTA_BORTTAGNA; i < FORSTA_BORTTAGNA + Math.round(2 * h); i++) {
      a.kwh += p.idag[i] / 2;
      a.kr += p.idag[i] / 2 * pris(m, i);
      b.kwh += (p.idag[i] - m.natt) / 2;
      b.kr += (p.idag[i] - m.natt) / 2 * pris(m, i);
    }
    var spar = 0;   // grön yta i Diagram 2: el som faller bort, kWh per dag
    var till = 0;   // orange yta: el som tillkommer när uppvärmningstoppen flyttas, kWh per dag
    for (i = 0; i < 48; i++) {
      var s = (p.idag[i] - p.ny[i]) / 2;
      c.kwh += s;
      c.kr += s * pris(m, i);
      if (s > 0) { spar += s; } else { till -= s; }
    }
    function dagar(x, andel) {
      return { kwh: x.kwh * m.dagar * andel, kr: x.kr * m.dagar * andel };
    }
    // Sparas minus tillkommer = steg c (högsta besparingen), per månad.
    return {
      a: dagar(a, 1), b: dagar(b, 1), c: dagar(c, 1), d: dagar(c, f), profil: p,
      ytor: { spar: spar * m.dagar, till: till * m.dagar, sparDag: spar, tillDag: till }
    };
  }

  // HE:s metod (SPEC 4.1): underlaget fördelas jämnt över dagens öppna timmar.
  // underlagKr är kronor per månad exklusive moms, underlagKwh kWh per månad.
  function heMetod(underlagKr, underlagKwh, h, T) {
    return { kwh: underlagKwh * h / T, kr: underlagKr * h / T };
  }

  var API = {
    START: START,
    MOMS: MOMS,
    skift: skift,
    klocka: klocka,
    startTid: startTid,
    profiler: profiler,
    profilsteg: profilsteg,
    heMetod: heMetod
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    rot.OVERSLAG = API;
  }
})(this);
