"""Tester för analys.py. Körs med: python -m unittest (i mappen temperatur/bastu_sankning/)."""
import datetime as dt
import unittest

import analys


class TestInlasning(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.dagar = analys.las_timdata()

    def test_antal_dygn_och_period(self):
        self.assertEqual(len(self.dagar), 61)
        self.assertEqual(min(self.dagar), dt.date(2026, 11, 1))
        self.assertEqual(max(self.dagar), dt.date(2026, 12, 31))

    def test_dygnssummor_stammer_med_kraftringens_dygnsfil(self):
        # Dygnsvärden ur skärmbilden av den separata dygnsfilen (kWh), november 2026.
        facit = {1: 845.940, 2: 575.640, 3: 549.060, 4: 759.720, 5: 703.380, 6: 705.960,
                 7: 860.880, 8: 896.820, 9: 693.360, 10: 736.440, 28: 1015.440}
        for dag, kwh in facit.items():
            self.assertAlmostEqual(analys.summa(self.dagar[dt.date(2026, 11, dag)], 0, 24), kwh, places=2)

    def test_dygnsmedeltemperatur_stammer_med_dygnsfilen(self):
        self.assertAlmostEqual(analys.medel(self.dagar[dt.date(2026, 11, 1)], 0, 24), 8.370, delta=0.01)
        self.assertAlmostEqual(analys.medel(self.dagar[dt.date(2026, 11, 28)], 0, 24), 1.810, delta=0.01)

    def test_alla_dygn_har_24_timmar(self):
        for d in self.dagar.values():
            self.assertEqual(len(d["kwh"]), 24)


class TestRegression(unittest.TestCase):
    def test_kanda_koefficienter_aterfinns(self):
        x = [[1.0, t, 1.0 if t % 2 else 0.0] for t in range(12)]
        y = [100 + 3 * r[1] + 7 * r[2] + (0.5 if i % 3 == 0 else -0.25) for i, r in enumerate(x)]
        b, se, rest = analys.ols(x, y)
        self.assertAlmostEqual(b[1], 3.0, delta=0.15)
        self.assertAlmostEqual(b[2], 7.0, delta=1.0)
        self.assertLess(rest, 1.0)


class TestResultat(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.res = analys.bygg_resultat()

    def steg(self, matt, start):
        return next(r for r in self.res["steg"] if r["matt"] == matt and r["start"] == start)

    def test_steg_17_dec_hela_dygnet(self):
        r = self.steg("hela", "2026-12-17")
        self.assertAlmostEqual(r["steg"], 18.1, delta=0.5)
        self.assertAlmostEqual(r["se"], 29.6, delta=0.5)
        self.assertEqual(r["efter"], 15)

    def test_decembersumman_stammer_med_avlasningen_av_huvudmataren(self):
        # Huvudmätaren 457 056 -> 486 117 = 29 061 kWh för hela december.
        self.assertAlmostEqual(self.res["huvud_dec"], 29061, delta=1)

    def test_bastu_avlasningar(self):
        b = self.res["bastu"]
        self.assertAlmostEqual(b["dam"], 5816.0, places=2)
        self.assertAlmostEqual(b["herr"], 5790.0, places=2)
        self.assertAlmostEqual(b["varmvatten"], 4105.0, places=2)
        self.assertAlmostEqual(b["fore_dygn"] + b["efter_dygn"], b["dygn"], places=9)

    def test_bastu_uppskattningen_summerar_till_avlasningen(self):
        b = self.res["bastu"]
        total = b["vantat_fore"] * b["fore_dygn"] + b["efter_per_dygn"] * b["efter_dygn"]
        self.assertAlmostEqual(total, b["tot"], places=6)

    def test_julen_lamnas_utanfor_andrar_inte_bilden(self):
        self.assertLess(abs(self.res["utan_julen"]["steg"]), self.res["utan_julen"]["minsta"])

    def test_effektkurvorna(self):
        e = self.res["effekt"]
        self.assertEqual(e["fore_lika"]["dygn"], 15)
        self.assertEqual(e["efter"]["dygn"], 15)
        self.assertEqual(e["fore_alla"]["dygn"], 46)
        for k in e.values():
            self.assertEqual(len(k["medel"]), 96)
            for m, mx in zip(k["medel"], k["max"]):
                self.assertLessEqual(m, mx + 1e-9)

    def test_kvartar_summerar_till_timvarden(self):
        kv = analys.las_kvartsdata()
        tim = analys.las_timdata()
        for d in kv:
            for h in range(24):
                self.assertAlmostEqual(sum(kv[d][h * 4:h * 4 + 4]), tim[d]["kwh"][h], places=6)

    def test_oppettiderna_per_dygnstyp(self):
        typer = self.res["oppet"]["typer"]
        self.assertEqual([t["dygn"] for t in typer], [16, 14, 6, 6, 8, 2])
        for t in typer:
            self.assertEqual(len(t["kw"]), 24)
            self.assertAlmostEqual(sum(t["kw"]), t["kwh"], places=6)

    def test_minsta_synliga_ar_tva_standardfel(self):
        for r in self.res["steg"]:
            self.assertAlmostEqual(r["minsta"], 2 * r["se"], places=9)

    def test_kallare_ute_ger_mer_el(self):
        self.assertLess(self.res["modell"]["b"][1], -20)
        self.assertGreater(self.res["modell"]["b"][1], -35)

    def test_prognos_ar_sjutton_dygn(self):
        self.assertEqual(len(self.res["prognos"]["rader"]), 17)

    def test_synlighet_blir_battre_med_fler_dygn(self):
        n = self.res["synlighet"]["nivaer"]
        self.assertGreater(n[0]["minsta"], n[1]["minsta"])
        self.assertGreater(n[1]["minsta"], n[2]["minsta"])

    def test_inga_sankningar_syns_nu_for_fem_grader(self):
        rad = next(r for r in self.res["synlighet"]["tabell"] if r["grad"] == 5)
        self.assertEqual(rad["Nu"], "Nej")


if __name__ == "__main__":
    unittest.main()
