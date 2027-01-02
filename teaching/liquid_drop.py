"""liquid_drop.py: the energy that holds a nucleus together, the teaching version.

Alek writes binding_energy(). The tests in test_liquid_drop.py say when it is right:

    python3 -m unittest teaching/test_liquid_drop.py -v      (from the top of the repository)

The derivation is in the app: The math, Derivations, "Why iron holds together best". Line 10 is the formula.
"""

# The five strengths in MeV (millions of electronvolts), the same as SEMF in app/atom.html (a test compares them).
A_V = 15.75      # volume: every particle holds on to its neighbors
A_S = 17.80      # surface: the ones on the outside have fewer neighbors
A_C = 0.711      # Coulomb: protons push one another away
A_A = 23.70      # asymmetry: unequal numbers of protons and neutrons cost energy
A_P = 11.18      # pairing: particles of one kind like to come in twos


def binding_energy(z, a):
    """The energy, in MeV, needed to pull a nucleus apart into its pieces.

    z: number of protons. a: number of protons and neutrons together.
    Whole numbers with 1 <= z <= a. Anything else raises ValueError.
    """
    # TODO(Alek): 5 to 10 lines.
    #   1. Refuse nuclei that make no sense.
    #   2. Add up the five terms. Which ones hold, and which ones cost?
    #   3. The last one, pairing, is A_P / sqrt(a), and it has three cases.
    # The choice that matters: the push term. Is it z squared, or z times (z - 1)?
    # Ask what a single proton pushes against, then see what the hydrogen test says.
    raise NotImplementedError("binding_energy() is Alek's to write")
