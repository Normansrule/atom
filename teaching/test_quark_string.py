"""Tests for snap_distance(). They fail until it is written."""
import os
import re
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import quark_string as qs  # noqa: E402

APP = open(os.path.join(HERE, "..", "app", "atom.html"), encoding="utf-8").read()


class SnapDistance(unittest.TestCase):
    def test_the_potential_there_is_the_energy_asked_for(self):
        for energy in (0.8, 0.0, 2.5, -1.0):
            with self.subTest(energy=energy):
                r = qs.snap_distance(energy)
                self.assertGreater(r, 0)
                self.assertAlmostEqual(qs.potential(r), energy, places=9)

    def test_a_bare_string_snaps_at_energy_over_strength(self):
        self.assertAlmostEqual(qs.snap_distance(1.8, alpha=0, sigma=0.9), 2.0, places=12)

    def test_a_stronger_string_snaps_sooner(self):
        self.assertLess(qs.snap_distance(0.8, sigma=1.2), qs.snap_distance(0.8, sigma=0.9))

    def test_charm_snaps_near_one_femtometer(self):
        # what two D mesons cost above two charm quarks at rest: the masses and the fit are read from the app
        a, m, d1, d2 = map(float, re.search(r"var QQ=\{c:\{a:([\d.]+), m:([\d.]+), pair:\(([\d.]+)\+([\d.]+)\)/2\}", APP).groups())
        shift = float(re.search(r"QC=(-[\d.]+);", APP).group(1))
        self.assertAlmostEqual(qs.snap_distance(d1 + d2 - 2 * m - shift, alpha=a), 1.04, delta=0.01)

    def test_a_string_that_makes_no_sense_is_refused(self):
        for bad in ({"sigma": 0}, {"sigma": -0.9}, {"alpha": -0.1}):
            with self.subTest(**bad):
                with self.assertRaises(ValueError):
                    qs.snap_distance(0.8, **bad)


class Strengths(unittest.TestCase):
    def test_the_same_numbers_as_in_the_app(self):
        self.assertEqual(qs.SIGMA, float(re.search(r"hbarc:[\d.]+, sigma:([\d.]+)", APP).group(1)))
        self.assertEqual(qs.HBARC, float(re.search(r"hbarc:([\d.]+), sigma", APP).group(1)))
        self.assertEqual(qs.ALPHA_CHARM, float(re.search(r"var QQ=\{c:\{a:([\d.]+)", APP).group(1)))


if __name__ == "__main__":
    unittest.main()
