// Test för kalkyl.js mot facit i SPEC.md (Tabell 7, november 2026).
// Körs med: node test_overslag.js
"use strict";
var assert = require("assert");
var path = require("path");

global.window = {};
require(path.join(__dirname, "..", "oppettider_data.js"));
var K = require("./kalkyl.js");
var m = global.window.OPPETTIDER_DATA["2026-11"];

var fel = 0;
function nara(namn, varde, facit, tolerans) {
  try {
    assert.ok(Math.abs(varde - facit) <= tolerans,
      namn + ": " + varde.toFixed(2) + " skiljer från facit " + facit + " med mer än " + tolerans);
    console.log("ok   " + namn + " = " + varde.toFixed(1));
  } catch (e) {
    fel++;
    console.log("FEL  " + e.message);
  }
}

// [öppnar efter 07.30 i timmar, förvärmning, a, b, c, d, kr exkl. moms (troligt)]
var facit = [
  [1, 1, 1461, 1122, 340, 255, 881],
  [4.5, 0.5, 5038, 3512, 3107, 2330, 8541],
  [4.5, 1, 5038, 3512, 2730, 2047, 7577],
  [4.5, 1.5, 5038, 3512, 2359, 1769, 6598],
  [6.5, 0.5, 7179, 4974, 4554, 3416, 12097],
  [6.5, 1, 7179, 4974, 4192, 3144, 11218],
  [6.5, 1.5, 7179, 4974, 3838, 2878, 10361]
];
facit.forEach(function (r) {
  var s = K.profilsteg(m, r[0], r[1], 0.75);
  var t = "öppnar " + K.klocka(r[0]) + ", förvärmning " + r[1];
  nara(t + ", steg a", s.a.kwh, r[2], 1);
  nara(t + ", steg b", s.b.kwh, r[3], 1);
  nara(t + ", steg c", s.c.kwh, r[4], 1);
  nara(t + ", steg d", s.d.kwh, r[5], 1);
  nara(t + ", troligt kr exkl. moms", s.d.kr, r[6], 1);
});

// HE:s metod: underlag 15 498 kWh och 70 000 kr inklusive moms (56 000 kr exklusive moms).
var he = [
  [4.5, 13, 5365, 24231, 19385],
  [6.5, 13, 7749, 35000, 28000],
  [4.5, 14.5, 4810, 21724, 17379],
  [6.5, 14.5, 6947, 31379, 25103]
];
he.forEach(function (r) {
  var x = K.heMetod(56000, m.kwhBad, r[0], r[1]);
  var t = "HE:s metod, " + K.klocka(r[0]) + ", T " + r[1];
  nara(t + ", kWh", x.kwh, r[2], 1);
  nara(t + ", kr exkl. moms", x.kr, r[4], 1);
  nara(t + ", kr inkl. moms", x.kr * K.MOMS, r[3], 1);
});

// Ytorna i Diagram 2 (SPEC 4.2): sparas minus tillkommer = steg c. Facit för 12.00, förvärmning 1 timme.
var y = K.profilsteg(m, 4.5, 1, 0.75);
nara("sparas, 12.00/1 timme (kWh per månad)", y.ytor.spar, 3552, 1);
nara("tillkommer, 12.00/1 timme (kWh per månad)", y.ytor.till, 822, 1);
nara("sparas minus tillkommer = steg c", y.ytor.spar - y.ytor.till, y.c.kwh, 0.001);

// Gränsfall
assert.strictEqual(K.profilsteg(m, 0, 0.5, 0.75).c.kwh, 0, "öppnar 07.30 ger 0");
assert.strictEqual(K.profilsteg(m, 0.5, 1, 0.75).c.kwh, 0, "förvärmning minus 0,5 timme minst lika stor som h ger 0");
assert.strictEqual(K.klocka(4.5), "12.00");
assert.strictEqual(K.klocka(6.5), "14.00");
assert.strictEqual(K.startTid(4.5, 1), "11.00");
assert.strictEqual(K.startTid(6.5, 0.5), "13.30");
assert.strictEqual(K.skift(4.5, 1), 4);
console.log("ok   gränsfall");

if (fel) {
  console.log(fel + " fel");
  process.exit(1);
}
console.log("Alla test gick igenom.");
