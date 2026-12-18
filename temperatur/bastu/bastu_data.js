// Uppgifter till bastusidan. SKAPAD 2026-12-18.
// Ändras för hand: nya avläsningar läggs sist i BASTU_AVLASNINGAR, nya månader sist i BASTU_MANADER.

// Temperaturen i bastun, avläst i appen MySentio. Grader Celsius.
window.BASTU_AVLASNINGAR = [
  { tid: "2026-12-18, omkring kl. 01.00", dam: 46, herr: 40, lage: "Efter stängning" },
  { tid: "2026-12-18, omkring kl. 01.10", dam: 45, herr: 40, lage: "Efter stängning" },
  { tid: "2026-12-18, omkring kl. 01.25", dam: 44, herr: 39, lage: "Efter stängning" },
  { tid: "2026-12-18, omkring kl. 02.50", dam: 39, herr: 33, lage: "Efter stängning" },
  { tid: "2026-12-18, omkring kl. 03.10", dam: 33, herr: 32, lage: "Efter stängning" },
  { tid: "2026-12-18, omkring kl. 03.26", dam: 30, herr: 29, lage: "Efter stängning" }
];

// Bastuaggregatens undermätare (kWh under månaden) och månadens medeltemperatur ute.
// Januari–september: Spotpris/data/avlasning_data.js (kWh per dag gånger dagar).
// Oktober och november: data.md. Utetemperatur: ../data/temp_manad.json (Open-Meteo).
window.BASTU_MANADER = [
  { manad: "Januari", dagar: 31, kwh: 14729, ute: -0.9 },
  { manad: "Februari", dagar: 28, kwh: 11839, ute: -1.0 },
  { manad: "Mars", dagar: 31, kwh: 12760, ute: 4.8 },
  { manad: "April", dagar: 30, kwh: 11225, ute: 6.9 },
  { manad: "Maj", dagar: 31, kwh: 9024, ute: 11.8 },
  { manad: "Juni", dagar: 30, kwh: 7431, ute: 17.0 },
  { manad: "Juli", dagar: 31, kwh: 8771, ute: 18.0 },
  { manad: "Augusti", dagar: 31, kwh: 8807, ute: 17.5 },
  { manad: "September", dagar: 30, kwh: 10101, ute: 15.4 },
  { manad: "Oktober", dagar: 31, kwh: 10716, ute: 11.4 },
  { manad: "November", dagar: 30, kwh: 12590, ute: 4.2 }
];

// Avsvalningen över natten efter stängning 21.45 till start 07.30 (9,75 timmar).
// Kurvan är temperatur = ute + (start - ute) * exp(-k * timmar sedan stängning), med start 75 °C
// (måltemperaturen) vid stängning. k är anpassat 2026-12-18 med minsta kvadrat till nattens
// avläsningar (dambastun utan kl. 03.10) och ändras inte när nya avläsningar kommer, så att de
// kan jämföras med kurvan.
window.BASTU_MODELL = {
  ute: 2,
  timmar: 9.75,
  dam: { start: 75, k: 0.1473 },
  herr: { start: 75, k: 0.1802 }
};
