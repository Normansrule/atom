"""Tests for binding_energy(). They fail until it is written."""
import os
import re
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import liquid_drop as drop  # noqa: E402

APP = open(os.path.join(HERE, "..", "app", "atom.html"), encoding="utf-8").read()
# measured energy per particle, MeV (AME2020), read from the app: BA_MEAS
MEASURED = {tuple(map(int, k.split("-"))): float(v)
            for k, v in re.findall(r'"(\d+-\d+)":([0-9.]+)', re.search(r"var BA_MEAS = \{(.*?)\}", APP, re.S).group(1))}


class BindingEnergy(unittest.TestCase):
    def test_within_two_percent_of_the_measured_nuclei(self):
        for z, a in ((8, 16), (26, 56), (28, 62), (50, 118), (82, 208), (92, 238)):
            with self.subTest(protons=z, particles=a):
                self.assertAlmostEqual(drop.binding_energy(z, a) / a / MEASURED[z, a], 1, delta=0.02)

    def test_a_single_proton_has_no_other_proton_to_push_against(self):
        self.assertAlmostEqual(drop.binding_energy(1, 1), drop.A_V - drop.A_S - drop.A_A, places=9)

    def test_twos_are_held_tighter_than_odd_ones_out(self):
        # each nucleus against the average of the two beside it, with one neutron fewer and one more
        def stands_out(z, a):
            return drop.binding_energy(z, a) - (drop.binding_energy(z, a - 1) + drop.binding_energy(z, a + 1)) / 2
        self.assertGreater(stands_out(20, 40), 1)   # calcium-40: every particle has a partner
        self.assertLess(stands_out(19, 40), -1)     # potassium-40: one proton and one neutron left over

    def test_the_best_size_is_near_iron(self):
        best = max(range(16, 250), key=lambda a: max(drop.binding_energy(z, a) / a for z in range(a // 3, a // 2 + 1)))
        self.assertTrue(54 <= best <= 64, best)

    def test_nuclei_that_make_no_sense_are_refused(self):
        for z, a in ((0, 4), (-1, 3), (5, 4), (2, 0), (1.5, 4)):
            with self.subTest(nucleus=(z, a)):
                with self.assertRaises(ValueError):
                    drop.binding_energy(z, a)


class Strengths(unittest.TestCase):
    def test_the_same_five_as_in_the_app(self):
        semf = re.search(r"var SEMF = \{(.*?)\}", APP).group(1)
        for name, key in (("A_V", "aV"), ("A_S", "aS"), ("A_C", "aC"), ("A_A", "aA"), ("A_P", "aP")):
            self.assertEqual(getattr(drop, name), float(re.search(key + r":([0-9.]+)", semf).group(1)), name)


if __name__ == "__main__":
    unittest.main()
