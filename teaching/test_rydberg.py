"""Tests for rydberg_wavelength(). They fail until it is written."""
import os
import re
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rydberg  # noqa: E402

# NIST Atomic Spectra Database, H I, vacuum nm: the values in app/atom.html (NIST_H)
NIST = {(2, 3): 656.4632, (2, 4): 486.2691, (2, 5): 434.1691, (2, 6): 410.28991}
APP = os.path.join(HERE, "..", "app", "atom.html")


class RydbergWavelength(unittest.TestCase):
    def test_balmer_lines_match_nist_within_a_hundredth_of_a_nanometer(self):
        for (lo, hi), measured in NIST.items():
            with self.subTest(jump="%d to %d" % (hi, lo)):
                self.assertAlmostEqual(rydberg.rydberg_wavelength(lo, hi), measured, delta=0.01)

    def test_a_bigger_fall_to_the_same_level_gives_a_shorter_wavelength(self):
        waves = [rydberg.rydberg_wavelength(2, n) for n in range(3, 10)]
        self.assertEqual(waves, sorted(waves, reverse=True))

    def test_levels_that_make_no_sense_are_refused(self):
        for lo, hi in ((0, 2), (-1, 3), (2, 2), (3, 2), (1.5, 3)):
            with self.subTest(levels=(lo, hi)):
                with self.assertRaises(ValueError):
                    rydberg.rydberg_wavelength(lo, hi)


class Constants(unittest.TestCase):
    @unittest.skipUnless(os.path.exists(APP), "app/atom.html is not beside this folder")
    def test_constants_are_the_ones_the_app_uses(self):
        with open(APP, encoding="utf-8") as f:
            html = f.read()
        for name, key in (("R_INF", "Rinf"), ("M_E", "me"), ("M_P", "mp")):
            in_app = float(re.search(r"\b%s\s*:\s*([0-9.e+-]+)" % key, html).group(1))
            self.assertEqual(getattr(rydberg, name), in_app, name)


if __name__ == "__main__":
    unittest.main()
