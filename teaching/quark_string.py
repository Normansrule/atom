"""quark_string.py: how far a quark can be pulled before the string snaps, the teaching version.

Alek writes snap_distance(). The tests in test_quark_string.py say when it is right:

    python3 -m unittest teaching/test_quark_string.py -v      (from the top of the repository)

The derivation is in the app: The math, Derivations, "Why a quark never comes out alone". Line 9 is the condition.
Distances are in femtometers and energies in GeV (billions of electronvolts).
"""

HBARC = 0.1973269804    # Planck's constant over 2 pi, times the speed of light, in GeV femtometers
SIGMA = 0.90            # energy in each femtometer of string, the same as AtomQCD.C.sigma in app/atom.html
ALPHA_CHARM = 0.4472    # strength of the short-range pull between a charm quark and its antiquark (fitted)


def potential(r, alpha=ALPHA_CHARM, sigma=SIGMA):
    """Line 7: the energy, in GeV, of a quark and an antiquark a distance r apart."""
    return -4 / 3 * alpha * HBARC / r + sigma * r


def snap_distance(energy, alpha=ALPHA_CHARM, sigma=SIGMA):
    """The distance at which potential() reaches the energy that two new mesons cost.

    energy is any number, and may be zero or negative. alpha may be zero (a bare string), but not negative.
    sigma must be above zero. Anything else raises ValueError: with no string there is nothing to snap.
    """
    # TODO(Alek): 5 to 10 lines.
    #   1. Refuse a string that makes no sense.
    #   2. Set potential(r) equal to energy, and multiply by r. What kind of equation is it now?
    #   3. Solve it.
    # The choice that matters: the equation has two solutions. Which one is a distance, and why can the other never be?
    raise NotImplementedError("snap_distance() is Alek's to write")
