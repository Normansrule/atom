/* ATOM-DERIVE BEGIN */
/* Derivations: an equation built up one line at a time, each line with its reason. The lines are
   written in TeX in derivations/*.json and arrive here as MathML (scripts/build-derivations.mjs),
   so nothing on the page typesets math. A symbol that is followed keeps one color, and travels from
   the line above to its place in the new line. The website keeps this block in a file of its own
   (assets/atom-derive.js), fetched when a reader opens a derivation. */
window.AtomDerive=(function(){
  "use strict";
  var LIST=[], D=window.document;
/* ATOM-DERIVATIONS BEGIN */
LIST.push({
  id:"balmer", check:"balmer", sources:["bohr1913","nistAsd","codata2022"],
  title:TT("The Balmer lines"), question:TT("Why does glowing hydrogen give off only certain colors?"),
  limit:TT("This derivation treats the electron as a simple charge circling a heavy nucleus. It leaves out the electron's spin, relativity, and the Lamb shift, so its wavelengths differ from the measured ones by a few thousandths of a nanometer."),
  symbols:{Eg:{m:"<math><mrow><msub><mi>E</mi><mi>γ</mi></msub></mrow></math>", name:TT("energy of the photon"), c:"bench"},
    lam:{m:"<math><mrow><mi>λ</mi></mrow></math>", name:TT("wavelength of the light"), c:"math"},
    RH:{m:"<math><mrow><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow></math>", name:TT("Rydberg constant for hydrogen"), c:"hear"},
    n2:{m:"<math><mrow><msub><mi>n</mi><mn>2</mn></msub></mrow></math>", name:TT("number of the level the electron leaves"), c:"p"},
    n1:{m:"<math><mrow><msub><mi>n</mi><mn>1</mn></msub></mrow></math>", name:TT("number of the level it falls to"), c:"e"}},
  lines:[{m:"<math display=\"block\"><mrow><msub><mi>E</mi><mi>n</mi></msub><mo>=</mo><mo form=\"prefix\">−</mo><mfrac><mrow><mi>h</mi><mi>c</mi><mspace width=\"0.167em\"></mspace><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow></mrow><msup><mi>n</mi><mn>2</mn></msup></mfrac></mrow></math>",
    why:TT("Start from Bohr's result. The electron in a hydrogen atom can have only these energies, one for each whole number n. The minus sign means the electron is held by the nucleus. Here h is Planck's constant and c is the speed of light.")},
    {m:"<math display=\"block\"><mrow><mrow class=\"dk\" data-k=\"Eg\"><msub><mi>E</mi><mi>γ</mi></msub></mrow><mo>=</mo><msub><mi>E</mi><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow></msub><mo>−</mo><msub><mi>E</mi><mrow class=\"dk\" data-k=\"n1\"><msub><mi>n</mi><mn>1</mn></msub></mrow></msub></mrow></math>",
    why:TT("Energy is conserved. When the electron falls from level n₂ to a lower level n₁, a photon carries the difference away.")},
    {m:"<math display=\"block\"><mrow><mfrac><mrow><mi>h</mi><mi>c</mi></mrow><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow></mfrac><mo>=</mo><msub><mi>E</mi><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow></msub><mo>−</mo><msub><mi>E</mi><mrow class=\"dk\" data-k=\"n1\"><msub><mi>n</mi><mn>1</mn></msub></mrow></msub></mrow></math>",
    why:TT("A photon's energy is Planck's constant times the speed of light, divided by its wavelength. So a bigger fall means a shorter wavelength.")},
    {m:"<math display=\"block\"><mrow><mfrac><mrow><mi>h</mi><mi>c</mi></mrow><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow></mfrac><mo>=</mo><mo form=\"prefix\">−</mo><mfrac><mrow><mi>h</mi><mi>c</mi><mspace width=\"0.167em\"></mspace><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow></mrow><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup></mfrac><mo>+</mo><mfrac><mrow><mi>h</mi><mi>c</mi><mspace width=\"0.167em\"></mspace><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow></mrow><msup><mrow class=\"dk\" data-k=\"n1\"><msub><mi>n</mi><mn>1</mn></msub></mrow><mn>2</mn></msup></mfrac></mrow></math>",
    why:TT("Put line 1 in for both levels. Taking away a negative energy is the same as adding it, so the second term turns positive.")},
    {m:"<math display=\"block\"><mrow><mfrac><mrow><mi>h</mi><mi>c</mi></mrow><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow></mfrac><mo>=</mo><mi>h</mi><mi>c</mi><mspace width=\"0.167em\"></mspace><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow><mrow><mo fence=\"true\">(</mo><mfrac><mn>1</mn><msup><mrow class=\"dk\" data-k=\"n1\"><msub><mi>n</mi><mn>1</mn></msub></mrow><mn>2</mn></msup></mfrac><mo>−</mo><mfrac><mn>1</mn><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup></mfrac><mo fence=\"true\">)</mo></mrow></mrow></math>",
    why:TT("Both terms contain the same three constants, so take them outside the brackets. The lower level now comes first, which keeps the bracket positive.")},
    {m:"<math display=\"block\"><mrow><mfrac><mn>1</mn><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow></mfrac><mo>=</mo><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow><mrow><mo fence=\"true\">(</mo><mfrac><mn>1</mn><msup><mrow class=\"dk\" data-k=\"n1\"><msub><mi>n</mi><mn>1</mn></msub></mrow><mn>2</mn></msup></mfrac><mo>−</mo><mfrac><mn>1</mn><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup></mfrac><mo fence=\"true\">)</mo></mrow></mrow></math>",
    why:TT("Divide both sides by hc. Planck's constant and the speed of light cancel, and what is left is the Rydberg formula.")},
    {m:"<math display=\"block\"><mrow><mfrac><mn>1</mn><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow></mfrac><mo>=</mo><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow><mrow><mo fence=\"true\">(</mo><mfrac><mn>1</mn><mn>4</mn></mfrac><mo>−</mo><mfrac><mn>1</mn><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup></mfrac><mo fence=\"true\">)</mo></mrow></mrow></math>",
    why:TT("Choose n₁ = 2, so its square is 4. Falls that end on level 2 make the Balmer lines. The first four, from n₂ = 3, 4, 5, and 6, are the ones an eye can see.")},
    {m:"<math display=\"block\"><mrow><mrow class=\"dk\" data-k=\"lam\"><mi>λ</mi></mrow><mo>=</mo><mfrac><mn>1</mn><mrow class=\"dk\" data-k=\"RH\"><msub><mi>R</mi><mi mathvariant=\"normal\">H</mi></msub></mrow></mfrac><mspace width=\"0.167em\"></mspace><mfrac><mrow><mn>4</mn><mspace width=\"0.167em\"></mspace><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup></mrow><mrow><msup><mrow class=\"dk\" data-k=\"n2\"><msub><mi>n</mi><mn>2</mn></msub></mrow><mn>2</mn></msup><mo>−</mo><mn>4</mn></mrow></mfrac></mrow></math>",
    why:TT("Put the bracket over one denominator, then turn both sides over. Put a whole number in for n₂ and a wavelength comes out.")}]});
/* ATOM-DERIVATIONS END */

  /* ---- the player: which line is showing, and whether the next one is on its way. It knows
     nothing of the page: o.set and o.clear are the clock, o.delay(i) is how long line i stays,
     and o.onChange hears of every move ({i, from, playing}). */
  function player(n,o){
    var P={i:0, playing:false}, job=null;
    function stop(){ if(job!==null){ o.clear(job); job=null; } P.playing=false; }
    function tell(from){ o.onChange({i:P.i, from:from, playing:P.playing}); }
    function arm(){ job=o.set(function(){ var from=P.i; job=null; P.i++; if(P.i>=n-1) P.playing=false; else arm(); tell(from); },o.delay(P.i)); }
    P.go=function(i){ var from=P.i, was=P.playing; stop(); P.i=Math.max(0,Math.min(n-1,Math.round(+i)||0)); if(P.i!==from||was) tell(from); };
    P.next=function(){ P.go(P.i+1); };
    P.back=function(){ P.go(P.i-1); };
    P.toggle=function(){ var from=P.i; if(P.playing){ stop(); tell(from); return; } if(n<2) return; if(P.i>=n-1) P.i=0; P.playing=true; arm(); tell(from); };
    P.stop=function(){ if(P.playing){ stop(); tell(P.i); } };
    return P;
  }

  /* ---- live checks: the last line of a derivation, worked out from the constants, beside what the
     rest of Atom calculates by its own code and what was measured */
  /* NIST ASD, H I, wavelengths in a vacuum in nm (Kramida et al., 2024) */
  var BALMER=[["Hα",3,656.4632],["Hβ",4,486.2691],["Hγ",5,434.1691],["Hδ",6,410.28991]];
  var CHECKS={
    /* λ = (1/R_H) · 4n²/(n²−4), with R_H the Rydberg constant slowed by the nucleus's own motion */
    balmer:function(env){
      var C=env.constants, RH=C.Rinf/(1+C.me/C.mp), worst=0, ok=true;
      var rows=BALMER.map(function(b){ var n=b[1], mine=1e9/RH*(4*n*n)/(n*n-4), app=env.line(n,2);
        worst=Math.max(worst,Math.abs(mine-b[2])); if(!(Math.abs(mine-app)<0.001)||!(Math.abs(mine-b[2])<0.01)) ok=false;
        return {name:b[0], from:n, derived:mine, app:app, measured:b[2]}; });
      return {ok:ok, rows:rows, worst:worst}; }
  };
  var SOURCES={
    bohr1913:TT("Bohr, N. (1913). On the constitution of atoms and molecules. <i>Philosophical Magazine, 26</i>(151), 1–25. https://doi.org/10.1080/14786441308634955"),
    nistAsd:TT("Kramida, A., Ralchenko, Yu., Reader, J., &amp; NIST ASD Team. (2024). <i>NIST Atomic Spectra Database</i> (Version 5.12) [Data set]. National Institute of Standards and Technology. https://doi.org/10.18434/T4W30F"),
    codata2022:TT("Mohr, P. J., Newell, D. B., Taylor, B. N., &amp; Tiesinga, E. (2025). CODATA recommended values of the fundamental physical constants: 2022. <i>Reviews of Modern Physics, 97</i>(2), 025002. https://doi.org/10.1103/RevModPhys.97.025002")
  };
  function find(id){ for(var i=0;i<LIST.length;i++) if(LIST[i].id===id) return LIST[i]; return null; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }
  /* how long a line stays while playing: long enough to read its reason. Counted in letters, so a
     language written without spaces gets its time too */
  function readMs(s){ return Math.max(4000,Math.min(16000,1500+String(s).length*55)); }

  function checkHTML(d,env){
    var c=CHECKS[d.check](env), f=function(v){ return env.nf(v,3); };
    return "<div class=\"dv-tw\" tabindex=\"0\" role=\"region\" aria-label=\""+esc(TT("Live check"))+"\"><table><thead><tr><th scope=\"col\">"+TT("Line")+"</th><th scope=\"col\">"+TT("This derivation")+"</th><th scope=\"col\">"+TT("The Calculate lab")+"</th><th scope=\"col\">"+TT("Measured")+"</th></tr></thead><tbody>"+
      c.rows.map(function(r){ return "<tr><th scope=\"row\"><i class=\"dv-sw\" style=\"background:"+esc(env.color(r.derived)||"transparent")+"\"></i>"+r.name+" <span>"+r.from+" → 2</span></th><td>"+f(r.derived)+"</td><td>"+f(r.app)+"</td><td>"+f(r.measured)+"</td></tr>"; }).join("")+"</tbody></table></div>"+
      "<p class=\""+(c.ok?"dv-ok":"dv-bad")+"\">"+(c.ok?TT("The derivation and the measurements never differ by more than {d} nanometers.",{d:env.nf(Math.ceil(c.worst*1000)/1000,3)}):TT("This check failed: the numbers do not agree. Please report it."))+"</p>"+
      "<p class=\"dv-fine\">"+TT("Wavelengths in a vacuum, in nanometers, calculated as this opened. Measured values come from the National Institute of Standards and Technology (NIST).")+"</p>";
  }
  function sourcesHTML(d){ return "<ul>"+d.sources.map(function(s){ return "<li>"+SOURCES[s]+"</li>"; }).join("")+"</ul>"; }
  /* on paper: every line, every reason, the check, the limit and the sources */
  function printHTML(d,env){
    return "<div class=\"dv-paper\"><h1>"+esc(d.title)+"</h1><p>"+esc(d.question)+"</p><ol>"+d.lines.map(function(l){ return "<li><div dir=\"ltr\">"+l.m+"</div><p>"+esc(l.why)+"</p></li>"; }).join("")+"</ol>"+
      "<h2>"+TT("What the letters mean")+"</h2><ul>"+Object.keys(d.symbols).map(function(k){ return "<li>"+d.symbols[k].m+" "+esc(d.symbols[k].name)+"</li>"; }).join("")+"</ul>"+
      "<h2>"+TT("Live check")+"</h2>"+checkHTML(d,env)+"<h2>"+TT("What this leaves out")+"</h2><p>"+esc(d.limit)+"</p><h2>"+TT("Sources")+"</h2>"+sourcesHTML(d)+"</div>";
  }

  /* env: esc-free helpers from the labs. nf(v,digits), line(upper,lower) in nm, color(nm), constants,
     calm(), print(html), copy(line), moved(line) */
  function mount(host,id,line,env){
    var d=find(id)||LIST[0], n=d.lines.length, anims=[];
    host.innerHTML="<section class=\"dv\" aria-label=\""+esc(d.title)+"\"><div class=\"dv-head\"><h3>"+esc(d.title)+"</h3><p>"+esc(d.question)+"</p></div>"+
      "<div class=\"dv-board\" tabindex=\"0\" role=\"group\" dir=\"ltr\" aria-label=\""+esc(TT("The equations. Press Space to play, the arrow keys to step, Home and End for the first and last line."))+"\"><ol>"+
        d.lines.map(function(l,i){ return "<li data-i=\""+i+"\"><span class=\"dv-n\" aria-hidden=\"true\">"+(i+1)+"</span>"+l.m+"</li>"; }).join("")+"</ol></div>"+
      "<div class=\"dv-side\"><p class=\"dv-count\"></p><p class=\"dv-why\" aria-live=\"polite\"></p>"+
        "<div class=\"dv-ctl\"><button type=\"button\" class=\"lb-btn\" data-dv=\"back\">"+TT("Back")+"</button><button type=\"button\" class=\"lb-btn go\" data-dv=\"play\"></button><button type=\"button\" class=\"lb-btn\" data-dv=\"next\">"+TT("Next")+"</button></div>"+
        "<input type=\"range\" min=\"1\" max=\""+n+"\" step=\"1\" value=\"1\" aria-label=\""+esc(TT("Line"))+"\">"+
        "<dl class=\"dv-key\">"+Object.keys(d.symbols).map(function(k){ var s=d.symbols[k]; return "<div><dt style=\"color:var(--lb-"+s.c+")\">"+s.m+"</dt><dd>"+esc(s.name)+"</dd></div>"; }).join("")+"</dl></div>"+
      "<div class=\"dv-check\"><h4>"+TT("Live check")+"</h4>"+checkHTML(d,env)+"</div>"+
      "<div class=\"dv-limit\"><h4>"+TT("What this leaves out")+"</h4><p>"+esc(d.limit)+"</p><details><summary>"+TT("Sources")+"</summary>"+sourcesHTML(d)+"</details>"+
        "<div class=\"dv-ctl\"><button type=\"button\" class=\"lb-btn sm ghost\" data-dv=\"copy\">"+TT("Copy link")+"</button><button type=\"button\" class=\"lb-btn sm ghost\" data-dv=\"print\">"+TT("Print")+"</button></div></div></section>";
    var q=function(s){ return host.querySelector(s); }, rows=[].slice.call(host.querySelectorAll(".dv-board li")), board=q(".dv-board"), range=q("input"), play=q("[data-dv=play]");
    [].forEach.call(host.querySelectorAll(".dk"),function(x){ x.style.color="var(--lb-"+d.symbols[x.getAttribute("data-k")].c+")"; });

    function marks(li){ var o={}; [].forEach.call(li.querySelectorAll(".dk"),function(x){ var k=x.getAttribute("data-k"); (o[k]=o[k]||[]).push([x,x.getBoundingClientRect()]); }); return o; }
    function spring(){ return (getComputedStyle(board).getPropertyValue("--ease-spring")||"").trim()||"ease-out"; }
    function run(el,frames,ms,ease){ if(!el.animate) return; try{ anims.push(el.animate(frames,{duration:ms,easing:ease,fill:"backwards"})); }catch(e){ anims.push(el.animate(frames,{duration:ms,easing:"ease-out",fill:"backwards"})); } }
    function draw(s){
      anims.forEach(function(a){ a.cancel(); }); anims=[];
      var step=s.i===s.from+1&&!env.calm(), was=step?marks(rows[s.from]):null;
      rows.forEach(function(r,i){ r.className=i===s.i?"now":(i<s.i?(i===s.i-1?"past last":"past"):"next"); if(i===s.i) r.setAttribute("aria-current","step"); else r.removeAttribute("aria-current"); });
      if(step){
        /* a symbol starts where it stood in the line above and springs to its new place; one that is used
           twice now starts twice from the same spot */
        run(rows[s.i],[{opacity:0},{opacity:1}],180,"ease-out");
        var now=marks(rows[s.i]);
        Object.keys(now).forEach(function(k){ if(was[k]) now[k].forEach(function(b,j){ var a=was[k][Math.min(j,was[k].length-1)][1], z=b[1]; if(!z.width||!z.height) return;
          run(b[0],[{transformOrigin:"0 0",transform:"translate("+(a.left-z.left)+"px,"+(a.top-z.top)+"px) scale("+(a.height/z.height)+")"},{transformOrigin:"0 0",transform:"none"}],520,spring()); }); });
      }
      q(".dv-count").textContent=TT("Line {i} of {n}",{i:s.i+1,n:n});
      var w=q(".dv-why"); if(w.textContent!==d.lines[s.i].why) w.textContent=d.lines[s.i].why;
      range.value=s.i+1; range.setAttribute("aria-valuetext",TT("Line {i} of {n}",{i:s.i+1,n:n}));
      play.textContent=s.playing?TT("Pause"):TT("Play"); q("[data-dv=back]").disabled=s.i===0; q("[data-dv=next]").disabled=s.i===n-1;
      if(s.i!==s.from) env.moved(s.i+1);
    }
    var P=player(n,{onChange:draw, delay:function(i){ return readMs(d.lines[i].why); }, set:function(f,ms){ return window.setTimeout(f,ms); }, clear:function(t){ window.clearTimeout(t); }});
    P.i=Math.max(0,Math.min(n-1,(line||1)-1)); draw({i:P.i,from:P.i,playing:false});
    q(".dv").addEventListener("click",function(e){ var b=e.target.closest("[data-dv]"); if(!b) return; var k=b.getAttribute("data-dv");
      if(k==="back") P.back(); else if(k==="next") P.next(); else if(k==="play") P.toggle(); else if(k==="copy") env.copy(P.i+1); else env.print(printHTML(d,env));
      /* a button that just switched itself off hands the focus on, so the keys keep working */
      if(b.disabled) board.focus({preventScroll:true}); });
    range.addEventListener("input",function(){ P.go(+range.value-1); });
    /* the keys work only from inside the player: the chamber has its own (G, M, T, Escape) */
    q(".dv").addEventListener("keydown",function(e){
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target.closest("summary,a,.dv-tw")) return;
      var k=e.key, btn=e.target.closest("button"), rtl=e.target!==board&&getComputedStyle(e.target).direction==="rtl";
      if(k===" "||k==="Spacebar"){ if(btn) return; P.toggle(); }
      else if(k==="ArrowRight"||k==="ArrowDown") (rtl&&k==="ArrowRight"?P.back:P.next)();
      else if(k==="ArrowLeft"||k==="ArrowUp") (rtl&&k==="ArrowLeft"?P.next:P.back)();
      else if(k==="Home") P.go(0); else if(k==="End") P.go(n-1); else return;
      e.preventDefault(); e.stopPropagation(); });
    return {id:d.id, stop:P.stop, go:function(l){ P.go(l-1); }, line:function(){ return P.i+1; }};
  }

  /* i18n:off */
  function selfTest(env){
    return LIST.map(function(d){ var c=CHECKS[d.check]&&CHECKS[d.check](env);
      return ["derivation: "+d.id+" agrees with the app's own calculation and with what was measured", !!c&&c.ok, c?c.rows.map(function(r){ return r.name+" "+r.derived.toFixed(4)+"/"+r.app.toFixed(4)+"/"+r.measured; }).join(" "):"no check"]; });
  }
  /* i18n:on */
  return {list:function(){ return LIST.map(function(d){ return {id:d.id, title:d.title}; }); }, has:function(id){ return !!find(id); }, player:player, mount:mount, print:function(id,env){ return printHTML(find(id),env); }, measured:{balmer:BALMER}, selfTest:selfTest};
})();
/* ATOM-DERIVE END */
