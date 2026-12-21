# rakna_dec.py (version 1.0, 2026-12-21)
# Räknar spotpriset i SE4 för december 2026 till och med den 21 ur kvartspriserna hos elprisetjustnu.se (öre/kWh, utan moms).
# Hämtningen återanvänds från Spotpris/hamta_spotpris.py, som annars kräver en hel månad. Ingen fil skrivs.
#
#     python rakna_dec.py

import datetime
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Spotpris"))
import hamta_spotpris as h  # noqa: E402

SISTA_DAG = 21

priser = []
for dag in range(1, SISTA_DAG + 1):
    priser += [r["SEK_per_kWh"] * 100 for r in h.hamta_dygn(datetime.date(2026, 12, dag))]
print(f"December 1–{SISTA_DAG}: {sum(priser) / len(priser):.2f} öre/kWh ({len(priser)} kvartar)")
