"""rydberg.py: the wavelength of light a hydrogen atom gives off, the teaching version.

Alek writes rydberg_wavelength(). The tests in test_rydberg.py say when it is right:

    python3 -m unittest teaching/test_rydberg.py -v      (from the top of the repository)
"""

# CODATA 2022, the same three values app/atom.html uses (a test compares them)
R_INF = 10973731.568157      # Rydberg constant for an infinitely heavy nucleus, 1/m
M_E = 9.1093837139e-31       # electron mass, kg
M_P = 1.67262192595e-27      # proton mass, kg


def rydberg_wavelength(n_lower, n_upper):
    """The vacuum wavelength, in nanometers, of the photon hydrogen emits
    when its electron falls from level n_upper to level n_lower.

    n_lower, n_upper: whole numbers with 1 <= n_lower < n_upper.
    Anything else raises ValueError.
    """
    # TODO(Alek): 5 to 10 lines.
    #   1. Refuse levels that make no sense.
    #   2. Work out 1/wavelength from the two levels.
    #   3. Turn it into nanometers.
    # The choice that matters: which Rydberg constant? R_INF assumes the
    # nucleus never moves. Try it, then read what the first test tells you.
    raise NotImplementedError("rydberg_wavelength() is Alek's to write")
