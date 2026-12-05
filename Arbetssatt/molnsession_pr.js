// molnsession_pr.js
// Logik för förklaringssidan molnsession_pr.html. Gör två saker:
//   1) Skriver ut version och datum i sidfoten.
//   2) Gör att knapparna "Kopiera" kopierar kommandona till urklipp.
//
// UPPDATERING 2026-12-05: Version 1.0, sidan skapad (regel 19: version och datum höjs vid varje ändring av sidan).
// UPPDATERING 2026-12-05: Version 1.1. Fem skärmbilder från PR #2, avsnittet "Efter merge", länk till index.html och rättad formulering om PR-underlaget.
// UPPDATERING 2026-12-05: Version 1.2. Avsnitt om grenar (Branches-sidan) och om att jobba i den lokala mappen, samt källa om Remote Control.
// UPPDATERING 2026-12-05: Version 1.3. Bild 6 (Branches-sidan), avsnittet "Hittar du inte knappen", steg för steg för att städa grenar och återvända till main.
// UPPDATERING 2026-12-05: Version 1.4. Bild 8–14 (PR #3 steg för steg), avsnitt om fördelar/begränsningar med molnet och hur man känner igen en molnsession.
// Ingen ES2023+ används.

(function () {
    'use strict';

    // Version och datum. Höjs varje gång sidan ändras.
    var VERSION = '1.4';
    var VERSIONSDATUM = '2026-12-05';

    // 1) Versionsraden i sidfoten.
    var versionsrad = document.getElementById('versionsrad');
    if (versionsrad) {
        versionsrad.textContent = 'Sammanställd av Kent Lundgren. Version ' + VERSION + ', ' + VERSIONSDATUM + '.';
    }

    // 2) Kopieringsknappar. Texten som kopieras ligger i attributet data-kopiera.
    //    Radbrytningar i attributet skrivs som &#10; i HTML-filen och blir riktiga radbrytningar här.
    var knappar = document.querySelectorAll('button.kopiera');
    for (var i = 0; i < knappar.length; i++) {
        knappar[i].addEventListener('click', function (handelse) {
            var knapp = handelse.currentTarget;
            var text = knapp.getAttribute('data-kopiera');

            // navigator.clipboard kräver säker anslutning (https eller localhost).
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () {
                    knapp.textContent = 'Kopierat';
                    setTimeout(function () { knapp.textContent = 'Kopiera'; }, 1500);
                }, function () {
                    knapp.textContent = 'Kunde inte kopiera';
                });
            } else {
                knapp.textContent = 'Markera och kopiera manuellt';
            }
        });
    }
})();
