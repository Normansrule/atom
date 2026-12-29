#!/bin/sh
# extract-site.sh — cut the website's generated files out of the app, which is
# the one source. The renderers, the table, the labs, the labs' stylesheet,
# the derivations, and the physics and element data are copied verbatim between markers the
# app carries; nothing is retyped. scripts/build.sh runs this, and so does CI, which
# compares the result with what docs/assets holds.
#
#   scripts/extract-site.sh app/atom.html docs/assets
set -eu
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${1:?usage: scripts/extract-site.sh app.html outdir}"
OUT="${2:?usage: scripts/extract-site.sh app.html outdir}"
mkdir -p "$OUT"

region(){ # region NAME: the lines between /* NAME BEGIN */ and /* NAME END */
  awk -v b="/* $1 BEGIN */" -v e="/* $1 END */" 'index($0,b){p=1} p{print} index($0,e){p=0}' "$SRC"
}
need(){ grep -q "$1 END" "$2" || { echo "$1 markers missing" >&2; exit 1; }; }

# the languages: T(), the pack loader, the language menu; loaded before anything else
region ATOM-I18N > "$OUT/atom-i18n.js"; need ATOM-I18N "$OUT/atom-i18n.js"
# the shared engines, exactly as the app ships them
region ATOM-ENGINES > "$OUT/atom-engines.js"; need ATOM-ENGINES "$OUT/atom-engines.js"
# the table, the sky, the sims, and the missions, with the labs cut out: the
# site loads them on their own, when a reader gets near the labs
region ATOM-PTABLE | awk 'index($0,"/* ATOM-LABS BEGIN */"){skip=1} !skip{print} index($0,"/* ATOM-LABS END */"){skip=0}' > "$OUT/atom-ptable.js"
need ATOM-PTABLE "$OUT/atom-ptable.js"
region ATOM-LABS > "$OUT/atom-labs.js"; need ATOM-LABS "$OUT/atom-labs.js"
# the labs' stylesheet (Build, Explore, The math, Predict, Experiment, You), shared with the app
region ATOM-LABS-CSS > "$OUT/atom-labs.css"; need ATOM-LABS-CSS "$OUT/atom-labs.css"
# the derivations: the player and its equations, and their stylesheet with the math font as a file beside it,
# fetched only when a reader opens one
region ATOM-DERIVE > "$OUT/atom-derive.js"; need ATOM-DERIVE "$OUT/atom-derive.js"
{ echo '@font-face{font-family:"Atom Math";src:url(fonts/stix-math.woff2) format("woff2");font-display:swap}'; region ATOM-DERIVE-CSS; } > "$OUT/atom-derive.css"; need ATOM-DERIVE-CSS "$OUT/atom-derive.css"
# the app's physics and element data, verbatim, plus the binding curve its code computes
node "$HERE/scripts/extract-site-data.js" "$SRC" "$OUT/atom-data.js"
