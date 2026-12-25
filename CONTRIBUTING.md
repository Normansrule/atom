# Contributing

Thank you for helping. The most valuable contribution to Atom is a **correction**: a fact that is wrong, out of date, or misleading. Use the **Science correction** issue form and include a source.

## Reporting a problem

- **A science error:** open an issue with the *Science correction* form. Name the element or section, quote the text, and link a source.
- **A bug:** open an issue with the *Bug report* form. Say which browser or macOS version you use and what you expected to happen.
- **A translation that reads wrong:** the *Translation correction* form takes it in a minute, and you do not need to know the code. To fix it yourself: every sentence is one line in `i18n/es.json` (or the file for that language), the English on the left and the translation on the right; a corrected line is a one-line pull request. Keep the `{placeholders}` and the tags, give every `{n, plural, …}` the forms your language has, and run the check below. A placeholder may ask for a form of a name the pack declares (`{el:gen}`, `{Iso:the}`); `meta.forms` in the pack lists them. Nine languages are marked Beta because no fluent reader has reviewed them: a reviewer for one of them is the most useful help Atom can get. The files under `app/i18n/` and `docs/assets/i18n/` are generated from it; do not edit those.
- **A classroom pilot:** after you have used Atom with a class, the *Classroom report* form asks six questions about the software and none about students.

## How the project is put together

- `app/atom.html` is the whole app in one file, and the single source of truth. The website's physics, data, renderer, and table (`docs/assets/atom-*.js`) are generated from it by `scripts/extract-site.sh`. Change the app, run `scripts/build.sh`, and never edit the generated files.
- `derivations/` holds the derivations in The math lab, one JSON file each: every line in TeX with its reason. `scripts/build-derivations.mjs` turns them into MathML inside the app (KaTeX runs only there; the app ships no math library), and `scripts/build-math-font.py` cuts the math font.
- `docs/` is the website, served by GitHub Pages. `docs/assets/site.js` and `site.css` are written by hand.
- `mac/` is a small Swift window around the app, built by `mac/build-mac-app.sh`.
- `desktop/` is the Windows and Linux app, an Electron window around the same file. `cd desktop && npm ci && npm start` runs it; `node build.mjs win` or `node build.mjs linux` packages it.
- `i18n/` holds the languages as data, one JSON file each, and `en.catalog.json`, every English sentence the pages contain. `scripts/i18n/i18n_tool.py` extracts the catalog, checks each pack against it, and builds the files a browser is served (`app/i18n/`, `docs/assets/i18n/`); `scripts/stamp_sw.py` then stamps the service worker with a hash of the site's files. A pack is the only thing a new language needs.
- English sentences are whole sentences. A sentence that changes with a number uses a plural (`{n, plural, one {# proton} other {# protons}}`), never a glued-on "s"; one that names an element is given `z`, so a language can use the name with its article; and no sentence is assembled from fragments, because the fragments would arrive in English word order.

## Checking a change

```sh
cd docs && python3 -m http.server 8000          # then open http://localhost:8000
npm install --no-save playwright axe-core html-validate
npx playwright install chromium
npx html-validate docs/index.html docs/404.html docs/teachers.html docs/handout.html app/atom.html
node --test scripts/test-derivations.mjs         # the equation builder and the player (npm install --no-save katex@0.19.1)
node scripts/smoke.mjs                           # every page loads, in English, Spanish, and four newer languages, the self-test passes, no accessibility errors
node scripts/i18n/test_engine.js docs/assets/atom-i18n.js   # the language engine alone: forms, plurals, numbers, right-to-left
python3 scripts/i18n/i18n_tool.py extract .      # the catalog must come out unchanged
python3 scripts/i18n/i18n_tool.py check .        # every pack: missing 0, stale 0, problems 0
python3 scripts/i18n/i18n_tool.py build .        # the served language files, from i18n/*.json
python3 scripts/stamp_sw.py                      # the service worker's build stamp, from the files it names
python3 scripts/check_css.py                     # braces balance, and every color-mix() has a plain fallback; a browser will not tell you
python3 scripts/check_csp.py                     # every page's policy: no request out, no inline script but its own
python3 scripts/check_budget.py                  # the site's weight against scripts/budgets.json
```

The same checks run on every pull request, along with builds of the Mac app on a real Mac and of the Windows and Linux apps, each started and self-tested.

## Style

US English, plain words, sources for every claim, and no em dashes. Approximations say they are approximations.
