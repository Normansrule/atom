# Atom

**Every element, computed from the equations, set in the cosmos that made it. Pick one, build it from its particles, compare it, test yourself on it, hear its light, or fall into it all the way down to the quarks.**

![The Atom periodic table floating in a slowly turning nebula: 118 squares light up in order of atomic number, each glowing with its element's outermost electron cloud, while the readout changes as the pointer moves across carbon, oxygen, sodium, iron, copper, silver, and gold](docs/media/table.webp)

Atom is a periodic table where every square is alive. Each one shows the electron that gives its element its place in the table, ray-marched in real time on your graphics processing unit (GPU) straight from the wavefunction. Behind the table is the place the elements came from: a nebula colored by the Big Bang, the stars, and the collisions that made them, which replays the birth of whatever element you pick. Click an element and you get its whole story, from where it was forged to the open problem it is part of today. Then do something with it: the labs let you build it from protons, neutrons, and electrons, put it into a molecule, set it beside any other element, see where it falls in the table's trends and on the chart of every known nucleus, answer questions about it, plug its numbers into the formulas physicists use, and hear its spectrum as a chord. Or scroll, and you fall into it: through its electron cloud, its light, the empty space inside it, its nucleus, one of its protons, and finally the quarks, where you can grab one and try to pull it out.

It runs as a website, as a desktop app for Mac, Windows, and Linux, or as a single HTML file you can open offline, in English or in Spanish. It is free and open source. No accounts, no tracking, and the sound stays off unless you turn it on.

**[Open the website](https://normansrule.github.io/atom/)** · **[Download for Mac](https://github.com/normansrule/atom/releases/latest/download/Atom-mac.zip)** · **[Windows](https://github.com/normansrule/atom/releases/latest/download/Atom-Windows-Setup.exe)** · **[Linux](https://github.com/normansrule/atom/releases/latest/download/Atom-Linux.AppImage)** · **[Open the app in your browser](https://normansrule.github.io/atom/app/)**

## What's in it

**A table shaped by its orbitals.** Each square draws its element's *differentiating* electron, the one in the subshell its block is named for, in the orbital Hund's rule puts the last electron in. So the shape of the table and the shape of the clouds are the same fact: two columns of spheres (s), six of dumbbells (p), ten of cloverleaves (d), and fourteen of flowers (f). A full subshell is drawn round, because it is (Unsöld's theorem). When the page loads, the squares light up in order of atomic number as their clouds are computed, which is exactly the order electrons fill the table.

**A sky made of the elements' origins.** The background is never plain black or white. At the table it is a living nebula whose colors are the seven places elements come from: the Big Bang, cosmic rays, merging neutron stars, exploding massive stars, dying low-mass stars, exploding white dwarfs, and laboratories. Pick gold and a kilonova flares behind its square; pick carbon and a red giant swells. Fall into an atom and the sky becomes the element's own light, mixed from its measured spectral lines, with rings at the wavelengths it emits. Go into the proton and it becomes the flickering quantum vacuum.

**Four ways to read the table.** *Shapes* shows the orbitals. *Origins* gives every square a bar showing where that element was made, and you can pick a source to light up only its elements: every atom of gold you have touched came mostly from neutron stars colliding. *Frontier* marks what each element is helping build right now (fusion energy, quantum computing, batteries, chips, atomic clocks, superconductors, medicine, space, climate and energy, solar power, and magnets and motors), and you can pick a field to see which elements it depends on. Point at any square and the readout tells you what that element is doing at the frontier. *Yours* shows what you have made your own: a ring on every element you have explored, a half-filled dot on the ones you have built, and a solid dot on the ones you have mastered. To jump straight to an element, type its name, symbol, or atomic number in **Find an element**.

![The three lenses: the nebula replays gold's birth, Origins colors the table by where each element was made and filters to merging neutron stars and then the Big Bang, and Frontier lights up the elements behind quantum computing before ytterbium's card opens](docs/media/lenses.webp)

**Where you meet it.** Every square carries a small drawing of the thing you most likely know the element from (water, steel, batteries, toothpaste, smoke detectors), and the readout and the card name its best-known compound: H₂O, Fe₂O₃, Li₂CO₃, SiO₂, and so on down to the superheavies, which honestly say "a few atoms at a time."

**A card for every element.** Click any square to open it. The card starts with **try it yourself** (build it, quiz yourself on it, hear its light, or compare it, with a line showing how far you have come with that element), then keeps the rest in five short tabs. The tab you are reading stays open as you move from element to element, and the Origins and Frontier lenses turn the card to the tab that matches:

- **Overview:** where you meet it, density, melting and boiling points, abundance in Earth's crust and in the universe, who found it and when, where it comes from, what it's used for, and one thing worth knowing
- **Electrons:** its electron configuration, a shell map, and the outer subshells drawn as boxes filled by Hund's rule (including the twenty elements that break the filling order, and why), Slater's effective nuclear charge worked out with real numbers, Z<sub>eff</sub> = Z − S, and its visible spectrum: computed for hydrogen, and measured lines from the National Institute of Standards and Technology (NIST) for twenty other elements
- **Nucleus:** protons, neutrons, radius R = r₀A<sup>1/3</sup>, and the full semi-empirical mass formula (SEMF) with every term filled in, next to the measured binding energy and any magic numbers
- **Origin:** where it was made, as shares of the Solar System's supply from each cosmic source
- **Future:** what the element is doing at the frontier right now, with a link to the source, and an **open problem**, a question nobody has answered yet that someone reading could help answer

**Labs: learn it by doing it.** Right under the table (and behind the **Labs** button in the app) are seven tabs: **Build**, **Explore**, **The math**, **Predict**, **Experiment**, **Lessons**, and **You**. Explore and Experiment hold more than one lab, on a rail under the tabs. Each lab has its own color, so you always know where you are:

- **Build.** Put an atom together from its particles: click a proton, neutron, or electron, type the numbers, or drag a particle onto the atom. It names what you made (element, isotope, and ion), draws its nucleus and shells, and tells you whether the nucleus lasts, which way it decays if it doesn't, and when it falls apart at once. The lightest nuclei use measured limits, so oxygen stops holding together after oxygen-24, as experiments find; the rest are estimates and say so. An ion shows its own electrons, so iron(II) is [Ar] 3d⁶, not iron's neutral 4s². Eight challenges, from a hydrogen atom to the edge of the nuclear map, give you something to aim for, and **Share this atom** gives you a link that opens the same atom for someone else. Switch to **Orbital boxes** to place an element's electrons by hand, one arrow at a time, and check them against the three rules: lowest energy first, two to a box, and spread out before pairing up (including the exceptions, such as chromium and copper). Or switch to **A molecule**: add atoms from the tray, and when they make a real molecule it snaps into its true shape, drawn in 3D from measured bond lengths and angles. Water is bent at 104.5°, ammonia is a short pyramid, methane a tetrahedron, carbon dioxide a straight line, and table salt isn't a molecule at all but a crystal of ions. Each one shows its molar mass, its shape and bond angle, its lone pairs, how polar each bond is, whether the molecule as a whole is polar, and why. Halfway there, it tells you what to add.
- **Explore: Compare.** Set any two elements side by side: where they sit, their electrons, size, electronegativity, the energy it takes to remove an electron, density, melting and boiling points, abundance, and when they were found, with bars for every number. A paragraph reads the pair for you: why lithium and cesium react alike, why gold holds its electron more tightly than silver despite the extra shell, and what kind of bond the two would make (sodium and chlorine: mostly ionic, which is what table salt is). Pairs worth comparing are a click away, and every card has a **Compare it** button.
- **Explore: Trends.** Color the whole table by electronegativity, ionization energy, atomic radius, the pull on the outer electron, density, melting or boiling point, atomic mass, or abundance in the crust, with a key. Pick an element and a graph runs across its row or down its column, with a few sentences on why the trend runs the way it does and where it breaks (the dips at boron and oxygen, the lanthanide contraction). For the ionization energy, Slater's estimate is drawn dashed against the measured line, so you can see where the simple model fails and by how much.
- **Explore: Nuclides.** The chart of the nuclides: every combination of protons and neutrons that holds together, colored by whether it is stable or which way it decays, with the magic numbers marked. Click anywhere, or use the arrow keys, to read about that nucleus and see its neighbors close up, then build it with one button. Stable and listed isotopes are measured; the rest of the map is the liquid-drop model's estimate, and the chart says so. **Follow a decay chain** plays one of the four natural series across the chart, step by step with each half-life: uranium-238 reaches lead-206 after eight alpha decays and six beta.
- **Explore: Hear.** Each visible line in an element's spectrum becomes a tone exactly 40 octaves below the light itself, so red plays low, violet high, and every element has its own chord with the light's real proportions. Play its electrons filling their shells as a melody, or try **Guess by ear**: a mystery element's chord and four names to choose from. Nothing plays until you press a button.
- **Explore: Electron energies.** Photoelectron spectroscopy, the experiment that shows shells are real: X-rays knock electrons out and each subshell makes one peak, as tall as the number of electrons in it, from the core on the left to the valence shell on the right. Press **Run the experiment** to watch the spectrum build the way a detector builds it, one electron at a time. Read the configuration off the peaks, then press **Mystery element** and identify an element from its spectrum alone. The energies are Slater's estimates, and the lab says how far off they run; his rules give the s and p electrons of one shell the same energy, so those two bars stand side by side where a measured spectrum has two separate peaks.
- **Explore: The Sun.** The Sun's spectrum with its dark Fraunhofer lines. Pick an element and its measured lines are laid over the Sun's: five of the candidates match, and the lab tells you which lines they are, who found them, why helium, the Sun's second ingredient, shows no dark line at all, and why a dark line says an element is there but not how much of it.
- **Explore: Particles.** The Standard Model as a lab: the seventeen particles on the usual chart, with a card for each (mass, charge, spin, when it was found, which forces it feels, and its antiparticle), and four of the model's rules drawn as they happen: two electrons trading a photon, a W boson turning a neutron into a proton, quarks swapping color through a gluon, and an electron meeting a positron. Masses and charges are the Particle Data Group's 2026 values. `#lab=particles` opens it.
- **The math.** Pick any element and walk through the physics of its atom in ten steps, from the outside in, each worked through with that element's own numbers. Three classical steps: Coulomb's pull on the outer electron (with Slater's effective charge), the speed and period of a planet-like orbit, and why that orbit can't last (an accelerating charge radiates; a hydrogen atom the size of its Bohr radius would collapse in about 16 picoseconds). Then the quantum fix: Bohr's rule and the light each jump gives off, de Broglie's waves that must fit the loop (slide to a fraction of a wave and watch it cancel itself), Schrödinger's orbitals as clouds you can pick by n, l, and m (mix two and the cloud sloshes at exactly the frequency of the light), and Slater's shielding for a real, many-electron atom, compared with the measured energy to remove an electron. Then relativity near a heavy nucleus (why gold is yellow, and where the simple formula breaks past Z = 137), the nucleus itself (its size, the five pieces of its binding energy, the mass that disappears as E = mc²), and the quarks inside each proton and neutron, with Yukawa's range for the strong force and how little of the mass the quarks themselves carry. Every step has sliders or choices, a picture that moves, the equations in proper notation with the numbers substituted, a question to try with its worked answer, and a note on where that picture stops being right.
- **Predict.** A question, your answer, then the reason. Seventeen kinds of questions: neutrons, charge, atomic numbers, atom size, configurations you type in or name, stable or radioactive, density, melting points, blocks, valence electrons, the ions elements form, where they were made, which was discovered first, how common they are in Earth's crust, **light** (which color a jump in hydrogen gives off, which of two spectral lines carries more energy, what the Sun's dark lines show), and **common mistakes**: six questions about the things people get wrong (a nucleus a meter across, what an orbital is, where a proton's mass comes from, which electrons a transition metal loses first), where every wrong choice is the common belief, the choices come in a mixed order, and the explanation says why each belief is wrong. The ones you miss come back ten minutes later, then a day later, then less and less often as you keep getting them right. Three different right answers about one element and you have mastered it.
- **Links to any lab, for teachers.** Every lab can be opened by a link: `#lab=math&z=79&step=8` opens The math on gold at step 8, `#lab=compare&pair=79-47` compares gold and silver, `#lab=nuclides&z=6&a=14` opens the chart on carbon-14, and `#lab=build&z=6&a=14` builds it. **Copy link** in The math makes one for whatever is on the screen, and **Worksheet** prints its ten questions for the chosen element with the answer key on its own last page. Add `?lang=es` before the `#` and the link opens in Spanish. Nothing is sent anywhere; the link is the whole assignment. [The teacher guide](https://normansrule.github.io/atom/teachers.html) has a first lesson written out minute by minute, six twenty-minute activities, the five lesson paths, and a map of every lab to NGSS and AP Chemistry; [the handout](https://normansrule.github.io/atom/handout.html) is one printable page for students, teachers, and families.
- **Challenges, for teachers and friends.** In Predict, choose the elements, how many questions, and which kinds, and Atom makes a challenge: a link, plus a short code such as `A1.k3j9.10.nqcsb.H-He-Li-C` that can be read aloud or typed into the desktop app. Everyone who opens it gets the same questions in the same order, then a score, a list of what they missed, and a page to print. Nothing is collected: the questions are rebuilt from the code itself.
- **Experiment: Calculate.** Four calculators with real formulas: the light an electron gives off when it falls between levels (with its color and series), radioactive decay with presets from carbon-14 to uranium-238 and a Geiger counter you can listen to, E = mc² with comparisons from burning gasoline to antimatter, and the molar mass of any formula you type, hydrates included.
- **Experiment: Workbench.** The three experiments: fuse nuclei, bond two protons with one electron, and build a battery.
- **Lessons.** Five paths of about 45 minutes each, for a class or for yourself: atoms are mostly empty, where the electrons live, light from atoms, the nucleus and the mass that disappears, and the table predicts. Each step opens the lab it needs and is marked when you finish it; the last step is an exit check, six fixed questions, the same for everyone, whose score goes into your turn-in code. They map to NGSS HS-PS1-1, HS-PS1-8, HS-PS4-3, and HS-ESS1-3 and to AP Chemistry units 1 and 2.
- **You.** Today's element and its three small tasks, what you have explored, built, and mastered on a table of your own, the questions due for review, the days in a row you have explored, your challenge scores, and eighteen badges. **Print my progress** makes a one-page summary. **Save my progress** and **Bring progress back** carry it between computers as a small file, **Copy my turn-in code** makes a one-line code with the date, the counts, which elements, and your lesson exit scores (a check digit, no name) for a teacher's form, and **Read the codes** turns a class's codes into a table.

![The labs: building carbon from its particles and adding two neutrons to make carbon-14, a question and its explanation, radioactive decay as the slider runs through half-lives, the molar mass of caffeine, neon's light as tones, and the progress page](docs/media/labs.webp)

**In Spanish, and built for more.** The language menu is in the top bar of every page, and `?lang=es` opens any link in Spanish. Every element name, lab, question, explanation, step of The math, card, mission, and page is translated (3,409 sentences, in Mexican usage); measured data and the references stay as they are. Three reading helps sit beside the labs' tabs and stay on in that browser: **Simpler** retells the long explanations in shorter sentences and plainer words with the same facts and numbers, **Term help** underlines the science words and shows a one-line meaning on a tap (in Spanish, with the English word beside it, and **Vocabulary** prints the page's words in both languages for a word wall), and a **Listen** button after every explanation reads it aloud, in the page's language, only when pressed, and only with a voice that lives on the device: where the only voices are a company's servers, the button does not appear, because Atom sends nothing anywhere. Every sentence is a whole sentence in one template function, with plurals, articles, and element names from the language pack, so a new language is a pack and nothing else; nineteen more are declared and on their way. A reader who picks a language gets only that language's files, in pieces (88 KB for the first screen in Spanish, where 1.7 sent 261 KB before anything could be drawn); English loads none.

**The guided tour.** Scroll down and the square you picked grows until it fills the screen, and then each section is about *that* element:

| Depth | What you see |
| --- | --- |
| 10⁻¹⁰ m, the cloud | The element's orbital, then every one of its occupied orbitals, then all its electrons at once as a layered glow, with the radial probability for each subshell |
| Light | Hydrogen emits its Balmer lines one photon at a time, with the cloud sloshing between two states as it shines. Other elements light up their measured lines, with E = hc/λ for each |
| 10⁻¹² m, the emptiness | A zoom from the whole atom down to a nucleus tens of thousands of times smaller, with the real numbers for your element |
| 10⁻¹⁴ m, the nucleus | Its protons and neutrons packed at the right density, and where it sits on the binding-energy curve |
| 10⁻¹⁵ m, a proton | Where a proton's mass comes from: only about 1% is the quarks themselves |
| Quarks | Grab a quark and pull. The gluon string pulls back with a constant 14.7 tonnes. Stretch it past about 1.25 femtometers and it snaps, making a new quark and antiquark out of the vacuum: p → n + π⁺ |
| Below the quarks, fields | No smaller pieces: experiments find the electron and the quarks still points at 4 × 10⁻¹⁹ m. A field drawn as a rippling sheet, two electrons trading a photon across it, and a button that adds enough energy to make a pair |
| Where mass comes from | The Higgs field as resistance to a change in motion: the same push on a photon, an electron, and a top quark. Ring the field for a Higgs boson, and read why it gives you only about 1% of your mass |
| The weak force | Beta decay played in time, quark by quark, and three kinds of neutrino changing into one another as they fly, computed from the measured mixing angles |
| The edge | A ladder from the atom down to the Planck length, sixteen powers of ten of it never looked at, then eleven questions physics hasn't answered, each labeled with where it stands: open, claim, unresolved, new, or settled. Strings and loops are shown as ideas, and said to be ideas |

![Falling into iron: the table's labels drop away, every other square fades, and iron's 3d orbital grows until it fills the screen](docs/media/fall.webp)

![Pulling a quark out of a proton: the gluon flux tube stretches, the energy readout climbs, and the string snaps into a meson](docs/media/pull.webp)

**The workbench.** The Workbench lab runs three experiments with the same physics the rest of the app uses:

- **Fuse nuclei.** Pick a reaction (deuterium and tritium, proton and boron-11, three helium-4s into carbon, even iron and iron) and a plasma temperature, then fire. The energy released comes from measured nuclear masses, the Coulomb barrier from the nuclei's charges and sizes, and the chance to tunnel from Gamow's factor, so you can watch most reactions happen far below the top of the barrier.
- **Make a bond.** Slide two protons together around one electron and find the distance where the energy is lowest. The curve is the textbook model of the hydrogen molecular ion, H₂⁺, and the bench shows how far that simple model lands from the exact answer.
- **Build a battery.** Choose the electrodes, from graphite and lithium cobalt oxide to silicon, lithium iron phosphate, and sodium-ion, and watch the voltage and the energy per kilogram change, with the elements each choice depends on.

![The workbench: deuterium and tritium fuse into helium-4 and a neutron at 11 keV, then proton and boron-11 split into three helium nuclei; two protons slide together to find their bond; and a lithium battery's voltage changes as its electrodes change](docs/media/bench.webp)

**Missions.** Sixteen short journeys tie it together, laid out as one route on a map, from your first atom to the clinic: build an atom, read the light, weigh a molecule, date a bone, light a star, forge gold, make a new element, make a molecule, pull a quark out, split the atom, fuel a fusion reactor, build a better battery, build a chip, build a qubit, keep perfect time, and fight cancer with atoms. On the website, **Missions** in the top bar opens the map. Each step names one thing to do, and a **Show me** button does it for you. The map lights each stop you finish and draws how far you are through the ones you have started. Your progress stays on your own device.

**The desktop app** opens on the same table, in the same nebula, with the same lenses, labs, and missions, and goes deeper: every orbital of every element, the nuclear shell model, the four natural decay chains, a guided tour, a math panel, and the chamber you can zoom through with your trackpad. Missions follow you into the chamber and wait in the gap above the transition metals of its own small table. Scrolling out past the whole atom takes you back up to the table.

## Use it

- **On the web:** go to [normansrule.github.io/atom](https://normansrule.github.io/atom/). Add `?el=Au` (or any symbol) to the address to start with that element, and `?lang=es` to open it in Spanish. After the first visit the site works with no connection at all, and the browser can install it as an app. Teachers: start at [teachers.html](https://normansrule.github.io/atom/teachers.html); [handout.html](https://normansrule.github.io/atom/handout.html) is one printable page for students and families.
- **On a Mac:** download `Atom-mac.zip` from the [latest release](https://github.com/normansrule/atom/releases/latest), unzip it, and drag Atom to Applications. It runs on Apple silicon and Intel Macs with macOS 12 (Monterey) or later.
  - If a release says it is notarized by Apple, it simply opens.
  - If it isn't, macOS stops it the first time with a message that it can't check the app for malicious software. Choose **Done**, open **System Settings**, go to **Privacy & Security**, scroll down to the message about Atom, and choose **Open Anyway**, then enter your password. You only do this once. (On macOS 14 or earlier, right-clicking Atom and choosing **Open** works too.)
  - Each release lists the SHA-256 checksum of every file in `SHA256SUMS.txt`, so you can confirm your download is the one published: `shasum -a 256 ~/Downloads/Atom-mac.zip`.
- **On Windows 10 or 11:** download `Atom-Windows-Setup.exe` from the [latest release](https://github.com/normansrule/atom/releases/latest) and run it. By default it installs for your account only, with no administrator rights needed. Windows doesn't know the app yet, so SmartScreen may say it protected your PC: choose **More info**, then **Run anyway**. To skip installing, download `Atom-Windows-portable.zip`, unzip it, and run `Atom.exe`.
- **On Linux (64-bit):**
  - **Debian, Ubuntu, Mint, and their relatives:** download `Atom-Linux.deb` and install it with `sudo apt install ./Atom-Linux.deb`. Atom then appears in your applications menu.
  - **Any other distribution:** download `Atom-Linux.AppImage`, make it runnable with `chmod +x Atom-Linux.AppImage`, and open it. If your system can't mount it, run `./Atom-Linux.AppImage --appimage-extract-and-run` instead.
- **Anywhere else:** `app/atom.html` is the whole app in one file. Open it in any recent browser, online or off; keep the `app/i18n/` folder beside it if you want the language menu.

On the table, the arrow keys move between elements, Enter opens the card, and Escape closes it. In the labs, the arrow keys move between the seven tabs, and every control works from the keyboard, the chart of the nuclides and the molecule included. On a card, the arrow keys move between its tabs. In the app, T switches between the dark chamber and the light table, G opens the guide, and M opens the math.

## Privacy

Atom collects nothing. It has no accounts, no analytics, no cookies, and no server or database behind it, and it makes no network requests: every page, picture, and number comes from the site or the app itself. The desktop apps load only their own bundled page and send every web link to your browser. Your theme, your missions, and your progress in the labs are saved only in your own browser or app. **Erase my progress** on the You lab clears the labs (it asks first); clearing your browser's site data erases everything. A shared link, a challenge code, or a turn-in code carries only what is in its own text (an atom, a set of questions, or counts and a date, never a name); opening or reading one sends nothing anywhere. The offline copy the website keeps is a cache of the site's own files, kept by your browser.

## Found a mistake?

Atom is meant to be right. If a fact is wrong, out of date, or misleading, please open a [science correction](https://github.com/normansrule/atom/issues/new/choose) with a source. Bugs go in a [bug report](https://github.com/normansrule/atom/issues/new/choose). See [CONTRIBUTING.md](CONTRIBUTING.md) for how the project fits together.

## Build it yourself

The website is plain HTML, CSS, and JavaScript with nothing to install or compile:

```sh
cd docs && python3 -m http.server 8000
# then open http://localhost:8000
```

The Mac app needs the Xcode command line tools (`xcode-select --install`):

```sh
mac/build-mac-app.sh
# builds dist/Atom.app (Apple silicon and Intel), dist/Atom-mac.zip, and its SHA-256 checksum
```

With an Apple Developer ID, the same script signs the app with the hardened runtime and has Apple notarize it; the comments at the top of `mac/build-mac-app.sh` show how. [SIGNING.md](SIGNING.md) lists what to add to the repository so that releases come out signed, for the Mac and for Windows.

The Windows and Linux apps are a small [Electron](https://www.electronjs.org) window around the same file, in `desktop/`. They need [Node.js](https://nodejs.org) 22 or later:

```sh
cd desktop
npm ci
node build.mjs win      # on Windows: desktop/dist/Atom-Windows-Setup.exe and Atom-Windows-portable.zip
node build.mjs linux    # on Linux:   desktop/dist/Atom-Linux.AppImage and Atom-Linux.deb
npm start               # or just run it
```

The page gets no Node.js, no preload bridge, and no permissions, runs in Chromium's sandbox, and cannot navigate anywhere but itself; the Electron fuses that would let someone run the app as plain Node.js or attach a debugger to it are switched off.

On GitHub, pushing a tag such as `v1.0.1` builds all three apps, starts the Windows and Linux builds to run their self-tests, and publishes one release with every download and a `SHA256SUMS.txt`. Every push is checked by the workflows in `.github/workflows`: the HTML is validated, every page is loaded under the same path GitHub Pages uses in Chromium, WebKit (Safari's engine, which the Mac app and every iPhone and iPad use), and Firefox, the physics and labs self-tests run, every step of The math is rendered for six elements, accessibility is checked with axe-core, the generated files are compared with the app they come from, the Mac app is compiled and launched on a real Mac, and the Windows and Linux apps are built and started. A release runs the website checks again before it publishes anything.

`app/atom.html` is the single source of truth. The website's physics, element data, renderer, table, and labs (`docs/assets/atom-*.js`) are cut out of it by `scripts/extract-site.sh`, never retyped, so the site and the app can't drift apart. The labs are their own file so the website's first screen does not wait for them: they load on their own when a reader scrolls toward them, opens a card, searches, or arrives by a link.

The languages are data. Each one is a JSON file, `i18n/<code>.json`: its name and writing direction, the 118 element names and their articles, every English sentence beside its translation, the simpler tellings, and the glossary. `i18n/en.catalog.json` is every English sentence the pages contain, extracted by `python3 scripts/i18n/i18n_tool.py extract .`, and `python3 scripts/i18n/i18n_tool.py check .` holds each pack to it: a missing or stale sentence, a placeholder or tag that does not match, a plural with a form the language does not have (or without one it needs), or an untranslated sentence fails it. `python3 scripts/i18n/i18n_tool.py build .` writes the small files a browser is served (`app/i18n/` for the app, `docs/assets/i18n/` for the site, one slice for the first screen and one for the labs), and `python3 scripts/stamp_sw.py` writes a hash of everything the site serves into the service worker, so a corrected sentence reaches a returning reader without waiting for a version number to change. CI runs all four on every push. To add a language, copy `i18n/es.json`, translate it, and add its code to `AVAILABLE` in the engine; `python3 scripts/i18n/i18n_tool.py todo . <code>` lists what is left. Found a translation that reads wrong? Every sentence is one line in `i18n/es.json`, and a corrected line is a one-line pull request.

## Project structure

```
atom/
├── app/
│   ├── atom.html                the whole app in one file: physics, data, renderer, interface
│   └── i18n/                    generated: the language files the app loads (en.js, es.js), built from i18n/*.json
├── docs/                        the website, served by GitHub Pages
│   ├── index.html
│   ├── teachers.html            the teacher guide: a first lesson, activities, lesson paths, and the standards map
│   ├── handout.html             one printable page for students, teachers, and families
│   ├── sw.js                    the service worker that keeps the site for offline use
│   ├── manifest.webmanifest     so a browser can install the site as an app
│   ├── app/index.html           the app, so it also runs in the browser
│   ├── assets/
│   │   ├── site.js              the scroll, the zoom, and the scene behind the page
│   │   ├── deep.js              the drawn scenes below the quarks, fetched when the reader nears them
│   │   ├── site.css
│   │   ├── atom-i18n.js         generated: the language engine (templates, packs, the menu)
│   │   ├── i18n/                generated: the same packs for the site, each whole and in two slices (first screen, labs)
│   │   ├── atom-data.js         generated: constants, the 118 elements, configurations, nuclear formulas
│   │   ├── atom-engines.js      generated: the WebGL 2 orbital ray-marcher and the quark-string physics
│   │   ├── atom-ptable.js       generated: the living table, the card, the nebula, and the missions
│   │   ├── atom-labs.js         generated: the labs, loaded when a reader heads for them
│   │   ├── atom-labs.css        generated: the labs' styles, shared with the app
│   │   └── fonts/               Archivo, the one typeface, and its license (OFL.txt)
│   └── media/                   screenshots and the recordings in this README (animated WebP)
├── desktop/                     the Windows and Linux app: an Electron window around atom.html
│   ├── main.js                  the window, the menus, and the locked-down web settings
│   ├── build.mjs, prepare.mjs   package it with electron-builder
│   └── smoke-desktop.mjs        start the packaged app and run its self-test
├── mac/
│   ├── main.swift               a window around atom.html, with a normal Mac menu bar
│   ├── build-mac-app.sh
│   └── icon.png
├── scripts/
│   ├── sync-from-lab.sh         copies the app in and regenerates the site's generated files
│   ├── extract-site.sh          cuts the generated files out of the app (CI runs it too, and compares)
│   ├── extract-site-data.js
│   ├── i18n/                    the catalog extractor, the pack checker, and the builder of the served files (CI runs all three)
│   ├── stamp_sw.py              writes a hash of the site's files into the service worker's cache name
│   ├── check_budget.py          the site's weight against budgets.json (CI fails a heavier first screen)
│   ├── check_css.py             every style sheet's braces balance and nothing is declared outside a rule
│   └── smoke.mjs                loads every page the way GitHub Pages serves it and checks it, in English and Spanish, online and off
├── i18n/                        the languages, as data: en.json, es.json, and en.catalog.json (every English sentence the pages contain)
├── .github/                     the checks on every push, the release build, and the issue forms (bug, science correction, classroom report)
├── VERSION                      the version the next release will carry
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md       the Archivo typeface's license and the data sources
└── LICENSE
```

## Design

**One idea carries the whole thing: you can always zoom.** The table is the top of a single zoom that runs from the elements to the quarks. The square you pick becomes the cloud, the cloud gives way to the nucleus, the nucleus to a proton, and the proton to its quarks. The depth gauge on the right edge is that zoom, used as navigation.

**Color always means something.** In the labs, each lab has one color and keeps it everywhere it appears (Build orange, Explore blue, The math lime, Predict violet, Calculate teal, Workbench amber, Hear pink, You green), protons are orange, neutrons gray, and electrons blue, and green, amber, and red mean right, careful, and wrong. On the chart of the nuclides, black is stable, blue is beta-minus decay, red beta-plus decay or electron capture, and yellow alpha decay; in the molecule builder, atoms wear the colors chemists use. On a cloud, color is the phase of the wave, so it turns faster for tightly bound electrons, just as the energy says it must. The thin outline around each square is its chemical family. In the sky behind the table, color is origin: each of the seven cosmic sources has its own hue, and the nebula is mixed from the sources of the element you picked. Inside the atom, the sky takes the color an eye would see from the element's measured spectral lines. Red, green, and blue appear on quarks as color charge and nowhere else. There are two themes: the dark *chamber*, a deep-space sky with amber as its only accent, and the *light table*, which prints the same pictures as negatives on a pale nebula.

**Built to keep you curious, and to bring you back.** Explore first: the table and the labs are the home page, and the guided tour is there when you want it. Every card ends with a question nobody has answered, every lens asks you to look at the same 118 squares a different way, and every mission ends somewhere real: a fusion company's fuel, a quantum computer's atoms, the clock that may catch the constants of nature drifting. Coming back pays off too: a new element every day with three small tasks, the questions you missed waiting for you at the right moment, a table of your own that fills in as you go, and badges for the milestones. Nothing nags, nothing is timed, and nothing leaves your device.

**Type that gets denser as you go down.** Everything is set in Archivo, a variable typeface with a width axis. Headings start wide and light up in the electron cloud and get narrower and heavier with every step down, until inside the proton they're as compressed as the quarks.

**Honest physics.** Hydrogen is the only atom whose equation can be solved exactly, so it's the only one whose spectrum is computed; everything else is measured and cited. The labs check their own arithmetic every time the app starts (molar masses, hydrogen's lines, which nuclei hold together, the chart of the nuclides against the Build lab nucleus by nucleus, and each molecule's bond angle measured back off its own drawing), and when a lab is estimating rather than reporting a measurement, it says so. Approximations say they're approximations: Slater's screening rules, the liquid-drop mass formula, and the Y-shaped string fitted to lattice quantum chromodynamics (QCD). Anything nobody knows yet appears only as an open question, with its status.

**Real, not pretty.** The electron cloud is ray-marched, and each ray starts at an offset from an evenly spread pattern (interleaved gradient noise) rather than random noise, so there is no banding and no grain; while the view holds still, frames are averaged, so each one can take fewer steps and the picture still converges. Its core has a filmic shoulder, so the brightest lobes keep their shape instead of clipping to white. Every emission line is the color the eye would see, computed from the CIE 1931 color-matching functions (Wyman, Sloan, & Shirley, 2013) and mapped into the screen's gamut. The sky rolls its brightest births off into warm white, dithers the dark gas so an 8-bit screen shows no steps, and on a fast machine adds a faint film grain, drifts its filaments on a slow curl, and blooms each spectral line. The nucleus has a halo and depth shading; molecules are lit spheres with glints, colored rods, and the contact shadow each atom casts on its neighbor. And everything that moves has mass: the card, the table, the tabs, the camera, the zoom, the quark you pull, and the particle you drag all move on damped springs that keep their speed when you interrupt them, settle with a little overshoot, and hold still under reduced motion.

**Fast on purpose.** A quality tier is chosen at startup from the graphics card's own name, with nothing fetched: software and low-power renderers start low, discrete and Apple parts high, and the tier sets the ray steps, buffer size, sky detail, grain, and living fields; a Quality control (under Show in the app, under the downloads on the site) shows the choice and lets you override it. The nebula is one full-screen shader that measures its own frame time and lowers its resolution when a machine is struggling. It changes resolution in a few fixed steps, at most twice a second, and climbs back only after a run of quick frames, because resizing a canvas is itself a stutter. A frame reads everything it needs from the page's layout before it writes anything, writes a style only when the value changes, and hides any full-screen layer that has nothing on it; the website's scenery is as tall as the largest phone screen, so a toolbar sliding away while you scroll never resizes it. The app's table and sky stand still while the labs cover them. On the website, the electron cloud and the sky are redrawn at half rate whenever the view holds still, and the quark field switches off below the scenes that use it. All 118 clouds are drawn by one WebGL context in one pass, each clipped to its own square, and repainted a slice at a time, with the slice sized by how fast your machine is drawing. Since R<sub>nl</sub>(r; Z) = Z<sup>3/2</sup> R<sub>nl</sub>(Zr; 1), about twenty radial tables cover every element. The title and introduction are plain HTML that paint before any script runs, and the scripts are deferred; in headless testing on a local server, the Largest Contentful Paint (LCP) landed around a tenth of a second.

**For everyone.** Every label sits on a small plate of the background color so it reads at 7:1 contrast or better over the brightest cloud and the brightest part of the nebula, measured pixel by pixel in both themes of the app, across 77 views including every lens, every lab, the card's tabs, the orbital boxes, the molecule builder, the chart of the nuclides, a finished challenge, and the missions. When a lens filters the table, the squares it sets aside dim their clouds and keep readable labels. The table works with a keyboard alone. A page in Spanish passes the same checks, and its text was measured for English leaks sentence by sentence. With reduced motion turned on, nothing zooms or scrubs: each section becomes a still, and every step is shown at once. Sound is always off until you ask for it.

## Sources

Constants are from the Committee on Data of the International Science Council (CODATA) 2022 values, quark masses from the Particle Data Group (PDG) 2026 review, spectral lines and first ionization energies from the NIST Atomic Spectra Database, electronegativities on Pauling's scale as compiled by WebElements (after Allred, 1961), molecular geometries from the NIST Computational Chemistry Comparison and Benchmark Database, covalent radii from Cordero et al. (2008), standard atomic weights from the International Union of Pure and Applied Chemistry (IUPAC) 2021 tables, and measured masses from the 2020 Atomic Mass Evaluation. Where each element was made follows Johnson's (2019) periodic table of nucleosynthesis, as a reconstruction rounded to about a tenth, and every frontier note links to its own source. The full list, in APA style, is at the bottom of the [website](https://normansrule.github.io/atom/) and in the app.

## License

MIT License. Made by Aleksander Norman. The Archivo typeface is used under the SIL Open Font License; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
