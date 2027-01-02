#!/bin/sh
# build.sh: after a change to app/atom.html, derivations/, or i18n/*.json, bring every
# generated file up to date. The app (app/atom.html) is the one source: the website's
# renderer, physics, labs and derivations are cut out of it, never retyped.
#
#   npm install --no-save katex@0.19.1      (once; only the derivations need it)
#   scripts/build.sh
set -eu
HERE="$(cd "$(dirname "$0")/.." && pwd)"
node "$HERE/scripts/build-derivations.mjs"                                       # TeX to MathML, into the app
python3 "$HERE/scripts/check_csp.py" --stamp                                     # the page's own scripts, named by hash in its policy
cp "$HERE/app/atom.html" "$HERE/docs/app/index.html"
sh "$HERE/scripts/extract-site.sh" "$HERE/app/atom.html" "$HERE/docs/assets"
python3 "$HERE/scripts/i18n/i18n_tool.py" extract "$HERE"                        # every English sentence
python3 "$HERE/scripts/i18n/i18n_tool.py" build "$HERE"                          # the language files a browser is served
python3 "$HERE/scripts/stamp_sw.py"                                              # the offline cache's name, from the files in it
