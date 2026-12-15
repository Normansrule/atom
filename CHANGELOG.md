# Changelog

Atom follows [semantic versioning](https://semver.org). The newest release is at the top.

## [2.4.0] - 2026-12-14

Four new parts for the Particles lab, a meson builder, and twenty-seven results from the edge of physics, in all eleven languages.

### New in Particles (Explore)
- **Fermions and bosons.** The seventeen sorted by spin, read from the lab's own data: 12 fermions and 5 bosons. **Fill the levels**: add identical particles to a ladder of energy levels, as fermions (two to a level, one spinning up and one down) or as bosons (all on the lowest), and see the electron configuration of the atom with that many electrons. Lasers, superconductors (Cooper pairs), the first Bose-Einstein condensate (JILA, 1995), and superfluid helium-4 below its lambda point, 2.1768 K.
- **Gluons and color.** Three colors and 3 × 3 − 1 = 8 gluons, drawn as a grid. Gluons carry color, so they pull on each other: stretch a tube of gluon field until it snaps into a new quark and antiquark (a cartoon, and labeled as one). Asymptotic freedom, the 2004 Nobel Prize, and the strong coupling at the Z mass, 0.1180 ± 0.0009 (PDG 2026). Where the proton's mass comes from, by the four parts of a 2018 lattice calculation (Yang et al.), beside the 0.96 percent the Higgs field gives its three quarks, worked out from the lab's own quark masses.
- **The Higgs up close.** The field and the particle; the field's "Mexican hat" energy as a drawing with no numbers on it, and a ball that rolls into the trough; every massive particle on a log scale; the July 4, 2012 announcement with links to the ATLAS and CMS papers; and the predicted decay shares with the predicted total width (4.1 MeV), each channel marked observed (with its year), evidence only, or not yet seen.
- **Reactions and antimatter.** What an antiparticle is, and a **Can this happen?** checker: charge, baryon number, electron, muon, and tau numbers, spin, and whether the products are lighter, on eight reactions. Neutron, muon, and pion decays happen; positron emission happens inside fluorine-18 but not to a free proton; the PET scan's two photons carry 511 keV each, worked out from the electron's mass; a proton decaying to a positron and a photon, and a neutron decaying to a proton and an electron alone, never happen, and each says why (with Super-Kamiokande's lifetime limit for the proton).
- **A quark and an antiquark.** The particle builder makes mesons too: the pions and the charged kaon with their PDG 2026 masses, and the neutral kaons named.
- `#lab=particles&view=spin` (or `color`, `higgs`, `react`) opens a part directly; the address follows.

### Up and coming
- **Twenty-seven results**, as of December 2026, in six groups: neutrinos (KATRIN, JUNO, DUNE, Hyper-Kamiokande, the search for neutrinoless double beta decay), the muon and the W, the Higgs and new colliders (the Higgs self-coupling, the High-Luminosity LHC, the FCC decision, CEPC, the Electron-Ion Collider), clocks and antimatter (the first nuclear clocks, antihydrogen falling and its spectrum, antiprotons by truck), dark matter and new hadrons (LZ and its one strange event, XLZD, ADMX, pentaquarks and tetraquarks, the X(2370) glueball claim), and elements, neutrons, and protons (elements 119 and 120, the island of stability, the neutron lifetime, the proton's radius, proton decay). Each has its status, the date of its newest source, a plain explanation, key numbers, and links to its sources.
- It is a lab (Explore, `#lab=next`), it ends the website's *What nobody knows yet*, and the app's Frontier lens has a button that opens it.

### Fixed
- *What nobody knows yet*, on the website: the Electron-Ion Collider is expected to start before 2040 and is designed to measure where the proton's spin comes from (it said "should settle the rest in the mid-2030s"), and the neutron lifetime now gives the bottle and beam averages of a 2026 report, 877.8 and 888.1 seconds, 4 to 5 standard deviations apart (it gave one beam result, 887.7, as "a beam", and "about four"). The app's Frontier cards on the Electron-Ion Collider and on the neutron lifetime were corrected to match.
- *What nobody knows yet*: "Two famous anomalies, closed" is now two cards. The proton's radius is settled. The muon's magnetism is measured: Fermilab's final value agrees with a Standard Model prediction that uses lattice QCD for the hardest piece, but an older way of computing that piece gives answers that disagree with each other, so the test goes on, as its Up and coming card already said. The app's Frontier card says the same.
- In Russian, the heading of the weak-force scene was wider than its panel (since 2.3.0), and on a phone 360 pixels wide it let the whole page slide sideways. A section heading whose longest word does not fit its column now uses the column's full width, at the size where that word fits. Only Russian headings change; the other ten languages measured the same from 320 to 1,920 pixels.
- On a phone 320 pixels wide, the Build lab puts each counter's buttons under its label, in every language. In Russian and Arabic the counters widened the page.

### Languages
- Every new sentence is in all eleven languages: 4,152 sentences each. Spanish uses Mexican vocabulary. The nine Beta languages were translated by AI and have not been reviewed by a fluent reader.

### Under the hood
- Seven new self-tests: the spin sort, the gluon count and the ladder, the Higgs share of the proton's mass, the verdict of every reaction and the 511 keV photon, the decay shares, the mesons, and the completeness of all twenty-seven results. The smoke test has a fifth group (`2.4`), eight visits in English and Spanish.

## [2.3.1] - 2026-11-27

### Changed
- Atom is made by Aleksander Norman. His name is now on the website, the teacher guide, the handout, the license, the desktop apps' About boxes and package records, and in all eleven languages. The teacher guide and the handout no longer name a university, because the affiliation they gave was not his.

## [2.3.0] - 2026-11-25

Atom in eleven languages, with display options for readers who need them, a security pass over the site, the apps, and the release pipeline, and measured electron energies beside the estimates. Version 2.2.0 was prepared and never published; this release carries all of it, and its entry follows this one.

### Nine more languages, marked Beta
- **French, Portuguese (Brazil), Indonesian, Russian, Chinese (Simplified), Hindi, Bengali, Arabic, and Urdu** join English and Spanish. Each has all 3,879 sentences, the 135 simpler variants, and the 109 glossary terms. Each was translated and then read again in a second, separate pass. Both passes were done by AI: **no fluent reader has reviewed these nine yet.** The language menu marks each one Beta and says so, and a new issue form, Translation correction, takes fixes.
- **A name takes the form its sentence needs.** Russian cases, French and Portuguese articles and their contractions, Arabic definite forms, Hindi and Urdu oblique forms, and Bengali endings, for all 118 elements and for isotopes (*du carbone 14*, *углерода-14*, *কার্বন-14-এর*).
- **Arabic and Urdu read from the right.** The page mirrors. The table of elements, the Standard Model chart, the orbital boxes, and every plot keep their left-to-right order, as they do in Arabic and Urdu textbooks. A configuration, a formula, or a number with its unit keeps its own order inside a sentence. On a row of tabs the left arrow key is the one that goes on. Urdu's running text is set in Nastaliq where the device has such a font; tiles, tabs, buttons, and drawings stay in the plainer hand that fits them.
- **Numbers and dates.** Outside English a typed answer is read in the reader's notation (3,5 is three and a half in French; Arabic-Indic, Devanagari, and Bengali digits are digits), and the two printed sheets carry the date in the reader's language.

### Accessibility
- **Display options**, the **Aa** button beside the language: **More contrast** (solid ground behind text, stronger lines, underlined links, a thicker focus ring) and **Wider spacing** (more room between lines, words, and letters). Both are remembered, both work in the desktop apps, and More contrast turns itself on when the device asks for it. Forced colors and reduced transparency are honored.
- **An Accessibility section in the teacher guide** says what Atom does for keyboard, screen reader, low vision, and reduced motion, and names its limits.
- Every page and lab was scanned against WCAG 2.2 AA: 26 views, in English in dark and in light, and again in each new language. No findings.

### Measured electron energies
- **Electron energies** (Explore) gains **Measured values**: the X-ray absorption edges of Elam, Ravel, and Sieber (2002), hydrogen through californium, marked on the spectrum beside Atom's estimates, with a table of estimate, measurement, and their ratio. Iron's 1s electron: 867 MJ/mol estimated, 686 measured. The lab says where the estimate is good and where it is not.

### Security
- The app's own inline scripts are now named in its policy by SHA-256 hash; no page allows any other inline script. `scripts/check_csp.py` fails the build if a page's policy loosens or a hash drifts. No page sends a referrer.
- The test suite feeds markup and prototype keys to everything that takes text from outside (the address, saved data, a pasted progress file, turn-in codes) on the site and in the app, and fails if anything runs or anything is added to the page.
- Every GitHub Action is pinned to an exact commit, Dependabot proposes updates monthly, CodeQL scans the scripts and the workflows, and a release carries a signed build attestation where GitHub can make one. Electron moves from 44.9.3 to 44.11.5. `SECURITY.md` is rewritten to say what holds each promise in place and what is known and accepted.

### Fixed
- Spanish: the product's name stays *Atom* on the wordmark and the title; the noun is still *átomo*.
- The strip under the table no longer leaves faded text where a screen reader or a contrast check can find it.
- 161 style declarations that named a physical side (left, right) now name the reading side (start, end). On a left-to-right page nothing changes.

### Not in this release
- More molecules for the molecule builder. No source for bond lengths and angles could be opened while this release was made, and Atom does not print a value from memory.
- Review by fluent readers, and a look at the new scripts on real phones. Hindi, Bengali, Arabic, and Urdu were rendered here with Noto fonts in Chrome's engine only.

### Under the hood
- The language engine is tested alone in Node (`scripts/i18n/test_engine.js`, 58 checks). The smoke test has four groups and visits a Latin-script language, one that bends its nouns, one written without spaces, and one read from the right.
- Weight limits were raised on purpose and say why in `scripts/budgets.json`: first screen 232 KB, teacher guide 13 KB, handout 8 KB, app 526 KB, and a language's two slices 128 and 74 KB.

## [2.2.0] - 2026-11-22

An audit of 2.1.0 by fresh reviewers, then the fixes. Seven independent passes (two on the science, one each on teaching and use, design, accessibility beyond the scanner, speed and robustness, and the Spanish) reported about 240 findings; this release fixes them and adds nine drawings and tools where the reviewers found Atom thin.

### New
- **A fifth lens, Families.** Color the table by family, by block (s, p, d, f), or by state at room temperature. The key's entries light their group and say how many it holds. Bromine and mercury are the two liquids; twenty-one elements are marked not known, because nobody has made enough of them to see.
- **Isotope bars on every card** (Nucleus tab): the element's natural isotopes with their shares and the weighted average marked, from the NIST table. Chlorine reads 75.76% and 24.24%, average 35.45.
- **Origin sketches that say what is happening.** Each of the seven sources plays in three captioned stages, with labels, a pause, and a still when motion is reduced. One set of names for the sources everywhere.
- **A bond's electrons, and Lewis structures** (Build, A molecule). Shading toward the atom that pulls harder, δ+ and δ−, and a net pull that cancels in CO₂ and not in H₂O. Salt plays the hand-over of sodium's electron with both ions to scale. A Lewis structure for all ten molecules counts the electrons around each atom; boron in BF₃ is labeled as the exception.
- **A close-up of the decay chain** (Nuclides): a window that follows the nucleus, alpha and beta steps as arrows, back, forward, play, and pause, and every half-life as a bar on one logarithmic axis.
- **The cause of the trends, drawn** (Trends): the row or column as atoms to scale, with rings for shells, the protons, and the pull on the outer electron.
- **Build a particle from three quarks, and light the chart by force** (Particles). Up, up, down adds to +1, a proton; ten baryons are named from the Particle Data Group's table.
- **Energy bookkeeping in Electron energies:** pick a peak to see its shell lit and the photon's energy split into the energy to remove the electron and what is left as motion.
- **The empty atom, to scale:** a marble on the center spot of a football field, with the atom's edge a ring far outside it.
- **Pause motion,** one switch in the bar, remembered. The address now follows the open lab, view, element, and step, so a reload or Back returns to the same place.

### Fixed: science
- 46 findings from two reviewers who read every English sentence; 44 are corrected. Among them: gold's color (relativity pulls 6s down and pushes 5d up, not the reverse), iron at the top of the binding-energy curve, the neptunium series ending at thallium-205, the proton's momentum shares (gluons 42%, valence quarks 40%, sea 18%, from the JAM fit), fission against burning carbon (about 5 × 10⁷ times), hydrogen production, and the half-life note under each decay series, which was true only for thorium. Two findings were left for lack of a source that could be opened.

### Fixed: use, design, accessibility, speed
- **Credit needs the student's own action.** Opening a lab no longer awards badges, "Show me" teaches but does not score, and a lesson is complete only when its exit check is passed; the score now travels in the turn-in code.
- **One bad frame no longer stops the page.** A press on "Quarks trade color" could throw and end every animation until reload; the frame loop now survives any one drawing failing, and that drawing is fixed.
- **Keyboard and screen reader:** no invisible stops in the tab order, focus stays inside an open card on a phone, the cloud and the molecule turn from buttons, an unknown element name gets a message in words, status changes are announced once, and every meaningful canvas says what it shows.
- **Phone:** all five card tabs fit, the decay chain plays where you are looking, controls are at least 44 px for a finger, and nothing scrolls sideways at 320 px.
- **Less work when nothing moves:** the front canvas is no longer cleared 15 times a second while empty, finished animations stop their loops, a card closed leaves nothing behind, and a first visit no longer downloads the site twice.
- **Saved progress that cannot be read** no longer stops the labs; the page offers to clear it.
- 111 findings in these four areas: 108 fixed. Three are partial on purpose: the molecule builder still draws ten molecules (it now names real ones it cannot draw), and two small 18-column tables stay under 44 px (above the 24 px minimum) so they keep their shape.

### Spanish
- An independent review of the 128 sentences added in 2.1.0, a sample of 300 older ones, and all 135 simpler variants: 111 corrections, including one simple variant that called a whole element radioactive. 3,850 sentences, all in Spanish.

### Under the hood
- The smoke test has 240 checks in three groups and covers every new feature. `scripts/check_css.py` requires a plain fallback before every `color-mix()`. Weight limits were raised on purpose and say why in `scripts/budgets.json`: first screen 224 KB, labs 185 KB, app 510 KB.

## [2.1.0] - 2026-11-13

Atom goes below the quarks. The website's fall continues through three new drawn scenes (fields, mass, and the weak force) to a ladder that reaches the Planck length; the labs gain the Standard Model; and several places that stood still now move. Underneath, the bar for a release is higher: all three browser engines must pass, the site's weight and loading time have budgets, every page and lab is checked against WCAG 2.2 AA, and Windows signing is ready for a certificate. Version 2.0.0 reached the website but never had a desktop release; this release carries all of it.

### Below the quarks (website)
- **Fields.** No smaller pieces are found: experiments see the electron and the quarks still acting as points at 4 × 10⁻¹⁹ m. What physics finds instead is fields, drawn here as a rippling sheet with two electrons that trade a photon and turn away. **Add energy** makes a pair, an electron and a positron.
- **Where mass comes from.** The Higgs field as resistance to a change in motion, not as drag: the same push on a photon, an electron, and a top quark. **Ring the field** makes a Higgs boson (125.13 GeV, found July 4, 2012) that leaves as two photons. The scene also says what the Higgs does not do: it gives a proton's quarks about 9 MeV of its 938.
- **The force that changes what a thing is.** Beta decay played in time, quark by quark, with the W boson that carries the charge away. Then neutrinos: a beam born as muon neutrinos, with the share of each kind computed from the measured mixing angles as it travels.
- **A ladder to the Planck length.** From the atom at 10⁻¹⁰ m down to 1.6 × 10⁻³⁵ m: a solid line as far as experiments have looked, a dotted one for the sixteen powers of ten nobody has. Strings and loops are named as ideas that no experiment has confirmed. Three open questions join the list: dark matter, gravity, and why there are three families.
- Each figure draws only while it is on screen, holds one still frame when reduced motion is on, and says in its caption that it is a drawing of an idea. The depth gauge gains Fields, Mass, and Weak force.

### Particles, a new lab
- **The Standard Model, under Explore.** Seventeen particles on the usual chart. Pick one for its card: mass, charge, spin, when it was found, which forces it feels, and its antiparticle. Masses and charges are the Particle Data Group's 2026 values.
- **Four rules, drawn as they happen:** two electrons trade a photon; a W boson turns a neutron into a proton; quarks swap color through a gluon; an electron meets a positron and leaves as two photons of 511 keV.
- In the website and the desktop apps, in English and Spanish. `#lab=particles` opens it, and the teacher guide lists it.

### Motion
- **Follow a decay chain** (Nuclides). The four natural series play across the chart of nuclides, one step at a time, each with its half-life: uranium-238 reaches lead-206 after eight alpha decays and six beta. Half-lives are the IAEA's.
- **Run the experiment** (Electron energies). The spectrum builds the way a detector builds it, one electron at a time.
- **The table's lenses sweep.** A change of lens crosses the table from left to right in under half a second.
- **Every element's card draws its origin.** The Origin tab shows how most of the element was made, as a six-second sketch: the Big Bang, a cosmic-ray collision, merging neutron stars, an exploding massive star, a dying low-mass star, an exploding white dwarf, or a laboratory beam.

### For everyone
- **The title and the readout hold their contrast.** They stand on the moving sky by design. During an element's birth flash their small lines fell as low as 2.65:1; the sky is now quieter behind them, and no line there falls under 4.5:1 (the large title stays above 5:1).
- **Checked against WCAG 2.2 AA.** Every page and each of the sixteen lab views, in both themes and both languages: one finding, a note on the handout that sat outside any landmark, fixed.

### The bar for a release
- **Three engines, all required.** Chromium, WebKit, and Firefox must each pass before a push is green or a release is built. A failed check now appears on the run's public page, so a red run can be read without signing in.
- **The smoke test waits for states.** 2.0.0's first push failed in Chromium and WebKit, and only on the build machines: one check slept 900 ms after a smooth scroll that takes 0.8 s on a fast machine and 1.7 s on one core. Every check that follows an action now waits for the state it tests. 140 checks, passing on four cores and on one.
- **Budgets.** `scripts/budgets.json` sets limits that fail the build: 215 KB compressed for the first screen (it is 202), 145 KB for the labs, 110 KB for a language's first slice, and, on a page with the CPU slowed four times, 2.5 seconds to the first picture and 4 seconds to all 118 squares. The build machines have no graphics card, so frame time is reported and only warns.
- **Older Safari and Firefox, checked without running them.** Every script and style sheet was read against the support tables for Safari 16.4 and Firefox 115 and later. The scripts name nothing those browsers lack. The style sheets had one gap: three scrolling strips of tabs (the labs' on a phone, and an element card's) hid their scrollbar with a property Safari learned only in 26.2. They now hide it in older Safari too, and in the Mac app on an older macOS. One legend swatch mixed its color with nothing for a Safari before 16.2 to fall back on; it has a plain color now, and `scripts/check_css.py` fails the build if a mixed color ever lacks one.
- **Signing.** The release workflow signs the Windows builds when a certificate is present, as it already did for the Mac app, and fails the release if a signature is not valid. [SIGNING.md](SIGNING.md) says what to obtain and where to put it.
- Six sources join the list: the ATLAS and CMS discovery papers, KATRIN's neutrino-mass limit, ZEUS's limit on the size of a quark, the IAEA's chart of nuclides, and the Royal Swedish Academy's account of the 1968 experiment at SLAC that first saw quarks (the up and down quarks' cards give that year). 3,537 sentences, all in Spanish too.

## [2.0.0] - 2026-11-11

An overhaul that began with a full audit of 1.7.0 and fixed everything it found. Every sentence Atom shows is now a whole sentence, so Spanish reads as Spanish and the next eighteen languages can; the languages are data, served in pieces; the science and the standards are corrected where the audit caught them out; the learning helps are rebuilt; and the site keeps its shape in a long language on a small screen, online or off. The look and the structure are the ones you know, with one repair you will notice: the labs stand on a solid panel again, as they did in 1.2.

### Corrections
- **Slater's estimates, said exactly.** Electron energies and step 7 of The math used to say the estimates were rough. They now say how rough, from Atom's own data: within about 20 percent for about half the elements, most of them heavy; up to about twice too high for many light atoms and the first row of transition metals; and three to five times too high for p electrons. The self-test computes those figures on every run, so the sentence cannot drift from the numbers.
- **Electron energies draws what Slater's rules give.** His rules put the s and p electrons of one shell at the same energy, so the two bars now stand side by side, each in its subshell's color, where 1.6 and 1.7 drew one on top of the other. The lab and the teacher guide say that a measured spectrum has two separate peaks there. Labels no longer collide, and the axis title wraps on a phone.
- **The Sun compares like with like.** The Sun's dark lines were listed at their wavelengths in air and the elements' lines in vacuum; both are now in vacuum, in the drawing and in the text. The lab also says what a dark line does not show (how much of the element there is), and names calcium's lines as the ion's.
- **Hydrogen's collapse.** Step 3 starts hydrogen at 25 picometers, where the classical atom lasts about 1.6 picoseconds; the 16 picoseconds quoted in the guide and the README is the figure from the Bohr radius. Both are now given, each with its distance.
- **The size of the nucleus.** "Ten thousand times smaller" in one place and "a hundred thousand" in another are now "tens of thousands of times smaller," which is true of every element, and each element's own ratio is computed beside it. In the teacher guide, a one-centimeter marble makes the atom about 300 meters across (the guide had put the electrons 300 meters away).
- **Standards.** The Sun is mapped to HS-ESS1-2 and HS-ESS1-3, the orbit and its collapse to HS-PS2-4, and line spectra to AP Chemistry 3.11 and 3.12, with the NGSS core ideas named; the note on what AP Chemistry leaves out of nuclear science is exact.
- **Smaller things.** The carbon-14 step asks for 11,400 years, which is two of the 5,700-year half-lives the calculator uses. The glow question is asked only of elements with at least two visible lines. The chamber names the three decay chains that end at lead and the isotope each ends at.

### Sentences
- **Whole sentences, everywhere.** 1.7.0 still built many sentences from pieces ("About " + name, a number + " protons", a list joined with "and"), which works in English and nowhere else. All of them are now single templates with real plurals, element names that carry their article (del hierro, de la plata, al oro), lists joined by the language's own rule, and lower-casing that knows the language. 3,409 sentences and 43,381 words.
- **A 1.7.0 bug in Spanish, fixed.** The rule that contracts "de el" to "del" also ate a letter in ordinary words, so "Envía el enlace" was shown as "Envíal enlace." The rule now knows that an accented letter is a letter, and leaves a capitalized "El" alone.
- **Spanish, reviewed line by line.** 271 corrections, and Mexican usage throughout: jalar, presionar, electronvolt, autos, thousands with a comma. 135 simpler passages and 109 terms, in both languages.
- **English.** US spelling, serial commas, and commas in thousands, in the app, the labs, the site, and the guide.
- **Light,** a seventeenth kind of question in Predict: which color a jump in hydrogen gives off, which of two lines carries more energy, and what the Sun's dark lines show.

### Languages
- **Packs are data.** A language is one JSON file, `i18n/<code>.json`, with the English beside the translation; the files a browser loads are built from it. A reader in Spanish now gets 88 KB for the first screen and 46 KB more when the labs open, where 1.7.0 sent 261 KB before anything could be drawn. English loads no language file at all unless Simpler or Term help is on.
- **One word, two meanings.** A word that needs two translations (Atom the name, and Atom the depth on the gauge) can carry a context, so a language can tell them apart.
- **A stricter check.** The checker now knows which plural forms each language has, refuses tags inside a plural branch, refuses a sentence that begins or ends with a space, and requires short glossary forms (pm, MeV) to be matched in their exact case. `?lang=` accepts only a language that exists; anything else is English.
- **Still to come:** the other eighteen languages, in 2.1.0 and 2.2.0, along with right-to-left layout and number entry with a decimal comma.

### Learning helps
- **Listen keeps its promise.** Some browsers offer voices that send the text to a company's servers. Listen now appears only when the device has a voice of its own, so nothing a student reads leaves the device. The button follows the explanation it reads, and reading stops when you change tabs.
- **Term help reads case.** pm and MeV are marked; Pm and Fm, the elements, are not. A term's card opens with Enter or Space, closes with Escape, and is announced by a screen reader. In Vocabulary, the English column is marked as English, so a Spanish voice does not read it.
- **A challenge survives a reload.** Switching language, or a tab the browser put to sleep, used to end a timed challenge. It is now where you left it.
- **Lessons** return focus to the step you were on and keep their place when a saved state is damaged.

### Site
- **The labs' text has its ground back.** From 1.3.0 through 1.7.0 one stray brace in the site's style sheet left unset the near-solid ground that every panel of text stands on. The labs, the tour, the downloads, and the footer were drawn straight onto the moving scene, and wherever a cloud passed behind them the text washed out: on twelve screens of the published 1.7.0, measured in the two themes, 268 of 415 lines of text fell under 7:1 against the pixels behind them, and 174 of those under 3:1, nearly all of them in the dark theme. The panels are solid again, as they were in 1.0 to 1.2 and as this README's own recording of the labs has shown all along. On the same screens no line is now under 7:1, in English or Spanish, and none on the rest of the page from top to bottom. The title and the element readout above the table still stand on the sky itself, by design, over a patch the sky keeps quiet for them.
- **Three things the same brace had switched off.** The dark theme now tells the browser it is dark, so menus and scrollbars match it. The springs announced in 1.3.0 never ran on the website; the element card now arrives on its spring, and its ground reaches past the edge so the overshoot opens no gap. The hint beside the proton carries its own ground.
- **The math's ten steps** stand in two rows of five, each column as wide as its longer name. At laptop widths they had been squeezed into a space too small for them, which crushed the number badges into ovals.
- **Trends:** the chart's heading wraps instead of running off the edge, in a narrow window or a longer language.
- **The top bar fits.** In a longer language or a narrower window it folds in steps (the Get button, then search to an icon, then the links) and never pushes the page sideways. Checked on 32 combinations of page and width in each language.
- **Offline, in your language.** The service worker's cache is named for a hash of the files it holds, so a corrected file reaches a returning reader without a new version number, and it keeps the language files of the language you chose. The offline test now runs in Spanish too.
- **The teacher guide and the handout** hold on a phone (headers wrap, tables stay on the page), and the handout prints with half-inch margins.
- The labs begin loading a little before they scroll into view.

### Desktop apps
- **Windows and Linux:** every network request is refused inside the app, not only navigation, and the test for "is this Atom's own page" compares file paths.
- **Mac:** the app declares its languages, so macOS offers Atom its own language setting; `about:`, `data:`, and `blob:` addresses are allowed only in a frame inside the page.
- The app's content security policy adds `base-uri 'none'` and `form-action 'none'`.

### Under the hood
- `scripts/i18n/i18n_tool.py build` writes the served language files; `scripts/stamp_sw.py` writes the service worker's stamp. CI checks every pack, rebuilds the served files and fails if they differ from what is committed, and checks the stamp.
- `scripts/check_css.py` fails the build on a stray brace or a declaration outside a rule (a browser drops them without a word), and the smoke test checks that the labs' panel has its ground.
- The smoke test runs 101 checks: Spanish sentences with their articles, the depth gauge in Spanish, offline in Spanish, Term help's case rule and keyboard, refused language codes, and a browser that refuses storage.
- The pre-2.0 language files under `app/i18n/` and `docs/assets/i18n/` are now generated; edit `i18n/<code>.json`.

## [1.7.0] - 2026-11-07

Atom in Spanish, from the first square to the last citation, with a language engine built for nineteen more; four learning helps for a classroom (lessons with exit checks, read-aloud, term help in two languages, a simpler reading level); and a kit for piloting Atom in a class: a one-page handout, a first lesson written out minute by minute, and a report form.

### Languages
- **Spanish, all of it.** Every element name, every lab, every question and its explanation, every step of The math, the cards, the missions, the workbench, the chamber, the site, the teacher guide, the handout, and the 404 page: 3,380 strings and 41,700 words, written in the tú form with the numbers in Mexican Spanish notation. Measured data and the references stay as they are. The language menu is in the top bar of every page; `?lang=es` opens any link in Spanish (`?lang=es#lab=build&z=26`), and the choice is kept on the device. Switching takes one reload and nothing else; progress, missions, and settings carry over. The Mac, Windows, and Linux apps carry the packs beside the page.
- **Built to add languages.** Every sentence Atom shows goes through one template function with plurals and selects (`{n, plural, one {# proton} other {# protons}}`), element names and their articles come from the pack, numbers are formatted for the pack's locale, and a pack declares its script, direction, and voice, so right-to-left languages and non-Latin scripts need no code. Twenty languages are declared; the next nine (Chinese, Hindi, Arabic, French, Bengali, Portuguese, Russian, Urdu, Indonesian) are in progress for 1.8.0 and the last ten for 1.9.0.
- **Checked by machine.** `scripts/i18n/` extracts the English catalog from the pages and checks every pack against it: a missing or stale key, a placeholder that does not match, a tag that does not close, or an untranslated sentence fails the check, and CI runs it on every push along with a test that the committed catalog matches the pages. A render test in Spanish compares every captured text with the English capture and fails on any English sentence, and on any short English fragment ("0 of 3", "low / medium / high") inside a translated one.

### Learning helps
- **Lessons.** A new tab in the labs with five paths of about 45 minutes each (atoms are mostly empty; where the electrons live; light from atoms; the nucleus and the mass that disappears; the table predicts), mapped to NGSS HS-PS1-1, HS-PS1-8, HS-PS4-3, and HS-ESS1-3 and to AP Chemistry units 1 and 2. Each step opens the lab it needs and is marked done when the student finishes it; the last step is an exit check, a fixed set of six questions, the same for the whole class, whose score goes into the student's turn-in code.
- **Listen.** A button after every explanation reads it aloud with the device's own voice, in the page's language. Nothing plays until it is pressed.
- **Term help.** Underlines the science words; a tap or a hover shows a one-line meaning, and in Spanish the English word beside it, so a bilingual class builds vocabulary in both languages at once. **Vocabulary** prints the words on the current page in both languages for a word wall. 109 terms.
- **Simpler.** A second telling of the long explanations in shorter sentences and plainer words, with the same facts and the same numbers: 131 passages, in both languages. For younger readers and for students reading in their second language.
- The three settings sit beside the labs' tabs and stay on in that browser.

### For teachers
- **A one-page handout** at `handout.html`, for students, teachers, and families, with a QR code to the site; print it in English or switch the language first.
- **A first lesson, minute by minute**, on iron, in the teacher guide, with what to ask and what to collect; it is also built into Lessons as "Atoms are mostly empty."
- **A classroom report form** (a GitHub issue template) with six questions about the software and none about students, so one teacher's pilot helps the next.
- The teacher guide gains sections on the five lesson paths, the languages and reading supports, and piloting Atom in a class; the Read the codes table shows the lesson exit scores.

## [1.6.0] - 2026-11-07

A release for the classroom: two new labs (electron energies and the Sun's light), a guide for teachers mapped to the standards, worksheets with answer keys, turn-in codes that need no accounts, a website that works with no connection at all, and tests that check Atom's numbers against outside data.

### New labs
- **Electron energies.** Photoelectron spectroscopy as a lab: one peak per subshell, as tall as the number of electrons in it, on a log scale from the core to the valence shell, for any element. **Mystery element** hides the name and asks you to read the configuration off the peaks. The energies are Slater's estimates and the lab says so; the pattern is the lesson.
- **The Sun.** The Sun's spectrum with its dark Fraunhofer lines. Pick an element and its measured lines (NIST) are laid over the Sun's; five of the candidates match and the lab tells you which lines, in which order they were found, and why helium, the Sun's second ingredient, shows no dark line at all.
- **Common mistakes.** Six questions in Predict about the things people get wrong: a nucleus a meter across and where the electrons would be, what an orbital is, where a proton's mass comes from, what binding energy does to a nucleus's mass, which electrons a transition metal loses first, and how much of an atom's mass is electrons. Each wrong choice is the common belief, and the explanation says why it is wrong.
- **Where the model breaks, drawn.** Trends draws Slater's estimate of the ionization energy as a dashed line against NIST's measured values, so the gap for p electrons is visible; step 7 of The math says the same in words.

### For teachers
- **A teacher guide** at `teachers.html`: a link for every lab, six twenty-minute activities with what to collect, how to collect work without accounts, and a table mapping each lab to NGSS (HS-PS1-1, HS-PS1-3, HS-PS1-8, HS-PS4-3, HS-ESS1-3) and AP Chemistry (1.5 to 1.8, Unit 2). Linked from the top bar and from the Get section.
- **Worksheets.** In The math, **Worksheet** prints the ten questions for the chosen element, with the answer key on its own last page.
- **Turn-in codes.** The You tab makes a one-line code with the date, the counts, which elements, and a check digit, and no name; **Read the codes** turns a class's codes into a table. Nothing is sent anywhere.
- **Progress travels.** **Save my progress** writes a small file and **Bring progress back** merges it in on another computer, for shared machines and carts.
- A ready-made challenge, `#challenge=A1.empty.6.w.Fe`, deals the six common-mistakes questions on iron in a fixed order; the challenge maker can build one from any elements and question types, Common mistakes included.

### The website
- **Works offline.** A service worker keeps the site after the first visit, so a Chromebook cart or an iPad keeps working when the Wi-Fi does not, and the site can be installed as an app from the browser. The cache is named for the release, and the smoke test refuses a release whose cache name disagrees with VERSION.
- **The bar stays one line** between 901 and 1180 px wide; before, the Missions button wrapped to three lines and the bar grew to 94 px.
- **In-page links land below the bar.** Elements, Labs, Tour, and Get Atom used to scroll their section's top under the fixed bar.
- **The labs' toast is never hidden.** Near the foot of the labs, the "Opened from a shared link" and "Badge earned" notices slid under the tour section; the labs now sit above it.
- The frontier notes on the neutron's lifetime and the thorium nuclear clock cite the newest work (J-PARC 2024; Nature 2026, two papers) and four sources join the list.

### Checks
- **Outside data.** The labs' self-test now checks the stored first ionization energies against NIST for eight elements, the liquid-drop formula against AME2020 (within 3 percent from oxygen-16 up, 9 percent or more off up to lithium-6), Slater's rules against the measured values (outer s within 25 percent at the median, every outer p up to radon at least twice too high), and that every common-mistakes question builds with exactly one right answer.
- **The app's HTML is validated** in CI along with the site's pages; 24 markup faults were fixed to get there (implicit button types, inline styles).
- The smoke test visits the teacher page, checks every lab link names a real lab, and reloads the site offline.

## [1.5.1] - 2026-11-04

The 1.5.0 release never published: its own checks caught a mistake of 1.5.0's, in every browser. Fixed here.

### Fixed
- **The "Today's element" button's spoken name did not contain its visible text.** 1.5.0 renamed the button from "Today" but left its accessible name as it was, so a screen reader and the screen disagreed, and the accessibility check failed. The name now begins with the visible words.
- The smoke test scrolls back to the top with everything loaded before its accessibility pass, so a mismatch in the table's bar is always seen, not only when timing happens to show it.
- The release workflow's WebKit check is advisory until it has been seen green once, as the push check's already was.

## [1.5.0] - 2026-11-03

A release for classrooms and for Safari: links to any lab, step, and element; a website that loads a third lighter and stays right without a graphics card; checks in Safari's engine on every push; and the fixes from a full audit, including five wrong numbers a student would have met.

### For teachers
- **A link to any lab.** `#lab=math&z=79&step=8` opens The math on gold at step 8; `#lab=compare&pair=79-47`, `#lab=nuclides&z=6&a=14`, `#lab=build&z=6&a=14`, `#lab=trends&prop=ie`, and `#lab=predict&z=26` work the same way. A **Copy link** button in The math makes one for whatever is on the screen. Bad values in a link are dropped, never run.
- **The math says when it is working on the ion.** Steps 4 to 6 use the one-electron ion (Fe²⁵⁺ for iron); a badge now says so where the eye lands, not only in the text.
- **Follow the table again.** Typing an element in The math used to stop it following the table for good; a **Follow the table** button brings it back.
- **A wrong answer gets a real hint.** Off by a factor of 1,000 or a million (a unit slip), the wrong sign, half or twice the answer, a factor of 4 (a square), the square or the root, within 12 percent, or far off: each gets its own sentence instead of "Not quite."
- Step 4's question at n = 8 no longer asks about the jump already on the screen.

### The website
- **A third lighter to start.** The labs are their own file now and arrive on their own when you scroll toward them, open a card, search, or follow a link; until then the first screen owes them nothing. Code and styles on first load went from 278 KB to 192 KB (gzipped).
- **The cloud still shows without a graphics card.** Where WebGL 2 is off, the cloud scene used to be an empty stage. It now draws the same Monte-Carlo sample of the orbital the sparkle comes from, 2,600 points shaded by depth, and it still turns under the hand.
- **The sky and the quark field come back after a graphics reset.** When the browser takes the graphics context away (a GPU reset, a tab left in the background) and returns it, both are rebuilt; before, they stayed blank until a reload. The electron clouds already recovered.
- **The sky rests while you read.** Below the descent (the labs, the questions, the downloads, the sources) it is drawn once and then left alone until the window, the theme, or the element changes, so reading costs the battery nothing.
- The card's four actions sit in two even columns; the picture-quality control looks like the buttons beside it; the step rail in The math is two rows of five that line up; a scrollable tab row fades at its edge so you can tell; on a phone, **Copy link** takes its own row.

### The apps
- The Mac app reloads a stopped page at most three times a minute, then asks, as the Windows and Linux apps already did. Developer tools are no longer in a released app's menu.

### Checks
- **Every push is now tested in Safari's engine (WebKit) and in Firefox** as well as Chromium. The Mac app and every iPhone and iPad run WebKit, and the text-selection bug below was WebKit-only. These two are advisory until they have been seen green once, then they become required.
- The website's checks run again at release time, so a tag can't publish a page that fails them.
- CI compares the site's generated files with the app they are cut from, and the release workflow gives write access only to the one job that publishes and pins the versions of its checkers.
- The labs' self-test adds two checks on links: a link reads back exactly, and bad values are dropped.

### Fixed
- The text-selection and audit fixes below, which were prepared as 1.4.1 and never published, ship here.
- **Pulling a quark or turning the atom no longer highlights the page's text.** A press on the stage that missed a quark fell through to the browser's drag-to-select, and Safari could start a selection even during a drag. The stage now keeps every press, the page can't be selected while something is held, and the same guard covers the app's chamber and the labs' canvases. The quarks are also easier to catch (the grab reaches past their drawn edge, further for a finger), the pointer only turns into a hand over a quark, and letting go after the string snaps always releases the cursor.
- **On a phone, the quark scene scrolls like the rest of the page** unless your finger lands on a quark. Before, half the screen there ignored swipes.
- **Hydrogen no longer has a negative binding energy** in The math, step 9. The liquid-drop formula fails for the lightest nuclei (it gives −25.8 MeV for a single proton), so the step now shows the formula's answer, says when it fails, and uses the measured binding energy (AME2020) wherever Atom has one. A lone proton binds nothing, so its value is 0, and step 10's nucleus mass follows.
- **Palladium's outer electron is its 4d,** the one atom with no s electron in its outer shell. Steps 1 to 3 and 7, Compare, and Trends used a 4s or 4p electron instead and showed an estimate of hundreds of electron-volts.
- **Electric against gravity** in step 1 now uses the gravity of the whole nucleus, not one proton, so the ratio is right (for iron, about 1.5 × 10³⁸ rather than 8 × 10³⁹).
- **The proton's mass budget** now gives Yang et al.'s figures (32, 36, 23, and 9 percent, summing to 100) and explains why the quark-mass share (9%) is bigger than the three quarks' 1%: it also counts the short-lived quark pairs inside. Step 10 now says a nucleon's mass is the energy of the quarks' motion and the gluon field, rather than calling it binding energy, and uses the down-quark mass of 4.70 MeV, as the app's quark depth already did.
- **Clearer wording:** hydrogen and helium get their own sentences in steps 1 and 7 (hydrogen has no inner electrons, and it is the one atom solved exactly); step 1 says when a radius is estimated rather than measured (past curium); the phase of a single state turns at one rate across the whole cloud; antihydrogen falls down to within about 20%; and the strong CP sentence says what is measured.
- Two "Try it" questions asked for a number already on the screen. Step 7 now asks for the estimate without Slater's n*, and step 10 asks what one more neutron adds.
- Typing a word like "constructor" where an element goes no longer throws an error.

### Checks, from the audit
- The labs' self-test adds three checks: palladium's outer electron is 4d and every other element's is s or p; the liquid-drop formula fails for hydrogen and deuterium and the measured values shown instead are right; and words that are not elements are not read as elements.
- The smoke test (and so every push to GitHub) now runs the labs' self-test and every step of The math for hydrogen, helium, iron, palladium, gold, and oganesson, and fails on NaN, undefined, or a negative binding energy. Run against 1.4.0, it catches the hydrogen bug.

## [1.4.0] - 2026-11-01

A new lab, **The math**: pick any element and work through the physics of its atom in ten steps, classical and quantum, with that element's own numbers.

### The math
- **Ten steps from the outside in.** Coulomb's pull on the outer electron, a planet-like orbit, and why that orbit can't last; then Bohr's rule, de Broglie's matter waves, Schrödinger's orbitals, and Slater's shielding in a real many-electron atom; then relativity near a heavy nucleus, the nucleus and its binding energy, and the quarks and strong force inside each nucleon.
- **Every number is the element you picked.** Its effective charge, its measured radius and ionization energy, its most common isotope, and the liquid-drop coefficients Atom uses everywhere else. The one-electron steps use the element's hydrogen-like ion (for iron, Fe²⁵⁺) and say so.
- **Equations in proper notation.** Each one is written in MathML, so it reads as math, scales with the text, and can be spoken by a screen reader, with a line beneath that substitutes the numbers and gives the result.
- **Pictures that move with your inputs.** The pull and orbit at any distance; the spiral collapse of a classical electron; Bohr's orbits with a jump and the light it gives off, in its true color; a wave around the loop that cancels itself when the count isn't whole; a slice through any orbital (n, l, m) with its sign in two colors, and a mix of two that sloshes at exactly the frequency of the light; the shells with the electrons that shield; the speed of the innermost electron against Z, with the break at 137; the packed nucleus with its five binding terms as bars; and three quarks joined by gluons beside the electric and strong forces between two protons.
- **Try it, with the working shown.** Each step asks a question you can only answer by using the step's idea (the pull at twice the distance, the wavelength from another jump, the number of nodes in a bigger orbital), checks your number, and shows the worked answer on request.
- **Where each picture stops being right** is stated at the end of every step.
- The labs now have six tabs; the arrow keys move across all six, and on a narrow screen the ten steps shrink to numbers with the current step named.
- The labs' self-test now also checks that the shielding shown term by term adds up to Atom's effective charge for every element and subshell, that the orbitals are normalized and have n − l − 1 spherical nodes, that Bohr's lines match the Calculate lab's, that a classical hydrogen atom collapses in about 16 picoseconds, that the five binding terms add up to Atom's binding energy, and that Yukawa's range and gold's 1s speed come out right.
- Nine primary sources added to the list: Rutherford (1911), Bohr (1913), de Broglie (1925), Schrödinger (1926), Dirac (1928), Yukawa (1935), Larmor (1897), Pyykkö (1988) on relativity in gold, and Greiner, Müller, and Rafelski (1985) on fields past Z = 137.

## [1.3.0] - 2026-10-31

Smoother, calmer, more real, and four new ways to explore: compare any two elements, color the table by its trends, walk the chart of every nucleus, and build molecules.

### A more real picture
- **The electron cloud is drawn smoother for less work.** Each ray now starts at an offset from an evenly spread pattern (interleaved gradient noise) instead of random noise, so the cloud shows no banding and no grain; and while the view holds still, frames are averaged, so each one can take fewer steps and the picture still converges to a smooth one. The cloud's core has a filmic shoulder, so the brightest lobes keep their shape and color instead of clipping to flat white.
- **A quality tier is picked at startup** from the graphics card's own name (nothing is fetched): software and low-power renderers start low, discrete and Apple parts high. The tier sets the ray steps, the buffer size, the sky's detail, and whether the living fields and film grain are on; the frame-time governor still moves within it. A **Quality** control (Auto, Low, Medium, High) sits under Show in the app and under the downloads on the website, says which tier Auto chose and for which card, and keeps your choice on your device. In a software renderer the website's cloud scene went from 151 to 46 ms a frame, the light scene from 125 to 35, the nucleus from 84 to 29, and the app's chamber from 107 to 63.
- **Every emission line is the color the eye would see:** computed from the CIE 1931 color-matching functions and mapped into the screen's gamut, so hydrogen's red is red, its blue-green is blue-green, and sodium's doublet is amber, in the spectrum, the rings around the atom, the light scene, and the Hear lab.
- **The sky has a filmic shoulder, dither, and grain:** a birth's white-hot core rolls off into warm white instead of clipping, the dark gas shows no banding on an 8-bit screen, and on the faster tiers a faint moving grain reads as film. On the high tier the nebula's filaments drift on the curl of a slow noise, the gluon field's glue swirls and tears, and each spectral line carries a faint bloom.
- **The nucleus has a glow and depth,** on the website and in the chamber: a soft halo behind it in the dark theme, and nucleons farther back shaded darker, so it reads as a ball and not a flat pile of discs.
- **The Build lab's atom is lit too:** nucleons are shaded spheres with contact shadows, and each electron is a small glowing sphere with a short trail along its orbit.
- **Molecules are lit:** spheres bright toward the light and dark at the far limb with a glint, bond rods colored half by each atom, a little perspective, and the shadow each nearer atom casts where it touches the next, which is what makes two spheres read as touching.

### Motion with mass
- **Springs instead of fixed curves:** the element card slides in, the table rescales, and lab tabs move on a damped spring that overshoots slightly and settles (browsers without `linear()` easing fall back to the old curve).
- **The atom has inertia:** the camera on the website and in the chamber is a damped spring toward where your hand put it, stepped by each frame's own length so it feels the same at any frame rate; letting go while moving flings it on; the chamber's zoom glides to where the wheel sent it instead of jumping.
- **The quark you pull has mass:** your hand holds it with a stiff spring while the string pulls back with the constant force of the linear potential, so it lags the pointer, overshoots when you stop, and shivers as the string nears breaking. A particle dragged into the Build lab follows on a spring and leans into its motion.
- Reduced motion keeps every one of these still, as before.
- On a phone the element numbers on the table are a point larger.
- In the chamber, the tip in the stage's corner steps aside while you pull a quark, so the quark's own label is never under it.
- The app screenshots on the website are retaken from this version.

### Smoother scrolling
- **The website and the app no longer stutter while you scroll.** The pictures used to resize their canvases almost every frame as they adjusted their own sharpness; now they change in a few fixed steps, at most twice a second, and step down quickly on a slow machine.
- Each frame reads the page's layout before it writes anything, writes a style only when it changes, and hides any full-screen layer with nothing on it. In the app, scrolling an element's card no longer lays out the page every frame, and the table and sky stand still while the labs cover them.
- On phones, the scenery is as tall as the largest screen, so the browser's toolbar sliding in and out no longer resizes it mid-scroll.
- **The website does less drawing.** The electron cloud is redrawn at half rate while the view holds still, the sky does the same once it settles, the quark field switches off below the scenes that use it, and an empty overlay is hidden instead of cleared. In a software renderer, the light scene went from 125 to 48 ms a frame, the nucleus from 89 to 42, and the labs from 37 to 17.

### Calmer to look at
- **The element card has five tabs** (Overview, Electrons, Nucleus, Origin, Future) instead of one long scroll. The tab you are reading stays open from element to element, and the Origins and Frontier lenses turn the card to Origin and Future.
- **The labs have five tabs** (Build, Explore, Predict, Experiment, You), with the labs inside Explore and Experiment on a rail beneath. The challenges in Build fold away with the next one always in view, and the atom's links sit with its name.
- **The website's first screen** keeps one filled button in the bar, drops the tiny compound under every square (the readout and card still have it), and lines up two quiet ways in under the table. On a phone the title, sentence, and readout are shorter, so the table comes into view sooner.
- **The app's top bar** keeps only Find, Today, Labs, the theme, and Open the chamber; the lenses moved under the title, as on the website.

### Nothing covers anything
- **The table's rows are evenly spaced** at every window size. The title, the lenses, and the element readout now fit the gap over the transition metals, stepping down to a compact layout in a smaller window, and a short laptop window scales the whole table so its top never slides under the bar.
- **What a lens means is written under the table**, next to its key, so the words over the table stay put when you switch lenses.
- **Missions moved into the top bar** (on a phone, under the table) instead of floating over the page, and the section guide on the right steps aside at the end of the page.
- On a phone, a section whose text is taller than the screen now scrolls like a page instead of pinning, so none of it is cut off.
- **In the app's chamber**, the readouts over the picture no longer cross in a smaller window, the sources line sits in the table's card instead of over its last row, and the picture keeps room to work in a short window.
- Every square on the app's table shows a clear focus ring when you move through it with the keyboard, as do the website's lens buttons, and the lenses, particle buttons, and text links in the labs respond when you point at them.

### New in the labs
- **A molecule** (in Build): add atoms, and real molecules snap into their measured 3D shapes, with molar mass, bond angle, lone pairs, bond polarity, and whether the whole molecule is polar. Water, carbon dioxide, methane, ammonia, boron trifluoride, hydrogen chloride, hydrogen, oxygen, nitrogen, and table salt, which is shown as the crystal of ions it is.
- **Compare** (in Explore): two elements side by side on thirteen properties, with a paragraph that reads the pair, including the cases that break the usual pattern. Every card has a **Compare it** button.
- **Trends** (in Explore): color the table by electronegativity, ionization energy, atomic radius, Slater's effective charge, density, melting or boiling point, mass, or crustal abundance, and graph any row or column.
- **Nuclides** (in Explore): the chart of the nuclides, colored by stability and decay mode, with the magic numbers marked and a close-up of the neighborhood you pick. Measured where Atom has measurements, and labeled as the liquid-drop model's estimate everywhere else.
- New data, cited: first ionization energies from the NIST Atomic Spectra Database, Pauling electronegativities, and molecular geometries from the NIST CCCBDB. The app's self-test now checks the chart against the Build lab for every nucleus and measures each molecule's angle off its own drawing.

### Fixes
- Polonium is listed as a post-transition metal, not an actinide.
- The app's web copy no longer squeezes the table to nothing in a narrow window; the card covers it instead.

## [1.2.0] - 2026-10-26

More to do in the labs, a way for teachers to share them, and a round of fixes from an independent review of every sentence and calculation.

### New in the labs
- **Orbital boxes** (in Build): fill an element's electrons by hand and check them against the Aufbau principle, the Pauli exclusion principle, and Hund's rule, exceptions such as chromium and copper included.
- **Predict** asks fifteen kinds of questions, up from nine: valence electrons, the ions elements form, where they were made, which was discovered first, how common they are in Earth's crust, and naming an element from its configuration.
- **Guess by ear** (in Hear): a mystery element's light as a chord, and four names to choose from. Tones are now exactly 40 octaves below the light, so each chord keeps the light's real proportions.
- **Ions show their own electrons:** iron(II) is [Ar] 3d⁶, because a positive ion gives up its outermost (4s) electrons first.
- Slow primordial isotopes, such as tellurium-130 and indium-115, get their real half-lives and decay modes, and elements with no stable isotope point to their longest-lived one.

### Teaching and sharing
- **Challenges:** pick elements, a number of questions, and the kinds of questions, then share a link or a short code. Everyone who opens it gets the same questions in the same order, then a score, what they missed, and a page to print. Nothing is collected; the questions are rebuilt from the code itself.
- **Share this atom:** a link that opens the atom you built in someone else's Build lab.
- **Print my progress:** a one-page summary of what you have explored, built, and mastered, with badges and challenge scores. The Mac app gains File > Print, and both desktop apps' Edit menus gain Undo, Cut, and Paste for the labs' text fields.
- Three new badges, eighteen in all.

### Fixes from the review
- Nuclei with too few neutrons were sometimes described as having too many; boron-9 is now correctly unbound.
- Configurations typed without spaces (1s22s22p4) or in superscripts are read correctly.
- Hear plays electrons in the order they fill (4s before 3d).
- Ion names only at their usual charge ("an oxide ion" is O²⁻), with "a" and "an" right.
- The melting-point question skips elements that sublime or whose values are only predicted, and its hint matches how it grades; negative answers can be typed on phones.
- The block question uses the elements tables agree on, and atom-size questions use only measured radii.
- Missions notice a step you have already done, keep the focus on Show me, and announce each new step.
- The labs follow the element you pick on the table, a second window shares your progress, and erasing progress asks first, in the page.
- Particle buttons keep their names on phones, and the Build lab tells a screen reader one short summary once you stop clicking.

## [1.1.0] - 2026-10-26

Learn it by doing it. Atom now opens on the table and six hands-on labs, with the scroll-down descent kept as an optional guided tour.

### Labs
- **Build:** put an atom together from protons, neutrons, and electrons by clicking, typing, or dragging. It names the element, isotope, and ion, draws the nucleus and the shells, and says whether the nucleus lasts, which way it decays, or whether it falls apart at once. The lightest nuclei use measured limits (oxygen-24 is the heaviest oxygen that holds together); estimates are labeled as estimates. Eight challenges.
- **Predict:** questions with typed or chosen answers and an explanation every time. Missed questions come back on a widening schedule; three different right answers about an element masters it.
- **Calculate:** an electron's light between any two levels, radioactive decay with presets and a Geiger counter, E = mc² with real comparisons, and the molar mass of any formula you type.
- **Workbench:** the fusion, bond, and battery experiments, now one of the labs.
- **Hear:** an element's visible spectrum played as a chord, and its electrons filling their shells as a melody. Sound plays only when you press Play.
- **You:** today's element and its three tasks, your own table of explored, built, and mastered elements, questions due for review, days in a row, and fifteen badges.

### Exploring
- Every element card has a "try it" row: build it, quiz yourself on it, or hear its light, with your progress on that element.
- A fourth lens, **Yours**, marks what you have explored, built, and mastered.
- **Find an element** by name, symbol, or atomic number, from anywhere on the page.
- Four new missions start the route: build an atom, read the light, weigh a molecule, and date a bone. Sixteen in all.
- Colors by meaning: each lab has its own, and protons, neutrons, and electrons keep theirs everywhere.

### Under the hood
- The labs check their own arithmetic in the app's self-test: molar masses, hydrogen's lines, which nuclei hold together, configurations, and half-lives.
- Typing in a text box no longer triggers the app's keyboard shortcuts.
- Every label in the labs measured at 7:1 contrast or better in both themes; layout, keyboard, and accessibility checks pass.

## [1.0.0] - 2026-10-25

The first public release: on the web, and as a free, open-source desktop app for macOS, Windows, and Linux.

### The table
- A living periodic table: each of the 118 squares ray-marches its element's differentiating electron on your graphics card, straight from the wavefunction.
- A sky made of the elements' origins: a nebula colored by the Big Bang, cosmic rays, merging neutron stars, exploding massive stars, dying low-mass stars, exploding white dwarfs, and laboratories, which replays the birth of whatever element you pick.
- Three lenses: Shapes, Origins (after Johnson, 2019), and Frontier (eleven fields, from fusion energy to medicine).
- A card for every element: configuration, Hund's-rule boxes, Slater's effective charge, the nucleus and the semi-empirical mass formula, spectra, where it was made, what it is building now with a source, and an open problem.

### The fall
- Scroll into any element: its cloud, its light, the empty space inside it, its nucleus, a proton, and the quarks, where you can pull one out until the string snaps.

### Learning by doing
- A workbench: fuse nuclei (with Q values, the Coulomb barrier, and Gamow tunneling), bond two protons around one electron, and build a battery from real electrode materials.
- Twelve missions on a route map, from lighting a star to fighting cancer with atoms, with a Show me button on every step. Progress stays on your device.

### Everywhere
- A website that runs in any modern browser, with nothing to install.
- Desktop apps: macOS 12 or later (Apple silicon and Intel), Windows 10 and 11 (installer or portable zip), and Linux (AppImage, or a .deb for Debian and Ubuntu).
- Every download listed with its SHA-256 checksum.

### For everyone
- Every label measured at 7:1 contrast or better in both themes, keyboard operation throughout, reduced motion respected, and no sound until you ask for it.
- No accounts, no tracking, and no network requests: everything runs from the page itself.
