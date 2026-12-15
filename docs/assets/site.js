/* ============================================================================
   Atom, the website: a living periodic table you can fall into.

   The page opens on the table (atom-ptable.js, the same component the app
   opens on). Pick an element and scroll: the square you picked grows into the
   whole stage, and every section below it is about that element, down to one
   of its protons and the quarks inside.

   One fixed stage behind the page, drawn by three layers:
     glA, glB   AtomGL, the same ray-marcher the app ships (atom-engines.js is
                cut out of the app by scripts/sync-from-lab.sh). Two of them,
                so one cloud can cross-fade into the next.
     glField    the gluon field: constant-width flux tubes in color charge,
                and the vacuum's fluctuating glue around them.
     overlay    a 2D canvas for nucleons, quarks, labels, sparkle and photons.
   The table has its own context and draws 118 live clouds in one pass.

   Nothing here invents physics: configurations, Slater charges, nuclear sizes
   and binding come from the app's own code (atom-data.js), clouds from
   QM.hydrogenR, the string from AtomQCD.
   ============================================================================ */
(function(){
"use strict";
var D=document, root=D.documentElement, W=0, H=0, DPR=1;
/* motion: the reader's choice (Pause motion, in the bar) outranks the system's, both ways */
var MOTION=null; try{ MOTION=localStorage.getItem("atom.site.motion"); }catch(e){}
if(MOTION==="off") root.classList.add("calm"); else if(MOTION==="on") root.classList.remove("calm");
var CALM=root.classList.contains("calm");
var mqSmall=window.matchMedia("(max-width: 900px)");
var a0=QM.C.a0, R=PTable.R;

/* ------------------------------------------------------------------ theme */
var TH={
  dark:{ ink:"#f2f3f1", ink2:"#cdd1d4", ink3:"#aab0b5", acc:"#ffb020", plate:"#0b0c0d",
    q:["#ff5c6c","#3ee08a","#5f8fff"], pF:["#ffd9b0","#e0742c"], nF:["#e3e9f1","#66788f"], rim:"rgba(0,0,0,.7)",
    tube:[1.0,0.80,0.45], sea:"rgba(255,210,122,", seaB:"rgba(190,215,255,",
    sub:["#6fd3ff","#ffb020","#ff94bd","#8ee6a4"],
    gl:{pos:[0.44,0.83,1.0],neg:[1.0,0.58,0.74],posInk:[0.035,0.275,0.478],negInk:[0.518,0.075,0.302]},
    tint:{table:"#0b0a1a",cloud:"#08101a",light:"#0e0a14",empty:"#05060c",nucleus:"#140a07",proton:"#130e04",pull:"#120a03",edge:"#0c0816",bench:"#061316",end:"#0b0a1a"} },
  light:{ ink:"#101312", ink2:"#2a302d", ink3:"#3f4743", acc:"#643c00", plate:"#eceeec",
    q:["#c42f3d","#138a4c","#2a55c9"], pF:["#ffd2a6","#c25a14"], nF:["#eef2f8","#53698f"], rim:"rgba(40,44,42,.55)",
    tube:[0.62,0.40,0.02], sea:"rgba(154,98,0,", seaB:"rgba(51,67,120,",
    sub:["#09467a","#643c00","#84134d","#1d5e2c"],
    gl:{pos:[0.44,0.83,1.0],neg:[1.0,0.58,0.74],posInk:[0.035,0.275,0.478],negInk:[0.518,0.075,0.302]},
    tint:{table:"#ecebf4",cloud:"#e6edf3",light:"#eeeaf2",empty:"#eef0f3",nucleus:"#f3ece6",proton:"#f2eee2",pull:"#f3ede3",edge:"#ece8f2",bench:"#e6f1f1",end:"#ecebf4"} }
};
var theme=root.getAttribute("data-theme")==="light"?"light":"dark", T=TH[theme];
function setTheme(t){
  if(GA) GA.reset(); if(GB) GB.reset();
  theme=t; T=TH[t]; root.setAttribute("data-theme",t);
  try{ localStorage.setItem("atom.site.theme",t); }catch(e){}
  /* one name, pressed while the light table is on */
  D.getElementById("themeBtn").setAttribute("aria-pressed",t==="light"?"true":"false");
  lastTint=""; drawSpectrum(); drawLadder(); drawRadial(true); drawBinding(true);
  if(PT){ PT.recolor(); PT.redraw(); readout(PT.hover||SEL); }
  if(LABS) LABS.redraw();
}
/* Pause motion: the stills a reduced-motion setting gives, switched from the page. The pinned scenes
   change height with it, so the scene being read is put back where it was. */
var labsOpt=null;
function jump(y){ try{ window.scrollTo({top:y,behavior:"instant"}); }catch(e){ window.scrollTo(0,y); } }
function setCalm(on){
  var mid=viewH()*0.5, keep=null, t0=0, b=D.getElementById("motionBtn");
  sections.forEach(function(s){ var r=s.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid){ keep=s; t0=r.top; } });
  CALM=on; root.classList.toggle("calm",on);
  try{ localStorage.setItem("atom.site.motion",on?"off":"on"); }catch(e){}
  if(b) b.setAttribute("aria-pressed",on?"true":"false");
  if(PT) PT.setCalm(on);
  if(labsOpt) labsOpt.calm=on;
  if(on){ bindReveal=1; cam.yaw=cam.ty; cam.pitch=cam.tp; }
  SECT=null; fitPins(); cloudKey=""; worldIdle=""; lastInput=performance.now();
  if(keep){ var t1=keep.getBoundingClientRect().top, want=(keep.classList.contains("pin")&&t0<0)?0:t0; if(Math.abs(t1-want)>1) jump(window.scrollY+t1-want); }
  drawSpectrum(); drawLadder(); drawRadial(true); drawBinding(true);
  if(LABS) LABS.redraw();
}
var lastTint="";
var ELTINT={dark:"#08101a",light:"#e6edf3"};
function mixHex(a,rgb,f){ var c=[parseInt(a.substr(1,2),16),parseInt(a.substr(3,2),16),parseInt(a.substr(5,2),16)];
  return "#"+c.map(function(v,i){ return Math.round(v*(1-f)+255*rgb[i]*f).toString(16).padStart(2,"0"); }).join(""); }
function tint(k){ var c=(k==="cloud"||k==="light")?ELTINT[theme]:(T.tint[k]||T.tint.end); if(c===lastTint) return; lastTint=c;
  root.style.setProperty("--bg", c); }

/* ------------------------------------------------------------------ canvases */
var cA=D.getElementById("glA"), cB=D.getElementById("glB"), cF=D.getElementById("glField"), cO=D.getElementById("overlay");
var ctx=cO.getContext("2d");
var GA=null, GB=null, FIELD=null, PT=null, WORLD=null, MS=null, LABS=null, WLIGHT=null;
var cW=D.getElementById("world"), WL={cos:1,lit:0,vac:0}, labsVisible=false;
var sceneEl=D.querySelector(".scene"), sized="";
function viewH(){ return (sceneEl&&sceneEl.clientHeight)||window.innerHeight; }
function resize(){
  /* a phone fires resize as its toolbar slides while you scroll; the scene
     does not change size then (it is 100lvh tall), so neither does anything here */
  var nW=window.innerWidth, nH=viewH(), nD=Math.min(window.devicePixelRatio||1, mqSmall.matches?1.5:2), key=nW+"x"+nH+"@"+nD;
  SECT=null; fitPins(); if(key===sized) return; sized=key;
  if(LABS) LABS.redraw();      /* a lab canvas at rest keeps its old bitmap, stretched, unless it is drawn again at the new size */
  W=nW; H=nH; DPR=nD;
  cO.width=Math.round(W*DPR); cO.height=Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0);
  placeSlot(); fitFront();
  drawSpectrum(); drawLadder(); drawRadial(true); drawBinding(true);
}
/* where the scene is centered: right of the words on a wide screen, in the
   top half on a narrow one */
function center(){ return mqSmall.matches ? [W*0.5, H*0.26] : [W*(document.documentElement.dir==="rtl"?0.34:0.66), H*0.5]; }
function radius(){ return mqSmall.matches ? Math.min(W*0.5, H*0.24) : Math.min(W*0.30, H*0.42); }
function lerp(a,b,t){ return a+(b-a)*t; }
function smooth(a,b,x){ var t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); }
function lerpLog(a,b,t){ return Math.exp(Math.log(a)+(Math.log(b)-Math.log(a))*t); }

/* ------------------------------------------------------------------ the element you are falling into */
var SEL=26, EL=null, ELV=null;
var ORB_L="spdf";
/* the element's name in a sentence: each slot is a template the language pack owns, so
   "Iron’s", "an iron atom" and "iron’s 26 protons" come out as "del hierro", "un átomo de
   hierro" and "los 26 protones del hierro" in Spanish */
/* "an iron atom", "a gold atom": the article is English's own business, so it is chosen from the English name */
function atomPhrase(z){ return /^[aeiou]/i.test(AtomI18N.elEnglish(z))?TT("an {el} atom",{z:z}):TT("a {el} atom",{z:z}); }
function poss(z){ return TT("{El}’s",{z:z}); }
function fmt(x,d){ return AtomI18N.Nmm(x, d===undefined?0:Math.min(d,2), d===undefined?2:d); }   /* in the reader's notation */
var numEl=D.getElementById("depthNumeral"), numE=null;
/* an orbital to draw: n, l, m, its screened charge, and whether its subshell
   is full (then it is drawn round, which a full subshell is) */
function orbOf(n,l,m,Z,full){ return {n:n,l:l,m:m,Z:Z,full:!!full}; }
function valOrb(){ return orbOf(ELV.n,ELV.l,ELV.m,ELV.Zr,ELV.full); }
function keyOf(o){ return typeof o==="string"?o:("o"+o.n+","+o.l+","+o.m+","+o.Z.toFixed(4)+","+(o.full?1:0)); }
function orbLabel(o, html){ return PTable.orbName({n:o.n,l:o.l,m:o.m,full:o.full}, html); }
function nucleusOf(z){
  var e=ELEMENTS[z-1], A=e[16];
  return {Z:z, A:A, N:A-z, R:(A===1?0.84075:1.2*Math.pow(A,1/3))};
}

function setElement(z, quiet){
  SEL=z; EL=ELEMENTS[z-1]; ELV=PT?PT.V[z]:PTable.valence(z);
  var name=EL[2], nuc=nucleusOf(z);
  [].slice.call(D.querySelectorAll('[data-el="name"]')).forEach(function(s){ s.textContent=name; });
  [].slice.call(D.querySelectorAll('[data-el="lname"]')).forEach(function(s){ s.textContent=AtomI18N.elWord(z); });
  [].slice.call(D.querySelectorAll('[data-el="the"]')).forEach(function(s){ s.textContent=AtomI18N.theEl(z); });
  if(LABS) LABS.setElement(z);
  [].slice.call(D.querySelectorAll('[data-el="poss"]')).forEach(function(s){ s.textContent=poss(z); });
  [].slice.call(D.querySelectorAll('[data-el="atom"]')).forEach(function(s){ s.textContent=atomPhrase(z); });
  /* any other data-el names a form the language's pack declares (data-el="gen", or "Gen" for a capital first letter) */
  [].slice.call(D.querySelectorAll("[data-el]")).forEach(function(s){ var k=s.getAttribute("data-el"); if(/^(name|lname|the|poss|atom|protons)$/.test(k)||!k) return;
    var f=k.charAt(0).toLowerCase()+k.slice(1), t=AtomI18N.formed(AtomI18N.el(z), f); s.textContent=k===f?t:AtomI18N.cap(t); });
  [].slice.call(D.querySelectorAll('[data-el="protons"]')).forEach(function(s){ s.textContent=z===1?TT("hydrogen’s one proton"):TT("{el}’s {n, plural, one {# proton} other {# protons}}",{z:z,n:z}); });
  D.getElementById("fallIn").textContent=TT("Fall into {name}",{name:AtomI18N.elWord(z),z:z});
  cloudTexts(); buildPicker(); lightSetup(); emptyTexts(); nucleusTexts();
  userOrb=null; NUCC=null; bindReveal=CALM?1:Math.min(bindReveal,1);
  drawRadial(true); drawBinding(true);
  if(!quiet){ try{ var u=new URL(location.href); u.searchParams.set("el",EL[1]); history.replaceState(null,"",u.pathname+u.search+u.hash); }catch(e){} }
  WLIGHT=AtomWorld.elementLight(z);
  ELTINT={dark:mixHex("#05060c",WLIGHT.rgb,0.07), light:mixHex("#eef0ee",WLIGHT.rgb,0.10)}; lastTint="";
  if(WORLD){ WORLD.setLight(WLIGHT.lines, WLIGHT.rgb); if(!quiet) WORLD.birth(ORIGIN[z-1], performance.now()); }

  warmShells(z);
}
/* The whole-atom cloud (the cloud's last step, the emptiness) costs up to a few hundred milliseconds
   and is not on screen at the table: built when the browser is idle, one context at a time, and never
   for an element already left; a reader who gets there first has it built on the spot. */
var warmId=0;
function whenIdle(fn, ms){ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:ms}); else setTimeout(fn,Math.min(ms,900)); }
function warmShells(z){
  var id=++warmId, i=0;
  setTimeout(function next(){ whenIdle(function(){ var g=[front,back][i++]; if(id!==warmId||z!==SEL||!g) return; handle(g.g,"s"+z); next(); }, 4000); }, 900);   /* after the card has slid in */
}
function cloudTexts(){
  var v=ELV, name=EL[2], z=SEL, s0, s1, s3;
  if(z===1){
    s0=TT("This is hydrogen&rsquo;s one electron in its ground state, 1s, computed rather than drawn: <b>ψ = R(r) · Y(θ, φ)</b>, a radial wave times a spherical one. The brightness is how likely you are to find the electron there. Hydrogen is the only atom whose equation can be solved exactly.");
    s1=TT("The dark gaps in an orbital are <b>nodes</b>, where the wave passes through zero and the electron is never found. The ground state has none, so here hydrogen is excited to 3p: one spherical node and one flat one, n − 1 = 2 in all.");
    s3=TT("Now put the electron in two levels at once. The phases beat and the cloud starts to <b>slosh</b>, 2.47 × 10¹⁵ times a second, slowed here about 10¹⁵ times. A sloshing charge is an antenna: this motion is what sends out hydrogen&rsquo;s ultraviolet Lyman-α light.");
  } else {
    var nr=v.n-v.l-1;
    var cv={z:z, orb:PTable.orbName(v,true), blk:ORB_L[v.l], n:z-1, ze:fmt(v.Ze,2)};
    s0=v.full?
      TT("This is {el}&rsquo;s <b>{orb}</b> orbital, computed rather than drawn: <b>ψ = R(r) · Y(θ, φ)</b>. It holds the electron that puts {el} in the {blk} block, and that subshell is full, so it is perfectly round. The other {n, plural, one {# electron screens} other {# electrons screen}} the nucleus, so it feels a charge of about <b>{ze}</b>, not {Z} (Slater&rsquo;s rules).",cv):
      TT("This is {el}&rsquo;s <b>{orb}</b> orbital, computed rather than drawn: <b>ψ = R(r) · Y(θ, φ)</b>. It holds the electron that puts {el} in the {blk} block. The other {n, plural, one {# electron screens} other {# electrons screen}} the nucleus, so it feels a charge of about <b>{ze}</b>, not {Z} (Slater&rsquo;s rules).",cv);
    var nv={orb:v.n+ORB_L[v.l], nr:nr, l:v.l, all:v.n-1};
    s1=v.full&&v.l>0?
      TT("The dark gaps are <b>nodes</b>, where the wave passes through zero and the electron is never found. A {orb} orbital has {nr, plural, =0 {no spherical nodes} one {# spherical node} other {# spherical nodes}} and {l} through the middle, n − 1 = {all} in all. In a full subshell the flat ones cancel out, which is why it is round.",nv):
      TT("The dark gaps are <b>nodes</b>, where the wave passes through zero and the electron is never found. A {orb} orbital has {nr, plural, =0 {no spherical nodes} one {# spherical node} other {# spherical nodes}} and {l} through the middle, n − 1 = {all} in all.",nv);
    s3=TT("Now every electron at once: <b>{v}</b> of them, in shells of {v2}. Each subshell is a hydrogen-like cloud with its own screened charge, and together they make the atom&rsquo;s layered glow. The brightness here is logarithmic: the innermost shell is thousands of times denser than the outermost.",{v:((z)),v2:((shellsOf(z).join(", ")))});
  }
  D.getElementById("cs0").innerHTML=s0; D.getElementById("cs1").innerHTML=s1; D.getElementById("cs3").innerHTML=s3;
}
var userOrb=null, userStep=-1;
function buildPicker(){
  var box=D.getElementById("orbPicker"), list=[];
  if(SEL===1) list=[orbOf(1,0,0,1),orbOf(2,1,0,1),orbOf(3,2,0,1),orbOf(4,3,0,1)];
  else configOf(SEL).forEach(function(c){
    var n=c[0], l=c[1], k=c[2], isV=(n===ELV.n&&l===ELV.l);
    list.push(orbOf(n,l,isV?ELV.m:0,zRad(SEL,n,l),l>0&&k===2*(2*l+1)));
  });
  box.innerHTML=""; orbKey="";
  list.forEach(function(o){ var b=D.createElement("button"); b.type="button"; b.innerHTML=o.n+ORB_L[o.l];
    b.setAttribute("aria-pressed","false"); b._o=o;
    b.addEventListener("click",function(){ userOrb=o; userStep=Math.max(0,cloudStep);
      if(active!=="cloud"){ var c=D.getElementById("cloud"); window.scrollTo({top:c.offsetTop+H*0.1, behavior:CALM?"auto":"smooth"}); userStep=0; } });
    box.appendChild(b); });
}

/* ------------------------------------------------------------------ clouds, cached per state */
var CACHE={};
function handle(g, o){
  var k=keyOf(o)+"@"+(g===GA?"A":"B");
  if(CACHE[k]) return CACHE[k];
  var h, H1=function(n,l,m){ return [{n:n,l:l,m:m,Z:1,w:1}]; };
  if(typeof o==="string" && o.charAt(0)==="s" && o!=="shine"){
    var z=+o.slice(1), spec=[];
    configOf(z).forEach(function(c){ var n=c[0], l=c[1], w=c[2], zr=zRad(z,n,l); for(var m=-l;m<=l;m++) spec.push({n:n,l:l,m:m,Z:zr,w:w/(2*l+1)}); });
    h=g.makeCloud(spec,"shells",R,null,{range:5000});
  }
  else if(o==="shine") h=g.makeCloud(H1(2,1,0),"single",R,{n:1,l:0,m:0,Z:1,amp:0.62});
  else if(typeof o==="string" && o.indexOf("emit")===0){ var nu=+o.slice(4); h=g.makeCloud(H1(nu,2,0),"single",R,{n:2,l:1,m:0,Z:1,amp:0.7}); }
  else h=g.makeCloud([{n:o.n,l:o.l,m:o.m,Z:o.Z,w:1}],"single",R,null,{sphere:o.full});
  CACHE[k]=h; return h;
}
var front=null, back=null, curKey="";
function showCloud(o){
  var k=keyOf(o); if(k===curKey||!front) return;
  curKey=k;
  if(!back){ front.h=handle(front.g,o); return; }
  back.h=handle(back.g,o);
  var t=front; front=back; back=t;
  front.c.style.opacity="1"; back.c.style.opacity="0"; back.wiped=false; swapAt=performance.now();
}
var swapAt=0;

/* ------------------------------------------------------------------ sparkle: sampled measurements */
var SAMPLES={};
function samples(o){
  if(typeof o==="string") return null;
  var k=keyOf(o); if(SAMPLES[k]) return SAMPLES[k];
  var n=o.n, l=o.l, m=o.m, Z=o.Z, al=o.full?0:l, M=1600, rmax=(3.6*n*n+22)/Z, cdf=new Float64Array(M+1), i, tot=0;
  for(i=1;i<=M;i++){ var r=(i-0.5)*rmax/M, v=R(n,l,r,Z); tot+=r*r*v*v; cdf[i]=tot; }
  var out=new Float32Array(3*2600), sg=new Int8Array(2600), seed=n*977+l*131+m*17+Math.round(Z*100)+5;
  function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
  for(var s=0;s<2600;s++){
    var u=rnd()*tot, lo=0, hi=M; while(hi-lo>1){ var mid=(lo+hi)>>1; if(cdf[mid]<u) lo=mid; else hi=mid; }
    var rr=(lo+rnd())*rmax/M, x,y,z,Y,tries=0;
    do{ var ct=2*rnd()-1, ph=6.2832*rnd(), st=Math.sqrt(1-ct*ct); x=st*Math.cos(ph); y=st*Math.sin(ph); z=ct;
        Y=AtomGL.Yc(al,al?m:0,x,y,z); tries++; }while(Y*Y<rnd()*0.6*(al?1:0.08) && tries<60);
    out[s*3]=x*rr; out[s*3+1]=y*rr; out[s*3+2]=z*rr; sg[s]=(Y*R(n,l,rr,Z))<0?-1:1;
  }
  SAMPLES[k]={p:out,s:sg}; return SAMPLES[k];
}

/* ------------------------------------------------------------------ the gluon field */
var FS=[
"#version 300 es","precision highp float;","out vec4 o;",
"uniform vec2 uC;uniform float uK,uT,uW,uTube,uVac;uniform int uN,uLight,uQ;",
"uniform vec2 uA[6];uniform vec2 uB[6];uniform vec3 uCol[6];uniform vec3 uTubeCol;",
"float h(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
"float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);",
" return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),",
"            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}",
"float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}",
"vec3 wheel(float h){vec3 w=0.5+0.5*cos(h+vec3(0.,2.0943951,4.1887902));return clamp((w-0.5)*1.5+0.5,0.,1.);}",
"void main(){",
" vec2 p=(gl_FragCoord.xy-uC)/uK;",
" float d=1e9,tt=0.;vec3 qc=uTubeCol;",
" for(int i=0;i<6;i++){if(i>=uN)break;vec2 pa=p-uA[i],ba=uB[i]-uA[i];float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);",
"  float dd=length(pa-ba*t);if(dd<d){d=dd;tt=t;qc=uCol[i];}}",
" float tube=exp(-(d*d)/(uW*uW)), core=exp(-(d*d)/(uW*uW*.16));",
/* each leg carries its quark's color charge, fading to neutral at the junction */
" vec3 tc=mix(uTubeCol,qc,smoothstep(0.15,0.95,tt));",
/* the vacuum's fluctuating glue, suppressed inside the tube, in every color charge */
/* flow: on the faster tiers the glue is carried round by the curl of a
   slow coarse noise, so it swirls and tears instead of only flickering */
" vec2 pf=p; if(uQ>0){ vec3 s0=vec3(p*.55,uT*.03); float e=.05; float gx=n3(s0+vec3(e,0.,0.))-n3(s0-vec3(e,0.,0.)), gy=n3(s0+vec3(0.,e,0.))-n3(s0-vec3(0.,e,0.)); pf+=vec2(gy,-gx)*2.2; }",
" float v=fbm(vec3(pf*3.6,uT*.10)), v2=fbm(vec3(pf*1.1+7.,uT*.06));",
" float vac=smoothstep(.58,.97,v)*uVac*0.85*(1.-min(1.,tube*1.5));",
" vec3 vc=wheel(v2*9.+uT*.2);",
" float a=clamp(tube*uTube*.85+core*uTube*.4+vac*.8,0.,1.);",
" vec3 c;",
" if(uLight==1){ c=mix(vc*0.42,tc*0.62,clamp(tube*uTube*1.6,0.,1.))*a; }",
" else { c=min(tc*(tube*.9+core*.8)*uTube+vc*vac*.8+vec3(core*uTube*.25), vec3(a)); }",
" o=vec4(c,a);}"
].join("\n");
function makeField(canvas){
  var gl=null; try{ gl=canvas.getContext("webgl2",{premultipliedAlpha:true,alpha:true,antialias:false}); }catch(e){}
  if(!gl||typeof gl.createShader!=="function") return null;
  function sh(t,s){ var x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x);
    if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  /* everything the context owns is made in build(), so it can be made again
     after the browser takes the context away (a GPU reset, a tab left in
     the background) and gives it back */
  var pr, L={}, vao, lost=false;
  function build(){
    pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,"#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.bindAttribLocation(pr,0,"p"); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    ["uC","uK","uT","uW","uTube","uVac","uN","uLight","uA","uB","uCol","uTubeCol","uQ"].forEach(function(k){ L[k]=gl.getUniformLocation(pr,k); });
    vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    var vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  }
  try{ build(); }catch(err){ return null; }
  canvas.addEventListener("webglcontextlost",function(e){ e.preventDefault(); lost=true; },false);
  canvas.addEventListener("webglcontextrestored",function(){ try{ build(); lost=false; }catch(e){} },false);
  function QI(){ return (GA&&GA.tier)?{low:0,medium:1,high:2}[GA.tier]:1; }
  var scale=1;
  function rgb(hx){ return [parseInt(hx.substr(1,2),16)/255,parseInt(hx.substr(3,2),16)/255,parseInt(hx.substr(5,2),16)/255]; }
  return {
    draw:function(o){
      if(lost) return;
      var s=Math.min(DPR,1.5)*scale, w=Math.round(W*s), h=Math.round(H*s);
      if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; }
      gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      if(o.alpha<=0.01) return;
      gl.useProgram(pr); gl.bindVertexArray(vao);
      var A=new Float32Array(12), B=new Float32Array(12), C=new Float32Array(18), n=Math.min(6,o.segs.length);
      for(var i=0;i<n;i++){ var sg=o.segs[i]; A[i*2]=sg[0]; A[i*2+1]=sg[1]; B[i*2]=sg[2]; B[i*2+1]=sg[3];
        var cc=rgb(T.q[sg[4]||0]); C[i*3]=cc[0]; C[i*3+1]=cc[1]; C[i*3+2]=cc[2]; }
      gl.uniform2fv(L.uA,A); gl.uniform2fv(L.uB,B); gl.uniform3fv(L.uCol,C); gl.uniform1i(L.uN,n);
      gl.uniform2f(L.uC,o.cx*s,(H-o.cy)*s); gl.uniform1f(L.uK,o.k*s); gl.uniform1f(L.uT,o.t);
      gl.uniform1f(L.uW,o.w); gl.uniform1f(L.uTube,o.tube*o.alpha); gl.uniform1f(L.uVac,o.vac*o.alpha);
      gl.uniform1i(L.uLight,theme==="light"?1:0); gl.uniform3fv(L.uTubeCol,T.tube); gl.uniform1i(L.uQ,CALM?0:QI());
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES,0,3);
    },
    clear:function(){ gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); },
    /* fixed steps, at most once every 30 frames: each change resizes the
       buffer, and a buffer resized every frame is a stutter of its own */
    govern:(function(){ var lv=0, n=0, sum=0, fast=0, LV=[1,0.8,0.62,0.5];
      return function(ms){ n++; sum+=Math.min(ms,250); if(n<30&&sum<500) return; var avg=sum/n; n=0; sum=0;
        if(avg>26&&lv<LV.length-1){ lv=Math.min(LV.length-1,lv+(avg>60?2:1)); fast=0; } else if(avg<15){ if(++fast>=4&&lv>0){ lv--; fast=0; } } else fast=0;
        scale=LV[lv]; }; })()
  };
}

/* ------------------------------------------------------------------ the proton and the pull */
var Q=AtomQCD.C;
var PULL={on:false,idx:0,q:[0,0],v:[0,0],drag:false,hold:0,cmd:0,broken:null,pairs:0,S:null,restL:0,flav:["u","u","d"],hand:null,lastT:0};
/* the first quark points down and right, so a pull from the button breaks in view, clear of the bar and the words */
function restQuarks(t){
  var o=[], j, rm=CALM?0:1;
  for(j=0;j<3;j++){ var a=-Math.PI/3+j*2.0944+rm*0.25*Math.sin(t*0.31), r=0.40+rm*0.035*Math.sin(t*2.7+j*2.1);
    o.push([r*Math.cos(a), r*Math.sin(a)]); }
  return o;
}
function quarks(t){
  var q=restQuarks(t); if(PULL.on&&!PULL.broken) q[PULL.idx]=PULL.q.slice();
  return {q:q, S:AtomQCD.state(q.map(function(a){ return [a[0],a[1],0]; }))};
}
function stepPull(now){
  if(!PULL.on) return;
  if(PULL.broken) return;   /* what the break made stays until the reader puts the proton back (pullReset) */
  var qs=quarks(now/1000); PULL.S=qs.S;
  if(qs.S.legs[PULL.idx]>Q.rBreak){ snap(now,qs); return; }
  if(PULL.hold>0){ PULL.hold--;
    /* a pull from the button is a length asked for: the quark is held exactly that far out along its
       leg while the other two breathe, so every press adds the same 0.1 fm */
    if(PULL.cmd){ var Jc=qs.S.J, ux=PULL.q[0]-Jc[0], uy=PULL.q[1]-Jc[1], un=Math.hypot(ux,uy)||1; PULL.q=[Jc[0]+ux/un*PULL.cmd, Jc[1]+uy/un*PULL.cmd]; }
    if(!PULL.hold) PULL.cmd=0;
    return; }
  if(PULL.drag&&PULL.hand&&!CALM){
    /* the quark has mass: the hand holds it with a stiff spring while the
       string pulls it back toward the junction with the constant force a
       linear potential gives (plus the short-range Coulomb term), so it lags
       the pointer, overshoots a little when the hand stops, and shivers as
       the string nears breaking */
    var dtp=Math.min(2,(now-(PULL.lastT||now))/16.7); PULL.lastT=now;
    var J=qs.S.J, gx=J[0]-PULL.q[0], gy=J[1]-PULL.q[1], gl=Math.hypot(gx,gy)||1e-6, leg=qs.S.legs[PULL.idx]||gl;
    var fs=0.014+0.004/Math.max(0.08,leg*leg), kh=0.26, ax=kh*(PULL.hand[0]-PULL.q[0])+fs*gx/gl, ay=kh*(PULL.hand[1]-PULL.q[1])+fs*gy/gl;
    PULL.v[0]=(PULL.v[0]+ax*dtp)*Math.pow(0.62,dtp); PULL.v[1]=(PULL.v[1]+ay*dtp)*Math.pow(0.62,dtp);
    var sh=Math.max(0,leg/Q.rBreak-0.7)*0.012;   /* the shiver, only near the break */
    PULL.q[0]+=PULL.v[0]*dtp+(Math.random()-0.5)*sh; PULL.q[1]+=PULL.v[1]*dtp+(Math.random()-0.5)*sh;
    return;
  }
  if(!PULL.drag){
    var rest=restQuarks(now/1000)[PULL.idx];
    PULL.v[0]=PULL.v[0]*0.74+(rest[0]-PULL.q[0])*0.12; PULL.v[1]=PULL.v[1]*0.74+(rest[1]-PULL.q[1])*0.12;
    if(CALM){ PULL.q=rest.slice(); PULL.v=[0,0]; }
    PULL.q[0]+=PULL.v[0]; PULL.q[1]+=PULL.v[1];
    if(Math.hypot(rest[0]-PULL.q[0],rest[1]-PULL.q[1])<0.004&&Math.hypot(PULL.v[0],PULL.v[1])<0.002){ PULL.on=false; Sound.humStop(); }
  }
}
function snap(now,qs){
  var S=qs.S, i=PULL.idx, J=S.J, q=qs.q[i], dx=q[0]-J[0], dy=q[1]-J[1], d=Math.hypot(dx,dy)||1;
  var pair=(PULL.pairs++%2===0)?"d":"u", res=AtomQCD.snap(PULL.flav,i,pair);
  PULL.broken={t0:now,dir:[dx/d,dy/d],at:[q[0],q[1]],res:res,pair:pair,restAt:restQuarks(now/1000)[i]};
  PULL.drag=false; PULL.hold=0; PULL.cmd=0;
  var pn=D.getElementById("pNote"), pb=D.getElementById("pullBack"), po=D.getElementById("pullOut");
  if(PNOTE0===null) PNOTE0=pn.innerHTML;
  if(pb) pb.textContent=TT("Back to a proton");
  if(po) po.setAttribute("aria-disabled","true");
  D.getElementById("pReact").textContent=res.text;
  pn.textContent=TT("It snapped at {d} fm. The string held {Q} GeV, enough to make a {pair} quark and its antiquark out of the vacuum. The antiquark left with the quark you pulled ({meson}, {mesonQuarks}), and the new quark took its place ({after}, {baryonQuarks}). Charge in, charge out, the same.",{d:d.toFixed(2),Q:(Q.sigma*d).toFixed(2),pair:pair,meson:res.meson,mesonQuarks:res.mesonQuarks,after:res.after,baryonQuarks:res.baryonQuarks});
  Sound.snap(); Sound.humStop(); if(MS) MS.signal("snap");
  var hp=hit("pull"); if(hp) hp.classList.remove("dragging");
  flash=now;
}
var flash=-1e9, PNOTE0=null;
/* the proton again, at rest, with its first words */
function pullReset(){
  PULL.on=false; PULL.broken=null; PULL.drag=false; PULL.hold=0; PULL.cmd=0; Sound.humStop();
  var pn=D.getElementById("pNote"), pb=D.getElementById("pullBack"), po=D.getElementById("pullOut");
  if(PNOTE0!==null) pn.innerHTML=PNOTE0;
  D.getElementById("pReact").textContent="";
  if(pb) pb.textContent=TT("Let go");
  if(po) po.removeAttribute("aria-disabled");
}
/* one definition everywhere: energy = string tension x the stretched leg, the number the sentences use */
function pullLeg(S){ return (PULL.on&&!PULL.broken&&PULL.cmd)?PULL.cmd:S.legs[PULL.idx]; }
function pullReadout(){
  var S=PULL.S||quarks(performance.now()/1000).S;
  var leg=pullLeg(S), E=Q.sigma*leg, left=Math.max(0,Q.rBreak-leg);
  set("pLeg",leg.toFixed(2)+" fm"); set("pE",E.toFixed(2)+" GeV"); set("pF",TT("{n} metric tons",{n:AtomI18N.Nmm(Q.tonnes,1,1)}));
  set("pLeft",PULL.broken?TT("broken",{}):left.toFixed(2)+" fm");
  D.getElementById("pLeft").classList.toggle("hot",!PULL.broken&&left<0.2);
  if(PULL.on&&!PULL.broken) Sound.humSet(Math.max(0,E-Q.sigma*0.4));
}
var lastSet={};
function set(id,v){ if(lastSet[id]===v) return; lastSet[id]=v; var e=D.getElementById(id); if(e) e.textContent=v; }

/* ------------------------------------------------------------------ the element's light
   Three cases. Hydrogen: computed, the Rydberg formula, with the emission
   acted out (excited state, sloshing superposition, photon). An element with
   measured lines in Atom's table: those, from NIST, lit one at a time. Any
   other: hydrogen's, shown as hydrogen's, because it is the one atom whose
   spectrum is exact arithmetic. */
var RH=QM.C.Rinf/(1+QM.C.me/QM.C.mp);
function lam(nu,nl){ return 1e9/(RH*(1/(nl*nl)-1/(nu*nu))); }
var LINES={}, EM=null, ATOMSTATE=[2,1,0], LMODE="h", ELINES=[], LIT={}, LORDER=[];
var LNOTE={
  2:TT("Helium was found in these lines in the Sun&rsquo;s light in 1868, before anyone found it on Earth."),
  3:TT("The strong red line is the crimson of a lithium flame."),
  8:TT("The green line at 558 nm is the aurora. It is a &lsquo;forbidden&rsquo; transition, so slow that only the thin upper air lets it shine."),
  10:TT("This crowd of red and orange lines is the color of a neon sign."),
  11:TT("The yellow pair at 589 nm is why old street lamps glowed orange."),
  12:TT("The green triplet near 518 nm is one of the strongest features in the Sun&rsquo;s spectrum."),
  19:TT("A potassium flame is lilac: a violet pair near 404 nm, and a red pair at the edge of sight."),
  20:TT("The two violet lines at 393 and 397 nm, from the calcium ion, are among the darkest gaps in the Sun&rsquo;s spectrum."),
  26:TT("Iron has thousands of lines and the Sun&rsquo;s spectrum is crowded with them. These are a few of the strongest visible ones."),
  29:TT("The green lines are the green of a copper flame."),
  36:TT("From 1960 to 1983 the meter itself was defined by an orange line of krypton-86."),
  37:TT("Rubidium is named for its deep red light, from the Latin rubidus."),
  49:TT("Indium is named for its indigo line."),
  55:TT("Cesium is named for the sky blue of these two lines, from the Latin caesius."),
  80:TT("These violet, blue, and green lines light every fluorescent tube; the coating turns mercury&rsquo;s ultraviolet into white."),
  81:TT("Thallium is named for its green line, from the Greek thallos, a green shoot.")
};
function lightSetup(){
  var L=PTable.lineList(SEL), name=EL[2];
  ELINES=[]; if(SEL!==1 && L) ELINES=L.lines.filter(function(p){ return p[0]>=380&&p[0]<=780; }).sort(function(a,b){ return a[0]-b[0]; });
  LMODE = SEL===1 ? "h" : (ELINES.length ? "lines" : "ref");
  LORDER=ELINES.map(function(p,i){ return i; }).sort(function(a,b){ return ELINES[b][1]-ELINES[a][1]; });
  LINES={}; LIT={}; EM=null; ATOMSTATE=[2,1,0];
  D.getElementById("spectrograph").classList.toggle("noladder", LMODE==="lines");
  var intro, eq, fine;
  if(LMODE==="lines"){
    intro=TT("Heat {name} or run a current through it and it glows in exactly these colors, the same everywhere in the universe. That is how we know what the stars are made of. Each line is one electron dropping between two levels, and the photon carries away the difference. {LNOTE}",{name:AtomI18N.elWord(SEL),z:SEL,LNOTE:(LNOTE[SEL]||"")});
    eq=TT("E = hc / λ");
    fine=TT("Measured lines from the NIST Atomic Spectra Database, converted from air to vacuum wavelengths. With more than one electron, the electrons repel each other and the Schrödinger equation has no exact solution, so these are measured, not computed.")+((SEL===20||SEL===38||SEL===56)?" "+TT("Some belong to the singly charged ion, which flames and lamps excite too."):"");
  } else {
    intro=(LMODE==="ref"?TT("Every element glows in its own set of colors. Atom doesn&rsquo;t carry {el}&rsquo;s measured lines yet, so here is hydrogen, the one atom whose spectrum is exact arithmetic.",{z:SEL})+" ":"")+
      TT("Drop hydrogen&rsquo;s electron from level 3 to level 2 and the energy leaves as one photon of red light. For a one-electron atom that is the Rydberg formula, and every line below is computed from it:");
    eq="1/λ = R<sub>H</sub> (1/n₁² − 1/n₂²)";
    fine=TT("Computed for Hα: 656.470 nm. Measured by the US National Institute of Standards and Technology (NIST): 656.463 nm. The seven picometers in between are physics the formula leaves out: relativity, the electron&rsquo;s spin, and quantum electrodynamics (QED). In 2026 hydrogen tested the Standard Model to better than a part per trillion.");
  }
  D.getElementById("lightIntro").innerHTML=intro; D.getElementById("lightEq").innerHTML=eq; D.getElementById("lightFine").innerHTML=fine;
  /* the heading names the light the scene shows: the element's own, or hydrogen's */
  var hOwn=D.getElementById("t-light"), hRef=D.getElementById("t-lightRef");
  if(hOwn&&hRef){ hOwn.hidden=LMODE==="ref"; hRef.hidden=LMODE!=="ref"; D.getElementById("light").setAttribute("aria-labelledby",LMODE==="ref"?"t-lightRef":"t-light"); }
  var wl=AtomWorld.elementLight(SEL);
  D.getElementById("ringNote").textContent= wl.lines.length ?
    TT("The page is lit by {el}’s own light, and the rings around the atom are its lines, spread out by wavelength the way a diffraction grating spreads them: violet nearest, red farthest.",{z:SEL}) :
    TT("Atom has no measured lines for {name}, so the page is lit instead by the colors of the places that made it.",{name:AtomI18N.elWord(SEL),z:SEL});
  sayLine(LMODE==="lines"?TT("Scroll, or press the button. Each line appears where {el}’s electrons put it.",{z:SEL}):TT("Scroll, or press the button. Each fall from a higher level adds a line where the formula says it must be."), active!=="light");
  D.getElementById("lightEq").setAttribute("aria-label", LMODE==="lines"?TT("E equals h c over lambda"):TT("one over lambda equals R H times the quantity one over n one squared minus one over n two squared"));
  drawSpectrum(); drawLadder();
}
/* the line readout speaks results (a line landed, the lines cleared) and is written silently otherwise */
var lineEl=D.getElementById("lineReadout");
function sayLine(txt, quiet){ if(lineEl) lineEl.setAttribute("aria-live",quiet?"off":"polite"); set("lineReadout",txt); }
function wl2rgb(w){
  if(w<380||w>780) return null;
  return PTable.wlColor(w);
}
var spec=D.getElementById("spectrum"), lad=D.getElementById("ladder");
function fitc(c){ var r=c.getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,2);
  var w=Math.max(1,Math.round(r.width*d)), h=Math.max(1,Math.round(r.height*d));
  if(c.width!==w||c.height!==h){ c.width=w; c.height=h; }
  var g=c.getContext("2d"); g.setTransform(d,0,0,d,0,0); return {g:g,w:r.width,h:r.height}; }
var SX={};
function drawSpectrum(){
  if(!spec||!EL) return; var f=fitc(spec), g=f.g, w=f.w, h=f.h, light=theme==="light";
  g.fillStyle=light?"#ffffff":"#000000"; g.fillRect(0,0,w,h);
  var x0=8, x1=w-8, X=function(l){ return x0+(l-380)/(780-380)*(x1-x0); }, top=8, bot=h-34;
  for(var l=380;l<780;l+=2){ g.fillStyle=wl2rgb(l); g.globalAlpha=light?0.55:0.30; g.fillRect(X(l),bot+4,Math.max(1,X(l+2)-X(l)),8); }
  g.globalAlpha=1;
  function line(lw,a,bright){ var c=wl2rgb(lw);
    if(!light && c){ g.globalAlpha=a*0.35; g.fillStyle=c; g.fillRect(X(lw)-6,top,12,bot-top); }
    g.fillStyle=light?T.ink:(c||T.ink3); g.globalAlpha=a; var bw=bright>0.7?4:(bright>0.4?3:2); g.fillRect(X(lw)-bw/2,top,bw,bot-top); }
  if(LMODE==="lines"){ for(var i in LIT){ var p=ELINES[+i]; line(p[0],Math.min(1,0.4+0.6*p[1]),p[1]); } }
  else for(var k in LINES){ line(+k,Math.min(1,0.45+0.25*LINES[k]),1); }
  g.globalAlpha=1; g.fillStyle=T.ink2; g.font="500 14px Archivo, sans-serif"; g.textAlign="center";
  var ticks=w<420?[400,500,600,700]:[400,450,500,550,600,650,700,750];
  ticks.forEach(function(t,i){ g.fillText(t+(i<ticks.length-1&&w<420?"":(i===ticks.length-1?" nm":"")),X(t),h-6); });
  var r=spec.getBoundingClientRect(); SX={y:r.top+top+(bot-top)/2, X:function(l){ return r.left+X(l); }};
}
function drawLadder(){
  if(!lad||LMODE==="lines") return; var f=fitc(lad), g=f.g, w=f.w, h=f.h;
  g.clearRect(0,0,w,h);
  var top=24, bot=h-26, tight=w<110, bw=tight?w-60:w*0.5, sp=tight?"=":" = ";
  for(var n=1;n<=6;n++){
    var y=bot-(bot-top)*(1-1/(n*n)), on=(ATOMSTATE[0]===n);
    g.fillStyle=on?T.acc:T.ink3; g.fillRect(4,y,bw,on?3:1.5);
    if(n<=3||n===6){ g.fillStyle=on?T.ink:T.ink2; g.font=(on?"700 ":"500 ")+(tight?"13px":"14px")+" Archivo, sans-serif"; g.textAlign="left";
      g.fillText(n===6?(ATOMSTATE[0]>3?"n"+sp+ATOMSTATE[0]:(tight?"n=4–6":"n = 4, 5, 6")):"n"+sp+n, bw+10, n===6?y-6:y+5); }
  }
}
function emit(nu){
  ATOMSTATE=[nu,2,0]; drawLadder();
  EM={nu:nu, t0:performance.now(), phase:CALM?2:0, lam:lam(nu,2)};
  if(CALM){ landLine(EM); EM=null; ATOMSTATE=[2,1,0]; drawLadder(); return; }
  sayLine(TT("Excited to n = {nu}. Now it is in two states at once, and sloshing…",{nu:nu}), true);
}
function emitMeasured(i){
  var p=ELINES[i], now=performance.now();
  EM={idx:i, lam:p[0], t0:now, t1:now, phase:2, measured:true};
  if(CALM){ landLine(EM); EM=null; }
}
function nextMeasured(){
  for(var j=0;j<LORDER.length;j++) if(!LIT[LORDER[j]]) return LORDER[j];
  return LORDER.length?LORDER[Math.floor(Math.random()*LORDER.length)]:-1;
}
function landLine(e){
  if(e.measured){
    LIT[e.idx]=(LIT[e.idx]||0)+1; drawSpectrum();
    sayLine(TT("{lam} nm: E = hc/λ = {ev} eV. {lit} of {el}’s {n, plural, one {# visible line} other {# visible lines}} here.",{lam:fmt(e.lam,2),ev:fmt(1239.84198/e.lam,3),lit:Object.keys(LIT).length,z:SEL,n:ELINES.length}), active!=="light");
  } else {
    var key=e.lam.toFixed(2); LINES[key]=(LINES[key]||0)+1; drawSpectrum();
    var names={3:"Hα",4:"Hβ",5:"Hγ",6:"Hδ"};
    sayLine(TT("{names}: n = {nu} → 2 emits {e} nm, {v} eV. Every hydrogen atom in the universe gives exactly this line.",{names:(names[e.nu]||""),nu:e.nu,e:e.lam.toFixed(2),v:(13.6057*(1/4-1/(e.nu*e.nu))).toFixed(3)}), active!=="light");
  }
  Sound.tone(e.lam);
}
/* the emission, in three acts: the excited state; the superposition that
   sloshes at the line's frequency (the photon leaves); the lower state */
function stepEmit(now){
  if(!EM) return;
  var dt=(now-EM.t0)/1000;
  if(EM.phase===0 && dt>0.6){ EM.phase=1; }
  if(EM.phase===1 && dt>1.8){ EM.phase=2; EM.t1=now; ATOMSTATE=[2,1,0]; drawLadder(); }
  if(EM.phase===2 && (now-EM.t1)/1000>0.9){ landLine(EM); EM=null; }
}

/* ------------------------------------------------------------------ the emptiness and the nucleus, in numbers */
/* The scale model: a marble 1.5 cm across for the nucleus, a football field 100 m long. The sentence
   uses these numbers, and the drawing (deep.js, the empty atom to scale) asks for them: AtomSite.scale(). */
var MARBLE=0.015, FIELD_M=100, SCALE=null;
function emptyTexts(){
  var name=EL[2], nuc=nucleusOf(SEL), r=ARAD[SEL-1], txt;
  SCALE=null;
  if(r){
    var ratio=r*1e-12/(nuc.R*1e-15), across=MARBLE*ratio, fields=Math.max(1,Math.round(across/FIELD_M));
    SCALE={z:SEL, marble:MARBLE, field:FIELD_M, across:Math.round(across/10)*10, fields:fields};
    txt=TT("Keep falling, into {name}. Its atom is about {fmt} picometers across. Its nucleus is {fmt2} femtometers, {fmt3} times smaller. Make the nucleus a marble and the atom would be {fmt4} meters wide, about {fields} football {fields, plural, one {field} other {fields}} end to end.",{name:AtomI18N.elWord(SEL),z:SEL,fmt:fmt(2*r,0),fmt2:fmt(2*nuc.R,1),fmt3:fmt(Math.round(ratio/100)*100,0),fmt4:fmt(Math.round(across/10)*10,0),fields:fields});
    var frac=Math.pow(nuc.R*1e-15/(r*1e-12),3);
    set("emptyStat",((1-frac)*100).toFixed(12)+" %");
  } else {
    txt=TT("Keep falling, into {name}. Nobody has made enough of it to measure how big its atom is, but its nucleus is about {fmt} femtometers across, and the cloud around it is tens of thousands of times wider.",{name:AtomI18N.elWord(SEL),z:SEL,fmt:fmt(2*nuc.R,1)});
    set("emptyStat",TT("Almost all"));
  }
  D.getElementById("emptyText").textContent=txt;
  if(window.AtomDeep&&AtomDeep.poke) AtomDeep.poke();
}
/* u: how far the fall has gone, 0 at the atom's edge to 1 at the nucleus; null away from the scene or with motion paused */
window.AtomSite={scale:function(){ if(!SCALE) return null; SCALE.u=(active==="empty"&&!CALM)?smooth(0.05,0.92,prog):null; return SCALE; }};
function nucleusTexts(){
  var e=EL, nuc=nucleusOf(SEL), name=e[2], txt, eq, h2;
  var meas=BA_MEAS[SEL+"-"+nuc.A];
  if(nuc.A===1){
    h2=TT("One proton, and nothing else");
    txt=TT("Hydrogen&rsquo;s nucleus is a single proton: no neutrons and no binding energy, nothing to hold together. Every heavier nucleus is held by the strong nuclear force, which reaches only about one nucleon&rsquo;s width.");
    eq=TT("r<sub>p</sub> = 0.84075 fm, measured");
  } else {
    var S=PTable.semfTerms(SEL,nuc.A), B=meas?meas*nuc.A:S.B;
    h2=TT("A force you never feel");
    var bv={z:SEL, A:nuc.A, p:SEL, n:nuc.N, B:fmt(B,1)};
    txt=meas?
      TT("<b>{A}</b> nucleons: <b>{p}</b> {p, plural, one {proton} other {protons that push each other apart}} and <b>{n}</b> {n, plural, one {neutron} other {neutrons}}, held together by the strong nuclear force, which reaches only about one nucleon&rsquo;s width. Building {el}-{A} releases <b>{B} MeV</b> (measured), so it weighs less than its loose parts by exactly that much: E = mc².",bv):
      TT("<b>{A}</b> nucleons: <b>{p}</b> {p, plural, one {proton} other {protons that push each other apart}} and <b>{n}</b> {n, plural, one {neutron} other {neutrons}}, held together by the strong nuclear force, which reaches only about one nucleon&rsquo;s width. Building {el}-{A} releases <b>{B} MeV</b> (liquid-drop formula), so it weighs less than its loose parts by exactly that much: E = mc².",bv);
    if(isMagic(SEL)&&isMagic(nuc.N)) txt+=" "+TT("Both {SEL} and {N} are <b>magic numbers</b>, closed nuclear shells, so this nucleus is doubly magic.",{SEL:SEL,N:nuc.N});
    else if(isMagic(SEL)||isMagic(nuc.N)) txt+=" "+TT("{isMagic} is a <b>magic number</b>, a closed nuclear shell.",{isMagic:(isMagic(SEL)?SEL:nuc.N)});
    eq="B = a<sub>V</sub>A − a<sub>S</sub>A<sup>2/3</sup> − a<sub>C</sub>Z(Z−1)/A<sup>1/3</sup> − a<sub>A</sub>(A−2Z)²/A "+(S.d>=0?"+":"−")+" δ<br>= "+
      fmt(S.v,1)+" − "+fmt(S.s,1)+" − "+fmt(S.c,1)+" − "+fmt(S.a,1)+" "+(S.d>=0?"+":"−")+" "+fmt(Math.abs(S.d),1)+" = <b>"+fmt(S.B,1)+" MeV</b>";
  }
  D.getElementById("t-nucleus").textContent=h2; D.getElementById("nucText").innerHTML=txt; D.getElementById("nucEq").innerHTML=eq;
}

/* ------------------------------------------------------------------ plots */
var radial=D.getElementById("radial"), curOrbForPlot="", lastPlotOrb=null;
function drawRadial(force, o){
  if(!radial||!EL) return; o=o||lastPlotOrb; if(!o) return;
  var k=keyOf(o)+"|"+theme; if(!force&&k===curOrbForPlot) return; curOrbForPlot=k; lastPlotOrb=o;
  var f=fitc(radial), g=f.g, w=f.w, h=f.h, shells=(typeof o==="string"&&o!=="shine"), states=[];
  g.clearRect(0,0,w,h);
  if(o==="shine") states=[{n:2,l:1,Z:1,w:1},{n:1,l:0,Z:1,w:1}];
  else if(shells) configOf(SEL).forEach(function(c){ states.push({n:c[0],l:c[1],Z:zRad(SEL,c[0],c[1]),w:c[2]}); });
  else states=[{n:o.n,l:o.l,Z:o.Z,w:1}];
  var rmax=0; states.forEach(function(s){ rmax=Math.max(rmax,(3.2*s.n*s.n+8)/s.Z); });
  var M=320, X=shells?function(r){ return w*Math.sqrt(r/rmax); }:function(r){ return w*r/rmax; }, pkAll=0, curves=[];
  states.forEach(function(s){ var ys=[], pk=0; for(var i=0;i<=M;i++){ var u=i/M, r=shells?rmax*u*u:rmax*u, v=R(s.n,s.l,r,s.Z), p=s.w*r*r*v*v*(shells?2*Math.sqrt(r*rmax):1); ys.push([r,p]); if(p>pk) pk=p; }
    curves.push(ys); if(pk>pkAll) pkAll=pk; });
  states.forEach(function(s,si){
    var ys=curves[si], col=T.sub[s.l]||T.ink2;
    g.beginPath(); g.moveTo(0,h-18);
    ys.forEach(function(q){ g.lineTo(X(q[0]), h-18-(q[1]/pkAll)*(h-30)); });
    g.lineTo(w,h-18); g.closePath(); g.fillStyle=col; g.globalAlpha=theme==="light"?0.16:0.2; g.fill(); g.globalAlpha=1;
    g.strokeStyle=col; g.lineWidth=2; g.beginPath();
    ys.forEach(function(q,i){ var x=X(q[0]), y=h-18-(q[1]/pkAll)*(h-30); if(i===0) g.moveTo(x,y); else g.lineTo(x,y); });
    g.stroke();
  });
  g.fillStyle=T.ink2; g.font="500 13px Archivo, sans-serif";
  /* the caption and the scale's end never share a line they can't both fit on */
  var cap=shells?TT("P(r) for each subshell, distance on a square-root scale"):TT("P(r) = r²R(r)², how far from the nucleus"), end=fmt(rmax*52.92,0)+" pm";
  if(g.measureText(cap).width+g.measureText(end).width+16>w) cap=shells?TT("P(r) per subshell, √ distance"):"P(r) = r²R(r)²";
  g.textAlign="left"; g.fillText(cap, 0, h-2);
  g.textAlign="right"; g.fillText(end, w, h-2);
}
var bind=D.getElementById("bindingCurve"), bindReveal=CALM?1:0;
function drawBinding(force){
  if(!bind||!EL) return;
  var f=fitc(bind), g=f.g, w=f.w, h=f.h, pl=40, pb=26, pt=10, pr=12, Wp=w-pl-pr, Hp=h-pt-pb, Amax=300;
  var X=function(A){ return pl+Wp*A/Amax; }, Y=function(b){ return pt+Hp*(1-b/10.5); };
  g.clearRect(0,0,w,h);
  g.fillStyle=T.ink3; g.fillRect(pl,pt+Hp,Wp,1.5); g.fillRect(pl,pt,1.5,Hp);
  g.fillStyle=T.ink2; g.font="500 13px Archivo, sans-serif"; g.textAlign="right";
  [0,4,8].forEach(function(b){ g.fillText(b+"",pl-6,Y(b)+4); }); g.textAlign="center";
  [50,100,150,200,250,300].forEach(function(A){ g.fillText(A+"",X(A),h-6); });
  var lim=bindReveal*Amax;
  g.lineWidth=3; g.beginPath(); var first=true;
  BINDING.semf.forEach(function(p){ if(p[0]<16||p[0]>lim) return; if(first){ g.moveTo(X(p[0]),Y(p[1])); first=false; } else g.lineTo(X(p[0]),Y(p[1])); });
  g.strokeStyle=theme==="light"?"#09467a":"#6fd3ff"; g.stroke();
  BINDING.measured.forEach(function(p){ if(p[0]>lim) return; g.fillStyle=T.acc; g.beginPath(); g.arc(X(p[0]),Y(p[1]),3.2,0,6.2832); g.fill(); });
  var nuc=nucleusOf(SEL), A=nuc.A, meas=BA_MEAS[SEL+"-"+A], ba=A===1?0:(meas||PTable.semfTerms(SEL,A).B/A);
  var marks=[[A,AtomI18N.elWord(SEL)+"-"+A,ba,true]];
  if(SEL!==26) marks.push([56,"iron-56",8.79,false]);
  var clash=marks.length>1 && Math.abs(X(marks[0][0])-X(56))<110;   /* two labels that would overprint: one goes below */
  marks.forEach(function(m,mi){
    if(m[0]>lim) return; var x=X(m[0]), y=Y(m[2]);
    g.fillStyle=m[3]?T.ink:T.ink2; g.beginPath(); g.arc(x,y,m[3]?6:4,0,6.2832); g.fill();
    if(m[3]){ g.strokeStyle=T.ink; g.lineWidth=1.5; g.beginPath(); g.arc(x,y,10,0,6.2832); g.stroke(); }
    var right=m[0]>Amax*0.7; g.textAlign=right?"right":"left"; g.font=(m[3]?"700 14px":"600 13px")+" Archivo, sans-serif";
    g.fillText(m[1],x+(right?-14:14),(clash&&mi===1)?y+22:y-(m[3]?12:9)); });
}

/* ------------------------------------------------------------------ sound: off until asked */
var Sound=(function(){
  var on=false, ac=null, master=null, hum=null, humG=null, humF=null;
  function ensure(){ if(ac) return; var C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    ac=new C(); master=ac.createGain(); master.gain.value=0.5; master.connect(ac.destination); }
  return {
    toggle:function(){ on=!on; if(on){ ensure(); if(ac&&ac.state==="suspended") ac.resume(); } else this.humStop(); return on; },
    /* a spectral line as a pitch: 380 to 780 nm onto two octaves, red low, violet high */
    tone:function(lamNm){ if(!on||!ac) return; var f=220*Math.pow(4,(780-lamNm)/400), t=ac.currentTime;
      var o=ac.createOscillator(), g=ac.createGain(); o.type="sine"; o.frequency.value=f;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.32,t+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+1.6);
      o.connect(g); g.connect(master); o.start(t); o.stop(t+1.7); },
    /* a tile under the pointer: a soft tick, higher for heavier elements */
    tick:function(z){ if(!on||!ac) return; var t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain();
      o.type="triangle"; o.frequency.value=330*Math.pow(2,z/48); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.07,t+0.005); g.gain.exponentialRampToValueAtTime(0.001,t+0.18);
      o.connect(g); g.connect(master); o.start(t); o.stop(t+0.2); },
    /* the string's tension as a low hum that rises with the energy stored in it */
    humSet:function(E){ if(!on||!ac) return;
      if(!hum){ hum=ac.createOscillator(); humG=ac.createGain(); humF=ac.createBiquadFilter();
        hum.type="sawtooth"; humF.type="lowpass"; humF.frequency.value=420; humG.gain.value=0;
        hum.connect(humF); humF.connect(humG); humG.connect(master); hum.start(); }
      var t=ac.currentTime; hum.frequency.setTargetAtTime(55+90*E,t,0.05); humG.gain.setTargetAtTime(Math.min(0.12,0.03+0.08*E),t,0.05); },
    humStop:function(){ if(hum&&ac){ var t=ac.currentTime; humG.gain.setTargetAtTime(0,t,0.04); var h=hum; hum=null; setTimeout(function(){ try{h.stop();}catch(e){} },300); } },
    snap:function(){ if(!on||!ac) return; var t=ac.currentTime, n=ac.sampleRate*0.25, buf=ac.createBuffer(1,n,ac.sampleRate), d=buf.getChannelData(0);
      for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
      var s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=buf; f.type="bandpass"; f.frequency.setValueAtTime(1800,t); f.frequency.exponentialRampToValueAtTime(180,t+0.25);
      g.gain.value=0.6; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
  };
})();

/* ------------------------------------------------------------------ scroll -> depth */
var sections=[].slice.call(D.querySelectorAll("[data-scene]")), active="table", prog=0;
/* where each section sits on the page, read once and again only when the
   page's layout changes, so a frame needs scrollY and nothing from layout */
var SECT=null;
/* a pinned section whose plate is taller than the window scrolls normally
   instead (a phone, a short laptop window): pinned, it would hang over the
   section above it and cover its controls */
var pinPlates=[].slice.call(D.querySelectorAll("section.pin:not(.ptsec)")).map(function(sec){ return [sec, sec.querySelector(".sticky > .plate, .sticky > .pull-copy")]; }).filter(function(x){ return x[1]; });
function fitPins(){ var lim=(sceneEl?sceneEl.clientHeight:window.innerHeight)-80, changed=false;
  pinPlates.forEach(function(x){ var tall=x[1].offsetHeight>lim; if(x[0].classList.contains("unpinned")!==tall){ x[0].classList.toggle("unpinned",tall); changed=true; } });
  if(changed) SECT=null; }
function sectMap(){ var y=window.scrollY; SECT=sections.map(function(s){ var r=s.getBoundingClientRect();
  return {el:s, top:r.top+y, h:r.height, pin:s.classList.contains("pin")&&!s.classList.contains("unpinned"), scene:s.getAttribute("data-scene")}; }); }
function measure(){
  if(!SECT) sectMap();
  var y=window.scrollY, mid=H*0.5, best=null;
  SECT.forEach(function(s){ var t=s.top-y; if(t<=mid&&t+s.h>mid) best=s; });
  if(!best){ var lst=SECT[SECT.length-1]; if(lst.top-y+lst.h<=mid){ active="end"; prog=1; return; } best=SECT[0]; }
  active=best.scene;
  var top=best.top-y, span=Math.max(1,best.h-H);
  prog=best.pin ? Math.min(1,Math.max(0,-top/span)) : Math.min(1,Math.max(0,(H-top)/(best.h+H)));
}
if(window.ResizeObserver){ var sectRO=new ResizeObserver(function(){ SECT=null; }); sectRO.observe(D.querySelector("main")||D.body);
  var pinRO=new ResizeObserver(function(){ fitPins(); }); pinPlates.forEach(function(x){ pinRO.observe(x[1]); }); }
var gaugeLinks=null, gaugeMap={table:"top",cloud:"cloud",light:"light",empty:"empty",nucleus:"nucleus",proton:"proton",pull:"pull",fields:"fields",mass:"mass",weak:"weak",edge:"edge"};
var gaugeK="";
function markGauge(){ var k=gaugeMap[active]||"edge";
  if(!gaugeLinks||(gaugeLinks[0]&&!gaugeLinks[0].isConnected)){ gaugeLinks=[].slice.call(D.querySelectorAll(".gauge a")); gaugeK=""; }
  if(k===gaugeK) return; gaugeK=k;
  gaugeLinks.forEach(function(a){ var on=a.getAttribute("data-depth")===k; a.classList.toggle("on",on); if(on) a.setAttribute("aria-current","location"); else a.removeAttribute("aria-current"); }); }

/* ------------------------------------------------------------------ pointer: turn the atom, pull the quark */
var cam={yaw:-0.6,pitch:0.42,ty:-0.6,tp:0.42,vy:0,vp:0,drag:null,dy0:0,dp0:0};
function hit(n){ return D.querySelector('.hit[data-hit="'+n+'"]'); }
/* A press on the stage must never start a text selection in the copy beside
   it. Pointer capture does not stop one in Safari, and a press that missed a
   quark used to fall through to the browser's own drag-to-select. So the
   stage keeps every press (it holds no text and takes no focus), and while
   anything is held the page refuses to select. */
var ROOT=D.documentElement;
function holdPage(on){
  ROOT.classList.toggle("atom-drag",on);
  if(on){ try{ var s=window.getSelection(); if(s&&!s.isCollapsed) s.removeAllRanges(); }catch(_){} }
}
D.addEventListener("selectstart",function(e){ if(ROOT.classList.contains("atom-drag")) e.preventDefault(); });
[hit("cloud"),hit("pull")].forEach(function(el){ if(!el) return;
  el.addEventListener("mousedown",function(e){ e.preventDefault(); });
  el.addEventListener("dragstart",function(e){ e.preventDefault(); });
});
(function(){
  var h=hit("cloud"); if(!h) return;
  h.addEventListener("pointerdown",function(e){ if(e.button>0) return; cam.drag={x:e.clientX,y:e.clientY,yaw:cam.ty,pitch:cam.tp,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,fx:0,fy:0}; h.setPointerCapture(e.pointerId); h.classList.add("dragging"); holdPage(true); });
  h.addEventListener("pointermove",function(e){
    if(cam.drag){ var d=cam.drag, dt=Math.max(1,e.timeStamp-d.lt);
      cam.ty=d.yaw+(e.clientX-d.x)*0.008; cam.tp=Math.max(-1.4,Math.min(1.4,d.pitch+(e.clientY-d.y)*0.008));
      /* the pointer's speed, smoothed, for the fling on release */
      d.fx=d.fx*0.6+((e.clientX-d.lx)/dt)*0.4; d.fy=d.fy*0.6+((e.clientY-d.ly)/dt)*0.4; d.lx=e.clientX; d.ly=e.clientY; d.lt=e.timeStamp; }
  });
  /* letting go with the pointer moving flings the atom: the target runs on
     by the speed of the hand, and the spring brings it to rest */
  var up=function(e){ var d=cam.drag; if(d&&!CALM&&e&&e.timeStamp-d.lt<80){ cam.ty+=d.fx*0.008*180; cam.tp=Math.max(-1.4,Math.min(1.4,cam.tp+d.fy*0.008*180)); }
    cam.drag=null; h.classList.remove("dragging"); holdPage(false); };
  h.addEventListener("pointerup",up); h.addEventListener("pointercancel",up);
})();
var hp=hit("pull");
function kPull(){ return radius()/1.15; }   /* px per fm: 1.15 fm to the edge of the stage radius */
function P2F(x,y){ var c=center(); return [(x-c[0])/kPull(), (c[1]-y)/kPull()]; }
/* the quarks jiggle, so the grab reaches twice the drawn radius for a mouse
   and three times for a finger */
function nearestQuark(x,y,pt){
  var c=center(), k=kPull(), qs=quarks(performance.now()/1000).q, best=-1, bd=1e9;
  qs.forEach(function(q,j){ var d=Math.hypot(c[0]+q[0]*k-x, c[1]-q[1]*k-y); if(d<bd){ bd=d; best=j; } });
  return bd<(pt==="mouse"?Math.max(32,0.2*k):Math.max(44,0.3*k))?best:-1;
}
if(hp){
  hp.addEventListener("pointerdown",function(e){
    if(e.button>0||PULL.broken) return; var j=nearestQuark(e.clientX,e.clientY,e.pointerType); if(j<0) return;
    if(!PULL.on){ PULL.restL=quarks(performance.now()/1000).S.L; }
    PULL.on=true; PULL.drag=true; PULL.idx=j; PULL.hold=0; PULL.cmd=0; PULL.v=[0,0]; PULL.hand=P2F(e.clientX,e.clientY); PULL.lastT=performance.now();
    if(CALM) PULL.q=PULL.hand.slice(); else PULL.q=restQuarks(performance.now()/1000)[j].slice();
    hp.setPointerCapture(e.pointerId); hp.classList.add("dragging"); holdPage(true); D.getElementById("pullHint").style.opacity="0";
  });
  /* on a phone the stage scrolls the page like the rest of it, unless the
     finger lands on a quark: then the page holds still and the quark comes */
  hp.addEventListener("touchstart",function(e){
    var t=e.touches[0]; if(e.touches.length===1&&!PULL.broken&&nearestQuark(t.clientX,t.clientY,"touch")>=0) e.preventDefault();
  },{passive:false});
  hp.addEventListener("pointermove",function(e){
    if(PULL.drag){ PULL.hand=P2F(e.clientX,e.clientY); if(CALM) PULL.q=PULL.hand.slice(); return; }
    hp.classList.toggle("over", nearestQuark(e.clientX,e.clientY,e.pointerType)>=0);
  });
  /* the string can snap mid-drag (which ends PULL.drag), so letting go
     always releases the hand, the cursor, and the page */
  var upP=function(){ PULL.drag=false; PULL.hand=null; hp.classList.remove("dragging"); holdPage(false); };
  hp.addEventListener("pointerup",upP); hp.addEventListener("pointercancel",upP);
}
D.getElementById("pullOut").addEventListener("click",function(){
  if(PULL.broken) return;
  var t=performance.now()/1000;
  if(!PULL.on){ PULL.restL=quarks(t).S.L; PULL.on=true; PULL.idx=0; PULL.q=restQuarks(t)[0].slice(); PULL.v=[0,0]; PULL.cmd=0; }
  /* each press asks for 0.1 fm more than the last (from the nearest tenth, 0.4 fm at rest): stepPull holds the quark there */
  var S=quarks(t).S, J=S.J, dx=PULL.q[0]-J[0], dy=PULL.q[1]-J[1], n=Math.hypot(dx,dy)||1;
  PULL.cmd=Math.round(((PULL.cmd||Math.round(S.legs[PULL.idx]*10)/10)+0.1)*10)/10;
  PULL.q=[J[0]+dx/n*PULL.cmd, J[1]+dy/n*PULL.cmd]; PULL.hold=240;
  var ps=D.getElementById("pSay");   /* one sentence for a screen reader per press; the break itself is announced by the reaction line */
  if(ps) ps.textContent=PULL.cmd>Q.rBreak?"":TT("Stretched leg {leg} fm. The string holds {e} GeV. {left} fm left before it breaks.",{leg:PULL.cmd.toFixed(2),e:(Q.sigma*PULL.cmd).toFixed(2),left:Math.max(0,Q.rBreak-PULL.cmd).toFixed(2)});
  if(active!=="pull") D.getElementById("pull").scrollIntoView({behavior:CALM?"auto":"smooth"});
});
D.getElementById("pullBack").addEventListener("click",function(){ if(PULL.broken){ pullReset(); return; } PULL.hold=0; PULL.cmd=0; PULL.drag=false; });
D.getElementById("exciteBtn").addEventListener("click",function(){
  if(EM) return;
  if(LMODE==="lines"){ var i=nextMeasured(); if(i>=0) emitMeasured(i); }
  else emit(3+Math.floor(Math.random()*4));
});
D.getElementById("clearLines").addEventListener("click",function(){ LINES={}; LIT={}; drawSpectrum(); sayLine(TT("Cleared. Excite the atom again."), false); });
D.getElementById("themeBtn").addEventListener("click",function(){ setTheme(theme==="light"?"dark":"light"); });
D.getElementById("soundBtn").addEventListener("click",function(){
  this.setAttribute("aria-pressed",Sound.toggle()?"true":"false");   /* one name, "Sound", and a state */
});

/* ------------------------------------------------------------------ the table, its readout and its card */
var stage=D.getElementById("ptStage"), slot=D.getElementById("ptSlot"), read=D.getElementById("ptRead");
var sheet=D.getElementById("sheet"), sheetBody=D.getElementById("sheetBody"), ptsec=D.getElementById("top");
PTable.wireDetail(sheetBody);
var CAT_LIGHT={ak:"#8f1d14",ae:"#7a3a00",tm:"#5c4500",pt:"#1d5e2c",ml:"#0b5560",nm:"#09467a",hl:"#3c3a9a",ng:"#5b2a8a",ln:"#84134d",an:"#8a1c33",un:"#3f4743"};
function catColor(c){ return theme==="light"?CAT_LIGHT[c]:CAT[c][1]; }
function readout(z){
  if(!z) return;
  var e=ELEMENTS[z-1], u=USES[z-1], v=PT?PT.V[z]:PTable.valence(z);
  read.style.setProperty("--cat",catColor(e[5]));
  read.innerHTML='<p class="ptr-name">'+e[2]+'</p>'+
    '<p class="ptr-top"><b>'+z+'</b><span>'+CAT[e[5]][0]+'</span></p>'+
    '<p class="ptr-meet">'+PTable.icon(u[0],"ptr-ic")+'<span>'+u[1]+(u[2]?' <i>'+u[2]+'</i>':'')+'</span></p>'+
    (PT&&PT.lens==="origin"?'<p class="ptr-lens">'+originLine(z)+'</p>':
     PT&&PT.lens==="frontier"?'<p class="ptr-lens">'+FRONTIER[z-1][1]+'</p>':
     "<p class=\"ptr-conf\">"+TT("{cfg} <span>· cloud: {PTable}</span>",{cfg:configStr(z).replace(/([spdf])(\d+)/g,"$1<sup>$2</sup>"),PTable:PTable.orbName(v,true)})+"</p>");
}
function originLine(z){
  var m=ORIGIN[z-1], ks=Object.keys(m).sort(function(a,b){ return m[b]-m[a]; });
  if(ks[0]==="h") return z<=92?TT("Nothing from the stars survives: every atom here was made recently, by decay or in reactors."):TT("Nothing from the stars survives: every atom here was made by people, a few at a time.");
  /* each source by the name the key and the card give it */
  return TT("Made in {ks}.",{ks:AtomI18N.list(ks.map(function(k){ return (k==="b"?TT("the Big Bang"):AtomI18N.low(ORIGIN_KINDS[k].name))+" ("+Math.round(m[k]*100)+"%)"; }))});
}
/* ------------------------------------------------------------------ lenses: the same table, read three ways */
var LENS_HELP={
  shapes:TT("Each square shows the electron that puts its element in the table: spheres (s), dumbbells (p), cloverleaves (d), and flowers (f). The table's shape is the orbitals' shape."),
  origin:TT("Where each element was made. Most of the hydrogen and helium are from the Big Bang; nearly everything heavier was forged in stars, their explosions, and their collisions. Pick a source to see its share."),
  frontier:TT("What each element is helping build right now. Pick a field to light up its elements; every card ends with an open problem someone could take on."),
  yours:TT("What you have made your own. A ring marks an element you have explored, a half-filled dot one you have built, and a solid dot one you have mastered in the labs.")
};
function setLens(lens, filter){
  if(!PT) return;
  PT.setLens(lens, filter);
  [].forEach.call(D.querySelectorAll("button[data-lens]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-lens")===lens?"true":"false"); });
  var lt={origin:"origin",frontier:"future"}[lens];
  if(lt){ var tb=sheetBody.querySelector('[data-pdt="'+lt+'"]'); if(tb&&!sheet.hidden) tb.click(); else PTable.detailTab(lt); }
  /* what a lens means goes under the table with its key, so the words over
     the table, and the table itself, stay put when you change lenses */
  var lg=D.getElementById("lensLegend"), h=lens==="shapes"?'':'<p class="lens-help">'+LENS_HELP[lens]+'</p>';
  if(lens==="origin") h+='<div class="lens-keys">'+Object.keys(ORIGIN_KINDS).map(function(k){ return "<button type=\"button\" data-filter=\""+(((k)))+"\" aria-pressed=\""+((((filter===k))))+"\" style=\"--kc:var(--o-"+(((k)))+")\">"+(((ORIGIN_KINDS[k].name)))+"</button>"; }).join('')+'</div>';
  if(lens==="frontier") h+='<div class="lens-keys">'+Object.keys(TECH_KINDS).map(function(k){ return "<button type=\"button\" data-filter=\""+(((k)))+"\" aria-pressed=\""+((((filter===k))))+"\" style=\"--kc:var(--t-"+(((k)))+")\">"+(((TECH_KINDS[k].name)))+"</button>"; }).join('')+'</div>';
  lg.innerHTML=lens==="shapes"?"":h; root.classList.toggle("lens-on",lens!=="shapes"); readout(PT.hover||SEL); fitTable();
  if(MS) MS.signal("lens:"+lens+(filter?":"+filter:""));
}
/* The labs (a quarter of the site's code) are fetched only when a reader is
   about to use them: scrolling toward them, opening a card, searching, or
   arriving by a shared link. Until then the first screen owes them nothing.
   withLabs(fn) runs fn once they are mounted. */
var LABS_Q=[], LABS_STATE=0;   /* 0 not asked, 1 loading, 2 mounted, 3 failed */
function withLabs(fn){
  if(LABS_STATE===2){ if(fn) fn(); return; }
  if(fn) LABS_Q.push(fn);
  if(LABS_STATE!==0) return;
  LABS_STATE=1;
  var broke=function(bad){ LABS_STATE=3; var st=D.getElementById("labsStatus"), host=D.getElementById("labsHost");
    if(bad!==true){ if(st) st.textContent=TT("The labs could not be loaded. Check your connection and reload the page."); return; }
    /* the file arrived and could not start: almost always damaged saved progress, and this is the way back */
    if(!host) return; host.innerHTML=""; st=D.createElement("p"); st.className="labs-status"; st.id="labsStatus"; host.appendChild(st);
    var sp=D.createElement("span"), bt=D.createElement("button"); sp.textContent=TT("The labs could not start. The progress saved in this browser may be damaged.");
    bt.type="button"; bt.className="btn btn-small"; bt.textContent=TT("Clear saved progress and reload");
    bt.addEventListener("click",function(){ try{ localStorage.removeItem("atom.progress"); localStorage.removeItem("atom.challenge"); }catch(e){} location.reload(); });
    st.appendChild(sp); st.appendChild(bt); };
  var s=D.createElement("script"); s.src="assets/atom-labs.js"; s.async=true;
  s.onload=function(){ try{ labsBoot(); LABS_STATE=2; }catch(e){ if(window.console) console.error(e); LABS=null; broke(true); return; } var q=LABS_Q; LABS_Q=[]; q.forEach(function(g){ try{ g(); }catch(e2){ if(window.console) console.error(e2); } }); };
  s.onerror=broke;
  AtomI18N.need("labs").then(function(){ (D.head||D.documentElement).appendChild(s); });
}
var labsBoot=function(){};
function openSheet(z){
  sheetBody.innerHTML=PTable.detail(z); sheetBody.setAttribute("data-z",String(z));
  withLabs(function(){ if(sheetBody.getAttribute("data-z")!==String(z)) return;
    AtomLabs.progress.mark("seen",z);
    var hd=sheetBody.querySelector(".pd-head"); if(hd&&!sheetBody.querySelector(".pd-acts")) hd.insertAdjacentHTML("afterend",AtomLabs.cardActions(z)); });
  if(MS) MS.signal("card:"+z);
  sheet.hidden=false; ptsec.classList.add("sheet-open"); root.classList.add("card-open"); fitSlot(); fitTable();
  requestAnimationFrame(function(){ sheet.classList.add("open"); });
  sheetBody.scrollTop=0;
  if(sheetModal(true)) setTimeout(function(){ if(!sheet.hidden&&!sheet.contains(D.activeElement)) D.getElementById("fallIn").focus(); }, 30);
}
/* On a narrow screen the card covers the page, so it is a dialog: the page behind is out of reach
   until it closes, and Tab goes round inside it. On a wide screen it is a panel beside the table. */
function sheetModal(on){
  var m=!!on&&mqSmall.matches;
  sheet.setAttribute("role",m?"dialog":"complementary"); if(m) sheet.setAttribute("aria-modal","true"); else sheet.removeAttribute("aria-modal");
  [].forEach.call(D.querySelectorAll("header.bar, nav.gauge, main > :not(#sheet), footer.foot, #missions"),function(e){ if(m) e.setAttribute("inert",""); else e.removeAttribute("inert"); });
  return m;
}
sheet.addEventListener("keydown",function(e){
  if(e.key!=="Tab"||sheet.getAttribute("aria-modal")!=="true") return;
  var f=[].filter.call(sheet.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]'),function(x){ return x.tabIndex>=0&&!x.disabled&&x.offsetParent!==null; });
  if(!f.length) return; var a=D.activeElement, first=f[0], lastF=f[f.length-1];
  if(e.shiftKey&&(a===first||!sheet.contains(a))){ e.preventDefault(); lastF.focus(); }
  else if(!e.shiftKey&&(a===lastF||!sheet.contains(a))){ e.preventDefault(); first.focus(); }
});
function closeSheet(focusTile){
  if(sheet.hidden) return;
  sheetBody.removeAttribute("data-z");
  sheet.classList.remove("open"); ptsec.classList.remove("sheet-open"); root.classList.remove("card-open"); fitSlot(); fitTable();
  sheetModal(false);
  setTimeout(function(){ if(!sheet.classList.contains("open")) sheet.hidden=true; }, CALM?0:320);
  if(focusTile&&PT) PT.focusSelected();
}
D.getElementById("sheetClose").addEventListener("click",function(){ closeSheet(true); });
/* the card's "try it" row: build it, quiz yourself on it, or hear its light, in the labs below the table */
sheetBody.addEventListener("click",function(e){ var b=e.target.closest("[data-la]"); if(!b) return;
  var k=b.getAttribute("data-la"); closeSheet(false); goLabs(k==="quiz"?"predict":k, SEL); });
function goLabs(tab, z){
  var L=D.getElementById("labs"); if(!L) return;
  window.scrollTo({top:L.getBoundingClientRect().top+window.scrollY-56, behavior:CALM?"auto":"smooth"});
  withLabs(function(){ if(!LABS) return;
    if(tab==="build"&&z) LABS.build(z); else if(tab==="predict"&&z) LABS.quiz(z); else if(tab==="hear"&&z) LABS.hear(z); else LABS.show(tab||LABS.current(), z); });
}
/* today's element: three small tasks, and the button says how many are done */
function today(){
  var d=AtomLabs.progress.daily(), n=(d.card?1:0)+(d.build?1:0)+(d.quiz?1:0), e=ELEMENTS[d.z-1], b=D.getElementById("todayBtn");
  if(!b) return;
  D.getElementById("todayEl").textContent=e[1]; D.getElementById("todayN").textContent=d.done?TT("done",{}):TT("{n} of 3",{n:n});
  /* the name begins with the visible text, word for word (the same curly
     apostrophe), so a screen reader and the screen agree */
  b.setAttribute("aria-label",TT("Today’s element {e} {d}. Today’s element is {e2}. See your progress.",{e:e[1],d:(d.done?TT("done",{}):TT("{n} of 3",{n:n})),e2:e[2]}));
  b.classList.toggle("done",!!d.done);
}
D.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!sheet.hidden) closeSheet(true); });
D.getElementById("fallIn").addEventListener("click",function(){
  closeSheet(false);
  var c=D.getElementById("cloud"), y=c.getBoundingClientRect().top+window.scrollY;
  window.scrollTo({top:y, behavior:CALM?"auto":"smooth"});
});
/* on a wide screen the readout lives in the table's own gap, above the
   transition metals; on a narrow one the table scrolls sideways, so it moves
   above the table */
function placeSlot(){
  if(!PT) return;
  if(mqSmall.matches){ if(slot.parentNode!==stage.parentNode) stage.parentNode.insertBefore(slot, stage); }
  else if(slot.parentNode!==PT.grid) PT.grid.appendChild(slot);
}
/* the slot over the transition metals holds the title, the lenses and the
   readout. It is held to the three rows it spans, so it never spreads the
   table's rows apart, and it gets the fullest arrangement whose words fit:
   fit1 drops the loading note, fit2 sets the sentence smaller and wider,
   fit3 trades the sentence for one short line, fit4 puts the title beside
   the element's name with the lenses under both, fit5 makes all three
   smaller, and fit6 (a very short window) drops the short line too */
function fitSlot(){
  if(!PT) return;
  var k, cl=slot.classList;
  for(k=1;k<=6;k++) cl.remove("fit"+k);
  if(mqSmall.matches){ slot.style.maxHeight=""; return; }
  var t=PT.el.querySelector(".pt-el"), room=3*t.offsetHeight+8;
  slot.style.maxHeight=room+"px";
  for(k=0;k<=6;k++){
    if(k) cl.add("fit"+k);
    if(slotNeed(k>=4)<=room && (k>=4||read.offsetWidth>=220)) break;
  }
}
/* how tall the slot's words are, from offsets so a scaled or zoomed table
   measures the same; a lens line can add two lines to the readout later */
function slotNeed(compact){
  var y0=slot.offsetTop, b=0, kids=slot.querySelectorAll(".pt-intro > *, .ptread, .pt-status, .pt-hint");
  for(var i=0;i<kids.length;i++){ var e=kids[i]; if(!e.offsetHeight) continue;
    b=Math.max(b, e.offsetTop+e.offsetHeight-y0+(e===read&&!compact&&!read.querySelector(".ptr-lens")?40:0)); }
  return b+8;
}
/* the table always fits the window: its width is set in CSS from the
   window's height, and a window shorter still scales it down (with what is
   under it) instead of letting its top slide under the bar; an open card
   scales it to the space left beside the card */
function fitTable(){
  if(!stage) return;
  var foot=D.getElementById("ptFoot"), lg=D.getElementById("lensLegend"), sh=1, i, need;
  stage.style.transform=""; stage.style.marginBottom=""; if(foot) foot.style.width=""; if(lg) lg.style.width="";
  if(!PT||mqSmall.matches) return;
  /* what is under the table narrows with it and so can wrap taller: settle in a few passes */
  for(i=0;i<3;i++){
    need=0;   /* what is under the table keeps its size; only the table scales */
    if(foot&&foot.offsetHeight) need+=foot.offsetHeight+14;
    if(lg&&lg.offsetHeight) need+=lg.offsetHeight+14;
    var s1=Math.max(0.5,Math.min(1,(H-80-20-need)/stage.offsetHeight));
    if(Math.abs(s1-sh)<0.005&&i) break;
    sh=s1; if(sh>=0.995) break;
    if(lg) lg.style.width=(stage.offsetWidth*sh).toFixed(1)+"px";
    if(foot) foot.style.width=(stage.offsetWidth*sh).toFixed(1)+"px";
  }
  if(sh>=0.995){ if(foot) foot.style.width=""; if(lg) lg.style.width=""; }
  if(ptsec.classList.contains("sheet-open")){
    var sw=Math.min(520,W*0.42), avail=W-sw-48, tw=PT.el.offsetWidth, s=Math.min(1,avail/tw,sh);
    stage.style.transformOrigin="0 50%"; stage.style.transform="translateX("+(24-stage.offsetLeft)+"px) scale("+s.toFixed(4)+")"; return; }
  if(sh>=0.995) return;
  stage.style.transformOrigin="50% 0"; stage.style.transform="scale("+sh.toFixed(4)+")";
  stage.style.marginBottom=(-(1-sh)*stage.offsetHeight).toFixed(1)+"px";
}
function fitFront(){ if(stage) stage.style.transform=""; fitSlot(); fitTable(); }

/* ------------------------------------------------------------------ drawing the overlay */
function plateLabel(txt,x,y,col){
  ctx.font="600 15px Archivo, sans-serif"; var w=ctx.measureText(txt).width;
  if(w+28>W) return; x=Math.max(16,Math.min(x,W-16-w)); /* never past the edge of a narrow screen */
  ctx.fillStyle=T.plate; ctx.fillRect(x-6,y-16,w+12,22); ctx.fillStyle=col||T.ink; ctx.textAlign="left"; ctx.fillText(txt,x,y);
}
function hexA(h,a){ var r=parseInt(h.substr(1,2),16),g=parseInt(h.substr(3,2),16),b=parseInt(h.substr(5,2),16); return "rgba("+r+","+g+","+b+","+a+")"; }
function ball(x,y,r,c1,c2,a){
  if(r<0.8){ ctx.globalAlpha=a; ctx.fillStyle=c2; ctx.fillRect(x-0.8,y-0.8,1.6,1.6); ctx.globalAlpha=1; return; }
  var g=ctx.createRadialGradient(x-r*0.35,y-r*0.4,r*0.06,x,y,r); g.addColorStop(0,c1); g.addColorStop(0.6,c2); g.addColorStop(1,T.rim);
  ctx.globalAlpha=a; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.2832); ctx.fill(); ctx.globalAlpha=1;
}
/* the selected element's nucleus, packed by the app's own packNucleus: a
   deterministic arrangement at the right density, protons and neutrons
   shuffled; the touching pairs are listed once, for the glow between them */
var NUCC=null;
function nucleusData(){
  if(NUCC&&NUCC.Z===SEL) return NUCC;
  var nuc=nucleusOf(SEL), pk=packNucleus(SEL,nuc.N), list=[], pairs=[], i, j;
  for(i=0;i<pk.A;i++) list.push([pk.pos[i*3]*1e15,pk.pos[i*3+1]*1e15,pk.pos[i*3+2]*1e15,pk.kind[i]]);
  for(i=0;i<list.length;i++) for(j=i+1;j<list.length;j++){ var dx=list[i][0]-list[j][0], dy=list[i][1]-list[j][1], dz=list[i][2]-list[j][2];
    if(dx*dx+dy*dy+dz*dz<2.2*2.2) pairs.push([i,j]); }
  NUCC={Z:SEL, list:list, pairs:pairs, R:nuc.R, A:nuc.A}; return NUCC;
}
function drawNucleus(cx,cy,kpx,alpha,t){
  var N=nucleusData(), cyw=Math.cos(t*0.25), syw=Math.sin(t*0.25);
  var pts=N.list.map(function(n){ var x=n[0]*cyw-n[2]*syw, z=n[0]*syw+n[2]*cyw; return {x:cx+x*kpx, y:cy-n[1]*kpx, z:z, p:n[3]}; });
  var r=Math.max(0.8,0.86*kpx);
  if(r<3){ ctx.strokeStyle=hexA(T.pF[1],0.9*alpha); ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,9,0,6.2832); ctx.stroke(); }
  /* the strong force, as a glow where nucleons touch */
  if(r>8){ ctx.globalAlpha=alpha*0.4; ctx.strokeStyle=hexA(T.acc,0.45); ctx.lineWidth=r*0.32; ctx.beginPath();
    N.pairs.forEach(function(pq){ var a=pts[pq[0]], b=pts[pq[1]]; ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); }); ctx.stroke(); ctx.globalAlpha=1; }
  /* a soft halo behind the whole nucleus (the glow a bright thing has on
     film), then the nucleons back to front, the far ones shaded darker so
     the ball reads as a ball and not a flat pile of discs */
  if(r>3&&theme!=="light"){ var RR=N.R*kpx*1.9+r*2, hg=ctx.createRadialGradient(cx,cy,RR*0.25,cx,cy,RR);
    hg.addColorStop(0,hexA(T.acc,0.22*alpha)); hg.addColorStop(1,hexA(T.acc,0)); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(cx,cy,RR,0,6.2832); ctx.fill(); }
  var order=pts.slice().sort(function(a,b){ return a.z-b.z; }), zr=N.R||1;
  order.forEach(function(o){ ball(o.x,o.y,r,o.p?T.pF[0]:T.nF[0],o.p?T.pF[1]:T.nF[1],alpha);
    if(r>3){ var sh=Math.max(0,Math.min(0.55,0.3-0.3*o.z/zr)); if(sh>0.02){ ctx.globalAlpha=alpha*sh; ctx.fillStyle="#000"; ctx.beginPath(); ctx.arc(o.x,o.y,r,0,6.2832); ctx.fill(); ctx.globalAlpha=1; } } });
}
function drawSea(cx,cy,k,alpha,t){
  var rN=0.84075*k;
  ctx.globalAlpha=alpha*0.9; ctx.strokeStyle=T.ink3; ctx.setLineDash([3,6]); ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(cx,cy,rN,0,6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
  /* virtual quark-antiquark pairs and gluons, flickering in every color charge */
  for(var s=0;s<70;s++){ var ph=s*2.39996, rad=(0.15+0.85*Math.sqrt((s*0.618)%1))*rN, a=ph+(CALM?0:t*(0.4+(s%7)*0.15));
    var life=0.5+0.5*Math.sin((CALM?1:t)*2.3+s);
    ctx.fillStyle=(s%4===3)?hexA(T.q[s%3],0.55*life*alpha):(s%2?T.sea:T.seaB)+((0.5)*life*alpha).toFixed(3)+")";
    ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rad, cy+Math.sin(a)*rad*0.9, Math.max(1,0.02*k*(0.5+life)),0,6.2832); ctx.fill(); }
}
function drawQuarkDiscs(list,k,alpha){
  var r=Math.max(6,0.10*k);
  list.forEach(function(o){
    ctx.globalAlpha=alpha;
    if(theme!=="light"){ var g=ctx.createRadialGradient(o.x,o.y,r*0.6,o.x,o.y,r*2.4); g.addColorStop(0,hexA(T.q[o.c],0.45)); g.addColorStop(1,hexA(T.q[o.c],0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(o.x,o.y,r*2.4,0,6.2832); ctx.fill(); }
    if(o.anti){ ctx.strokeStyle=T.q[o.c]; ctx.lineWidth=Math.max(2,r*0.3); ctx.beginPath(); ctx.arc(o.x,o.y,r*0.82,0,6.2832); ctx.stroke(); }
    else { ctx.fillStyle=T.q[o.c]; ctx.beginPath(); ctx.arc(o.x,o.y,r,0,6.2832); ctx.fill(); }
    if(r>9){ var lab=o.anti?(o.f+"̄"):o.f; ctx.font="800 "+Math.round(Math.min(20,r*0.9))+"px Archivo, sans-serif";
      var w=ctx.measureText(lab).width; ctx.fillStyle="rgba(0,0,0,.62)"; ctx.fillRect(o.x-w/2-4,o.y-r*0.5,w+8,r);
      ctx.fillStyle="#ffffff"; ctx.textAlign="center"; ctx.fillText(lab,o.x,o.y+r*0.32); }
    ctx.globalAlpha=1;
  });
}
/* the field segments for the flux tubes ([ax,ay,bx,by,color]), the discs, the labels */
function pullScene(t,now,cx,cy,k){
  var qs=quarks(t), q=qs.q, S=qs.S, segs=[], discs=[], B=PULL.broken, i;
  if(!PULL.on) PULL.restL=S.L;
  PULL.S=S;
  if(B){
    var tau=(now-B.t0)/1000, e=CALM?1:1-Math.pow(1-Math.min(1,tau/0.55),3);
    var born=[B.at[0]-B.dir[0]*0.34,B.at[1]-B.dir[1]*0.34], home=q[PULL.idx], nq=[born[0]+(home[0]-born[0])*e, born[1]+(home[1]-born[1])*e];   /* it settles where a resting quark sits now, and breathes with the other two from then on */
    var q2=q.slice(); q2[PULL.idx]=nq; var S2=AtomQCD.state(q2.map(function(a){ return [a[0],a[1],0]; }));
    for(i=0;i<3;i++){ segs.push([S2.J[0],S2.J[1],q2[i][0],q2[i][1],i]); discs.push({x:cx+q2[i][0]*k,y:cy-q2[i][1]*k,c:i,f:i===PULL.idx?B.pair:PULL.flav[i]}); }
    var drift=CALM?0.3:0.3*(1-Math.exp(-tau*2))+0.05*tau, mq=[B.at[0]+B.dir[0]*drift,B.at[1]+B.dir[1]*drift], ma=[mq[0]-B.dir[0]*0.34,mq[1]-B.dir[1]*0.34];
    segs.push([ma[0],ma[1],mq[0],mq[1],PULL.idx]);
    discs.push({x:cx+mq[0]*k,y:cy-mq[1]*k,c:PULL.idx,f:PULL.flav[PULL.idx]});
    discs.push({x:cx+ma[0]*k,y:cy-ma[1]*k,c:PULL.idx,f:B.pair,anti:true});
    var mx=cx+mq[0]*k, my=cy-mq[1]*k, lb=[[B.res.after+"  "+B.res.baryonQuarks, cx-0.2*k, cy+1.12*k]];
    if(mx>0&&mx<W&&my>64&&my<H) lb.push([B.res.meson+"  "+B.res.mesonQuarks, mx+18, my-18]);   /* the meson keeps going; its label leaves with it */
    return {segs:segs,discs:discs,labels:lb,S:S};
  }
  for(i=0;i<3;i++){ segs.push([S.J[0],S.J[1],q[i][0],q[i][1],i]); discs.push({x:cx+q[i][0]*k,y:cy-q[i][1]*k,c:i,f:PULL.flav[i]}); }
  var labels=[];
  if(PULL.on){ var lq=q[PULL.idx], ll=pullLeg(S); labels.push([ll.toFixed(2)+" fm · "+(Q.sigma*ll).toFixed(2)+" GeV", cx+lq[0]*k+18, cy-lq[1]*k-18]); }
  return {segs:segs,discs:discs,labels:labels,S:S};
}
function drawSparkle(o, fov, c, alpha){
  var S=samples(o); if(!S||CALM) return;
  var kp=(Math.min(W,H)/2)/(fov/a0), cyw=Math.cos(cam.yaw), syw=Math.sin(cam.yaw), cp=Math.cos(cam.pitch), sp=Math.sin(cam.pitch), N=mqSmall.matches?260:520;
  ctx.globalAlpha=alpha*(theme==="light"?0.6:0.85);
  for(var i=0;i<N;i++){ var k=(Math.random()*2600)|0, x=S.p[k*3], y=S.p[k*3+1], z=S.p[k*3+2];
    var x1=x*cyw-z*syw, z1=x*syw+z*cyw, y2=y*cp-z1*sp;
    ctx.fillStyle=theme==="light"?(S.s[k]<0?"#84134d":"#09467a"):(S.s[k]<0?"#ffe0ee":"#e2f7ff");
    ctx.fillRect(c[0]+x1*kp-0.8, c[1]-y2*kp-0.8, 1.6, 1.6); }
  ctx.globalAlpha=1;
}
/* Without WebGL the cloud is the same Monte-Carlo sample the sparkle draws
   from, all 2,600 points, turned by the same camera and shaded by depth, so
   the stage still shows a real orbital that turns under the hand. A whole
   atom ("s26") is drawn as its filled subshells, one sample set each. */
function fallbackSpecs(o){
  if(typeof o!=="string") return [[o,1]];
  if(o==="shine") return [[orbOf(2,1,0,1),1]];
  if(o.indexOf("emit")===0) return [[orbOf(+o.slice(4),2,0,1),1]];
  var z=+o.slice(1), out=[], tot=0;
  configOf(z).forEach(function(cfg){ tot+=cfg[2]; });
  configOf(z).forEach(function(cfg){ out.push([orbOf(cfg[0],cfg[1],0,zRad(z,cfg[0],cfg[1]),true), cfg[2]/tot]); });
  return out;
}
var FEXT={};
function fallbackExt(o){
  var k=keyOf(o); if(FEXT[k]) return FEXT[k];
  var specs=fallbackSpecs(o), ext=1;
  specs.forEach(function(sw){ var s=sw[0], rmax=(3.6*s.n*s.n+22)/s.Z, peak=0, i, r, v, last=0;
    for(i=1;i<=400;i++){ r=i*rmax/400; v=R(s.n,s.l,r,s.Z); v=r*r*v*v; if(v>peak) peak=v; if(v>peak*0.01) last=r; }
    ext=Math.max(ext,last); });
  FEXT[k]=ext; return ext;
}
function drawFallbackCloud(o, fov, c, alpha){
  var specs=fallbackSpecs(o), kp=(Math.min(W,H)/2)/(fov/a0);
  var cyw=Math.cos(cam.yaw), syw=Math.sin(cam.yaw), cp=Math.cos(cam.pitch), sp=Math.sin(cam.pitch), light=theme==="light";
  var inkP=light?"#09467a":"#bfe6ff", inkN=light?"#84134d":"#ffd0e6", r0=mqSmall.matches?1.6:2.1;
  specs.forEach(function(sw){
    var S=samples(sw[0]); if(!S) return;
    var N=Math.max(120,Math.round(2600*sw[1])), step=Math.max(1,Math.floor(2600/N));
    for(var k=0;k<2600;k+=step){ var x=S.p[k*3], y=S.p[k*3+1], z=S.p[k*3+2];
      var x1=x*cyw-z*syw, z1=x*syw+z*cyw, y2=y*cp-z1*sp, z2=y*sp+z1*cp;
      var depth=0.55+0.45*Math.max(0,Math.min(1,0.5+z2*kp/(Math.min(W,H)*0.6)));
      ctx.globalAlpha=alpha*depth*(light?0.5:0.7);
      ctx.fillStyle=S.s[k]<0?inkN:inkP;
      ctx.beginPath(); ctx.arc(c[0]+x1*kp, c[1]-y2*kp, r0*depth, 0, 6.2832); ctx.fill(); }
  });
  ctx.globalAlpha=1;
}

/* ------------------------------------------------------------------ the world behind the page */
var WTARGET={table:[1,0,0], cloud:[0.25,1,0], light:[0,1,0], empty:[0,0.55,0.35], nucleus:[0,0.15,0.75], proton:[0,0,0.35], pull:[0,0,0.3], fields:[0,0,0.45], mass:[0,0,0.4], weak:[0.15,0,0.4], edge:[0.65,0,0.3], bench:[1,0,0], end:[1,0,0]};
function drawWorld(now, dt){
  if(!WORLD) return;
  var tg=WTARGET[active]||WTARGET.end, k=CALM?1:Math.min(1,dt/420);
  if(active==="empty"){ tg=[0, 1-smooth(0.35,0.95,prog), smooth(0.35,0.95,prog)*0.7]; }
  var moving=Math.abs(tg[0]-WL.cos)+Math.abs(tg[1]-WL.lit)+Math.abs(tg[2]-WL.vac)>0.02;
  WL.cos+=(tg[0]-WL.cos)*k; WL.lit+=(tg[1]-WL.lit)*k; WL.vac+=(tg[2]-WL.vac)*k;
  /* the sky drifts slowly: once it has settled it is drawn every other frame,
     which halves its cost and can't be seen; a change of scene, a birth, the
     zoom, or a scroll draws every frame */
  var busy=moving||scrolled||(WORLD.evT0&&now-WORLD.evT0<6000)||(active==="table"&&prog>0.01);
  /* below the descent (the labs, the questions, the downloads, the sources)
     the sky only has to be there: once it has settled it is drawn one last
     time and then left alone until the window, the theme, or the scene
     changes, so reading costs the battery nothing */
  var idleKey=(active==="bench"||active==="end")&&!busy ? [W,H,theme,SEL].join("|") : "";
  if(idleKey){ if(worldIdle===idleKey) return; worldIdle=idleKey; } else worldIdle="";
  WORLD.govern(dt);
  if(!busy&&!CALM&&((frames&1)||REST||(SLOW&&frames%4))) return;
  if(CALM&&!busy&&worldDrawn&&frames%30) return;
  worldDrawn=true;
  var c=center(), ev=c, r=radius(), quiet=null;
  if(active==="table"&&RD.tile){ var tr=RD.tile; ev=[tr.left+tr.width/2, tr.top+tr.height/2]; r=Math.max(160,tr.width*3.2);
    if(RD.slot){ var sr=RD.slot; quiet=[sr.left-20,sr.top-20,sr.right+20,sr.bottom+20]; } }
  WORLD.draw({w:W,h:H,t:CALM?20:now/1000,now:now,cos:WL.cos,lit:WL.lit,vac:WL.vac,mix:ORIGIN[SEL-1],evx:ev[0],evy:ev[1],r:r,
    cx:c[0],cy:c[1],quiet:quiet,light:theme==="light",calm:CALM,small:mqSmall.matches});
}
var worldDrawn=false, worldIdle="", scrolled=false, lastY=-1, cloudKey="", ovUsed=true;

/* ------------------------------------------------------------------ the frame */
var last=performance.now(), frames=0, cloudStep=-1, zoomRect=null, statusDone=false;
/* the frame reads everything it needs from layout first (RD), before it
   writes anything, so no write forces the browser to lay the page out twice;
   and it writes a style only when the value changes (put) */
var RD={tile:null,slot:null,ox:0,oy:0}, PUT=new Map();
function put(el,prop,v){ var m=PUT.get(el); if(!m){ m={}; PUT.set(el,m); } if(m[prop]===v) return; m[prop]=v; el.style[prop]=v; }
var ptFootEl=null, orbKey="", stepEls=null, pickEls=null;
var ORDER_H=[orbOf(1,0,0,1),orbOf(3,1,0,1),orbOf(3,2,-2,1),"shine"];
/* One loop draws the whole page, so one error must not end it: the next frame is asked for first; the
   sky, the labs, and the table each fail alone (three bad frames in a row and that one is left out);
   every error is reported once. */
var FAIL={}, SAID={};
function oops(k,e){ FAIL[k]=(FAIL[k]||0)+1; if(!SAID[k]){ SAID[k]=1; if(window.console) console.error("Atom: an error while drawing ("+k+")", e); } }
/* A first screen nobody touches comes to rest: after 20 s without input the table and the sky draw
   at a quarter of the rate, after 90 s not at all; any input wakes them. */
var lastInput=performance.now(), SLOW=false, REST=false, lastNb=-1, ptPark=0, fieldWiped=false, fbKey="";
["pointermove","pointerdown","keydown","wheel","touchstart","scroll","resize","focusin"].forEach(function(k){ window.addEventListener(k,function(){ lastInput=performance.now(); },{passive:true,capture:true}); });
function frame(now){
  requestAnimationFrame(frame);
  try{ frameBody(now); }catch(e){ oops("frame",e); }
}
function frameBody(now){
  var dt=now-last; last=now; frames++;
  var was=active; measure();
  var sy0=window.scrollY; scrolled=sy0!==lastY; lastY=sy0;
  RD.tile=null; RD.slot=null;
  if(active==="table"&&PT){ var tl=PT.tiles[SEL]; if(tl){ RD.tile=tl.getBoundingClientRect(); RD.ox=tl.offsetLeft+tl.offsetWidth/2; RD.oy=tl.offsetTop+tl.offsetHeight/2; RD.tw=tl.offsetWidth; RD.th=tl.offsetHeight; }
    if(!mqSmall.matches&&slot.parentNode===PT.grid) RD.slot=slot.getBoundingClientRect(); }
  if(frames%6===0) markGauge(); tint(active);
  if(was!==active||frames===1){ root.classList.toggle("at-table",active==="table"); root.classList.toggle("at-bench",active==="bench"); root.classList.toggle("at-end",active==="end"); if(MS&&was!==active) MS.signal("depth:"+active);
    if(lineEl) lineEl.setAttribute("aria-live",active==="light"?"polite":"off"); }
  var idleMs=(!CALM&&active==="table"&&statusDone&&!zoomRect)?now-lastInput:0; SLOW=idleMs>20000; REST=idleMs>90000;
  if(!(FAIL.sky>2)){ try{ drawWorld(now, dt); FAIL.sky=0; }catch(e1){ oops("sky",e1); } }
  if(LABS && labsVisible && !(FAIL.labs>2)){ try{ LABS.frame(now); FAIL.labs=0; }catch(e2){ oops("labs",e2); } }
  stepPull(now); stepEmit(now);
  var t=now/1000;
  if(PT){ PT.hidden=(active!=="table");
    if(!(FAIL.table>2)&&!(REST||(SLOW&&frames%4))){ try{ PT.frame(now); FAIL.table=0; }catch(e3){ oops("table",e3); } }
    if(!statusDone){ var nb=PT.built();
      if(nb!==lastNb){ lastNb=nb; set("ptStatus", !PT.gl?TT("WebGL 2 is off in this browser, so each square shows its family color instead of its cloud"):(nb<118?TT("Computing ψ for element {nb} of 118",{nb:nb}):TT("All 118 clouds computed live on your graphics card"))); }
      if(nb>=118){ statusDone=true; setTimeout(function(){ var ps=D.getElementById("ptStatus"); if(ps) ps.classList.add("done"); }, 4000); } } }

  /* the camera: a damped spring toward its target, so a flick keeps going */
  if(!cam.drag && !CALM && (active==="cloud"||active==="light")) cam.ty+=0.0018*(dt/16.7);
  /* a damped spring, stepped by the frame's own length, so it settles the
     same way at 30, 60, or 120 frames a second */
  var kS=Math.min(2,dt/16.7), decay=Math.pow(0.80,kS);
  cam.vy=cam.vy*decay+(cam.ty-cam.yaw)*0.06*kS; cam.vp=cam.vp*decay+(cam.tp-cam.pitch)*0.06*kS;
  cam.yaw+=cam.vy*kS; cam.pitch+=cam.vp*kS;
  if(CALM){ cam.yaw=cam.ty; cam.pitch=cam.tp; }

  var c=center(), cloudA=0, fieldA=0, fov=3e-10, orb=null, nucA=0, protA=0, pullA=0, vac=0, tube=0, tight=0.60, sparkle=false, fixFov=0;
  switch(active){
    case "table":
      /* the zoom: the square you picked grows to fill the screen, and the live
         cloud takes over from it at the same place, size and angle */
      var z=(CALM||mqSmall.matches)?0:smooth(0.04,0.85,prog);
      if(z>0.001 && RD.tile){
        /* the table scales about the square's own center, so the center stays
           where it was read and only its size changes */
        var s=1+z*z*14;
        if(sheet.classList.contains("open")) closeSheet(false);
        put(PT.el,"transformOrigin",RD.ox+"px "+RD.oy+"px"); put(PT.el,"transform","scale("+s.toFixed(4)+")");
        put(PT.el,"opacity",(1-smooth(0.26,0.6,prog)).toFixed(3));
        if(!PT.el.classList.contains("zooming")) PT.el.classList.add("zooming"); PT.focus={z:SEL,k:smooth(0.08,0.42,prog)};
        if(ptPark===2) put(PT.el,"pointerEvents",""); ptPark=1;
        var tr=RD.tile, tc=[tr.left+tr.width/2, tr.top+tr.height/2], k2=smooth(0.55,1,prog);
        c=[lerp(tc[0],c[0],k2), lerp(tc[1],c[1],k2)];
        orb=valOrb(); cloudA=smooth(0.14,0.46,prog); tight=0.74; sparkle=prog>0.7;
        cam.ty=cam.yaw=SEL*0.37+t*0.16; cam.tp=cam.pitch=0.42; cam.vy=cam.vp=0;
        zoomRect=Math.min(RD.tw,RD.th)*s*1.06;
      } else if(PT && ptPark){ put(PT.el,"transform",""); put(PT.el,"opacity",""); put(PT.el,"pointerEvents",""); PT.el.classList.remove("zooming"); PT.focus=null; PT.redraw(); zoomRect=null; ptPark=0; }
      if(!ptFootEl) ptFootEl=D.getElementById("ptFoot");
      /* where there is no zoom (a phone, motion paused) nothing fades: a control that can take focus stays visible */
      var fz=(CALM||mqSmall.matches)?0:prog;
      /* and once the fade has all but finished, the strip is gone for good measure: a button at two percent
         cannot be seen, so it must not take focus or be read out either */
      var fo=1-smooth(0.02,0.2,fz), so=1-smooth(0.02,0.25,fz);
      put(ptFootEl,"opacity",fo.toFixed(2)); put(ptFootEl,"visibility",fo<0.06?"hidden":"");
      put(slot,"opacity",so.toFixed(2));   /* the title stays in the page's outline: it is the page's one h1 */
      break;
    case "cloud":
      var cs=Math.min(3,Math.floor(prog*4));
      if(userStep!==cs) userOrb=null;
      if(cs!==cloudStep){ cloudStep=cs; if(!stepEls) stepEls=[].slice.call(D.querySelectorAll("#cloud .step")); stepEls.forEach(function(s,i){ s.classList.toggle("on",i===cloudStep); }); }
      orb=userOrb||(SEL===1?ORDER_H[cloudStep]:(cloudStep<3?valOrb():"s"+SEL)); cloudA=1; sparkle=(typeof orb!=="string"); tight=(typeof orb==="string"&&orb!=="shine")?0.5:0.74;
      var ok_=keyOf(orb);
      if(ok_!==orbKey){ orbKey=ok_; [].slice.call(D.querySelectorAll("#orbPicker button")).forEach(function(b){ var o=b._o; b.setAttribute("aria-pressed", typeof orb!=="string"&&o.n===orb.n&&o.l===orb.l&&Math.abs(o.Z-orb.Z)<1e-6?"true":"false"); }); }
      var txt;
      if(orb==="shine") txt=TT("2p<sub>z</sub> and 1s at once: the cloud sloshes at 2.47 × 10¹⁵ Hz, slowed for you");
      else if(typeof orb==="string") txt=TT("All {SEL} electrons, {cfg} · drag the stage to turn it",{SEL:SEL,cfg:configStr(SEL).replace(/([spdf])(\d+)/g,"$1<sup>$2</sup>")});
      else txt=orb.full?
        TT("Showing {el} {orb} · n = {n}, l = {l}, a full subshell · drag the stage to turn it",{z:SEL,orb:orbLabel(orb,true),n:orb.n,l:orb.l}):
        TT("Showing {el} {orb} · n = {n}, l = {l}, m = {m} · drag the stage to turn it",{z:SEL,orb:orbLabel(orb,true),n:orb.n,l:orb.l,m:orb.m});
      var ro=D.getElementById("orbReadout"); if(ro.getAttribute("data-k")!==txt){ ro.innerHTML=txt; ro.setAttribute("data-k",txt); }
      drawRadial(false, orb);
      break;
    case "light":
      if(LMODE==="lines"){ orb=valOrb(); cloudA=1; tight=1.15;
        var wantL=Math.min(ELINES.length,Math.floor(prog*(ELINES.length+1)));
        if(!EM && Object.keys(LIT).length<wantL && frames%9===0){ var nx=nextMeasured(); if(nx>=0&&!LIT[nx]) emitMeasured(nx); } }
      else { orb=EM&&!EM.measured ? (EM.phase===0?orbOf(EM.nu,2,0,1):(EM.phase===1?"emit"+EM.nu:orbOf(2,1,0,1))) : orbOf(2,1,0,1); cloudA=1; tight=0.62;
        var want=Math.min(4,Math.floor(prog*5));
        if(!EM && want>0 && !LINES[lam(2+want,2).toFixed(2)] && frames%10===0) emit(2+want); }
      break;
    case "empty":
      orb="s"+SEL;
      var nucR=nucleusOf(SEL).R, endF=Math.max(5.5e-15,2.6*nucR*1e-15), startF=(front&&front.h&&curKey==="s"+SEL)?front.h.ext*a0*0.8:1.3e-10;
      fov=lerpLog(startF,endF,smooth(0.05,0.92,prog)); fixFov=1;
      cloudA=1-smooth(-10.45,-11.2,Math.log10(fov));
      nucA=smooth(-11.4,-12.0,Math.log10(fov));
      var e=Math.round(Math.log10(2*fov));
      if(e!==numE){ numE=e; if(numEl) numEl.innerHTML="10<sup>"+String(e).replace("-","−")+"</sup> m"; }   /* a real minus and digits, raised */
      break;
    case "nucleus": fov=Math.max(5.5e-15,2.6*nucleusOf(SEL).R*1e-15); nucA=1; if(bindReveal<1&&!CALM){ bindReveal=Math.min(1,bindReveal+dt/1800); drawBinding(); } break;
    case "proton": fov=1.5e-15; protA=1; tube=0.7; fieldA=1; vac=0.45; break;
    case "pull": fov=1.4e-15; pullA=1; fieldA=1; tube=1; vac=0.6; break;
    case "fields": case "mass": case "weak":   /* below the quarks: the vacuum field alone, behind the drawn figures */
    case "edge": fieldA=1; vac=1; tube=0; break;
    default: break;   /* the labs, the tour list, and the downloads: the sky alone, nothing else to draw */
  }
  if(CALM && active==="light"){
    if(LMODE==="lines" && !Object.keys(LIT).length){ ELINES.forEach(function(p,i){ LIT[i]=1; }); drawSpectrum(); }
    else if(LMODE!=="lines" && !Object.keys(LINES).length){ [3,4,5,6].forEach(function(n){ LINES[lam(n,2).toFixed(2)]=2; }); drawSpectrum(); }
  }
  if(orb) showCloud(orb);
  /* past the table, the table goes back to its own size (scaled 15 times it made the page thousands of
     pixels wide) and waits unseen, out of the pointer's way */
  if(active!=="table"&&ptPark===1&&PT){ put(PT.el,"transform",""); put(PT.el,"opacity","0"); put(PT.el,"pointerEvents","none"); PT.el.classList.remove("zooming"); PT.focus=null; zoomRect=null; ptPark=2; }

  /* the cloud */
  if(front && front.h){
    var hh=front.h, fv=fixFov?fov:hh.ext*a0*tight;
    /* during the zoom the cloud is exactly the size of the growing square, until it reaches its own size */
    if(active==="table" && zoomRect) fv=Math.max(fv, hh.ext*0.70*a0*(Math.min(W,H)/2)/(zoomRect/2));
    var camGL={cloud:hh,yaw:cam.yaw,pitch:cam.pitch,fov:fv,a0:a0,w:W,h:H,dpr:Math.min(DPR,1.5),alpha:cloudA,light:theme==="light",
      time:CALM?1.5:t,hue:1,pos:T.gl.pos,neg:T.gl.neg,posInk:T.gl.posInk,negInk:T.gl.negInk,
      /* the tier sets the steps and the buffer; frames average while the
         view holds still, so fewer steps a frame still give a smooth cloud.
         With reduced motion a frame is drawn only on a change, so it takes
         the full step count and no averaging */
      budget:(mqSmall.matches?300000:560000)*front.g.q.budget,steps:CALM?front.g.q.steps2:(mqSmall.matches?front.g.q.steps:0),accum:!CALM};
    /* the scene sits off the middle of the window: offset the focus so the
       nucleus projects onto the scene's center */
    var kpx=(Math.min(W,H)/2)/fv, dxm=(c[0]-W/2)/kpx, dym=-(c[1]-H/2)/kpx;
    var cy_=Math.cos(cam.yaw), sy_=Math.sin(cam.yaw), cp_=Math.cos(cam.pitch), sp_=Math.sin(cam.pitch);
    var ex=[cy_,0,-sy_], ey=[-sp_*sy_,cp_,-sp_*cy_];
    camGL.off=[-(dxm*ex[0]+dym*ey[0]), -(dxm*ex[1]+dym*ey[1]), -(dxm*ex[2]+dym*ey[2])];
    /* the cloud is the costliest thing on the page. When nothing about the view
       has changed (no scroll, no drag, no zoom) only its phase turns, slowly,
       so it is drawn every other frame; with reduced motion, only on a change */
    var ck=[fv.toPrecision(4),c[0].toFixed(1),c[1].toFixed(1),cloudA.toFixed(2),W,H,theme,curKey].join("|"),
      still=ck===cloudKey&&!scrolled&&!cam.drag&&!(active==="table"&&zoomRect), turned=Math.abs(cam.yaw-cam.dy0)+Math.abs(cam.pitch-cam.dp0)>1e-4;
    cloudKey=ck;
    /* the slow automatic turn and the phase are drawn at half rate; a scroll, a
       drag, the zoom, or a new orbital draws at once */
    if(cloudA>0.01){ if(!still||!front.drawn||(CALM?turned:!(frames&1))){ front.g.draw(camGL); front.drawn=true; front.wiped=false; cam.dy0=cam.yaw; cam.dp0=cam.pitch; } front.g.govern(dt); }
    /* nothing to show: wiped once, then left alone (a clear is a new frame for a full-screen layer) */
    else { front.drawn=false; if(!front.wiped){ front.g.clear(); front.wiped=true; } }
    if(back && !back.wiped && now-swapAt>650){ back.g.clear(); back.wiped=true; }
  }
  /* a canvas with nothing on it is still a layer to composite: hidden while unused */
  if(FIELD) put(cF,"visibility",fieldA>0.01?"visible":"hidden");
  if(front){ put(front.c,"visibility",cloudA>0.01?"visible":"hidden"); if(back) put(back.c,"visibility",now-swapAt>650?"hidden":"visible"); }
  /* the overlay: cleared and composited only while something is on it
     (sparkle, a nucleus, quarks, a flash, a photon) */
  var noGL=!front&&orb&&cloudA>0.02;
  var ovNeed=(sparkle&&cloudA>0.05)||noGL||nucA>0.01||protA>0.01||pullA>0.01||(PULL.broken&&now-flash<500)||(EM&&EM.phase>=1&&active==="light");
  /* without WebGL the cloud is thousands of dots here: while nothing has moved enough to see, the last picture stands */
  var fbK="", fbF=0, fbA=0;
  if(noGL){ fbF=(fixFov?fov:fallbackExt(orb)*a0*tight)*1.45; fbA=cloudA*(active==="table"?smooth(0.7,0.95,prog):1);
    if(!(nucA>0.01||protA>0.01||pullA>0.01||(EM&&EM.phase>=1&&active==="light"))) fbK=[keyOf(orb),Math.round(cam.yaw/0.012),Math.round(cam.pitch/0.012),fbF.toPrecision(4),c[0]|0,c[1]|0,fbA.toFixed(2),theme,W,H].join("|"); }
  if(fbK===""||fbK!==fbKey){
    if(ovNeed||ovUsed){ ctx.clearRect(0,0,W,H); }
    ovUsed=ovNeed; put(cO,"visibility",ovNeed?"visible":"hidden");
    if(noGL) drawFallbackCloud(orb, fbF, c, fbA);
  }
  fbKey=fbK;
  if(sparkle && cloudA>0.05 && front && front.h) drawSparkle(orb, (active==="table"&&zoomRect)?Math.max(front.h.ext*a0*tight, front.h.ext*0.70*a0*(Math.min(W,H)/2)/(zoomRect/2)):front.h.ext*a0*tight, c, cloudA*(active==="table"?smooth(0.7,0.95,prog):1));
  if(nucA>0.01){
    var kfm=(Math.min(W,H)/2)/fov*1e-15;
    drawNucleus(c[0],c[1],kfm,nucA,CALM?0:t);
    if(active==="empty" && kfm*nucleusOf(SEL).R<14) plateLabel(TT("the nucleus, drawn at its true size"), c[0]+16, c[1]-14, T.ink2);
  }
  var kq=kPull(), segs=[], ps=null;
  if(protA>0.01||pullA>0.01){
    drawSea(c[0],c[1],kq,Math.max(protA,pullA),t);
    ps=pullScene(t,now,c[0],c[1],kq); segs=ps.segs;
  }
  if(FIELD){
    if(fieldA>0.01){ FIELD.draw({alpha:fieldA,segs:segs,cx:c[0],cy:c[1],k:kq,t:CALM?3:t,w:0.085,tube:tube,vac:vac}); fieldWiped=false; }
    else if(!fieldWiped){ FIELD.clear(); fieldWiped=true; }
  } else if(ps){
    ctx.lineCap="round"; ctx.lineWidth=0.12*kq;
    segs.forEach(function(s){ ctx.strokeStyle=hexA(T.q[s[4]||0],0.85); ctx.beginPath(); ctx.moveTo(c[0]+s[0]*kq,c[1]-s[1]*kq); ctx.lineTo(c[0]+s[2]*kq,c[1]-s[3]*kq); ctx.stroke(); });
  }
  if(ps){ drawQuarkDiscs(ps.discs,kq,Math.max(protA,pullA)); if(pullA>0.5) ps.labels.forEach(function(l){ plateLabel(l[0],l[1],l[2]); }); }
  /* the snap: a flash of pair creation where the string broke */
  if(PULL.broken && now-flash<500 && !CALM){ var B=PULL.broken, fx=c[0]+(B.at[0]-B.dir[0]*0.34)*kq, fy=c[1]-(B.at[1]-B.dir[1]*0.34)*kq, u=(now-flash)/500;
    ctx.globalAlpha=1-u; ctx.strokeStyle=T.acc; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(fx,fy,8+u*90,0,6.2832); ctx.stroke(); ctx.globalAlpha=1; }
  /* the photon, flying from the atom into the spectrograph on the page */
  if(EM && EM.phase>=1 && active==="light" && SX.X){
    var u2=EM.phase===1?0:Math.min(1,(now-EM.t1)/900), tx=SX.X(EM.lam), ty=SX.y, x=c[0]+(tx-c[0])*u2, y=c[1]+(ty-c[1])*u2;
    var col=wl2rgb(EM.lam)||T.ink; if(theme==="light") col=T.ink;
    if(EM.phase===2){
      ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath();
      var ang=Math.atan2(ty-c[1],tx-c[0]), ca=Math.cos(ang), sa=Math.sin(ang);
      for(var s2=-90;s2<=0;s2+=3){ var env=Math.exp(-Math.pow((s2+45)/26,2)), off=Math.sin(s2*0.42+now*0.02)*12*env;
        var px=x+ca*s2-sa*off, py=y+sa*s2+ca*off; if(s2===-90) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
      ctx.stroke();
    } else { plateLabel(TT("two states at once: the cloud sloshes"), c[0]+radius()*0.55, c[1]+radius()*0.8, T.ink2); }
  }
  if(active==="pull"||active==="proton"){ if(frames%3===0) pullReadout(); }
}

/* "Show me": what a mission step asks for, done for you */
function missionGo(a){
  if(a.lab){ goLabs(); withLabs(function(){ if(LABS) LABS.act(a); }); return; }
  if(a.pick){ var z=a.pick; if(z!==SEL) setElement(z); if(PT){ PT.select(z); readout(z); }
    if(active!=="table") window.scrollTo({top:0,behavior:CALM?"auto":"smooth"}); if(MS) MS.signal("pick:"+z); }
  if(a.lens) { if(active!=="table") window.scrollTo({top:0,behavior:CALM?"auto":"smooth"}); setLens(a.lens, a.filter||""); }
  if(a.card){ var zc=a.card; if(a.tab) PTable.detailTab(a.tab); if(zc!==SEL) setElement(zc); if(PT) PT.select(zc); window.scrollTo({top:0,behavior:CALM?"auto":"smooth"}); setTimeout(function(){ openSheet(zc); }, CALM?0:500); }
  if(a.depth){ var sec=D.getElementById(a.depth); if(sec){ var y=sec.getBoundingClientRect().top+window.scrollY+(sec.classList.contains("pin")?H*0.2:0); window.scrollTo({top:y,behavior:CALM?"auto":"smooth"}); } }
  if(a.sim){ goLabs("bench"); withLabs(function(){ var SIMS=LABS&&LABS.sims();
    if(SIMS){ SIMS.show(a.sim); if(a.react){ var HOST=D.getElementById("labsHost"), rb=HOST.querySelector('[data-r="'+a.react+'"]'); if(rb) rb.click();
      var T=HOST.querySelector('[data-i="T"]'); if(T&&a.hot&&+T.value<440){ T.value=440; T.dispatchEvent(new Event("input")); }   /* about 12.6 keV */
      var fb=HOST.querySelector('[data-i="fire"]'); if(fb&&!fb.closest("[hidden]")) fb.click(); } } }); }
}

/* the download that fits this computer goes first and gets the accent */
function pickDownload(){
  var ua=navigator.userAgent||"", pf=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"", os="";
  if(/iPhone|iPad|Android/i.test(ua)||(/Mac/i.test(pf)&&navigator.maxTouchPoints>1)) os="web";   /* phones and tablets: the browser version */
  else if(/Win/i.test(pf)||/Windows/i.test(ua)) os="win";
  else if(/Mac/i.test(pf)&&!(navigator.maxTouchPoints>1)) os="mac";          /* an iPad also says Mac */
  else if(/Linux|X11/i.test(pf+" "+ua)&&!/Android/i.test(ua)) os="linux";
  if(!os) return;
  var me=D.querySelector('.dl [data-os="'+os+'"]'); if(!me) return;
  [].forEach.call(D.querySelectorAll(".dl [data-os]"),function(b){ b.classList.toggle("btn-primary",b===me); });
  me.parentNode.insertBefore(me,me.parentNode.firstChild);
}

/* the picture-quality control under the downloads: Auto reads the tier
   from the graphics card's name; a choice is kept on this device and
   applied to the clouds, the sky, and the field */
function initQuality(){
  var sel=D.getElementById("siteQual"), note=D.getElementById("siteQualNote"); if(!sel) return;
  var saved=null; try{ saved=localStorage.getItem("atom.site.quality"); }catch(e){}
  if(saved&&/^(low|medium|high)$/.test(saved)) sel.value=saved;
  function apply(){
    var v=sel.value, t=v;
    if(GA) t=GA.setTier(v); if(GB) GB.setTier(v); if(WORLD&&WORLD.setTier) WORLD.setTier(v);
    try{ if(v==="auto") localStorage.removeItem("atom.site.quality"); else localStorage.setItem("atom.site.quality",v); }catch(e){}
    var card=String(GA&&GA.info||"").replace(/^ANGLE \((.*)\)$/,"$1"), parts=card.split(",").map(function(x){ return x.trim(); });
    var gpu=parts.length>=2?parts[1].replace(/^.*?:\s*/,""):parts[0]; if(/swiftshader|llvmpipe/i.test(card)) gpu=TT("a software renderer"); gpu=gpu.replace(/\s*\(.*$/,"").slice(0,48);
    var tn={low:TT("low",{}),medium:TT("medium",{}),high:TT("high",{})}[t]||t;
    note.textContent=GA?(v==="auto"?(gpu?TT("Auto chose {t} for {gpu}.",{t:tn,gpu:gpu}):TT("Auto chose {t}.",{t:tn})):(gpu?TT("Set to {t} for {gpu}.",{t:tn,gpu:gpu}):TT("Set to {t}.",{t:tn}))):TT("WebGL is off here, so this has no effect.");
    note.title=GA&&GA.info?GA.info:"";
  }
  sel.addEventListener("change",apply); apply();
}
/* ------------------------------------------------------------------ boot */
function boot(){
  pickDownload();
  W=window.innerWidth; H=viewH();
  var q=/[?&]el=([A-Za-z]{1,3})/.exec(location.search), z0=26;
  if(q){ for(var i=0;i<118;i++) if(ELEMENTS[i][1].toLowerCase()===q[1].toLowerCase()) z0=i+1; }
  SEL=z0; EL=ELEMENTS[z0-1];
  PT=PTable.create({host:stage, slot:slot, selected:z0, calm:CALM, small:mqSmall.matches, catColor:catColor,
    theme:function(){ return {light:theme==="light",pos:T.gl.pos,neg:T.gl.neg,posInk:T.gl.posInk,negInk:T.gl.negInk}; },
    onHover:function(z){ readout(z); if(z!==SEL) Sound.tick(z); },
    onPick:function(z, kb){ if(z!==SEL) setElement(z); if(MS) MS.signal("pick:"+z); readout(z); openSheet(z); if(kb) setTimeout(function(){ D.getElementById("fallIn").focus(); }, 30); }});
  /* ?el= opens that element's card, unless the address goes elsewhere or the reader is further down */
  if(q&&!location.hash) setTimeout(function(){ if(window.scrollY<8&&sheet.hidden) openSheet(z0); }, 350);
  /* focus landing on the first screen while it is zoomed away (Shift+Tab from the labs) would be invisible:
     the table is only legible at the top of the page, so the page goes there */
  ptsec.addEventListener("focusin",function(){ if(!CALM&&!mqSmall.matches&&window.scrollY>4&&(active!=="table"||prog>0.02)) window.scrollTo({top:0}); });
  if(mqSmall.addEventListener) mqSmall.addEventListener("change",function(){ if(!sheet.hidden) sheetModal(true); });
  var st=D.createElement("p"); st.className="pt-status"; st.id="ptStatus"; st.setAttribute("aria-hidden","true"); slot.appendChild(st);
  setElement(z0,true); readout(z0);
  resize();
  window.addEventListener("resize",resize);
  if(D.fonts&&D.fonts.ready) D.fonts.ready.then(fitFront);
  if(mqSmall.addEventListener) mqSmall.addEventListener("change",resize);
  window.addEventListener("scroll",function(){ if(active==="light"&&frames%2===0) drawSpectrum(); },{passive:true});
  setTheme(theme);
  requestAnimationFrame(function(){
    try{ GA=AtomGL.create(cA); GB=AtomGL.create(cB); }catch(e){ GA=GB=null; }
    if(GA && AtomGL.selfCheck(QM.YlmReal)>1e-9) GA=GB=null;
    FIELD=makeField(cF);
    WORLD=cW?AtomWorld.create(cW):null;
    if(WORLD){ WORLD.setLight(WLIGHT.lines, WLIGHT.rgb); WORLD.birth(ORIGIN[SEL-1], performance.now()+400); }
    else root.classList.add("noworld");
    if(GA){ front={g:GA,c:cA}; if(GB){ back={g:GB,c:cB}; cB.style.opacity="0"; } }
    else D.querySelector(".scene").classList.add("nogl");
    if(front){ showCloud(valOrb()); warmShells(SEL); }
    initQuality();
    requestAnimationFrame(frame);
  });
  if(CALM){ bindReveal=1; }
  drawBinding(true);
  /* lenses */
  [].forEach.call(D.querySelectorAll("button[data-lens]"),function(b){ b.addEventListener("click",function(){ setLens(b.getAttribute("data-lens"),""); }); });
  D.getElementById("lensLegend").addEventListener("click",function(e){ var b=e.target.closest("[data-filter]"); if(!b) return;
    var f=b.getAttribute("data-filter"); setLens(PT.lens, PT.filter===f?"":f); });
  setLens("shapes","");
  /* the labs: build, predict, calculate, the workbench, hear, and your progress */
  var lh=D.getElementById("labsHost");
  var simTheme=function(){ return {light:theme==="light", plate:T.plate, ink:T.ink, ink2:T.ink2, ink3:T.ink3, acc:T.acc, sub:T.sub,
        pF:T.pF, nF:T.nF, pos:T.gl.pos, neg:T.gl.neg, posInk:T.gl.posInk, negInk:T.gl.negInk}; };
  var toTable=function(z, card){ if(z!==SEL) setElement(z); if(PT) PT.select(z); if(MS) MS.signal("pick:"+z); readout(z);
      if(card){ window.scrollTo({top:0,behavior:CALM?"auto":"smooth"}); setTimeout(function(){ openSheet(z); }, CALM?0:600); } };
  var fi=D.getElementById("ptFind"), tb=D.getElementById("todayBtn");
  labsBoot=function(){
    labsOpt={calm:CALM, theme:simTheme, simTheme:simTheme, catColor:catColor,
      element:function(){ return SEL; },
      onEvent:function(e){ if(MS) MS.signal(e); },
      select:function(z){ toTable(z,false); },
      card:function(z){ toTable(z,true); },
      fall:function(z){ toTable(z,false); var c=D.getElementById("cloud"); window.scrollTo({top:c.getBoundingClientRect().top+window.scrollY, behavior:CALM?"auto":"smooth"}); }};
    if(lh) LABS=AtomLabs.mount(lh,labsOpt);
    var st=D.getElementById("labsStatus"); if(st) st.remove();
    /* find an element, today's element, and the "Yours" lens kept current */
    if(fi) AtomLabs.search(fi,function(z){ toTable(z,false); openSheet(z); });
    AtomLabs.progress.on(function(){ today(); if(PT&&PT.lens==="yours") PT.setLens("yours",""); });
    if(tb) tb.hidden=false;
    today();
    if(PT&&PT.lens==="yours") PT.setLens("yours","");
  };
  if(lh){
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ labsVisible=e.isIntersecting; }); },{rootMargin:"100px"}).observe(lh);
      /* fetch the labs a screen and a half before they come into view */
      var near=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ withLabs(); near.disconnect(); } }); },{rootMargin:"800px 0px"}); near.observe(lh);   /* about a screen away: at 1500px a desktop window had them at boot */
    } else { labsVisible=true; withLabs(); }
  }
  if(tb){ tb.hidden=true; tb.addEventListener("click",function(){ goLabs("you"); }); }
  if(fi) fi.addEventListener("focus",function(){ withLabs(); },{once:true});
  [].forEach.call(D.querySelectorAll('a[href="#labs"],[data-golabs]'),function(a){ a.addEventListener("click",function(){ withLabs(); }); });
  /* a link into the labs, or the "Yours" lens, needs them at once; otherwise
     they arrive in the background once the first screen has settled */
  if(/^#(build|challenge|lab|math)=/.test(location.hash)) withLabs();
  else if(anchorEl()) withLabs(anchorFix);
  else if(window.requestIdleCallback) requestIdleCallback(function(){ withLabs(); },{timeout:12000}); else setTimeout(function(){ withLabs(); },6000);
  /* the language menu */
  AtomI18N.mountMenu(D.getElementById("langHost"), "langPick");
  /* the top bar holds what fits. Its breakpoints were measured in English; a language with longer
     words gets, at the same width, the compact forms a narrower window would: first without the
     Get button, then with the search field folded to its icon, then without the section links
     (they are all one scroll away), then with the two switches on two lines each, and last without
     the wordmark (the title is on the page). The language menu must never be the thing that falls
     off the edge. */
  var barEl=D.querySelector(".bar");
  function fitBar(){ if(!barEl) return; barEl.removeAttribute("data-fit");
    for(var k=1;k<=5&&barEl.scrollWidth>barEl.clientWidth+1;k++) barEl.setAttribute("data-fit",k); }
  fitBar(); window.addEventListener("resize",fitBar);
  if(D.fonts&&D.fonts.ready) D.fonts.ready.then(fitBar);
  /* a heading whose longest word is wider than its column (Russian on a 360 px phone) widened the page:
     it gets the column's width at the size where that word fits, again whenever its words change */
  var heads=[].slice.call(D.querySelectorAll("section h2[id^='t-']")), headRaf=0;
  function fitHeads(){ headRaf=0;
    heads.forEach(function(h){ h.style.maxWidth=""; h.style.fontSize=""; });
    heads.map(function(h){ var p=h.parentNode, cs=getComputedStyle(p), hs=getComputedStyle(h);
      return [h, p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-parseFloat(hs.marginLeft)-parseFloat(hs.marginRight)]; })
    .filter(function(a){ return a[0].offsetWidth&&a[0].scrollWidth>a[1]+1; }).forEach(function(a){ var h=a[0], w=a[1];
      h.style.maxWidth=w+"px";
      for(var k=0;k<8&&h.scrollWidth>w+1;k++)
        h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*Math.min(.96,w/h.scrollWidth)*10)/10+"px"; }); }
  function fitHeadsSoon(){ if(!headRaf) headRaf=requestAnimationFrame(fitHeads); }
  fitHeads(); window.addEventListener("resize",fitHeadsSoon);
  if(D.fonts&&D.fonts.ready) D.fonts.ready.then(fitHeads);
  if(window.MutationObserver){ var headMo=new MutationObserver(fitHeadsSoon);
    heads.forEach(function(h){ headMo.observe(h,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden"]}); }); }
  /* missions */
  var md=D.getElementById("missions");
  /* a saved mission that no longer fits must not take the links below down with it */
  try{ if(md) MS=Missions.create({host:md, go:missionGo, onStart:function(){ if(LABS) LABS.resync(); },
    toggles:[D.getElementById("msBarBtn"),D.getElementById("msFootBtn")].filter(Boolean)}); }catch(e){ MS=null; if(window.console) console.error(e); }
  /* a shared atom, challenge, or lab link opens in the labs; one the labs cannot read opens nothing */
  function shared(){ if(!/^#(build|challenge|lab|math)=/.test(location.hash)) return;
    withLabs(function(){ var sp=null; try{ sp=LABS&&AtomLabs.fromHash(location.hash); }catch(e){} if(!sp) return;
      goLabs(); try{ LABS.open(sp); }catch(e2){ if(window.console) console.error(e2); } }); }
  window.addEventListener("hashchange",shared); setTimeout(shared,300);
  /* the language asked for could not be loaded: said where it can be seen, not only in the closed menu */
  if(AtomI18N.failed){ var lf=AtomI18N.failed, ln=D.createElement("div"), lt=D.createElement("span"), lb=D.createElement("button");
    ln.className="update-note lang-fail"; ln.setAttribute("role","status");
    lt.textContent=TT("{language} could not be loaded here, so this page is in English.",{language:(AtomI18N.LANGS[lf]||{}).name||lf});
    lb.type="button"; lb.className="btn btn-small"; lb.textContent=TT("Close",{}); lb.addEventListener("click",function(){ ln.remove(); });
    ln.appendChild(lt); ln.appendChild(lb); D.body.appendChild(ln); }
  wireChrome();
}
/* A scene address on a first visit: the labs mount on the way down and make the page taller above the
   target, so the scroll stops short. Once they are in and the scroll has settled, the target is put
   where the address said, unless the reader has taken over. */
var userMoved=false;
["wheel","touchstart","keydown","mousedown"].forEach(function(k){ window.addEventListener(k,function(){ userMoved=true; },{passive:true,capture:true,once:true}); });
function anchorEl(){ var id=location.hash.slice(1); return /^[A-Za-z][\w-]*$/.test(id)?D.getElementById(id):null; }
function anchorFix(){ var n=0;
  (function chk(){ var y=window.scrollY; setTimeout(function(){ var el=anchorEl(); if(userMoved||!el||n++>60) return;
    if(window.scrollY!==y){ chk(); return; }   /* still gliding */
    var top=el.getBoundingClientRect().top, pad=parseFloat(getComputedStyle(root).scrollPaddingTop)||72;
    if(Math.abs(top-pad)>6&&window.scrollY+window.innerHeight<root.scrollHeight-2){ window.scrollTo({top:window.scrollY+top-pad}); chk(); } }, 180); })();
}
/* the Pause motion switch and the buttons that turn the cloud */
function wireChrome(){
  var mb=D.getElementById("motionBtn");
  if(mb){ mb.setAttribute("aria-pressed",CALM?"true":"false"); mb.addEventListener("click",function(){ setCalm(!CALM); }); }
  /* a fifth of a radian a press, the molecule's arrow-key step */
  [].forEach.call(D.querySelectorAll("[data-turn]"),function(b){ b.addEventListener("click",function(){ var k=b.getAttribute("data-turn");
    if(k==="left") cam.ty-=0.2; else if(k==="right") cam.ty+=0.2; else cam.tp=Math.max(-1.4,Math.min(1.4,cam.tp+(k==="up"?0.2:-0.2)));
    if(active!=="cloud"&&active!=="light"&&active!=="empty"){ var c=D.getElementById("cloud"); window.scrollTo({top:c.offsetTop+H*0.1, behavior:CALM?"auto":"smooth"}); } }); });
}
AtomI18N.ready.then(boot);   /* the language pack, if one is chosen, arrives first */
/* the scenes below the quarks draw themselves from their own file, fetched when the reader is about a
   screen and a half away (or at once, when the address points at one of them) */
(function(){ var first=D.getElementById("fields"), last=D.getElementById("deepLadder"), fig=D.getElementById("scaleFig"), done=false; if(!first) return;
  function go(){ if(done) return; done=true; var s=D.createElement("script"); s.src="assets/deep.js"; D.head.appendChild(s); }
  if(/^#(empty|nucleus|proton|pull|fields|mass|weak|edge)$/.test(location.hash)||!window.IntersectionObserver){ go(); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ go(); io.disconnect(); } }); },{rootMargin:"1400px 0px"});
  io.observe(first); if(last) io.observe(last); if(fig) io.observe(fig.parentNode);   /* "the empty atom, to scale" is drawn from the same file */
})();
/* 2.4: Up and coming, at the bottom of "What nobody knows yet": the labs' own list (AtomLabs.upnext), drawn here once the
   labs have arrived, open on its first group so the page stays short, which by this far down the page they almost always have. Until then the box says where else to find it. */
(function(){ var h=D.getElementById("upHost"), done=false; if(!h) return;
  function go(){ if(done) return; done=true; withLabs(function(){ if(window.AtomLabs&&AtomLabs.upnext) AtomLabs.upnext(h,{h:4,g:"nu"}); }); }
  if(/^#(edge|edgeUp)$/.test(location.hash)||!window.IntersectionObserver){ go(); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ go(); io.disconnect(); } }); },{rootMargin:"1200px 0px"});
  io.observe(h);
})();
/* the site keeps itself for offline use (a classroom cart, a plane); the
   worker is registered after the first screen is up so it never competes
   with it, and only where it can run (https, or a local test server). It
   is told which language files this reader uses, so those are kept too. A
   new release waits until the reader says so: swapping the files under an
   open page (an exit check half done) is how a page breaks. */
if("serviceWorker" in navigator && /^(https:|http:)$/.test(location.protocol)){
  window.addEventListener("load",function(){ setTimeout(function(){ try{
    var SW=navigator.serviceWorker, had=!!SW.controller, turned=false;
    var tell=function(w){ try{ var f=AtomI18N.packFiles(); if(w&&f.length) w.postMessage({atom:"packs",urls:f}); }catch(e){} };
    SW.register("sw.js").then(function(reg){
      tell(reg.active||SW.controller); SW.ready.then(function(r){ tell(r.active); });
      var offer=function(w){ if(!w||!had) return; var n=D.getElementById("updateNote"); if(n) return;
        n=D.createElement("div"); n.id="updateNote"; n.className="update-note"; n.setAttribute("role","status");
        var t=D.createElement("span"); t.textContent=TT("A new version of Atom is ready."); var bt=D.createElement("button"); bt.type="button"; bt.className="btn btn-small"; bt.textContent=TT("Reload");
        bt.addEventListener("click",function(){ bt.disabled=true; try{ w.postMessage("atom:update"); }catch(e){ location.reload(); } });
        n.appendChild(t); n.appendChild(bt); D.body.appendChild(n); };
      if(reg.waiting) offer(reg.waiting);
      reg.addEventListener("updatefound",function(){ var w=reg.installing; if(!w) return; w.addEventListener("statechange",function(){ if(w.state==="installed") offer(w); }); });
    }).catch(function(){});
    SW.addEventListener("controllerchange",function(){ if(had&&!turned){ turned=true; location.reload(); } });
  }catch(e){} }, 2500); });
}
})();
