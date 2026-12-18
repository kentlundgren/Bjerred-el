/* flash_data.js
   Texterna till "Månadens flash" på temperatursidan: det som utmärkte månaden i utetemperatur,
   energi och effekt. Logik och utseende: ../manadens_flash.js och ../manadens_flash.css.

   SKAPAD 2026-12-14. Ny månad: lägg en post FÖRST i listan (nyaste först), med unikt id (ÅÅÅÅ-MM).
   Siffrorna kontrolleras mot temperatur_data.js (byggs av bygg_temperatur.py). Skriv inte orsaker
   som inte är kända. */
window.MANADENS_FLASH_PREFIX = 'bjerredTempFlash';   // eget minne, skilt från elöversiktens flash
window.MANADENS_FLASH = [
  {
    id: '2026-11',
    manad: 'November 2026',
    publicerad: '2026-12-14',
    rubrik: 'November: kallaste dygnet gav månadens högsta effekt, 100 kW',
    nyckelrad: '24 november: −1,6 °C ute i snitt och 100,5 kW mellan kl. 18 och 19.',
    text: [
      'Temperatur: månaden höll i snitt 4,2 °C, mot 11,4 °C i oktober och 5,8 °C i november 2025. ' +
        'Kallaste dygnet var tisdagen den 24 november, varmaste den 2 november (9,6 °C).',
      'Energi: badet (bastuaggregat och varmvatten) använde cirka 517 kWh per dygn, mot 390 i oktober (+33 %). ' +
        'Restaurangen gick från 314 till 367 kWh per dygn (+17 %).',
      'Effekt: tre dygn hade en timme på minst 90 kW. I oktober hade inget dygn det, och den högsta timmen var 84 kW.',
      'Värt att notera: november 2025 var varmare men badet drog ändå mer el, cirka 554 kWh per dygn. ' +
        'En del kan bero på att uppvärmningen då började tidigare på morgonen. Resten vet vi inte, ' +
        'eftersom temperaturen i bastun inte finns med här.'
    ],
    lar: 'kW är effekt, alltså hur mycket el som används just nu. kWh är energi, effekten gånger tiden. ' +
         '100 kW under en hel timme blir 100 kWh.',
    lank: { text: 'Fakturan för november, på elöversikten', href: '../../index.html#flash' },
    kalla: 'Mätvärden från Kraftringen och undermätarna, temperaturer beräknade för Bjärred av Open-Meteo.'
  }
];
