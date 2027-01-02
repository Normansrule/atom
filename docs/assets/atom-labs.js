/* ATOM-LABS BEGIN */
/* ----------------------------------------------------------------------------
   The labs: Atom you learn by doing. Shared by the website and the app.

     Build      put protons, neutrons, and electrons together by clicking,
                typing, or dragging, and see which element, isotope, and ion
                you made and what its nucleus does; or fill an element's
                orbital boxes by hand and check them against three rules.
     The math   ten steps through the element you pick, from Coulomb's law
                to quarks: the classical picture, why it fails, Bohr, waves,
                Schrödinger's orbitals, shielding, relativity, the nucleus,
                and the strong force, each worked through with that element's
                numbers, animated, with a question to try.
     Predict    a question, your answer, then the reason. Questions you miss
                come back on a widening schedule (spaced repetition). A
                teacher can make a challenge: a fixed set of questions that
                anyone can open from a link or a short code.
     Calculate  plug numbers into four real formulas: the light an atom gives
                off, radioactive decay, E = mc^2, and molar mass.
     Workbench  the fusion, chemical-bond, and battery simulations.
     Hear       an element's light played as a chord, its electrons filling
                in as a melody, and a game: name the element by ear. Sound
                plays only when you press a button.
     You        what you have explored, built, and mastered; today's element;
                badges; questions due for review; a page to print.
   Everything is kept on this device. Nothing is sent anywhere.
   ---------------------------------------------------------------------------- */
var AtomLabs=(function(){
  var D=document;
  /* ------------------------------------------------------------ helpers */
  function el(z){ return ELEMENTS[z-1]; }
  function nm(z){ return AtomI18N.elName(z); }      /* "Iron", "Hierro": the name as a title */
  function lc(z){ return AtomI18N.elWord(z); }      /* "iron", "hierro", "Eisen": the name inside a sentence */
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
  function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
  function fmt(x,d){ return AtomI18N.N(x,d); }   /* the reader's own digits and separators */
  function supNum(n){ return String(n).replace(/−/g,"-").split("").map(function(c){ var i="-0123456789+".indexOf(c); return i<0?c:"⁻⁰¹²³⁴⁵⁶⁷⁸⁹⁺".charAt(i); }).join(""); }
  function sci(x,dig){
    if(!isFinite(x)) return "—"; if(x===0) return "0";
    var s=x<0?"−":"", a=Math.abs(x), e=Math.floor(Math.log10(a));
    if(e>=-2&&e<6) return s+fmt(a, Math.max(0,Math.min(4,(dig||3)-1-e)));
    return s+fmt(a/Math.pow(10,e),(dig||3)-1)+" × 10"+supNum(e);
  }
  /* a plain number a number field can show (never "1.2 × 10⁹") */
  function plain(x){ return String(+(+x).toPrecision(4)); }
  function rng(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
  /* two backing pixels per CSS pixel at most, and no canvas over about 2.5 million pixels: a wide window at high density would otherwise
     clear and fill five megapixels a frame for no visible gain */
  function fit(c){ var r=c.getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,2), px=r.width*r.height*d*d;
    if(px>2.5e6) d=Math.max(1,d*Math.sqrt(2.5e6/px));
    var w=Math.max(1,Math.round(r.width*d)), h=Math.max(1,Math.round(r.height*d));
    if(c.width!==w||c.height!==h){ c.width=w; c.height=h; }
    var g=c.getContext("2d"); g.setTransform(d,0,0,d,0,0); return {g:g,w:r.width,h:r.height}; }
  /* a label on a small plate of the ground color, so it reads over any drawing */
  function label(g,t,x,y,th,align){
    g.textAlign=align||"center"; var m=g.measureText(t), w=m.width, a=m.actualBoundingBoxAscent||10, d=m.actualBoundingBoxDescent||3,
      x0=g.textAlign==="center"?x-w/2:(g.textAlign==="right"?x-w:x);
    g.save(); g.globalAlpha=0.86; g.fillStyle=th.plate; g.fillRect(x0-3,y-a-3,w+6,a+d+6); g.restore(); g.fillText(t,x,y);
  }
  /* visible wavelength to a display color (after Bruton's approximation) */
  function wlRGB(w){
    var r=0,g=0,b=0;
    if(w>=380&&w<440){ r=-(w-440)/60; b=1; } else if(w<490){ g=(w-440)/50; b=1; } else if(w<510){ g=1; b=-(w-510)/20; }
    else if(w<580){ r=(w-510)/70; g=1; } else if(w<645){ r=1; g=-(w-645)/65; } else if(w<=780){ r=1; }
    var f=w<420?0.3+0.7*(w-380)/40:(w>700?0.3+0.7*(780-w)/80:1);
    return "rgb("+[r,g,b].map(function(v){ return Math.round(255*Math.pow(Math.max(0,v)*f,0.8)); }).join(",")+")";
  }
  var VIS0=380, VIS1=750;          /* what this module calls visible light, everywhere */
  /* an element's visible lines, reddest first: [wavelength in nm (vacuum), relative strength] */
  function visLines(z){ var L=PTable.lineList(z); return L?L.lines.filter(function(p){ return p[0]>=VIS0&&p[0]<=VIS1; }).sort(function(a,b){ return b[0]-a[0]; }):[]; }
  var SYM=Object.create(null); ELEMENTS.forEach(function(e){ SYM[e[1]]=e[0]; SYM[e[1].toLowerCase()]=e[0]; SYM[e[2].toLowerCase()]=e[0]; });
  SYM.aluminum=13; SYM.cesium=55; SYM.sulphur=16;
  function zOf(s){ s=String(s||"").trim(); if(/^\d+$/.test(s)){ var n=+s; return n>=1&&n<=118?n:0; } return SYM[s]||SYM[s.toLowerCase()]||AtomI18N.zByName(s)||0; }
  function noElement(v){ return TT("No element is called \"{v}\". Type a name, a symbol, or a number from 1 to 118.",{v:String(v).trim().slice(0,24)}); }
  function nameOnly(s){ s=String(s||"").trim(); return /^\d+$/.test(s)?0:(SYM[s]||SYM[s.toLowerCase()]||AtomI18N.zByName(s)||0); }
  function commonA(z){ var e=el(z); return e[16]||Math.round(e[3]); }
  /* the elements with no stable isotope, outside the two primordial ones, are
     represented by their longest-lived isotope, not a "most common" one */
  function synthetic(z){ return !(STABLE[z]||[]).length&&z!==83&&z!==90&&z!==92; }

  /* ------------------------------------------------------------ progress */
  var Progress=(function(){
    var KEY="atom.progress", subs=[], P=null;
    function blank(){ return {v:1, seen:{}, built:{}, heard:{}, calc:{}, learn:{}, mastered:{}, days:{}, daily:{}, badges:{}, goals:{}, orbitals:{}, challenges:{}, lessons:{}, math:{},
      run:0, best:0, right:0, reviewed:0, ion:0, unstable:0, ear:0}; }
    function isObj(x){ return !!x&&typeof x==="object"&&!Array.isArray(x); }
    /* whatever an older version, another device, or a damaged file left behind: every map keeps only the entries its readers
       can use, so nothing that reads progress has to check again. Returns how many entries were dropped. */
    function clean(d){ var b=blank(), k, kk, o, r, drop=0;
      for(k in b){ if(typeof b[k]==="number"){ if(typeof d[k]!=="number"||!isFinite(d[k])||d[k]<0) d[k]=0; } else if(!isObj(d[k])){ if(d[k]!=null) drop++; d[k]={}; } }
      ["seen","built","heard","mastered","orbitals"].forEach(function(m){ for(kk in d[m]) if(!(+kk>=1&&+kk<=118)||(m==="built"&&!isObj(d[m][kk]))){ delete d[m][kk]; drop++; } });
      o=d.learn; for(kk in o){ r=o[kk]; if(!isObj(r)||!isFinite(r.due)){ delete o[kk]; drop++; continue; } r.b=Math.max(0,Math.min(4,Math.round(+r.b||0))); r.ok=+r.ok||0; r.no=+r.no||0; r.last=+r.last||0; }
      ["daily","lessons"].forEach(function(m){ for(kk in d[m]) if(!isObj(d[m][kk])){ delete d[m][kk]; drop++; } });
      o=d.challenges; for(kk in o){ r=o[kk]; if(!isObj(r)||!isFinite(r.score)||!isFinite(r.n)){ delete o[kk]; drop++; } else r.when=+r.when||0; }
      d.v=1; return drop; }
    /* a record that cannot be read at all is set aside, not overwritten: the reader is told, and decides whether to erase it */
    var unread=false;
    function load(){ var d=null, raw=null; try{ raw=localStorage.getItem(KEY); }catch(e){ raw=null; }
      try{ d=raw?JSON.parse(raw):null; }catch(e2){ d=null; }
      if(raw&&!isObj(d)){ unread=true; try{ localStorage.setItem(KEY+".unread",raw); localStorage.removeItem(KEY); }catch(e3){} }
      else { try{ unread=!!localStorage.getItem(KEY+".unread"); }catch(e4){} }
      if(!isObj(d)) d=blank(); clean(d); P=d; }
    load();
    function save(){ try{ localStorage.setItem(KEY,JSON.stringify(P)); }catch(e){} }
    function pad(n){ return (n<10?"0":"")+n; }
    function day(d){ d=d||new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
    function count(o){ return Object.keys(o).length; }
    function today(){ var k=day(); if(!P.daily[k]) P.daily[k]={}; P.days[k]=1; return P.daily[k]; }
    /* one element a day, the same for everyone on the same calendar date; 37
       is coprime with 103, so the cycle visits every element up to lawrencium */
    function dailyZ(d){ d=d||new Date(); var n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); return (n*37)%103+1; }
    var BADGES=[
      {id:"first",    name:TT("First atom"),     desc:TT("Build any atom."),                                   test:function(){ return count(P.built)>0; }},
      {id:"ion",      name:TT("Charged"),        desc:TT("Build an ion: more or fewer electrons than protons."),test:function(){ return !!P.ion; }},
      {id:"unstable", name:TT("Unstable"),       desc:TT("Build a radioactive isotope."),                      test:function(){ return !!P.unstable; }},
      {id:"isotopes", name:TT("Isotope hunter"), desc:TT("Build three isotopes of one element."),              test:function(){ for(var z in P.built) if(count(P.built[z])>=3) return true; return false; }},
      {id:"builder",  name:TT("Builder"),        desc:TT("Build ten different elements."),                     test:function(){ return count(P.built)>=10; }},
      {id:"goals",    name:TT("Workshop"),       desc:TT("Finish every Build challenge."),                     test:function(){ return count(P.goals)>=8; }},
      {id:"boxes",    name:TT("Box filler"),     desc:TT("Fill the orbital boxes of five elements correctly."), test:function(){ return count(P.orbitals)>=5; }},
      {id:"sharp",    name:TT("Sharp"),          desc:TT("Answer five questions right in a row."),             test:function(){ return P.best>=5; }},
      {id:"recall",   name:TT("Remembered"),     desc:TT("Get a question right that came back for review."),   test:function(){ return P.reviewed>=1; }},
      {id:"master",   name:TT("Master"),         desc:TT("Master five elements (three different right answers each)."), test:function(){ return count(P.mastered)>=5; }},
      {id:"challenge",name:TT("Challenger"),     desc:TT("Finish a challenge someone shared with you."),       test:function(){ return count(P.challenges)>=1; }},
      {id:"calc",     name:TT("Calculator"),     desc:TT("Use all four calculators."),                         test:function(){ return count(P.calc)>=4; }},
      {id:"listen",   name:TT("Listener"),       desc:TT("Hear the light of five elements."),                  test:function(){ return count(P.heard)>=5; }},
      {id:"ear",      name:TT("Good ear"),       desc:TT("Name three elements by the sound of their light."),  test:function(){ return P.ear>=3; }},
      {id:"explorer", name:TT("Explorer"),       desc:TT("Open 25 element cards."),                            test:function(){ return count(P.seen)>=25; }},
      {id:"regular",  name:TT("Regular"),        desc:TT("Explore on three different days."),                  test:function(){ return count(P.days)>=3; }},
      {id:"daily",    name:TT("Element of the day"), desc:TT("Finish all three of today's tasks."),            test:function(){ for(var k in P.daily) if(P.daily[k].done) return true; return false; }},
      {id:"collector",name:TT("Collector"),      desc:TT("Open all 118 element cards."),                       test:function(){ return count(P.seen)>=118; }}
    ];
    function award(){ var got=[]; BADGES.forEach(function(b){ if(!P.badges[b.id]&&b.test()){ P.badges[b.id]=Date.now(); got.push(b); } }); return got; }
    function finishDaily(){ var t=today(); if(t.card&&t.build&&t.quiz) t.done=1; }
    function emit(kind,info){ subs.forEach(function(f){ try{ f(kind,info); }catch(e){} }); }
    function mark(kind,z,x){
      var t=today(), dz=dailyZ();
      if(kind==="seen"){ P.seen[z]=1; if(z===dz) t.card=1; }
      else if(kind==="built"){ if(x.unbound) return [];                     /* a nucleus that falls apart was never built */
        (P.built[z]=P.built[z]||{})[x.A]=1; if(x.q) P.ion=1; if(x.unstable) P.unstable=1; if(z===dz&&x.A===commonA(z)) t.build=1; }
      else if(kind==="heard") P.heard[z]=1;
      else if(kind==="calc") P.calc[x]=1;
      else if(kind==="goal") P.goals[x]=1;
      else if(kind==="orbital") P.orbitals[z]=1;
      else if(kind==="ear") P.ear++;
      else if(kind==="challenge"){ var c0=P.challenges[x.code]||{}; P.challenges[x.code]={score:Math.max(x.score,c0.score||0), n:x.n, last:x.score, tries:(c0.tries||0)+1, when:Date.now()}; }
      else if(kind==="lesson"){ P.lessons[x.id]=x.state; }
      else if(kind==="math"){ P.math[x]=(P.math[x]||0)+1; }       /* a step of The math answered right, by typing the answer */
      finishDaily(); var got=award(); save(); emit(kind,{z:z,x:x,badges:got}); return got;
    }
    /* days until a question comes back, by how many times in a row it was
       right; after four in a row it counts as learned and stops coming back */
    var GAP=[0,1,3,7,16];
    function answer(key,z,ok){
      var t=today(), now=Date.now(), r=P.learn[key]||{b:0,due:0,ok:0,no:0,last:0};
      var review=r.last>0 && now-r.last>12*3600e3;
      if(ok){ r.b=Math.min(4,r.b+1); r.ok++; P.run++; P.right++; if(P.run>P.best) P.best=P.run; if(review) P.reviewed++; if(z===dailyZ()) t.quiz=1; }
      else { r.b=0; r.no++; P.run=0; }
      r.due=now+(ok?GAP[r.b]*864e5:10*60e3); r.last=now; P.learn[key]=r;
      if(z&&ok){ var n=0; for(var k in P.learn){ if(k.split(":")[1]===String(z)&&P.learn[k].ok>0) n++; } if(n>=3) P.mastered[z]=1; }
      finishDaily(); var got=award(); save(); emit("answer",{z:z,ok:ok,badges:got}); return got;
    }
    function due(z){ var now=Date.now(), out=[]; for(var k in P.learn){ var r=P.learn[k]; if(r.due<=now&&r.b<4&&(!z||k.split(":")[1]===String(z))) out.push([r.due,k]); }
      return out.sort(function(a,b){ return a[0]-b[0]; }).map(function(x){ return x[1]; }); }
    function forget(key){ delete P.learn[key]; save(); }
    /* the questions waiting for review that are not due yet: how many, and when the first comes back */
    function next(){ var now=Date.now(), t=0, n=0, k, r; for(k in P.learn){ r=P.learn[k]; if(r.b<4&&r.due>now){ n++; if(!t||r.due<t) t=r.due; } } return n?{t:t,n:n}:null; }
    function level(z){ return P.mastered[z]?3:(P.built[z]?2:(P.seen[z]?1:0)); }
    /* a streak counts calendar days back from today (or from yesterday, if
       today hasn't started yet), so a clock change can't skip or repeat one */
    function streak(){ var n=0, d=new Date(); if(!P.days[day(d)]) d.setDate(d.getDate()-1); while(P.days[day(d)]){ n++; d.setDate(d.getDate()-1); } return n; }
    function stats(){ return {seen:count(P.seen), built:count(P.built), mastered:count(P.mastered), days:count(P.days), streak:streak(), right:P.right, best:P.best,
      badges:count(P.badges), due:due().length, orbitals:count(P.orbitals), challenges:count(P.challenges), math:count(P.math)}; }
    function daily(){ var t=P.daily[day()]||{}; return {z:dailyZ(), card:!!t.card, build:!!t.build, quiz:!!t.quiz, done:!!t.done}; }
    function reset(){ P=blank(); unread=false; try{ localStorage.removeItem(KEY+".unread"); }catch(e){} save(); emit("reset",{}); }
    /* progress travels as a file (everything) or as a turn-in code (a summary
       a teacher can read), so a shared Chromebook is not a dead end */
    function exportJSON(){ return JSON.stringify({atom:"progress", v:P.v||1, when:day(), data:P}); }
    function importJSON(text, merge){
      var d=null; try{ d=JSON.parse(String(text||"")); }catch(e){ return TT("That is not an Atom progress file."); }
      if(!d||d.atom!=="progress"||!d.data||typeof d.data!=="object") return TT("That is not an Atom progress file.");
      var b=blank(), inc=d.data, k; dropped=clean(inc);
      if(merge){ for(k in b){ if(typeof b[k]==="number") P[k]=Math.max(P[k]||0,inc[k]||0); else { var o=inc[k], kk; for(kk in o) if(Object.prototype.hasOwnProperty.call(o,kk)&&kk!=="__proto__"){
          if(k==="built"&&P.built[kk]){ var iso=o[kk], kkk; for(kkk in iso) P.built[kk][kkk]=iso[kkk]; }
          else if(k==="learn"&&P.learn[kk]&&P.learn[kk].due>o[kk].due) continue;
          else if(k==="challenges"&&P.challenges[kk]&&P.challenges[kk].score>o[kk].score) continue;
          else if(k==="lessons"&&P.lessons[kk]){ var a0=P.lessons[kk], b0=o[kk], dk;      /* the steps ticked on either device, and the better exit check */
            if(isObj(b0.done)){ if(!isObj(a0.done)) a0.done={}; for(dk in b0.done) if(b0.done[dk]) a0.done[dk]=1; }
            if(b0.complete) a0.complete=1; if(isObj(b0.exit)&&(!isObj(a0.exit)||b0.exit.score>a0.exit.score)) a0.exit=b0.exit; }
          else P[k][kk]=o[kk]; } } } }
      else P=inc;
      save(); emit("sync",{}); return "";
    }
    var dropped=0;
    /* the turn-in code: a date, the counts, and three 118-bit maps (explored,
       built, mastered), with a check digit; no name and nothing private */
    var B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    function bits(o){ var out="", v=0, n=0, z; for(z=1;z<=120;z++){ v=(v<<1)|(o[z]?1:0); n++; if(n===6){ out+=B64[v]; v=0; n=0; } } return out; }
    function unbits(s){ var o={}, z=1, i, c, k; for(i=0;i<s.length;i++){ c=B64.indexOf(s[i]); if(c<0) return null; for(k=5;k>=0;k--){ if(z<=118&&((c>>k)&1)) o[z]=1; z++; } } return o; }
    function sum(s){ var h=2166136261, i; for(i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return (h.toString(36)+"000").slice(0,4); }
    /* the lessons finished, as one character: bit i = lesson i of the five */
    var LESSON_IDS=["empty","shells","light","nucleus","table"];
    function lessonBits(){ var v=0; LESSON_IDS.forEach(function(id,i){ if(P.lessons[id]&&P.lessons[id].complete) v|=(1<<i); }); return B64[v]; }
    function b64(n){ return B64[Math.max(0,Math.min(63,Math.round(+n||0)))]; }
    /* 2.2 (A4) adds what a teacher asks for first. For each lesson, three characters: the best exit-check score plus one (A = not
       taken), how many times it was taken, and which of the lesson's other steps are ticked. Then two characters: which of
       The math's ten steps were answered right. */
    function lessonCode(){ return LESSON_IDS.map(function(id){ var st=P.lessons[id], ex=isObj(st)&&isObj(st.exit)&&isFinite(st.exit.score)?st.exit:null, dn=0, i;
      if(isObj(st)&&isObj(st.done)) for(i=0;i<6;i++) if(st.done[i]) dn|=(1<<i);
      return b64(ex?ex.score+1:0)+b64(ex?ex.tries||1:0)+b64(dn); }).join(""); }
    function mathCode(){ var v=0, i; for(i=0;i<10;i++) if(P.math[i]) v|=(1<<i); return B64[v>>6]+B64[v&63]; }
    function code(){ var s=stats(), body=[day(),s.seen,s.built,s.mastered,s.right,s.streak,s.orbitals,s.challenges,bits(P.seen),bits(P.built),bits(P.mastered),lessonBits(),lessonCode(),mathCode()].join("."); return "A4."+body+"."+sum(body); }
    /* A2 (1.6), A3 (1.7, with the lessons finished) and A4 (2.2, with exit scores and The math) are all read */
    function readCode(c){ c=String(c||"").trim(); var m=/^A([234])\.(.+)\.([a-z0-9]{4})$/.exec(c); if(!m||sum(m[2])!==m[3]) return null;
      var p=m[2].split("."), v=+m[1]; if(p.length!==(v===4?14:(v===3?12:11))||!/^\d{4}-\d{2}-\d{2}$/.test(p[0])) return null;
      var seen=unbits(p[8]), built=unbits(p[9]), mast=unbits(p[10]); if(!seen||!built||!mast) return null;
      var lessons=[], detail=null, math=null; if(v>=3){ var lb=B64.indexOf(p[11]); if(lb<0) return null; LESSON_IDS.forEach(function(id,i){ if(lb&(1<<i)) lessons.push(id); }); }
      if(v===4){ if(!/^[A-Za-z0-9_-]{15}$/.test(p[12])||!/^[A-Za-z0-9_-]{2}$/.test(p[13])) return null;
        detail=LESSON_IDS.map(function(id,i){ var a=B64.indexOf(p[12][3*i]), tr=B64.indexOf(p[12][3*i+1]), dn=B64.indexOf(p[12][3*i+2]), n=0, k; for(k=0;k<4;k++) if(dn&(1<<k)) n++; return {id:id, exit:a?a-1:null, tries:tr, steps:n}; });
        var mv=B64.indexOf(p[13][0])*64+B64.indexOf(p[13][1]), k2; math=0; for(k2=0;k2<10;k2++) if(mv&(1<<k2)) math++; }
      return {v:v, detail:detail, math:math, date:p[0], seen:+p[1], built:+p[2], mastered:+p[3], right:+p[4], streak:+p[5], orbitals:+p[6], challenges:+p[7], mastList:Object.keys(mast).map(Number).sort(function(a,b){ return a-b; }), builtList:Object.keys(built).map(Number).sort(function(a,b){ return a-b; }), lessons:lessons}; }
    /* a second window on the same device sees the first window's progress */
    try{ window.addEventListener("storage",function(e){ if(e.key===KEY){ load(); emit("sync",{}); } }); }catch(e){}
    return {mark:mark, answer:answer, due:due, next:next, forget:forget, level:level, stats:stats, daily:daily, badges:BADGES, has:function(id){ return !!P.badges[id]; },
      goal:function(id){ return !!P.goals[id]; }, on:function(f){ subs.push(f); }, reset:reset, data:function(){ return P; },
      exportJSON:exportJSON, importJSON:importJSON, code:code, readCode:readCode, lessonIds:LESSON_IDS,
      /* true when the record on this device could not be read and a new one was started beside it */
      unread:function(){ return unread; }, dropped:function(){ return dropped; }};
  })();

  /* ------------------------------------------------------------ electrons */
  /* where the electrons of an ion are: a cation loses them from the highest
     shell first (so iron(II) keeps 3d6 and gives up 4s2); an anion's extra
     electrons fill in order, like the neutral atom with that many */
  function ionConfig(p,e){
    if(e<=0) return [];
    if(e>=p) return configOf(Math.min(e,118));
    var c=configOf(p).map(function(x){ return x.slice(); }), rem=p-e;
    while(rem>0){ var b=-1;
      for(var i=0;i<c.length;i++) if(c[i][2]>0&&(b<0||c[i][0]>c[b][0]||(c[i][0]===c[b][0]&&c[i][1]>c[b][1]))) b=i;
      c[b][2]--; rem--; }
    return c.filter(function(x){ return x[2]>0; });
  }
  var NOBLES=[86,54,36,18,10,2];
  function cfgText(c, html){
    var core="", rest=c.slice(), tot=c.reduce(function(s,x){ return s+x[2]; },0);
    for(var i=0;i<NOBLES.length;i++){ var ng=NOBLES[i]; if(ng>=tot) continue;
      var cc=configOf(ng), ok=cc.every(function(y){ return c.some(function(x){ return x[0]===y[0]&&x[1]===y[1]&&x[2]===y[2]; }); });
      if(ok){ core="["+NOBLE[ng]+"] "; rest=c.filter(function(x){ return !cc.some(function(y){ return x[0]===y[0]&&x[1]===y[1]; }); }); break; } }
    rest.sort(function(a,b){ return a[0]-b[0]||a[1]-b[1]; });
    return core+rest.map(function(x){ return x[0]+"spdf"[x[1]]+(html?"<sup>"+x[2]+"</sup>":supNum(x[2])); }).join(" ");
  }
  function shellsFrom(c){ var sh=[]; c.forEach(function(x){ sh[x[0]-1]=(sh[x[0]-1]||0)+x[2]; }); for(var i=0;i<sh.length;i++) sh[i]=sh[i]||0; return sh; }
  /* the order subshells fill in (n + l, then n): the Madelung rule */
  var ORDER=[[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1],[6,0],[4,3],[5,2],[6,1],[7,0],[5,3],[6,2],[7,1]];
  function fillOrder(c){ return c.slice().sort(function(a,b){ return (a[0]+a[1])-(b[0]+b[1])||a[0]-b[0]; }); }

  /* ------------------------------------------------------------ nuclei */
  /* the ion a name belongs to: "oxide" is O2-, so O3- is not an oxide ion */
  var ANION={1:[-1,TT("hydride",{})],6:[-4,TT("carbide",{})],7:[-3,TT("nitride",{})],8:[-2,TT("oxide",{})],9:[-1,TT("fluoride",{})],15:[-3,TT("phosphide",{})],16:[-2,TT("sulfide",{})],17:[-1,TT("chloride",{})],34:[-2,TT("selenide",{})],35:[-1,TT("bromide",{})],53:[-1,TT("iodide",{})]};
  function anionName(z,q){ return ANION[z]&&ANION[z][0]===q?ANION[z][1]:""; }
  function chargeStr(q){ return q===0?"0":(Math.abs(q)===1?"":Math.abs(q))+(q>0?"+":"−"); }
  function isoName(z,a){ if(z===1&&a===2) return TT("deuterium (hydrogen-2)"); if(z===1&&a===3) return TT("tritium (hydrogen-3)"); return AtomI18N.iso(z,a); }   /* a name that remembers what it names: a language may ask it for a form ({iso:gen}), and writes the pattern its own way ("carbone 14") */
  /* "24.1 ky" -> "24.1 thousand years": the number and its unit as one phrase, so each language places and inflects them its own way */
  function hlWords(t){
    var m=/^(.*?) (ky|My|Gy|y|d|h|min)$/.exec(t.replace(/\b(\d+) (\d{3})\b/,"$1,$2")); if(!m) return t; var n=m[1];
    return amount(n,m[2]); }
  /* a number with its unit of time, with a real plural: "1 day", "5,730 years", "24.1 thousand years" */
  function amount(n,u){
    return u==="s"?TT("{n, plural, one {# second} other {# seconds}}",{n:n}):u==="min"?TT("{n, plural, one {# minute} other {# minutes}}",{n:n}):
      u==="h"?TT("{n, plural, one {# hour} other {# hours}}",{n:n}):u==="d"?TT("{n, plural, one {# day} other {# days}}",{n:n}):
      u==="y"?TT("{n, plural, one {# year} other {# years}}",{n:n}):u==="ky"?TT("{n} thousand years",{n:n}):
      u==="My"?TT("{n} million years",{n:n}):u==="Gy"?TT("{n} billion years",{n:n}):n+" "+u; }
  function modeWords(m){ var parts=m.split(/,\s*/).map(function(x){ return x.replace("beta-",TT("beta-minus decay")).replace("beta+",TT("beta-plus decay")).replace(/^EC$/,TT("electron capture")).replace(/^alpha$/,TT("alpha decay")).replace(/^SF$/,TT("spontaneous fission")); }); return AtomI18N.list(parts,"or"); }
  /* "titanium-50" in the data -> the isotope's name in the reader's language */
  function isoWord2(s){ var m=/^([a-z]+)-(\d+)$/.exec(s), z2=m?AtomI18N.zByName(m[1]):0; return z2?isoName(z2,+m[2]):s; }
  /* isotopes that are radioactive but so slow that the ones made before Earth
     formed are still here (NUBASE2020; double-beta half-lives from the
     measurements it cites). [half-life in years, how it decays, what it makes] */
  var PRIMORDIAL={"19-40":null, "23-50":[2.7e17,"ec","titanium-50"], "20-48":[6.4e19,"bb","titanium-48"], "32-76":[2.0e21,"bb","selenium-76"], "34-82":[8.8e19,"bb","krypton-82"],
    "37-87":[4.97e10,"b","strontium-87"], "40-96":[2.3e19,"bb","molybdenum-96"], "42-100":[7.1e18,"bb","ruthenium-100"], "48-113":[8.0e15,"b","indium-113"], "48-116":[2.7e19,"bb","tin-116"],
    "49-115":[4.4e14,"b","tin-115"], "52-128":[2.2e24,"bb","xenon-128"], "52-130":[7.9e20,"bb","xenon-130"], "54-124":[1.8e22,"ecec","tellurium-124"], "54-136":[2.2e21,"bb","barium-136"],
    "56-130":[1e21,"ecec","xenon-130"], "57-138":[1.03e11,"ec","barium-138"], "60-144":[2.3e15,"a","cerium-140"], "60-150":[9.3e18,"bb","samarium-150"], "62-147":[1.06e11,"a","neodymium-143"],
    "62-148":[6.3e15,"a","neodymium-144"], "63-151":[4.6e18,"a","promethium-147"], "64-152":[1.08e14,"a","samarium-148"], "71-176":[3.7e10,"b","hafnium-176"], "72-174":[7.0e16,"a","ytterbium-170"],
    "74-180":[1.8e18,"a","hafnium-176"], "75-187":[4.3e10,"b","osmium-187"], "76-186":[2.0e15,"a","tungsten-182"], "78-190":[4.8e11,"a","osmium-186"]};
  var PMODE={b:TT("beta-minus decay (a neutron turns into a proton)"), ec:TT("electron capture (a proton captures an electron and becomes a neutron)"),
    bb:TT("double beta decay (two neutrons turn into two protons at once)"), ecec:TT("double electron capture (two protons capture two electrons at once)"), a:TT("alpha decay")};
  function ageCompare(y){ var r=y/1.38e10;
    return r>=1e9?TT("more than a billion times the age of the universe"):r>=1e6?TT("more than a million times the age of the universe"):r>=1e3?TT("thousands of times the age of the universe"):r>=10?TT("more than ten times the age of the universe"):TT("longer than the age of the universe"); }
  function nuclide(z,a){
    if(z<=0){
      if(a===0) return {kind:"none",tone:"",title:TT("Nothing yet"),text:TT("Add a proton and you have hydrogen. Every element is just a number of protons.")};
      if(a===1) return {kind:"radioactive",tone:"warn",title:TT("A free neutron"),text:TT("On its own a neutron lasts about 15 minutes on average, then turns into a proton, an electron, and an antineutrino.")};
      return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("Neutrons alone don't hold together: without protons, this flies apart at once.")};
    }
    if(z>118) return {kind:"unknown",tone:"warn",title:TT("Not made yet"),text:TT("No one has made an element with {z} protons. The heaviest so far is oganesson, with 118.",{z:z})};
    var st=STABLE[z]||[], name=isoName(z,a);
    if(st.indexOf(a)>=0) return {kind:"stable",tone:"ok",title:TT("Stable"),
      text:(st.length===1?TT("{Iso} is {el}'s only stable isotope. It can last forever.",{Iso:cap(name),el:lc(z),z:z})
           :(a===commonA(z)?TT("{Iso} is one of {el}'s {n} stable isotopes, and the most common one. It can last forever.",{Iso:cap(name),el:lc(z),n:st.length,z:z})
                           :TT("{Iso} is one of {el}'s {n} stable isotopes. It can last forever.",{Iso:cap(name),el:lc(z),n:st.length,z:z})))};
    if(z===83&&a===209) return {kind:"stable",tone:"ok",title:TT("Practically stable"),text:TT("Bismuth-209 does decay, but its half-life is about 2 × 10¹⁹ years, a billion times the age of the universe.")};
    var nb=(NOTABLE[z]||[]).filter(function(r){ return r[0]===a; })[0];
    if(nb) return {kind:"radioactive",tone:"warn",title:TT("Radioactive"),text:TT("{cap} decays by {modeWords}, with a half-life of {hlWords}. {cap2}.",{cap:cap(name),modeWords:modeWords(nb[2]),hlWords:hlWords(nb[1]),cap2:cap(nb[3])})};
    var pr=PRIMORDIAL[z+"-"+a];
    if(pr) return {kind:"radioactive",tone:"warn",title:TT("Radioactive, very slowly"),
      text:TT("{cap} is radioactive, but so slowly that the {el} made before Earth formed is still here. Its half-life is about {pr} years, {ageCompare}. It decays by {PMODE}, becoming {pr2}.",{cap:cap(name),el:lc(z),pr:sci(pr[0],2),ageCompare:ageCompare(pr[0]),PMODE:PMODE[pr[1]],pr2:isoWord2(pr[2]),z:z})};
    var cm=chainOf(z,a); if(cm&&CHAINS[cm.i][cm.k][4]) return {kind:"radioactive",tone:"warn",title:TT("Radioactive"),text:chainText(cm).join(" ")};
    /* the lightest nuclei are measured, not estimated: the liquid-drop model
       is far off for them, so their edges come from experiment (NUBASE2020;
       fluorine-31 and neon-34, Ahn et al. 2019; oxygen-28, Kondo et al. 2023) */
    if(z<=10){
      var rg=LIGHT_BOUND[z], gp=LIGHT_GAPS[z]||[];
      if(LIGHT_NOTE[z+"-"+a]) return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:LIGHT_NOTE[z+"-"+a]};
      if(a>rg[1]) return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("With this many neutrons the last one isn't held at all; it leaves almost at once. Experiments find {iso} is the heaviest {el} that holds together. You have found the edge of the nuclear map.",{iso:isoName(z,rg[1]),el:lc(z),z:z})};
      if(a<rg[0]) return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("With so few neutrons the protons push each other out, and one leaves almost at once. The lightest {el} that holds together is {iso}.",{el:lc(z),iso:isoName(z,rg[0]),z:z})};
      if(gp.indexOf(a)>=0) return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("{cap} falls apart almost at once: a neutron leaves it, even though {el}-{a} and {el2}-{a2} hold together. Neutrons hold on better in pairs.",{cap:cap(name),el:lc(z),a:(a-1),el2:lc(z),a2:(a+1),z:z})};
    }
    /* where stable nuclei lie: the neutron excess grows as 0.4 A^2 / (A + 200)
       (Green's approximation). Heavier than neon, the edges are the
       liquid-drop model's, and the text says so. */
    var N=a-z, v=(a-0.4*a*a/(a+200))/2;
    if(z>10){
      var B=bindingSEMF(z,a), Sn=N>=1?B-bindingSEMF(z,a-1):Infinity, Sp=z>1?B-bindingSEMF(z-1,a-1):Infinity;
      if(B<=0||Sn<0||Sp<0){
        if(z>v) return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("With so few neutrons the protons push each other out, and one would leave almost at once. (Estimated from the liquid-drop model.)")};
        return {kind:"unbound",tone:"bad",title:TT("Falls apart"),text:TT("With this many neutrons the last one isn't held at all; it would drip off almost at once. You have found the edge of the nuclear map. (Estimated from the liquid-drop model.)")};
      }
    }
    var none=st.length===0, why;
    if(z>=84) why=TT("Nuclei this heavy decay by shedding an alpha particle, two protons and two neutrons, which would make {lc}-{a}. One with extra neutrons may instead turn a neutron into a proton (beta-minus decay). Which wins depends on details this estimate can't settle.",{lc:lc(z-2),a:(a-4)});
    else if(z<v-0.5) why=TT("It has more neutrons than {el} can hold steadily, so a neutron will turn into a proton (beta-minus decay), making {lc}-{a}.",{el:lc(z),lc:lc(z+1),a:a,z:z});
    else if(z>v+0.5) why=TT("It has too few neutrons, so a proton will turn into a neutron (beta-plus decay or electron capture), making {iso}.",{iso:(z>1?lc(z-1)+"-"+a:TT("a neutron-rich nucleus"))});
    else why=TT("It sits right on the line where stable nuclei lie, but its neighbors with the same mass are more tightly bound, so it will turn into one of them by beta decay.");
    return {kind:"radioactive",tone:"warn",title:TT("Radioactive"),text:(none?TT("No isotope of {el} is stable.",{z:z})+" ":"")+why+" "+TT("(An estimate: this isotope isn't in Atom's list of measured ones.)")};
  }
  var LIGHT_BOUND={1:[1,3],2:[3,8],3:[6,11],4:[7,14],5:[8,19],6:[9,22],7:[12,23],8:[13,24],9:[17,31],10:[17,34]};
  var LIGHT_GAPS={2:[5,7],3:[10],4:[13],5:[16,18],6:[21],9:[28,30],10:[33]};
  var MASS5=TT("No nucleus with five particles holds together, and none with eight lasts as long as a second. Those two gaps are a main reason the Big Bang made almost nothing heavier than lithium.");
  var LIGHT_NOTE={"2-5":TT("Helium-5 falls apart almost at once. {MASS5}",{MASS5:MASS5}), "3-5":TT("Lithium-5 falls apart almost at once. {MASS5}",{MASS5:MASS5}),
    "4-8":TT("Beryllium-8 splits into two helium-4 nuclei in about 10⁻¹⁶ seconds. Stars get past it only by catching a third helium nucleus before it splits, which is how the universe makes its carbon."),
    "5-9":TT("Boron-9 doesn't hold together: it sheds a proton almost at once, leaving beryllium-8, which then splits into two helium-4 nuclei.")};
  function halfLifeSeconds(text){
    var m=/([\d\s.]+)\s*(s|min|h|d|y|ky|My|Gy)\b/.exec(text); if(!m) return 0;
    var v=parseFloat(m[1].replace(/\s/g,"")), Y=365.25*86400;
    return v*{s:1,min:60,h:3600,d:86400,y:Y,ky:1e3*Y,My:1e6*Y,Gy:1e9*Y}[m[2]];
  }

  /* ------------------------------------------------------------ sound */
  var Sound=(function(){
    var ac=null, out=null, vol=0.5, live=[];
    function ctx(){ if(!ac){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return null; ac=new A(); out=ac.createGain(); out.gain.value=vol; out.connect(ac.destination); }
      if(ac.state==="suspended") ac.resume(); return ac; }
    function tone(f,t0,dur,gain,type){ var a=ctx(); if(!a||!(f>20&&f<20000)) return; var o=a.createOscillator(), g=a.createGain();
      o.type=type||"sine"; o.frequency.value=f; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(gain,t0+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
      o.connect(g); g.connect(out); o.start(t0); o.stop(t0+dur+0.05); live.push(o); o.onended=function(){ var i=live.indexOf(o); if(i>=0) live.splice(i,1); }; }
    function click(){ var a=ctx(); if(!a) return; var n=Math.floor(a.sampleRate*0.004), buf=a.createBuffer(1,n,a.sampleRate), d=buf.getChannelData(0);
      for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3); var s=a.createBufferSource(), g=a.createGain(); g.gain.value=0.6; s.buffer=buf; s.connect(g); g.connect(out); s.start(); }
    function stop(){ live.slice().forEach(function(o){ try{ o.stop(); }catch(e){} }); live=[]; }
    function now(){ var a=ctx(); return a?a.currentTime:0; }
    function setVol(v){ vol=v; if(out) out.gain.value=v; }
    return {tone:tone, click:click, stop:stop, now:now, setVol:setVol, ok:function(){ return !!(window.AudioContext||window.webkitAudioContext); }};
  })();
  /* light to sound: the light's own frequency, forty octaves down. Visible
     light spans about one octave (750 to 380 nm is 400 to 790 THz), so the
     tones run from about 364 to 718 Hz and keep the light's real ratios. */
  var OCT40=Math.pow(2,40);
  function lightHz(w){ return 299792458/(w*1e-9)/OCT40; }

  /* ------------------------------------------------------------ formulas */
  /* a formula is parts joined by dots (a hydrate: CuSO4·5H2O); each part may
     start with a count, and brackets nest inside a part */
  function parseFormula(src){
    var s=String(src).replace(/[₀-₉]/g,function(c){ return String(c.charCodeAt(0)-0x2080); }).replace(/\s+/g,"").replace(/[·•∙*]/g,".");
    if(!s) throw new Error(TT("Type a formula, like H2O."));
    var tot={};
    function add(t,o,k){ for(var x in o) t[x]=(t[x]||0)+o[x]*k; }
    s.split(".").forEach(function(part){
      if(!part) throw new Error(TT("A dot needs a part of the formula on each side."));
      var i=0;
      function num(){ var m=/^\d+/.exec(part.slice(i)); if(!m) return 1; i+=m[0].length; if(+m[0]===0) throw new Error(TT("A count can't be zero.")); return +m[0]; }
      function group(close){
        var t={};
        while(i<part.length){
          var c=part[i];
          if(c==="("||c==="["){ i++; var inner=group(c==="("?")":"]"); add(t,inner,num()); }
          else if(c===")"||c==="]"){ if(c!==close) throw new Error(TT("A bracket doesn't match.")); i++; return t; }
          else if(/[A-Z]/.test(c)){ var m=/^[A-Z][a-z]?/.exec(part.slice(i)), sym=m[0];
            if(!SYM[sym]||el(SYM[sym])[1]!==sym){ if(sym.length===2&&SYM[sym[0]]&&el(SYM[sym[0]])[1]===sym[0]&&!/[a-z]/.test(part[i+2]||"")){ sym=sym[0]; } else throw new Error(TT("There is no element \"{sym}\".",{sym:sym})); }
            i+=sym.length; var n=num(); t[sym]=(t[sym]||0)+n; }
          else if(/[a-z]/.test(c)) throw new Error(TT("Element symbols start with a capital letter: \"{cap}\", not \"{part}\".",{cap:cap(part.slice(i,i+2).replace(/[^a-z]/g,"")),part:part.slice(i,i+2).replace(/[^a-z]/g,"")}));
          else throw new Error(TT("I can't read \"{c}\" here. Use element symbols, numbers, and brackets.",{c:c}));
        }
        if(close) throw new Error(TT("A bracket is never closed."));
        return t;
      }
      var lead=num(), g=group(null);
      if(!Object.keys(g).length) throw new Error(TT("Type a formula, like H2O."));
      add(tot,g,lead);
    });
    return tot;
  }
  /* one electron around a nucleus of charge Z (hydrogen, He+, Li2+): the Bohr
     levels with the reduced-mass correction, so hydrogen-alpha lands on its
     measured 656.47 nm (vacuum) */
  var HY={1:{n:"hydrogen",m:938.272},2:{n:TT("helium ion He⁺"),m:3727.379},3:{n:TT("lithium ion Li²⁺"),m:6533.833}};
  function lineOf(Zc,nu,nl){ var f=1/(1+0.51099895/HY[Zc].m), E=13.605693122990*Zc*Zc*f*(1/(nl*nl)-1/(nu*nu)); return {E:E, w:1239.841984/E}; }
  /* the Hill order chemists index formulas by: carbon, then hydrogen, then the rest alphabetically */
  function hill(counts){ var k=Object.keys(counts), c=counts.C?["C"].concat(counts.H?["H"]:[]):[];
    k=c.concat(k.filter(function(x){ return c.indexOf(x)<0; }).sort());
    return k.map(function(x){ return x+(counts[x]>1?counts[x]:""); }).join(""); }

  /* ------------------------------------------------------------ answers */
  /* a typed number, as text parseFloat can read. Outside English the reader's own marks count: 3,5 is three and a
   half in French, and Arabic-Indic or Devanagari digits are digits. */
function normNum(s){ var t=String(s).trim().replace(/\s*°?\s*c$/i,"");
  if(!AtomI18N.isEnglish){ var n=AtomI18N.parseNumber(t); if(isFinite(n)) return String(n); }
  return t.replace(/[−–]/g,"-").replace(/[,\s]/g,""); }
  function chargeOf(s){ s=String(s).replace(/[−–]/g,"-").replace(/\s/g,""); var m=/^([+-]?)(\d*)([+-]?)$/.exec(s); if(!m) return NaN;
    if(m[2]===""&&!m[1]&&!m[3]) return NaN; var n=m[2]===""?1:+m[2], sg=(m[1]||m[3]||"+")==="-"?-1:1; return n===0?0:sg*n; }
  /* a typed configuration: "1s2 2s2 2p4", "1s22s22p4", "[He] 2s² 2p⁴". An s or
     p count is one digit; a d or f count may be two (3d10, 4f14). */
  function occOf(text){
    var s=String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,function(c){ return String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)); }).toLowerCase().replace(/\s+/g," "), occ={}, ok=false;
    var core=/\[(he|ne|ar|kr|xe|rn)\]/.exec(s);
    if(core){ configOf(zOf(cap(core[1]))).forEach(function(x){ occ[x[0]+","+x[1]]=x[2]; }); ok=true; s=s.replace(core[0]," "); }
    var re=/([1-7])\s?([spdf])\s?/g, m;
    while((m=re.exec(s))){ var l="spdf".indexOf(m[2]), cap2=[2,6,10,14][l], i=re.lastIndex, d2=/^\d\d/.exec(s.slice(i)), d1=/^\d/.exec(s.slice(i)), k=0;
      if(d2&&+d2[0]<=cap2&&l>=2){ k=+d2[0]; i+=2; } else if(d1){ k=+d1[0]; i+=1; } else continue;
      occ[m[1]+","+l]=(occ[m[1]+","+l]||0)+k; re.lastIndex=i; ok=true; }
    return ok?occ:null;
  }

  /* ------------------------------------------------------------ data for Explore and the molecule builder */
  /* Pauling electronegativity, the WebElements set as the Wikipedia data page
     lists it (Allred 1961; Huheey, Keiter and Keiter 1993). null where there is
     no reliable value: the lighter noble gases, promethium, europium and
     ytterbium (only a range, 1.1 to 1.2), radon, francium, and past nobelium. */
  var EN=[2.2,null,0.98,1.57,2.04,2.55,3.04,3.44,3.98,null,0.93,1.31,1.61,1.9,2.19,2.58,3.16,null,0.82,1,1.36,1.54,1.63,1.66,1.55,1.83,1.88,1.91,1.9,1.65,1.81,2.01,2.18,2.55,2.96,3,0.82,0.95,1.22,1.33,1.6,2.16,1.9,2.2,2.28,2.2,1.93,1.69,1.78,1.96,2.05,2.1,2.66,2.6,0.79,0.89,1.1,1.12,1.13,1.14,null,1.17,null,1.2,1.1,1.22,1.23,1.24,1.25,null,1.27,1.3,1.5,2.36,1.9,2.2,2.2,2.28,2.54,2,1.62,2.33,2.02,2,2.2,null,null,0.9,1.1,1.3,1.5,1.38,1.36,1.28,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null];
  /* first ionization energy in eV, from the NIST Atomic Spectra Database
     (Kramida, Ralchenko, Reader and NIST ASD Team), through hassium. IE_EST
     marks the values NIST gives as estimates or calculations. */
  var IE1=[13.5984,24.5874,5.3917,9.3227,8.298,11.2603,14.5341,13.6181,17.4228,21.5645,5.1391,7.6462,5.9858,8.1517,10.4867,10.36,12.9676,15.7596,4.3407,6.1132,6.5615,6.8281,6.7462,6.7665,7.434,7.9025,7.881,7.6399,7.7264,9.3942,5.9993,7.8994,9.7886,9.7524,11.8138,13.9996,4.1771,5.6949,6.2173,6.6341,6.7588,7.0924,7.1194,7.3605,7.4589,8.3368,7.5762,8.9938,5.7864,7.3439,8.6084,9.0098,10.4512,12.1298,3.8939,5.2117,5.5769,5.5386,5.4702,5.5248,5.5819,5.6437,5.6704,6.1498,5.8638,5.9391,6.0215,6.1077,6.1844,6.2542,5.4259,6.8251,7.5496,7.864,7.8335,8.4382,8.967,8.9588,9.2256,10.4375,6.1083,7.4167,7.2855,8.4181,9.3175,10.7485,4.0727,5.2784,5.3802,6.3067,5.89,6.194,6.2656,6.0258,5.9738,5.9922,6.1978,6.2819,6.3684,6.5,6.58,6.6262,4.96,6.02,6.8,7.8,7.7,7.6,null,null,null,null,null,null,null,null,null,null];
  function ieOf(z){ return IE1[z-1]; }
  var IE_EST={59:1,91:1,100:1,101:1,104:1,105:1,106:1,107:1,108:1};
  /* metals, for "together they make an alloy" */
  var METAL={ak:1,ae:1,tm:1,pt:1,ln:1,an:1};

  /* ------------------------------------------------------------ molecules
     Real geometry: bond lengths in angstroms and angles from experiment (the
     NIST Computational Chemistry Comparison and Benchmark Database, CCCBDB),
     built into coordinates here so the drawing and the stated angle can't
     disagree; the self-test measures the angle back off the coordinates. */
  function deg(a){ return a*Math.PI/180; }
  function molAtoms(id){
    var A=[], r, h, a;
    if(id==="h2")  return [["H",-0.3705,0,0],["H",0.3705,0,0]];
    if(id==="o2")  return [["O",-0.604,0,0],["O",0.604,0,0]];
    if(id==="n2")  return [["N",-0.549,0,0],["N",0.549,0,0]];
    if(id==="hcl") return [["H",-0.6375,0,0],["Cl",0.6375,0,0]];
    if(id==="h2o"){ r=0.958; h=deg(104.5)/2; return [["O",0,0.13,0],["H",-r*Math.sin(h),0.13-r*Math.cos(h),0],["H",r*Math.sin(h),0.13-r*Math.cos(h),0]]; }
    if(id==="co2") return [["C",0,0,0],["O",-1.16,0,0],["O",1.16,0,0]];
    if(id==="ch4"){ r=1.087/Math.sqrt(3); return [["C",0,0,0],["H",r,r,r],["H",r,-r,-r],["H",-r,r,-r],["H",-r,-r,r]]; }
    if(id==="nh3"){ r=1.012; var th=deg(106.7), ca=Math.sqrt((2*Math.cos(th)+1)/3), sa=Math.sqrt(1-ca*ca); A=[["N",0,0.12,0]];
      for(a=0;a<3;a++){ var ph=deg(90+120*a); A.push(["H",r*sa*Math.cos(ph),0.12-r*ca,r*sa*Math.sin(ph)]); } return A; }
    if(id==="bf3"){ r=1.307; A=[["B",0,0,0]]; for(a=0;a<3;a++){ var p2=deg(90+120*a); A.push(["F",r*Math.cos(p2),r*Math.sin(p2),0]); } return A; }
    if(id==="nacl"){ var d=2.82; for(var i=-1;i<=1;i++) for(var j=-1;j<=1;j++) for(var k=-1;k<=1;k++) A.push([(i+j+k+3)%2?"Cl":"Na",i*d,j*d,k*d]); return A; }
    return A;
  }
  /* the colors chemists use for atoms (CPK) */
  var CPK={H:"#f2f2f2",C:"#474747",N:"#3b5bdb",O:"#e03131",F:"#8ce99a",Cl:"#2f9e44",Na:"#9c36b5",B:"#ffa8a8",S:"#fcc419"};
  var COVR={H:0.31,B:0.84,C:0.76,N:0.71,O:0.66,F:0.57,Na:1.02,Cl:1.02,S:1.05};   /* covalent radii, Å (Cordero 2008); ionic for Na⁺ */
  var MOLS=[
    {id:"h2o", name:TT("Water"), f:"H2O", center:0, shape:TT("Bent"), angle:104.5, lp:2, lpDir:[[0,0.55,0.84],[0,0.55,-0.84]], polar:true,
      why:TT("Oxygen has four groups of electrons around it: two bonds and two lone pairs. They spread toward the corners of a tetrahedron, and the lone pairs push a little harder, closing the H–O–H angle from 109.5° to 104.5°. The two O–H pulls add up instead of canceling, so water has a negative end and a positive end, which is why it dissolves salt.")},
    {id:"co2", name:TT("Carbon dioxide"), f:"CO2", center:0, shape:TT("Linear"), angle:180, lp:0, polar:false,
      why:TT("Carbon has two double bonds and no lone pairs: two groups, as far apart as they can get, in a straight line. Each C=O bond is polar, but the two pull in opposite directions and cancel.")},
    {id:"ch4", name:TT("Methane"), f:"CH4", center:0, shape:TT("Tetrahedral"), angle:109.5, lp:0, polar:false,
      why:TT("Four bonds and no lone pairs: the four groups sit as far apart as they can, at the corners of a tetrahedron, 109.5° apart. The C–H pulls are small and point every way, so they cancel.")},
    {id:"nh3", name:TT("Ammonia"), f:"NH3", center:0, shape:TT("Trigonal pyramidal"), angle:106.7, lp:1, lpDir:[[0,1,0]], polar:true,
      why:TT("Nitrogen has three bonds and one lone pair. Four groups make a tetrahedron again, but one corner holds only the lone pair, so the atoms form a short pyramid with nitrogen on top.")},
    {id:"nacl", name:TT("Sodium chloride"), f:"NaCl", ionic:true, shape:TT("Cubic crystal"), lp:0, polar:false,
      why:TT("Table salt is not made of molecules. Sodium gives its one outer electron to chlorine, and the ions, Na⁺ and Cl⁻, stack in a cube, each surrounded by six of the other. NaCl only says the ratio is one to one.")},
    {id:"bf3", name:TT("Boron trifluoride"), f:"BF3", center:0, shape:TT("Trigonal planar"), angle:120, lp:0, polar:false,
      why:TT("Three bonds and no lone pairs on boron: three groups, flat, 120° apart, so the three pulls cancel. Boron has only six electrons around it, fewer than the usual eight, which makes BF₃ eager to take a pair from another molecule.")},
    {id:"hcl", name:TT("Hydrogen chloride"), f:"HCl", center:-1, shape:TT("Linear"), lp:0, polar:true,
      why:TT("Chlorine pulls the shared pair toward itself, so the molecule has a negative end and a positive end. Dissolved in water it is hydrochloric acid, the acid in your stomach.")},
    {id:"h2", name:TT("Hydrogen"), f:"H2", center:-1, shape:TT("Linear"), lp:0, polar:false,
      why:TT("Two hydrogen atoms share their two electrons in one bond. Two identical atoms pull equally, so the bond isn't polar at all.")},
    {id:"o2", name:TT("Oxygen"), f:"O2", center:-1, shape:TT("Linear"), lp:0, polar:false,
      why:TT("The simple drawing gives oxygen a double bond. The real molecule also has two unpaired electrons, which is why liquid oxygen sticks to a magnet.")},
    {id:"n2", name:TT("Nitrogen"), f:"N2", center:-1, shape:TT("Linear"), lp:0, polar:false,
      why:TT("A triple bond, one of the strongest in chemistry. That is why the nitrogen that makes up most of the air reacts with almost nothing.")}
  ];
  MOLS.forEach(function(m){ m.atoms=molAtoms(m.id);
    /* bonds: every pair closer than their covalent radii allow, plus a quarter;
       the order comes from the molecule (the double and triple ones) */
    var ord={co2:2,o2:2,n2:3}[m.id]||1, B=[], i, j;
    if(!m.ionic) for(i=0;i<m.atoms.length;i++) for(j=i+1;j<m.atoms.length;j++){ var p=m.atoms[i], q=m.atoms[j];
      if(Math.hypot(p[1]-q[1],p[2]-q[2],p[3]-q[3])<1.25*(COVR[p[0]]+COVR[q[0]])) B.push([i,j,ord]); }
    else for(i=0;i<m.atoms.length;i++) for(j=i+1;j<m.atoms.length;j++){ var p2=m.atoms[i], q2=m.atoms[j];
      if(Math.abs(Math.hypot(p2[1]-q2[1],p2[2]-q2[2],p2[3]-q2[3])-2.82)<0.01) B.push([i,j,0]); }
    m.bonds=B; });
  /* the angle the coordinates make at the center (for the self-test) */
  function molAngle(m){ if(m.center<0||!m.angle) return null; var c=m.atoms[m.center], n=m.bonds.filter(function(b){ return b[0]===m.center||b[1]===m.center; });
    if(n.length<2) return null; var a=m.atoms[n[0][0]===m.center?n[0][1]:n[0][0]], b=m.atoms[n[1][0]===m.center?n[1][1]:n[1][0]];
    var u=[a[1]-c[1],a[2]-c[2],a[3]-c[3]], v=[b[1]-c[1],b[2]-c[2],b[3]-c[3]];
    return Math.acos((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/Math.hypot(u[0],u[1],u[2])/Math.hypot(v[0],v[1],v[2]))*180/Math.PI; }

  /* the four natural decay series (main branch; half-lives from the IAEA Live Chart of Nuclides), here so that nuclide() and nclass() read them too */
  var CHAINS=[
    [[92,238,4.468,"Gy","a"],[90,234,24.10,"d","b"],[91,234,1.16,"min","b","m"],[92,234,245.5,"ky","a"],[90,230,75.4,"ky","a"],[88,226,1600,"y","a"],[86,222,3.82,"d","a"],[84,218,3.10,"min","a"],
     [82,214,27.1,"min","b"],[83,214,19.7,"min","b"],[84,214,163.5,"us","a"],[82,210,22.2,"y","b"],[83,210,5.01,"d","b"],[84,210,138.4,"d","a"],[82,206]],
    [[90,232,14.0,"Gy","a"],[88,228,5.75,"y","b"],[89,228,6.15,"h","b"],[90,228,1.912,"y","a"],[88,224,3.63,"d","a"],[86,220,55.6,"s","a"],[84,216,145,"ms","a"],[82,212,10.62,"h","b"],
     [83,212,60.55,"min","b"],[84,212,0.294,"us","a"],[82,208]],
    [[92,235,704,"My","a"],[90,231,25.57,"h","b"],[91,231,32.57,"ky","a"],[89,227,21.77,"y","b"],[90,227,18.7,"d","a"],[88,223,11.43,"d","a"],[86,219,3.96,"s","a"],[84,215,1.78,"ms","a"],
     [82,211,36.1,"min","b"],[83,211,2.14,"min","a"],[81,207,4.77,"min","b"],[82,207]],
    [[93,237,2.144,"My","a"],[91,233,26.98,"d","b"],[92,233,159.2,"ky","a"],[90,229,7880,"y","a"],[88,225,14.9,"d","b"],[89,225,9.92,"d","a"],[87,221,4.9,"min","a"],[85,217,32.6,"ms","a"],
     [83,213,45.6,"min","b"],[84,213,3.71,"us","a"],[82,209,3.23,"h","b"],[83,209,20.1,"EEy","a"],[81,205]]];
  function chainHL(s){ var d=String(s[2]).indexOf(".")<0?0:String(s[2]).split(".")[1].length, n=AtomI18N.N(s[2],d), u=s[3];
    return u==="ms"?TT("{n, plural, one {# millisecond} other {# milliseconds}}",{n:n}):u==="us"?TT("{n, plural, one {# microsecond} other {# microseconds}}",{n:n}):
      u==="EEy"?TT("{n} billion billion years",{n:n}):amount(n,u); }
  /* a step's half-life in seconds (the year is the one halfLifeSeconds uses) */
  function chainSec(s){ var u=s[3]; return u==="ms"?s[2]*1e-3:u==="us"?s[2]*1e-6:u==="EEy"?s[2]*1e18*halfLifeSeconds("1 y"):halfLifeSeconds(s[2]+" "+u); }
  function chainIso(s){ return isoName(s[0],s[1])+(s[5]||""); }
  /* where a nucleus sits in the four chains (each is in one at most: the series differ in A mod 4) */
  function chainOf(z,a){ for(var i=0;i<CHAINS.length;i++) for(var k=0;k<CHAINS[i].length;k++) if(CHAINS[i][k][0]===z&&CHAINS[i][k][1]===a) return {i:i,k:k}; return null; }
  function chainCount(S,k,m){ var n=0; for(var i=0;i<k;i++) if(S[i][4]===m) n++; return n; }
  function chainText(cm){ var S=CHAINS[cm.i], s=S[cm.k];
    return [TT("{Iso} decays by {mode} to {next}, with a half-life of {hl}.",{Iso:cap(chainIso(s)),mode:modeWords(s[4]==="a"?"alpha":"beta-"),next:chainIso(S[cm.k+1]),hl:chainHL(s)}),
      TT("It is step {k} of {n} in the decay chain that starts at {start}.",{k:cm.k+1,n:S.length-1,start:isoName(S[0][0],S[0][1])})]; }
  /* ------------------------------------------------------------ the chart of nuclides
     The same decisions nuclide() makes, without the words, plus which way a
     radioactive nucleus decays: 0 doesn't hold together, 1 stable, 2 beta-minus,
     3 beta-plus or electron capture, 4 alpha, 5 beta (either way), 6 spontaneous
     fission. est is true where the answer is the liquid-drop estimate rather
     than a measured isotope. The self-test checks it against nuclide() for
     every nucleus on the chart. */
  function nmode(m){ m=String(m||"").split(/,\s*/)[0];
    return /^beta-$|^b$|^bb$/.test(m)?2:(/^beta\+$|^EC$|^ec$|^ecec$/.test(m)?3:(/^alpha$|^a$/.test(m)?4:(/^SF$/.test(m)?6:5))); }
  function nclass(z,a){
    if(z<=0) return {k:a===1?2:0, est:false};
    var st=STABLE[z]||[];
    if(st.indexOf(a)>=0||(z===83&&a===209)) return {k:1, est:false};
    var cm=chainOf(z,a), cs=cm&&CHAINS[cm.i][cm.k];
    if(cs&&cs[4]) return {k:cs[4]==="a"?4:2, est:false};
    var nb=(NOTABLE[z]||[]).filter(function(r){ return r[0]===a; })[0];
    if(nb) return {k:nmode(nb[2]), est:false};
    var pr=PRIMORDIAL[z+"-"+a];
    if(pr) return {k:nmode(pr[1]), est:false};
    if(z<=10){ var rg=LIGHT_BOUND[z], gp=LIGHT_GAPS[z]||[];
      if(LIGHT_NOTE[z+"-"+a]||a>rg[1]||a<rg[0]||gp.indexOf(a)>=0) return {k:0, est:false}; }
    var v=(a-0.4*a*a/(a+200))/2;
    if(z>10){ var B=bindingSEMF(z,a), N=a-z, Sn=N>=1?B-bindingSEMF(z,a-1):Infinity, Sp=z>1?B-bindingSEMF(z-1,a-1):Infinity;
      if(B<=0||Sn<0||Sp<0) return {k:0, est:true}; }
    return {k:z>=84?4:(z<v-0.5?2:(z>v+0.5?3:5)), est:true};
  }

  /* ------------------------------------------------------------ the Standard Model's seventeen particles
     Masses in MeV from the Particle Data Group's Review of Particle Physics, 2026 edition (the quark
     masses are the running masses PDG quotes; the top's is its direct measurement). q3 is the electric
     charge in thirds of e; fam is q (quark), l (lepton), b (force carrier), h (Higgs); row and col place
     it on the usual chart. A neutrino's mass is an upper limit (KATRIN, 2025), so mev is null. */
  var SMP=[
    {id:"u", s:"u", fam:"q", row:0, col:0, q3:2, mev:2.16, d:2, spin:"1/2", f:"sew"},
    {id:"c", s:"c", fam:"q", row:0, col:1, q3:2, mev:1272.9, d:3, spin:"1/2", f:"sew"},
    {id:"t", s:"t", fam:"q", row:0, col:2, q3:2, mev:172600, d:1, spin:"1/2", f:"sew"},
    {id:"d", s:"d", fam:"q", row:1, col:0, q3:-1, mev:4.70, d:2, spin:"1/2", f:"sew"},
    {id:"s", s:"s", fam:"q", row:1, col:1, q3:-1, mev:92.9, d:1, spin:"1/2", f:"sew"},
    {id:"b", s:"b", fam:"q", row:1, col:2, q3:-1, mev:4186, d:3, spin:"1/2", f:"sew"},
    {id:"e", s:"e⁻", fam:"l", row:2, col:0, q3:-3, mev:0.51099895, d:3, spin:"1/2", f:"ew"},
    {id:"mu", s:"μ⁻", fam:"l", row:2, col:1, q3:-3, mev:105.6583755, d:2, spin:"1/2", f:"ew"},
    {id:"tau", s:"τ⁻", fam:"l", row:2, col:2, q3:-3, mev:1776.93, d:3, spin:"1/2", f:"ew"},
    {id:"ne", s:"ν", sub:"e", fam:"l", row:3, col:0, q3:0, mev:null, spin:"1/2", f:"w"},
    {id:"nm", s:"ν", sub:"μ", fam:"l", row:3, col:1, q3:0, mev:null, spin:"1/2", f:"w"},
    {id:"nt", s:"ν", sub:"τ", fam:"l", row:3, col:2, q3:0, mev:null, spin:"1/2", f:"w"},
    {id:"g", s:"g", fam:"b", row:0, col:3, q3:0, mev:0, spin:"1", f:"s"},
    {id:"ph", s:"γ", fam:"b", row:1, col:3, q3:0, mev:0, spin:"1", f:""},
    {id:"Z", s:"Z", fam:"b", row:2, col:3, q3:0, mev:91187.9, d:2, spin:"1", f:"w"},
    {id:"W", s:"W", fam:"b", row:3, col:3, q3:3, mev:80362.5, d:2, spin:"1", f:"ew"},
    {id:"H", s:"H", fam:"h", row:0, col:4, q3:0, mev:125130, d:2, spin:"0", f:"w"}];
  /* a mass in the unit a physicist would say it in: MeV below 1,000, GeV above */
  var NU_EV=0.45;
  function smMass(p){ if(p.mev===null) return TT("under {n} eV",{n:AtomI18N.N(NU_EV,2)}); if(p.mev===0) return "0";
    return p.mev>=1000 ? TT("{n} GeV",{n:AtomI18N.N(p.mev/1000,p.d)}) : TT("{n} MeV",{n:AtomI18N.N(p.mev,p.d)}); }
  function smSym(p){ return esc(p.s)+(p.sub?"<sub>"+p.sub+"</sub>":""); }
  function smCharge(p){ var a=Math.abs(p.q3), v=a===0?"0":(a===3?"1":a+"/3"); return p.id==="W"?"±1":(p.q3>0?"+":(p.q3<0?"−":""))+v; }
  function smP(id){ for(var i=0;i<SMP.length;i++) if(SMP[i].id===id) return SMP[i]; }
  /* a mass set beside the proton's (938.272 MeV, the figure HY carries in labs-core.js; PDG gives 938.27208943), so an MeV means something */
  function smScale(p){ var mp=HY[1].m, r=p.mev/mp; if(p.mev===0) return "";
    if(p.mev===null) return TT("A proton is more than {n} billion times as heavy.",{n:Math.floor(mp*1e6/NU_EV/1e9)});
    return r>=1?TT("As heavy as {n} protons.",{n:AtomI18N.N(r,r<10?1:0)}):TT("A proton is {n} times as heavy.",{n:AtomI18N.N(1/r,r>0.1?1:0)}); }
  /* which tiles a force lights. 1: it acts on the particle (the letters in p.f, the same ones the cards read). 2: the particle carries
     the force and does not feel it (the photon). 3: nobody knows yet. The Higgs field (h) is read off the masses: it gives mass to
     what has one, and whether that is how the neutrinos get theirs is an open question. */
  function smLit(k,p){ return k==="h"?(p.mev>0?1:(p.mev===null?3:0)):(p.f.indexOf(k)>=0?1:(k==="e"&&p.id==="ph"?2:0)); }
  /* three quarks make a baryon. The lightest one for each set of up, down, and strange quarks, keyed by the quarks in alphabetical
     order, from the Particle Data Group's Baryon Summary Table (2026 edition): p = uud, n = udd, Δ⁺⁺ = uuu, Δ⁻ = ddd, Λ = uds,
     Σ⁺ = uus, Σ⁻ = dds, Ξ⁰ = uss, Ξ⁻ = dss, Ω⁻ = sss. (The Δ⁺, Δ⁰, and Σ⁰ share their quarks with the lighter p, n, and Λ.)
     q is three quark ids and c three colors, 0 to 2; the charge is counted in thirds from SMP, and the colors cancel only if all differ. */
  var HADRON={duu:"p",ddu:"n",uuu:"Δ⁺⁺",ddd:"Δ⁻",dsu:"Λ",suu:"Σ⁺",dds:"Σ⁻",ssu:"Ξ⁰",dss:"Ξ⁻",sss:"Ω⁻"};
  function hadron(q,c){ var q3=0, i; for(i=0;i<3;i++) q3+=smP(q[i]).q3;
    return {q3:q3, white:c.slice().sort().join("")==="012", sym:HADRON[q.slice().sort().join("")]||""}; }

  /* ------------------------------------------------------------ photoelectron spectroscopy
     The photon: gallium K-alpha, 9.25 keV, the line a laboratory hard X-ray photoelectron spectrometer uses (Regoutz et al.,
     Rev. Sci. Instrum. 89, 073105, 2018; the Excillum MetalJet source). Slater's estimate for iron's 1s electrons is 8,986 eV,
     so this photon frees every electron on the chart up to iron; past iron the lab says which ones it cannot.
     pesLevels: an element's subshells, most tightly bound first, with the energy to remove one electron in eV. zEff() is
     Slater's rule as a number alone (the self-test holds it equal to slaterParts(), which also builds sentences). */
  var PES_HV=9250;
  /* Measured, for the estimate to stand beside: the X-ray absorption edges of each element as it is usually found, in eV, from the
     tables of Elam, Ravel, and Sieber (2002) as XrayDB 9.2 carries them; hydrogen first, through californium. The two edges of a p, d,
     or f subshell (2p1/2 and 2p3/2) are averaged by their electron counts. Anything under 40 eV is left out: in a solid an electron held
     that loosely is shared with the neighbors. The outermost electron's measured energy is the atom's own first ionization energy (IE1). */
  var PES_EDGE="||1s54.7|1s111.5|1s188|1s284.2|1s409.9|1s543.1 2s41.6|1s696.7 2s45|1s870.2 2s48.5|1s1071 2s63.5|1s1303 2s88.6 2p49.3|1s1559 2s117.8 2p72.6|1s1839 2s149.7 2p99.4|1s2146 2s189 2p135.3|1s2472 2s230.9 2p162.9|1s2822 2s270 2p200.7|1s3206 2s326.3 2p249.1|1s3608 2s378.6 2p295.5|1s4038 2s438.4 2p347.4 3s44.3|1s4492 2s498 2p400.3 3s51.1|1s4966 2s560.9 2p455.9 3s58.7|1s5465 2s626.7 2p514.7 3s66.3|1s5989 2s696 2p577.3 3s74.1 3p42.2|1s6539 2s769.1 2p642.4 3s82.3 3p47.2|1s7112 2s844.6 2p711.2 3s91.3 3p52.7|1s7709 2s925.1 2p783.1 3s101 3p59.6|1s8333 2s1009 2p858.5 3s110.8 3p66.8|1s8979 2s1097 2p939.2 3s122.5 3p75.8|1s9659 2s1196 2p1030 3s139.8 3p89.5|1s10367 2s1299 2p1125 3s159.5 3p101.2|1s11103 2s1415 2p1227 3s180.1 3p122.2|1s11867 2s1527 2p1335 3s204.7 3p142.9 3d41.7|1s12658 2s1652 2p1447 3s229.6 3p162.6 3d55|1s13474 2s1782 2p1565 3s257 3p184.3 3d69.4|1s14326 2s1921 2p1696 3s292.8 3p217 3d94.3|1s15200 2s2065 2p1824 3s326.7 3p242.3 3d112.4|1s16105 2s2216 2p1962 3s358.7 3p273.4 3d134.9|1s17038 2s2373 2p2105 3s392 3p302.7 3d156.6 4s43.8|1s17998 2s2532 2p2251 3s430.3 3p334.4 3d179.7 4s50.6|1s18986 2s2698 2p2402 3s466.6 3p365.8 3d203.4 4s56.4|1s20000 2s2866 2p2555 3s506.3 3p399.9 3d229.2 4s63.2|1s21044 2s3043 2p2716 3s544 3p427.7 3d255.4 4s69.5 4p40.7|1s22117 2s3224 2p2881 3s586.1 3p468.8 3d281.7 4s75 4p44.2|1s23220 2s3412 2p3051 3s628.1 3p504.8 3d309.1 4s81.4 4p48.4|1s24350 2s3604 2p3225 3s671.6 3p541.5 3d337.3 4s87.1 4p52.5|1s25514 2s3806 2p3409 3s719 3p583.3 3d370.6 4s97 4p60.1|1s26711 2s4018 2p3601 3s772 3p629.8 3d407.9 4s109.8 4p63.9|1s27940 2s4238 2p3799 3s827.2 3p677.9 3d446.9 4s122.9 4p73.5|1s29200 2s4465 2p4005 3s884.7 3p728.6 3d488.2 4s137.1 4p83.6|1s30491 2s4698 2p4215 3s940 3p781.8 3d531.9 4s153.2 4p95.6|1s31814 2s4939 2p4431 3s1006 3p837.5 3d577.2 4s169.4 4p103.3 4d41|1s33169 2s5188 2p4655 3s1072 3p893.7 3d623.9 4s186 4p123 4d49.6|1s34561 2s5453 2p4893 3s1149 3p961.1 3d681.4 4s213.2 4p145.9 4d68.3|1s35985 2s5714 2p5128 3s1211 3p1026 3d732.2 4s232.3 4p165 4d78.4|1s37441 2s5989 2p5373 3s1293 3p1088 3d786.6 4s253.5 4p183.1 4d91|1s38925 2s6266 2p5619 3s1362 3p1155 3d842.8 4s274.7 4p199.3 4d103.6|1s40443 2s6548 2p5870 3s1436 3p1216 3d891.2 4s291 4p212.1 4d109|1s41991 2s6835 2p6123 3s1511 3p1274 3d936.6 4s304.5 4p223.8 4d115.1|1s43569 2s7126 2p6379 3s1575 3p1332 3d989.6 4s319.2 4p230.8 4d120.5|1s45184 2s7428 2p6644 3s1650 3p1395 3d1037 4s331 4p242 4d120|1s46834 2s7737 2p6915 3s1723 3p1460 3d1094 4s347.2 4p253.5 4d129|1s48519 2s8052 2p7190 3s1800 3p1525 3d1140 4s360 4p266 4d129.8|1s50239 2s8376 2p7472 3s1881 3p1592 3d1203 4s378.6 4p276 4d142.6|1s51996 2s8708 2p7760 3s1968 3p1663 3d1255 4s396 4p296.9 4d150.5 5s45.6|1s53789 2s9046 2p8054 3s2047 3p1731 3d1308 4s414.2 4p306.6 4d153.6 5s49.9|1s55618 2s9394 2p8353 3s2128 3p1802 3d1367 4s432.4 4p320 4d160 5s49.3|1s57486 2s9751 2p8660 3s2206 3p1877 3d1427 4s449.8 4p335.5 4d167.6 5s50.6|1s59390 2s10116 2p8971 3s2307 3p1953 3d1487 4s470.9 4p350.4 4d175.5 5s54.7|1s61332 2s10486 2p9289 3s2398 3p2024 3d1547 4s480.5 4p356 4d185.9 5s52|1s63314 2s10870 2p9612 3s2491 3p2104 3d1609 4s506.8 4p376.9 4d200.2 5s57.3|1s65351 2s11271 2p9954 3s2601 3p2193 3d1684 4s538 4p399.9 4d214.9 5s64.2|1s67416 2s11682 2p10299 3s2708 3p2286 3d1758 4s563.4 4p421.7 4d231 5s69.7|1s69525 2s12100 2p10653 3s2820 3p2379 3d1834 4s594.1 4p445.9 4d248.5 5s75.6|1s71676 2s12527 2p11010 3s2932 3p2472 3d1909 4s625.4 4p470.8 4d265.9 4f41.5 5s83|1s73871 2s12968 2p11376 3s3049 3p2569 3d1988 4s658.2 4p496.8 4d284.3 4f51.9 5s84 5p49|1s76111 2s13419 2p11751 3s3174 3p2670 3d2070 4s691.1 4p523.1 4d302.5 4f62.1 5s95.2 5p53|1s78395 2s13880 2p12134 3s3296 3p2772 3d2154 4s725.4 4p549.3 4d321.4 4f72.6 5s101.7 5p56.2|1s80725 2s14353 2p12524 3s3425 3p2878 3d2240 4s762.1 4p578.4 4d342.3 4f85.5 5s107.2 5p62.9|1s83102 2s14839 2p12926 3s3562 3p2991 3d2331 4s802.2 4p611.1 4d366.6 4f101.7 5s127 5p70.7|1s85530 2s15347 2p13338 3s3704 3p3110 3d2427 4s846.2 4p646.5 4d393.3 4f119.7 5s136 5p80.5|1s88005 2s15861 2p13757 3s3851 3p3229 3d2525 4s891.8 4p683 4d421 4f139 5s147 5p91|1s90526 2s16388 2p14183 3s3999 3p3350 3d2623 4s939 4p720.9 4d449.7 4f159.3 5s159.3 5p101.4|1s93105 2s16939 2p14624 3s4149 3p3486 3d2729 4s995 4p753.7 4d483.8 4f184 5s177 5p113.3|1s95730 2s17493 2p15071 3s4317 3p3620 3d2836 4s1042 4p788.7 4d517.4 4f210 5s195 5p126 5d40|1s98404 2s18049 2p15525 3s4482 3p3745 3d2944 4s1097 4p821.7 4d551.4 4f238 5s214 5p139.3 5d48|1s101137 2s18639 2p15990 3s4652 3p3884 3d3054 4s1153 4p866.7 4d587.4 4f268 5s234 5p154 5d58|1s103922 2s19237 2p16457 3s4822 3p4025 3d3162 4s1208 4p938.7 4d616.2 4f299 5s254 5p168.7 5d68|1s106755 2s19840 2p16942 3s5002 3p4158 3d3279 4s1269 4p953.3 4d653.4 4f319 5s272 5p183 5d80|1s109651 2s20472 2p17431 3s5182 3p4307 3d3396 4s1330 4p1034 4d690 4f337.1 5s290 5p197.7 5d88.2 6s41.4|1s112601 2s21105 2p17927 3s5367 3p4450 3d3510 4s1387 4p1079 4d722 4f364.7 5s310 5p202 5d94 6s43|1s115606 2s21757 2p18427 3s5548 3p4596 3d3622 4s1439 4p1119 4d753 4f382 5s321 5p213.7 5d97.6 6s43.9|1s118669 2s22427 2p18940 3s5739 3p4745 3d3738 4s1501 4p1166 4d789 4f407.7 5s338 5p228.7 5d104.2 6s47|1s121791 2s23104 2p19460 3s5933 3p4891 3d3853 4s1559 4p1209 4d817.2 4f429.1 5s350 5p236.3 5d106.4 6s46|1s124982 2s23808 2p19991 3s6133 3p5045 3d3972 4s1620 4p1256 4d849.4 4f452.4 5s365 5p245.3 5d110 6s48|1s128241 2s24526 2p20530 3s6337 3p5204 3d4095 4s1684 4p1304 4d883.6 4f476 5s383 5p257 5d115.6 6s50|1s131556 2s25256 2p21080 3s6545 3p5363 3d4217 4s1748 4p1352 4d920.8 4f501.9 5s399 5p266.7 5d122.2 6s52|1s134939 2s26010 2p21641 3s6761 3p5526 3d4342 4s1813 4p1401 4d954.4 4f527.7 5s416 5p277 5d128 6s54".split("|");
  function pesMeas(z,n,l,outer){ var m=new RegExp("(?:^| )"+n+"spdf".charAt(l)+"([0-9.]+)").exec(PES_EDGE[z-1]||"");
    if(m) return {eV:+m[1],src:"edge"}; return outer&&IE1[z-1]&&!IE_EST[z]?{eV:IE1[z-1],src:"ie"}:null; }
  function pesLevels(z){ return configOf(z).map(function(x){ return {n:x[0],l:x[1],count:x[2],eV:MK.Ry*Math.pow(zEff(z,x[0],x[1])/(NSTAR[x[0]]||x[0]),2)}; }).sort(function(a,b){ return b.eV-a.eV; }); }

  /* ------------------------------------------------------------ questions
     Each type knows which elements it can ask about (ok), how to pick the
     rest of the question from a random stream (param), and how to build the
     question, check an answer, and explain it (make). A question is a key,
     "type:Z:param", so it can be stored for review and rebuilt exactly. */
  function neighbors(z,useGroup){
    var e=el(z), out=[];
    ELEMENTS.forEach(function(f){ var w=f[0]; if(w===z||w>96||!ARAD[w-1]||!ARAD[z-1]) return;
      if(useGroup ? (e[6]&&f[6]===e[6]&&Math.abs(f[7]-e[7])===1) : (f[7]===e[7]&&f[6]&&e[6]&&Math.abs(f[6]-e[6])<=3))
        if(Math.abs(ARAD[w-1]-ARAD[z-1])>=10) out.push(w); });
    return out;
  }
  function mainGroup(z){ var g=el(z)[6]; return g===1||g===2||(g>=13&&g<=18); }
  function valence(z){ var g=el(z)[6]; return z===2?2:(g<=2?g:g-10); }
  var ION={3:1,11:1,19:1,37:1,55:1,4:2,12:2,20:2,38:2,56:2,13:3,7:-3,15:-3,8:-2,16:-2,34:-2,9:-1,17:-1,35:-1,53:-1};
  function ppm(x){ return x>=10000?fmt(x/10000,x>=100000?0:1)+"%":x>=1?TT("{x} parts per million",{x:sci(x,2)}):x>=1e-3?TT("{x} parts per billion",{x:sci(x*1e3,2)}):TT("{x} parts per trillion",{x:sci(x*1e6,2)}); }
  function plainCfg(z){ return cfgText(configOf(z),false); }
  var QLABEL={n:TT("Neutrons"),q:TT("Charge"),z:TT("Atomic numbers"),r:TT("Atom size"),c:TT("Configurations"),g:TT("Name the configuration"),s:TT("Stable or radioactive"),d:TT("Density"),
    m:TT("Melting points"),b:TT("Blocks"),v:TT("Valence electrons"),i:TT("Ions"),o:TT("Where it was made"),y:TT("Discovery"),a:TT("Abundance"),w:TT("Common mistakes"),l:TT("Light")};
  /* the mistakes students actually make, each asked with the element's own
     numbers: the empty atom, orbit against orbital, the sign of binding
     energy, where a proton's mass is, which electrons an ion loses first, and
     where an atom's mass sits */
  /* the same order for everyone who is asked about this element, but not the same slot for the right answer every time */
  function mixed(a,seed){ var r=rng(seed>>>0), b=a.slice(); for(var i=b.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)), t=b[i]; b[i]=b[j]; b[j]=t; } return b; }
  var MIS=[
    /* hydrogen is left out: its nucleus is one proton, which r0·A^(1/3) does not describe */
    {ok:function(z){ return z>=2&&z<=96&&!!ARAD[z-1]; }, make:function(z){ var A=commonA(z), Rn=1.2*Math.pow(A,1/3), ratio=ARAD[z-1]*1000/Rn;
        /* the ratio is radius to radius, so it is also width to width: a nucleus a meter across gives an atom `ratio` meters across.
           The wrong choices are the right one moved by powers of ten, and where the right one sits among them depends on the element */
        var show=function(m){ return m>=1000?fmt(m/1000,0)+" km":fmt(m,0)+" m"; }, k=z%4, opts=[0,1,2,3].map(function(i){ return show(ratio*Math.pow(10,i-3+k)); }), right=opts[3-k];
        return {text:TT("If {el}'s nucleus were a ball 1 meter across, how wide would the whole atom be?",{el:lc(z),z:z}), choices:opts.map(function(s){ return {v:s,label:s}; }), tiles:[z],
          check:function(v){ return {ok:v===right, answer:right, right:right, why:TT("{El}'s atom is about {ARAD} pm in radius and its nucleus about {Rn} fm: {ratio} times smaller. Scale the nucleus up to a meter across and the atom is {right} across, with nothing but field in between. An atom is almost entirely empty.",{El:cap(lc(z)),ARAD:fmt(ARAD[z-1],0),Rn:fmt(Rn,1),ratio:fmt(ratio,0),right:right,z:z})}; }}; }},
    {ok:function(z){ return true; }, make:function(z){ var c=configOf(z), last=c[c.length-1], orb=last[0]+OLET[last[1]];
        var ch=[TT("travels around the nucleus in a circle, like a planet"),TT("is a cloud of probability with no path and no position until it is measured"),TT("sits still at one fixed distance from the nucleus"),TT("bounces between the shells")];
        return {text:TT("An electron in {el}'s {orb} orbital…",{el:lc(z),orb:orb,z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+7), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("An orbital is not an orbit. It is the shape of the electron's wave, |ψ|², which says where the electron is likely to be found; the electron has no path, and a measurement finds it somewhere in that cloud. A circling charge would radiate and spiral in within a billionth of a second (The math, step 3).")}; }}; }},
    {ok:function(z){ return z>=2&&z<=94; }, make:function(z){ var A=commonA(z), N=A-z, B=BA_MEAS[z+"-"+A]!=null?BA_MEAS[z+"-"+A]*A:bindingSEMF(z,A);
        var ch=[TT("more than {z} protons and {N} neutrons weigh apart, by {B} MeV/c²",{z:z,N:N,B:fmt(B,0)}),TT("less than {z} protons and {N} neutrons weigh apart, by {B} MeV/c²",{z:z,N:N,B:fmt(B,0)}),TT("exactly what {z} protons and {N} neutrons weigh apart",{z:z,N:N}),TT("less, by {A} atomic mass units",{A:A})];
        return {text:TT("{Iso}'s binding energy is {B} MeV. Its nucleus weighs…",{Iso:AtomI18N.iso(z,A,true),B:fmt(B,0)}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+7), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("Binding energy is energy that left when the nucleus formed, so the nucleus weighs less than its parts by B/c²: {B} MeV ÷ 931.5 MeV per u = {B2} u missing. That missing mass is what a reactor or a star gives back.",{B:fmt(B,0),B2:fmt(B/931.494,3)})}; }}; }},
    {ok:function(z){ return true; }, make:function(z){ var ch=[TT("the gluons, which are heavy"),TT("the energy of the quarks' motion and of the gluon field, E = mc²"),TT("electrons hidden inside the proton"),TT("the measurement is wrong")];
        return {text:TT("The three quarks in one of {el}'s protons have masses adding to about 9 MeV. The proton weighs 938 MeV. Where is the rest?",{el:lc(z),z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+7), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("Gluons have no mass at all. About 99 percent of a proton's mass is energy: the quarks moving at nearly the speed of light inside a femtometer, and the gluon field holding them, counted as mass by E = mc². Only about 1 percent is the quarks themselves.")}; }}; }},
    {ok:function(z){ return [21,22,23,25,26,27,28,30].indexOf(z)>=0; }, make:function(z){ var c=configOf(z), d=0; c.forEach(function(x){ if(x[0]===3&&x[1]===2) d=x[2]; });
        var ch=[TT("the two 4s electrons"),TT("two of the 3d electrons"),TT("one 4s and one 3d"),TT("the two electrons that were added last, from 3d")];
        return {text:TT("{El} is {cfg}. When it becomes {sym}²⁺, which electrons leave?",{El:cap(lc(z)),cfg:configStr(z,true),sym:el(z)[1],z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+7), tiles:[z],
          check:function(v){ return {ok:v==="0", answer:ch[0], right:"0", why:TT("The 4s electrons fill first but leave first: once the 3d orbitals hold electrons they sit lower in energy than 4s and shield the 4s from the nucleus. {sym}²⁺ is [Ar] 3d{sup}, with both 4s electrons gone.",{sym:el(z)[1],sup:supNum(d)})}; }}; }},
    {ok:function(z){ return true; }, make:function(z){ var me=z*0.00054858, mA=el(z)[3], pct=100*me/mA;
        var ch=[TT("in the electrons"),TT("in the nucleus"),TT("spread evenly through the atom"),TT("in the space between the nucleus and the electrons")];
        return {text:TT("Where is almost all of {el}'s mass?",{el:lc(z),z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+7), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("{El}'s {z, plural, one {# electron} other {# electrons}} together weigh {me} u, which is {pct} percent of its {mA} u. The rest is in the nucleus, which is tens of thousands of times narrower than the atom.",{El:cap(lc(z)),z:z,me:fmt(me,4),pct:fmt(pct,2),mA:fmt(mA,2)})}; }}; }}
  ];
  /* light: what a spectrum says about an atom, asked with hydrogen's own formula and with each element's measured lines */
  function visTwo(z){ var L=visLines(z); if(L.length<2) return null; var a=L[0][0], b=L[L.length-1][0]; return a-b>=60?[a,b]:null; }   /* its reddest and its bluest visible line */
  function balmerQ(n){ var L=bohrLine(1,n,2), right=n===3?"r":(n===4?"g":"v");
    var ch=[["r",TT("red, near 656 nm")],["g",TT("blue-green, near 486 nm")],["v",TT("violet, near 434 nm")],["u",TT("ultraviolet, near 122 nm, which the eye cannot see")]];
    return {text:TT("An electron in a hydrogen atom falls from level {n} to level 2. What light comes out?",{n:n}), choices:mixed(ch.map(function(c){ return {v:c[0],label:c[1]}; }),n*17+3), tiles:[1],
      check:function(v){ return {ok:v===right, answer:ch[n-3][1], right:right, why:TT("The energy is 13.6 eV × (1/2² − 1/{n}²) = {E} eV, and λ = hc/E = {w} nm. Falls that end on level 2 are hydrogen's visible lines: red from level 3, blue-green from level 4, violet from level 5. A fall to level 1 gives ultraviolet.",{n:n,E:fmt(L.E,2),w:fmt(L.w,0)})}; }}; }
  var LIGHTQ=[
    {ok:function(z){ return z===1; }, make:function(){ return balmerQ(3); }},
    {ok:function(z){ return z===1; }, make:function(){ return balmerQ(4); }},
    {ok:function(z){ return z===1; }, make:function(){ return balmerQ(5); }},
    {ok:function(z){ return !!visTwo(z); }, make:function(z){ var t=visTwo(z), red=fmt(t[0],0)+" nm", blue=fmt(t[1],0)+" nm";
        var ch=[["r",TT("the one at {w}",{w:red})],["b",TT("the one at {w}",{w:blue})],["s",TT("they carry the same energy")],["i",TT("it depends on how bright the light is")]];
        return {text:TT("Two of {el}'s spectral lines are at {a} and {b}. Which photon carries more energy?",{el:lc(z),a:red,b:blue,z:z}), choices:mixed(ch.map(function(c){ return {v:c[0],label:c[1]}; }),z*31+13), tiles:[z],
          check:function(v){ return {ok:v==="b", answer:ch[1][1], right:"b", why:TT("A photon's energy is E = hc/λ, so the shorter the wavelength, the more energy: {eb} eV at {b} against {ea} eV at {a}. Brightness is how many photons arrive, not how much each one carries.",{eb:fmt(1239.84/t[1],2),b:blue,ea:fmt(1239.84/t[0],2),a:red})}; }}; }},
    {ok:function(z){ return [1,11,12,20,26].indexOf(z)>=0; }, make:function(z){
        var ch=[TT("the Sun contains no {el}",{el:lc(z),z:z}),TT("{el} in the Sun's atmosphere absorbs those colors",{el:lc(z),z:z}),TT("{el} is what the Sun is mostly made of",{el:lc(z),z:z}),TT("the Sun's light bends around {el} atoms",{el:lc(z),z:z})];
        return {text:TT("The Sun's spectrum has dark lines exactly where {el} has bright ones. What does that show?",{el:lc(z),z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+17), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("An atom absorbs exactly the colors it can emit: the same jumps, run the other way. Cooler gas above the Sun's bright surface takes those colors out of the light, and each element leaves its own pattern of dark lines. That is how we know what a star is made of. It does not say how much: the Sun is mostly hydrogen and helium.")}; }}; }},
    {ok:function(z){ return z>2&&visLines(z).length>=2; }, make:function(z){
        var ch=[TT("its atoms are a different size"),TT("its electrons can only jump between its own fixed energy levels"),TT("its nucleus spins at its own rate"),TT("hotter elements glow in more colors")];
        return {text:TT("Why does {el} glow in its own set of colors, different from every other element's?",{el:lc(z),z:z}), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+19), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("Each line is one jump of an electron between two allowed energy levels, and the light carries off exactly the difference. The levels are set by the element's nuclear charge and its electrons, so no two elements have the same set of lines.")}; }}; }},
    {ok:function(z){ return z===2; }, make:function(z){
        var ch=[TT("there is too little helium in the Sun to notice"),TT("the Sun's surface is too cool to lift helium's electrons to the level that absorbs visible light"),TT("helium absorbs every color equally"),TT("helium's lines are hidden behind hydrogen's")];
        return {text:TT("Helium is the Sun's second most abundant element, yet the Sun's visible light shows no dark helium line. Why?"), choices:mixed(ch.map(function(s,i){ return {v:String(i),label:s}; }),z*31+23), tiles:[z],
          check:function(v){ return {ok:v==="1", answer:ch[1], right:"1", why:TT("Helium's visible lines start from an excited level about 21 eV up, and at the surface's 5,800 K almost no helium atom is there to absorb. Helium was found in 1868 as a bright line in the hotter gas above the surface, seen during an eclipse, 27 years before it was found on Earth.")}; }}; }}
  ];
  /* an answer of the wrong kind is sent back with a word about what is wanted, not graded as a miss */
  function wholeBad(v){ return /^\d+$/.test(normNum(v))?"":TT("Type a whole number."); }
  function nameBad(v){ return /^\s*\d+\s*$/.test(v)?TT("Type the element's name or symbol, not the number."):(nameOnly(v)?"":TT("Atom knows no element called \"{v}\". Check the spelling, or type its symbol.",{v:String(v).trim().slice(0,24)})); }
  var QTYPES={
    n:{ ok:function(z){ return (STABLE[z]||[]).length>0||(NOTABLE[z]||[]).length>0; },
        param:function(z,r){ var l=(STABLE[z]||[]).concat((NOTABLE[z]||[]).map(function(x){ return x[0]; })); return l[Math.floor(r()*l.length)]; },
        make:function(z,a){ return {text:TT("How many neutrons are in {iso}?",{iso:isoName(z,a)}), input:"numeric", hint:TT("Type a number"), bad:wholeBad,
          check:function(v){ var ok=+normNum(v)===a-z; return {ok:ok, answer:String(a-z),
            why:TT("The mass number, {a}, counts protons and neutrons together. Every {el} atom has {z, plural, one {# proton} other {# protons}}, so {a} − {z} = {n, plural, one {# neutron} other {# neutrons}}.",{a:a,el:lc(z),z:z,n:(a-z)})}; }}; }},
    q:{ ok:function(z){ return z<=56; },
        param:function(z,r){ var d=[1,2,-1,-2,3,-3][Math.floor(r()*6)]; return Math.max(0,z-d); },
        make:function(z,e){ return {text:TT("An atom has {z, plural, one {# proton} other {# protons}} and {e, plural, one {# electron} other {# electrons}}. What is its charge?",{z:z,e:e}), input:"text", hint:TT("For example +2, −1, or 0"), bad:function(v){ return isNaN(chargeOf(v))?TT("Type a charge, like +2, −1, or 0."):""; },
          check:function(v){ var q=z-e, qs=q>0?"+"+q:(q<0?"−"+(-q):"0"), ok=chargeOf(v)===q, nmA=anionName(z,q); return {ok:ok, answer:qs,
            why:TT("Each proton carries +1 and each electron −1, so the charge is {z} − {e} = {qs}.{q}",{z:z,e:e,qs:qs,q:(q>0?" "+TT("Losing electrons makes a positive ion."):(q<0?(nmA?" "+TT("Gaining electrons makes a negative ion, here the {anion} ion.",{anion:nmA}):" "+TT("Gaining electrons makes a negative ion.")):" "+TT("Equal numbers make a neutral atom.")))})}; }}; }},
    z:{ ok:function(){ return true; }, ident:true, param:function(){ return 0; },
        make:function(z){ return {text:TT("Which element has atomic number {z}?",{z:z}), input:"text", hint:TT("Type its name or symbol"), tiles:[], bad:nameBad,
          check:function(v){ var ok=nameOnly(v)===z; return {ok:ok, answer:nm(z)+" ("+el(z)[1]+")", why:(/^\s*\d+\s*$/.test(v)?TT("Type the element's name or symbol, not the number.")+" ":"")+TT("The atomic number is the number of protons, and it alone decides the element: every atom with {n, plural, one {# proton} other {# protons}} is {el}.",{n:z,z:z})}; }}; }},
    r:{ ok:function(z){ return z<=96&&neighbors(z,true).length+neighbors(z,false).length>0; },
        param:function(z,r){ var l=neighbors(z,true).concat(neighbors(z,false)); return l[Math.floor(r()*l.length)]; },
        make:function(z,w){ var a=[z,w].sort(function(x,y){ return x-y; }); return {text:TT("Which atom is bigger?"), choices:a.map(function(k){ return {v:k, label:nm(k)}; }), tiles:a,
          check:function(v){ var big=ARAD[z-1]>ARAD[w-1]?z:w, small=big===z?w:z, sameGroup=el(z)[6]===el(w)[6];
            var trend=sameGroup?(el(big)[7]>el(small)[7]):(big<small);
            return {ok:+v===big, answer:nm(big), right:big,
              why:TT("{El} (about {ARAD} pm) beats {other} (about {ARAD2} pm). {trend}",{El:cap(lc(big)),ARAD:ARAD[big-1],other:AtomI18N.theEl(small),ARAD2:ARAD[small-1],trend:(trend?(sameGroup?TT("Going down a group adds a whole new shell of electrons, so atoms grow."):TT("Across a period each step adds a proton that pulls the same shell in tighter, so atoms shrink from left to right.")):TT("This pair runs against the usual trend, which happens where electron shells fill unevenly.")),z:big})}; }}; }},
    c:{ ok:function(z){ return z<=36; }, param:function(){ return 0; },
        make:function(z){ return {text:TT("Type the electron configuration of {el}.",{el:lc(z),z:z}), input:"text", hint:TT("For example 1s2 2s2 2p4, or [He] 2s2 2p4"), bad:function(v){ return occOf(v)?"":TT("Type a configuration, like 1s2 2s2 2p4."); },
          check:function(v){ var occ=occOf(v), want={}, ok=!!occ; configOf(z).forEach(function(x){ want[x[0]+","+x[1]]=x[2]; });
            if(ok){ for(var k in want) if(occ[k]!==want[k]) ok=false; for(k in occ) if(occ[k]&&!want[k]) ok=false; }
            return {ok:ok, answer:plainCfg(z), why:TT("Electrons fill the lowest-energy subshells first: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. An s subshell holds 2, p holds 6, and d holds 10.{EXCEPT}",{EXCEPT:(EXCEPT[z]?" "+TT("{El} is an exception: {EXCEPT_WHY}.",{El:cap(lc(z)),EXCEPT_WHY:(EXCEPT_WHY[z]||TT("its subshells are close in energy"))}):""),z:z})}; }}; }},
    g:{ ok:function(z){ return z<=36&&z>2; }, ident:true, param:function(){ return 0; },
        make:function(z){ return {text:TT("Which element has the electron configuration {cfg}?",{cfg:plainCfg(z)}), input:"text", hint:TT("Type its name or symbol"), tiles:[], bad:nameBad,
          check:function(v){ var ok=nameOnly(v)===z; return {ok:ok, answer:nm(z)+" ("+el(z)[1]+")",
            why:TT("Count the electrons: {configOf} = {z}. A neutral atom has as many electrons as protons, so this is element {z2}, {el}.",{configOf:configOf(z).map(function(x){ return x[2]; }).join(" + "),z:z,z2:z,el:lc(z)})}; }}; }},
    s:{ ok:function(z){ return z<=94&&((STABLE[z]||[]).length>0||(NOTABLE[z]||[]).length>0); },
        param:function(z,r){ var st=STABLE[z]||[], nb=(NOTABLE[z]||[]).map(function(x){ return x[0]; }), ca=commonA(z);
          var pool=st.concat(nb).concat([ca+3,Math.max(z,ca-3)]).filter(function(a){ return nuclide(z,a).kind!=="unbound"; }); return pool[Math.floor(r()*pool.length)]; },
        make:function(z,a){ var info=nuclide(z,a); return {text:TT("Is {iso} stable or radioactive?",{iso:isoName(z,a)}), choices:[{v:"stable",label:TT("Stable")},{v:"radioactive",label:TT("Radioactive")}],
          check:function(v){ var right=info.kind==="stable"?"stable":"radioactive"; return {ok:v===right, answer:(right==="stable"?TT("Stable"):TT("Radioactive")), right:right, why:info.text}; }}; }},
    d:{ ok:function(z){ return el(z)[8]!=="gas"&&el(z)[9]&&z<=94; },
        param:function(z,r){ var l=ELEMENTS.filter(function(f){ return f[0]!==z&&f[8]!=="gas"&&f[9]&&f[0]<=94&&Math.abs(f[9]-el(z)[9])/Math.max(f[9],el(z)[9])>0.15; }); return l[Math.floor(r()*l.length)][0]; },
        make:function(z,w){ var a=[z,w].sort(function(x,y){ return x-y; }); return {text:TT("Which is denser?"), choices:a.map(function(k){ return {v:k,label:nm(k)}; }), tiles:a,
          check:function(v){ var big=el(z)[9]>el(w)[9]?z:w, small=big===z?w:z; return {ok:+v===big, answer:nm(big), right:big,
            why:TT("{El} packs {d1} grams into each cubic centimeter; {other}, {d2}. Density depends on how heavy the atoms are and how tightly they stack.",{El:cap(lc(big)),d1:fmt(el(big)[9],2),other:AtomI18N.theEl(small),d2:fmt(el(small)[9],2),z:big})}; }}; }},
    /* not helium (it needs pressure to freeze), carbon or arsenic (they turn
       straight to gas), astatine, francium, or fermium and up (predicted) */
    m:{ ok:function(z){ return el(z)[10]>0&&z<100&&[2,6,33,85,87].indexOf(z)<0; }, param:function(){ return 0; },
        make:function(z){ return {text:TT("Estimate: at what temperature does {el} melt, in °C?",{el:lc(z),z:z}), input:"text", hint:TT("Within 15 percent or 50 degrees counts"), bad:function(v){ return isFinite(parseFloat(normNum(v)))?"":TT("Type a number of degrees, like 660."); },
          check:function(v){ var K=el(z)[10], C0=K-273.15, g=parseFloat(normNum(v)), ok=isFinite(g)&&g>-273.15&&Math.abs(g-C0)<=Math.max(50,0.15*Math.abs(C0)), bp=el(z)[11];
            return {ok:ok, answer:fmt(C0,0)+" °C", why:TT("{El} melts at {C0} °C ({K} K). {K2}{K3}",{El:cap(lc(z)),C0:fmt(C0,0),K:fmt(K,0),K2:(K<298?(bp&&bp<298?TT("It boils at {bp} °C too, so on a normal day it is a gas.",{bp:fmt(bp-273.15,0)}):TT("That is below room temperature, so on a normal day it is a liquid.")):TT("So on a normal day it is a solid.")),K3:(K>2500?" "+TT("Only a few elements hold together this hard; their atoms share many electrons with their neighbors."):""),z:z})}; }}; }},
    /* lanthanum, lutetium, actinium, and lawrencium sit where tables disagree,
       and helium is s-block by its electrons but sits over the p-block */
    b:{ ok:function(z){ return [2,57,71,89,103].indexOf(z)<0; }, param:function(){ return 0; },
        make:function(z){ var bk=blockOf(z); return {text:TT("Which block of the periodic table is {el} in?",{el:lc(z),z:z}), choices:["s","p","d","f"].map(function(k){ return {v:k,label:TT("{k}-block",{k:k})}; }), tiles:[z],
          check:function(v){ return {ok:v===bk, answer:TT("{bk}-block",{bk:bk}), right:bk, why:TT("A block is named for the subshell being filled across that part of the table. {El}'s configuration is {cfg}, and it sits in the {bk}-block.",{El:cap(lc(z)),cfg:configStr(z,true),bk:bk,z:z})}; }}; }},
    v:{ ok:function(z){ return z<=86&&mainGroup(z); }, param:function(){ return 0; },
        make:function(z){ var n=valence(z); return {text:TT("How many electrons does {el} have in its outer shell?",{el:lc(z),z:z}), input:"numeric", hint:TT("Type a number"), bad:wholeBad,
          check:function(v){ return {ok:+normNum(v)===n, answer:String(n), why:TT("{z} Its configuration is {cfg}; the outer shell is the one with the highest number.",{z:(z===2?TT("Helium's only shell holds two electrons, and it is full."):TT("{El} is in group {g}, so it has {n, plural, one {# outer electron} other {# outer electrons}}.",{El:cap(lc(z)),g:el(z)[6],n:n,z:z})),cfg:configStr(z,true)})}; }}; }},
    i:{ ok:function(z){ return ION[z]!=null; }, param:function(){ return 0; },
        make:function(z){ var q=ION[z]; return {text:TT("Which ion does {el} usually form?",{el:lc(z),z:z}), choices:[1,2,3,-1,-2,-3].map(function(k){ return {v:String(k), label:(k>0?"+":"−")+Math.abs(k)}; }), tiles:[z],
          check:function(v){ var ng=z-q, nmA=anionName(z,q), n=Math.abs(q), ans=(q>0?"+":"−")+n, v2={El:cap(lc(z)),n:n,anion:nmA,sym:el(z)[1],sup:supNum(chargeStr(q)),noble:AtomI18N.theEl(ng),cfg:configStr(ng,true),z:z};
            return {ok:+v===q, answer:ans, right:String(q),
            why:(q>0?TT("{El} loses {n, plural, one {one electron} =2 {two electrons} =3 {three electrons} other {# electrons}} to become the {el} ion, {sym}{sup}. That leaves it with the same arrangement as {noble}, a noble gas: {cfg}.",v2)
                    :TT("{El} gains {n, plural, one {one electron} =2 {two electrons} =3 {three electrons} other {# electrons}} to become the {anion} ion, {sym}{sup}. That leaves it with the same arrangement as {noble}, a noble gas: {cfg}.",v2))}; }}; }},
    o:{ ok:function(z){ var m=ORIGIN[z-1]; if(!m||z>94) return false; var k=Object.keys(m).sort(function(a,b){ return m[b]-m[a]; }); return m[k[0]]>=0.5&&k[0]!=="h"; },
        param:function(z,r){ return Math.floor(r()*1e6); },
        make:function(z,seed){ var m=ORIGIN[z-1], top=Object.keys(m).sort(function(a,b){ return m[b]-m[a]; })[0], r=rng(seed+z), others=Object.keys(ORIGIN_KINDS).filter(function(k){ return k!==top&&k!=="h"; });
          var pick=[top]; while(pick.length<4&&others.length){ pick.push(others.splice(Math.floor(r()*others.length),1)[0]); }
          pick.sort(function(a,b){ return ORIGIN_KINDS[a].name<ORIGIN_KINDS[b].name?-1:1; });
          return {text:TT("Where was most of the Solar System's {el} made?",{el:lc(z),z:z}), choices:pick.map(function(k){ return {v:k,label:ORIGIN_KINDS[k].name}; }), tiles:[z],
          check:function(v){ return {ok:v===top, answer:ORIGIN_KINDS[top].name, right:top,
            why:TT("About {m} percent of it was made by {top}. Switch the table to the Origins lens to see every element's sources. (Shares after Johnson, 2019.)",{m:Math.round(m[top]*100),top:(top==="b"?TT("the Big Bang"):AtomI18N.low(ORIGIN_KINDS[top].name))})}; }}; }},
    y:{ ok:function(z){ return el(z)[12]>=1700&&z<=103; },
        param:function(z,r){ var y=el(z)[12], l=ELEMENTS.filter(function(f){ return f[0]!==z&&f[12]>=1700&&f[0]<=103&&Math.abs(f[12]-y)>=15; }); return l[Math.floor(r()*l.length)][0]; },
        make:function(z,w){ var a=[z,w].sort(function(x,y){ return x-y; }); return {text:TT("Which was discovered first?"), choices:a.map(function(k){ return {v:k,label:nm(k)}; }), tiles:a,
          check:function(v){ var first=el(z)[12]<el(w)[12]?z:w, later=first===z?w:z; return {ok:+v===first, answer:nm(first), right:first,
            why:TT("{El} was identified in {y1}{by1}; {other} in {y2}{by2}.",{El:cap(lc(first)),y1:el(first)[12],by1:(el(first)[13]?" ("+el(first)[13]+")":""),other:AtomI18N.theEl(later),y2:el(later)[12],by2:(el(later)[13]?" ("+el(later)[13]+")":""),z:first})}; }}; }},
    a:{ ok:function(z){ return el(z)[14]>0&&z<=92; },
        param:function(z,r){ var x=el(z)[14], l=ELEMENTS.filter(function(f){ return f[0]!==z&&f[14]>0&&f[0]<=92&&Math.max(f[14],x)/Math.min(f[14],x)>=10; }); return l[Math.floor(r()*l.length)][0]; },
        make:function(z,w){ var a=[z,w].sort(function(x,y){ return x-y; }); return {text:TT("Which is more common in Earth's crust?"), choices:a.map(function(k){ return {v:k,label:nm(k)}; }), tiles:a,
          check:function(v){ var more=el(z)[14]>el(w)[14]?z:w, less=more===z?w:z; return {ok:+v===more, answer:nm(more), right:more,
            why:TT("{El} makes up about {ppm} of Earth's crust by mass; {other}, about {ppm2}.",{El:cap(lc(more)),ppm:ppm(el(more)[14]),other:AtomI18N.theEl(less),ppm2:ppm(el(less)[14]),z:more})}; }}; }},
    w:{ ok:function(z){ return MIS.some(function(m){ return m.ok(z); }); },
        param:function(z,r){ var ks=[]; MIS.forEach(function(m,i){ if(m.ok(z)) ks.push(i); }); return ks[Math.floor(r()*ks.length)]; },
        make:function(z,i){ var m=MIS[i]; if(!m||!m.ok(z)) throw new Error(TT("no such question")); return m.make(z); }},
    l:{ ok:function(z){ return LIGHTQ.some(function(m){ return m.ok(z); }); },
        param:function(z,r){ var ks=[]; LIGHTQ.forEach(function(m,i){ if(m.ok(z)) ks.push(i); }); return ks[Math.floor(r()*ks.length)]; },
        make:function(z,i){ var m=LIGHTQ[i]; if(!m||!m.ok(z)) throw new Error(TT("no such question")); return m.make(z); }}
  };
  function makeQ(key){ if(!key) return null; var p=String(key).split(":"), t=QTYPES[p[0]], z=+p[1], par=+p[2];
    if(!t||!(z>=1&&z<=118)||!t.ok(z)||!isFinite(par)) return null;
    try{ var q=t.make(z,par); q.key=key; q.z=z; q.type=p[0]; return q; }catch(e){ return null; } }
  /* a new question about z, from the allowed types; questions that name the
     element in their answer are left out when the screen already names it */
  function newKey(z,r,o){ o=o||{};
    var types=Object.keys(QTYPES).filter(function(k){ return (!o.types||o.types.indexOf(k)>=0)&&!(o.avoidIdent&&QTYPES[k].ident)&&QTYPES[k].ok(z); });
    if(!types.length) return null;
    var t=types[Math.floor(r()*types.length)], par=QTYPES[t].param(z,r);
    return par==null?null:t+":"+z+":"+par; }

  /* ------------------------------------------------------------ challenges
     A challenge is a seed, a length, the question types, and the elements,
     written as a short code a teacher can share: A1.k3j9.10.nqcsb.H-He-C.
     Everyone who opens the same code gets the same questions in the same
     order, with nothing stored or sent anywhere. */
  function challengeParse(code){
    code=String(code||"").trim().replace(/^.*#challenge=/,"").replace(/^.*[?&]challenge=/,"");
    try{ code=decodeURIComponent(code); }catch(e){}
    var m=/^A1\.([0-9a-z]{1,8})\.(\d{1,2})\.([a-z]{1,20})\.([A-Za-z-]{1,600})$/.exec(code); if(!m) return null;
    var types=m[3].split("").filter(function(k,i,a){ return QTYPES[k]&&a.indexOf(k)===i; }), zs=m[4].split("-").map(function(s){ var z=SYM[s]; return z&&el(z)[1]===s?z:0; });
    if(!types.length||zs.indexOf(0)>=0||!zs.length) return null;
    var n=Math.max(1,Math.min(30,+m[2]));
    return {code:"A1."+m[1]+"."+n+"."+types.join("")+"."+zs.map(function(z){ return el(z)[1]; }).join("-"), seed:parseInt(m[1],36), n:n, types:types, zs:zs};
  }
  function challengeMake(zs,n,types,seed){
    seed=seed==null?Math.floor(Math.random()*2e9):seed;
    return "A1."+(seed>>>0).toString(36)+"."+Math.max(1,Math.min(30,n))+"."+types.join("")+"."+zs.map(function(z){ return el(z)[1]; }).join("-");
  }
  function challengeKeys(ch){
    var r=rng(ch.seed^0x9e3779b9), keys=[], guard=0;
    while(keys.length<ch.n&&guard<ch.n*30){ guard++;
      var z=ch.zs[Math.floor(r()*ch.zs.length)], k=newKey(z,r,{types:ch.types});
      if(k&&(keys.indexOf(k)<0||guard>ch.n*20)) keys.push(k); }
    return keys;
  }

  /* ------------------------------------------------------------ the math: pure helpers */
  /* The physics behind the Math tab, outside the labs' mount so the labs'
   self-test can check it: constants, hydrogen-like levels and orbitals,
   Slater's shielding term by term, and MathML builders. */
  var MK={a0:52.9177210544, Ry:13.605693122990, alpha:7.2973525643e-3, mec2:0.51099895069, hc:1239.841984, ke2:1.43996448,
    c:299792458, re:2.8179403205e-15, me:9.1093837139e-31, e:1.602176634e-19, kC:8.9875517862e9, G:6.67430e-11, mpkg:1.67262192595e-27,
    mp:938.27208943, mn:939.56542194, u:931.49410372, mpi:139.57039, hbarc:197.3269804, h:6.62607015e-34, mu:2.16, md:4.70, r0:1.2, rp:0.84075};
  /* ---- MathML, written by hand: small helpers keep it legible */
  function mi(s){ return '<mi>'+s+'</mi>'; } function mn_(s){ return '<mn>'+s+'</mn>'; } function mo(s){ return '<mo>'+s+'</mo>'; }
  function mrow(){ return '<mrow>'+[].slice.call(arguments).join('')+'</mrow>'; }
  function mfrac(a,b){ return '<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>'; }
  function msup(a,b){ return '<msup><mrow>'+a+'</mrow><mrow>'+b+'</mrow></msup>'; }
  function msub(a,b){ return '<msub><mrow>'+a+'</mrow><mrow>'+b+'</mrow></msub>'; }
  function msubsup(a,b,c){ return '<msubsup><mrow>'+a+'</mrow><mrow>'+b+'</mrow><mrow>'+c+'</mrow></msubsup>'; }
  function msqrt(a){ return '<msqrt>'+a+'</msqrt>'; }
  function MM(x){ return '<math display="block">'+x+'</math>'; }
  var Zeff_=msub(mi("Z"),mi("eff")), hbar_=mi("ℏ"), eq_=mo("="), pi_=mi("π");
  /* ---- element numbers */
  function outerN(z){ var n=0; configOf(z).forEach(function(x){ if(x[0]>n) n=x[0]; }); return n; }
  /* the outermost electron: highest n, then highest l. Usually an s or p
     electron; palladium (4d¹⁰, no 5s) is the one atom where it is a d */
  function outerSub(z){ var c=configOf(z), b=null; c.forEach(function(x){ if(!b||x[0]>b[0]||(x[0]===b[0]&&x[1]>b[1])) b=x; }); return b||c[c.length-1]; }
  function ionName(z){ if(z===1) return AtomI18N.elWord(1); return el(z)[1]+supNum(z-1)+"⁺"; }
  function ionWords(z){ return z===1?TT("hydrogen, with its one electron"):TT("{el} with all but one electron stripped away ({ionName})",{el:lc(z),ionName:ionName(z),z:z}); }
  function nucMass(z){ if(z<=3) return HY[z].m; return commonA(z)*MK.u; }
  function redF(z){ return 1/(1+MK.mec2/nucMass(z)); }
  function bohrE(z,n){ return -MK.Ry*z*z*redF(z)/(n*n); }
  function bohrLine(z,nu,nl){ var E=MK.Ry*z*z*redF(z)*(1/(nl*nl)-1/(nu*nu)); return {E:E, w:MK.hc/E}; }
  /* each kind of light is one whole phrase, so a language can say "visible red" in its own order */
  function lightWord(w){ return w<10?TT("X-rays",{}):(w<380?TT("ultraviolet",{}):(w<=750?(w<450?TT("visible violet",{}):w<495?TT("visible blue",{}):w<570?TT("visible green",{}):w<590?TT("visible yellow",{}):w<620?TT("visible orange",{}):TT("visible red",{})):(w<1e6?TT("infrared",{}):TT("radio",{})))); }
  /* a short time with its unit, as one phrase a language can order and inflect: "1.64 picoseconds" */
  function timeWords(s){ var u=[1e-15,1e-12,1e-9,1e-6,1e-3,1], k=0; u.forEach(function(x,i){ if(s>=x) k=i; });
    var n=fmt(s/u[k],s/u[k]<10?2:1);
    return k===0?TT("{n} femtoseconds",{n:n}):k===1?TT("{n} picoseconds",{n:n}):k===2?TT("{n} nanoseconds",{n:n}):k===3?TT("{n} microseconds",{n:n}):k===4?TT("{n} milliseconds",{n:n}):TT("{n} seconds",{n:n}); }
  /* Slater's shielding for one electron, term by term. It must sum to what
     zEff() returns, and the labs' self-test checks that for every element. */
  function slaterParts(z,n,l){
    var g=slaterGroups(z), gi=-1, target=(l<=1)?(n+"sp"):(n+LET[l]), isSP=l<=1, parts=[];
    g.forEach(function(o,i){ if(o.key===target) gi=i; });
    if(gi<0) return {S:0, Zeff:z, parts:[]};
    g.forEach(function(o,i){ var c=o.count, f=0, cnt=c, name=o.l<=1?(o.n===1?"1s":TT("{n}s and {n2}p",{n:o.n,n2:o.n})):o.n+LET[o.l];
      if(i===gi){ cnt=c-1; f=(n===1&&l===0)?0.30:0.35; name=TT("the other {sub} electrons",{sub:name}); }
      else if(isSP){ if(o.n===n) f=0.35; else if(o.n===n-1) f=0.85; else if(o.n<n-1) f=1.00; }
      else if(i<gi) f=1.00;
      if(cnt>0&&f>0) parts.push({name:name, cnt:cnt, f:f, s:cnt*f}); });
    var S=parts.reduce(function(a,p){ return a+p.s; },0);
    return {S:S, Zeff:Math.max(1,z-S), parts:parts};
  }
  /* hydrogen-like orbitals: exact radial functions and real angular parts */
  function lag(k,a,x){ if(k===0) return 1; var L0=1, L1=1+a-x; for(var i=1;i<k;i++){ var L2=((2*i+1+a-x)*L1-(i+a)*L0)/(i+1); L0=L1; L1=L2; } return L1; }
  function fac(n){ var f=1; for(var i=2;i<=n;i++) f*=i; return f; }
  function radial(n,l,zr,r){ /* r in units of a0 */ var rho=2*zr*r/n, N=Math.sqrt(Math.pow(2*zr/n,3)*fac(n-l-1)/(2*n*fac(n+l)));
    return N*Math.exp(-rho/2)*Math.pow(rho,l)*lag(n-l-1,2*l+1,rho); }
  function legendre(l,m,x){ m=Math.abs(m); var pmm=1, s=Math.sqrt(Math.max(0,1-x*x)), f=1, i;
    for(i=1;i<=m;i++){ pmm*=-f*s; f+=2; } if(l===m) return pmm;
    var pm1=x*(2*m+1)*pmm; if(l===m+1) return pm1; var pll=0;
    for(i=m+2;i<=l;i++){ pll=(x*(2*i-1)*pm1-(i+m-1)*pmm)/(i-m); pmm=pm1; pm1=pll; } return pll; }
  function angular(l,m,th,ph){ var P=legendre(l,m,Math.cos(th)); return m===0?P:(m>0?P*Math.cos(m*ph):P*Math.sin(-m*ph)); }
  var OLET="spdfgh";
  function orbName(n,l,m){ var nm2=n+OLET[l]; if(l===1) return nm2+["y","z","x"][m+1]; if(l===2) return nm2+["xy","yz","z²","xz","x²−y²"][m+2]; return nm2+(m?" (m = "+m+")":""); }
  function extentA0(n,l,zr){ var rmax=1, pmax=0, i, r, p, last=1;
    for(i=1;i<=600;i++){ r=i*(4*n*n+8)/(600*zr); p=r*r*Math.pow(radial(n,l,zr,r),2); if(p>pmax) pmax=p; }
    for(i=1;i<=600;i++){ r=i*(4*n*n+8)/(600*zr); p=r*r*Math.pow(radial(n,l,zr,r),2); if(p>pmax*0.004) last=r; }
    return last*1.08; }

  function mspace(){ return '<mspace width="0.6em"></mspace>'; }
  function mtext(s){ return '<mtext>'+esc(s)+'</mtext>'; }
  /* the orbital one shell up and one step of l up, same m: it is dipole-
   allowed from this one, and close enough in size to show the sloshing */
function mixPartner(n,l,m){ if(n<5) return [n+1,l+1,m]; if(l===0) return [n-1,1,0]; var l2=l-1; return [n-1,l2,Math.max(-l2,Math.min(l2,m))]; }
function sig(x,d){ if(!x) return 0; var e=Math.floor(Math.log10(Math.abs(x)))-d+1, p=Math.pow(10,e); return Math.round(x/p)*p; }
function subNum(n){ return String(n).split("").map(function(c){ return "₀₁₂₃₄₅₆₇₈₉".charAt(+c); }).join(""); }

  /* ------------------------------------------------------------ 2.4: the Particles lab's four new parts, as data and arithmetic
     Fermions and bosons, gluons and color, the Higgs up close, and reactions and antimatter. Every number here is read from SMP
     and MK (PDG 2026, CODATA 2022) or carries its source beside it; the drawing and the words are in labs-sm2.js. The research
     notes these numbers were checked against are kept outside the repository (atom-research, December 12, 2026). */

  /* spin as a number, read from SMP's spin field ("1/2", "1", "0"): half an odd whole number is a fermion, a whole number a boson */
  function smSpin(p){ var m=/^(\d+)(?:\/(\d+))?$/.exec(String(p.spin)); return m?(+m[1])/(m[2]?+m[2]:1):NaN; }
  function smFermion(p){ var h=smSpin(p)*2; return Math.abs(h-Math.round(h))<1e-9&&Math.round(h)%2===1; }
  function smKinds(){ var f=[], b=[]; SMP.forEach(function(p){ (smFermion(p)?f:b).push(p.id); }); return {f:f, b:b}; }

  /* the levels lab: n identical particles on a ladder of `levels` levels, lowest first. Fermions take two to a level (one spin up,
     one spin down: the exclusion principle); bosons may all share the lowest. Returns the count on each level. */
  var LADDER=5;
  function fillLevels(n, fermion, levels){ var L=[], i; levels=levels||LADDER; for(i=0;i<levels;i++) L.push(0);
    if(!fermion){ L[0]=n; return L; }
    for(i=0;i<levels&&n>0;i++){ L[i]=Math.min(2,n); n-=L[i]; } return L; }

  /* color: three charges; a gluon carries one color and one anticolor (3 × 3 pairings), less the one colorless mix */
  var SM_COLORS=3;
  function gluonCount(){ return SM_COLORS*SM_COLORS-1; }
  /* the strong coupling at the Z boson's mass, PDG 2026, Review 1 (Physical Constants), Table 1.1, revised May 2026 */
  var ALPHA_S={v:0.1180, u:0.0009};

  /* where the proton's mass comes from: lattice QCD, MS-bar scheme at 2 GeV. Y.-B. Yang, J. Liang, Y.-J. Bi, Y. Chen, T. Draper,
     K.-F. Liu, Z. Liu, "Proton Mass Decomposition from the QCD Energy Momentum Tensor", Phys. Rev. Lett. 121, 212001 (2018),
     arXiv:1808.08677; the published abstract's percentages (the arXiv abstract says 33 and 37 for the first two). The four add to
     100. u is the statistical and systematic uncertainty, in points. */
  var PMASS=[{k:"quark", p:32, u:[4,4]}, {k:"glue", p:36, u:[5,4]}, {k:"anomaly", p:23, u:[1,1]}, {k:"masses", p:9, u:[2,1]}];
  /* the share of the proton's mass the Higgs field gives its three quarks, from SMP's running masses and the proton's mass in MK */
  function higgsShare(){ return (2*smP("u").mev+smP("d").mev)/MK.mp; }

  /* the Higgs boson's decays as the Standard Model predicts them for a mass of 125 GeV: PDG 2026, Review 11 (Status of Higgs Boson
     Physics; Cepeda, Reina, and Savard), Table 11.2, compiled from the LHC Higgs Working Group. st: obs (observed), ev (evidence
     only), no (not yet seen), with the year the observation or the first evidence was published:
       gamma gamma and ZZ*: the discovery papers, ATLAS and CMS, Phys. Lett. B 716 (2012) 1 and 30;
       WW*: ATLAS, 6.1 standard deviations, Phys. Rev. D 92 (2015) 012006;
       tau tau: CMS, 5.9, Phys. Lett. B 779 (2018) 283;
       b bbar: ATLAS 5.4, Phys. Lett. B 786 (2018) 59, and CMS 5.6, Phys. Rev. Lett. 121 (2018) 121801;
       mu mu: CMS 3.0, JHEP 01 (2021) 148 (ATLAS 3.4 in Phys. Rev. Lett. 135 (2025) 231802; ATLAS 4.3, preliminary, CERN,
         December 8, 2026);
       Z gamma: ATLAS and CMS together, 3.4, Phys. Rev. Lett. 132 (2024) 021803;
       c cbar and gg: not observed (PDG 2026, Section 11.3.1; gg is not searched for directly).
     The predicted total width is 4.1 MeV (same review, Section 11.2.5.3); the measured one, PDG 2026's average, 3.0 +1.5 -0.7 MeV. */
  var HDEC=[{c:"bb̄", br:0.582, st:"obs", y:2018}, {c:"WW*", br:0.214, st:"obs", y:2015}, {c:"gg", br:0.0818, st:"no"},
    {c:"ττ", br:0.0627, st:"obs", y:2018}, {c:"cc̄", br:0.0289, st:"no"}, {c:"ZZ*", br:0.0262, st:"obs", y:2012},
    {c:"γγ", br:0.00227, st:"obs", y:2012}, {c:"Zγ", br:0.00153, st:"ev", y:2024}, {c:"μμ", br:0.000218, st:"ev", y:2021}];
  var H_WIDTH=4.1, H_WIDTH_MEAS=[3.0, 1.5, 0.7];

  /* mesons: a quark and an antiquark, keyed quark-antiquark. Masses from the PDG 2026 Summary Tables (light unflavored mesons and
     strange mesons): pi+- 139.57039 MeV, pi0 134.9768 MeV, K+- 493.677 MeV. The neutral kaons are named without a mass here, and
     strange-antistrange makes no meson Atom lists. The pi0 is a quantum mix of up-antiup and down-antidown. */
  var MESON={"u-u":{s:"π⁰", m:134.9768}, "d-d":{s:"π⁰", m:134.9768}, "u-d":{s:"π⁺", m:139.57039}, "d-u":{s:"π⁻", m:139.57039},
    "u-s":{s:"K⁺", m:493.677}, "s-u":{s:"K⁻", m:493.677}, "d-s":{s:"K⁰", m:null}, "s-d":{s:"K̄⁰", m:null}, "s-s":{s:"", m:null}};
  function meson(q, a){ var M=MESON[q+"-"+a]||{s:"", m:null}; return {q3:smP(q).q3-smP(a).q3, sym:M.s, mev:M.m}; }

  /* "Can this happen?": the particles in the reactions, and what each one carries. q3 is the charge in thirds of e, B the baryon
     number, L the electron, muon, and tau numbers, f 1 for a fermion, m the mass in MeV. A neutrino's mass is under 0.45 eV
     (NU_EV) and counts as zero. Masses: SMP and MK; the pions from the PDG 2026 Summary Tables (above). */
  var RP={p:{h:"p", q3:3, B:1, L:[0,0,0], f:1, m:MK.mp}, n:{h:"n", q3:0, B:1, L:[0,0,0], f:1, m:MK.mn},
    "e-":{h:"e⁻", q3:-3, B:0, L:[1,0,0], f:1, m:smP("e").mev}, "e+":{h:"e⁺", q3:3, B:0, L:[-1,0,0], f:1, m:smP("e").mev},
    "mu-":{h:"μ⁻", q3:-3, B:0, L:[0,1,0], f:1, m:smP("mu").mev}, "mu+":{h:"μ⁺", q3:3, B:0, L:[0,-1,0], f:1, m:smP("mu").mev},
    ve:{h:"ν<sub>e</sub>", q3:0, B:0, L:[1,0,0], f:1, m:0}, "ve~":{h:"ν̄<sub>e</sub>", q3:0, B:0, L:[-1,0,0], f:1, m:0},
    vm:{h:"ν<sub>μ</sub>", q3:0, B:0, L:[0,1,0], f:1, m:0}, "vm~":{h:"ν̄<sub>μ</sub>", q3:0, B:0, L:[0,-1,0], f:1, m:0},
    "pi+":{h:"π⁺", q3:3, B:0, L:[0,0,0], f:0, m:MESON["u-d"].m}, pi0:{h:"π⁰", q3:0, B:0, L:[0,0,0], f:0, m:MESON["u-u"].m},
    g:{h:"γ", q3:0, B:0, L:[0,0,0], f:0, m:0}};
  /* the cases, and what nature says. v: yes (seen), no (never seen), nucleus (a free particle cannot, a nucleus can). Numbers:
       n: mean life 878.3 s; mu: 2.1969811 microseconds; pi+: 2.6033e-8 s, to mu+ nu_mu 99.9877 percent; pi0: 8.43e-17 s, to two
       photons 98.823 percent (PDG 2026 Summary Tables: N baryons, leptons, light unflavored mesons);
       fluorine-18: half-life 109.77 minutes (ENSDF, A = 18 evaluation, Tilley et al., Nucl. Phys. A595, 1 (1995), via NuDat 3);
       the proton: p -> e+ pi0 has a partial lifetime over 2.4e34 years at 90 percent confidence (Super-Kamiokande I-IV,
       April 1996 to May 2018, Phys. Rev. D 102, 112011 (2020), arXiv:2010.16098). Super-Kamiokande's limit for p -> e+ gamma is
       not in Atom's sources, so the sentence quotes the e+ pi0 search and says so. */
  var RX=[{id:"n", a:["n"], b:["p","e-","ve~"], v:"yes"}, {id:"mu", a:["mu-"], b:["e-","ve~","vm"], v:"yes"},
    {id:"pi", a:["pi+"], b:["mu+","vm"], v:"yes"}, {id:"pi0", a:["pi0"], b:["g","g"], v:"yes"},
    {id:"pet", a:["p"], b:["n","e+","ve"], v:"nucleus"}, {id:"ann", a:["e+","e-"], b:["g","g"], v:"yes"},
    {id:"pdec", a:["p"], b:["e+","g"], v:"no"}, {id:"nbad", a:["n"], b:["p","e-"], v:"no"}];
  var RX_NUM={n:878.3, mu:2.1969811, pi:26.033, piBr:99.9877, pi0:8.43, pi0Br:98.823, f18:109.77, pLim:2.4};
  /* the books a reaction keeps: each quantity before and after, and whether it is kept. Mass is kept when what comes out is no
     heavier than what goes in; spin when the number of fermions changes by an even number (half-whole spins pair up). */
  function rxCheck(c){ var sum=function(list, f){ return list.reduce(function(s, k){ return s+f(RP[k]); }, 0); }, r={};
    r.q=[sum(c.a, function(x){ return x.q3; }), sum(c.b, function(x){ return x.q3; })];
    r.B=[sum(c.a, function(x){ return x.B; }), sum(c.b, function(x){ return x.B; })];
    r.L=[0,1,2].map(function(i){ return [sum(c.a, function(x){ return x.L[i]; }), sum(c.b, function(x){ return x.L[i]; })]; });
    r.f=[sum(c.a, function(x){ return x.f; }), sum(c.b, function(x){ return x.f; })];
    r.m=[sum(c.a, function(x){ return x.m; }), sum(c.b, function(x){ return x.m; })];
    r.ok={q:r.q[0]===r.q[1], B:r.B[0]===r.B[1], L:r.L.map(function(x){ return x[0]===x[1]; }), f:(r.f[0]-r.f[1])%2===0, m:r.m[1]<r.m[0]};
    r.laws=r.ok.q&&r.ok.B&&r.ok.L.every(Boolean)&&r.ok.f;
    r.verdict=r.laws?(r.ok.m?"yes":"nucleus"):"no";
    return r; }
  /* a positron and an electron, nearly at rest, leave as two photons sharing their energy: each carries one electron's mass */
  function annihilationKeV(){ return smP("e").mev*1000; }

  /* ------------------------------------------------------------ Up and coming (2.4)
     Twenty-seven results that are new, under way, or still argued about, as of December 2026, in six groups. Each has a status, the
     date of its newest source, a plain explanation, a few key numbers, and its sources. The research behind them opened each source
     on December 12, 2026 and wrote down what it could not confirm; that is honored here: no nuclear clock is described as losing
     "one second in N million years" (the sources disagree), the island of stability gets no numbers (none were opened), the
     LHCb count of new hadrons is left out (no LHCb source), and where sources differ (92 antiprotons in CERN Courier, "around 100"
     from MPIK) the CERN figure is used.
     A number in a value is written {1.2} and shown in the reader's notation; a year is written plain. Links name the source by its
     arXiv number or its site, never by a title in English. */
  var NEXT_G=[["nu",TT("Neutrinos",{})],["mw",TT("The muon and the W")],["hc",TT("The Higgs and new colliders")],
    ["ca",TT("Clocks and antimatter")],["dm",TT("Dark matter and new hadrons")],["el",TT("Elements, neutrons, and protons")]];
  var NEXT_ST={measured:TT("Measured",{}), limit:TT("Limit only"), hint:TT("A hint"), building:TT("Being built"), planned:TT("Planned",{}),
    decision:TT("Decision due"), hold:TT("On hold"), achieved:TT("Achieved",{}), paused:TT("Paused",{}), prediction:TT("Prediction",{}),
    disputed:TT("Disputed",{}), settled:TT("Settled",{}), open:TT("Open puzzle"), searching:TT("Still searching")};
  var AX="https://arxiv.org/abs/";
  var NEXT=[
    /* ---- neutrinos */
    {id:"katrin", g:"nu", st:"limit", d:"2026-10", t:TT("Weighing the neutrino"),
     x:TT("Neutrinos have mass, but nobody knows how much. KATRIN, in Karlsruhe, Germany, weighs them indirectly: it measures, very precisely, the energies of electrons from the beta decay of tritium near the highest energy they can have. Its best result, from 259 days of data, puts the neutrino's mass below 0.45 electron volts, and with all its data it expects to reach about 0.3."),
     n:[["< {0.45} eV",TT("the neutrino's mass at most (90 percent confidence)")],["{0.3} eV",TT("the sensitivity KATRIN aims for with all its data")]],
     s:[[AX+"2406.13516","2024-06"],[AX+"2601.00248","2026-10"]]},
    {id:"juno", g:"nu", st:"hint", d:"2026-09", t:TT("JUNO: a first hint of which neutrino is heaviest"),
     x:TT("JUNO is a 20,000-ton ball of liquid, 700 meters underground in southern China, that flashes when an antineutrino hits it; the antineutrinos come from nuclear reactors about 52 kilometers away. Running since August 2025, it has already measured two of the numbers that govern how neutrinos change kind more precisely than all earlier experiments together. Together with accelerator data it slightly favors the ordering in which the third neutrino is the heaviest, at about 2 standard deviations: a hint, not a discovery."),
     n:[["({7.388} ± {0.078}) × 10⁻⁵ eV²",TT("the smaller difference between the neutrino masses squared")],["{2.1}σ",TT("the strength of the hint for the normal ordering")],["{207.2}",TT("days of data in the September 2026 result")]],
     s:[[AX+"2609.37895","2026-09"],["https://english.ihep.cas.cn/nw/han/y26/202606/t20260610_1161472.html","2026-06"]]},
    {id:"dune", g:"nu", st:"building", d:"2026-06", t:TT("DUNE: a neutrino beam through the Earth"),
     x:TT("The Deep Underground Neutrino Experiment will send the world's most intense neutrino beam 1,300 kilometers through the Earth, from Fermilab near Chicago to giant tanks of liquid argon in South Dakota. Comparing how neutrinos and antineutrinos change kind on the way could show whether nature treats matter and antimatter differently. First beam physics is planned for 2031; an April 2026 review found construction bids well above estimates, so that date could slip."),
     n:[["{1300} km",TT("from Fermilab to the far detectors")],["{1.2} MW",TT("beam power in the first phase")],["2031",TT("planned start of beam physics")]],
     s:[["https://arxiv.org/html/2503.23744v1","2025-03"],["https://pac.fnal.gov/wp-content/uploads/2026/06/Public_PAC_Report_April_2026.pdf","2026-06"]]},
    {id:"hyperk", g:"nu", st:"building", d:"2025-08", t:TT("Hyper-Kamiokande: a giant new tank of water"),
     x:TT("Hyper-Kamiokande is a tank of ultra-pure water being built 600 meters under a mountain in Hida, Japan, with a usable volume 8.4 times that of Super-Kamiokande. It will catch neutrinos sent 295 kilometers from the J-PARC accelerator, and neutrinos from the Sun, the air, and exploding stars, and it will watch for protons decaying. Its main cavern was finished on July 31, 2025, and it is scheduled to start in 2028."),
     n:[["{260000} m³",TT("of ultra-pure water")],["> {20000}",TT("new light sensors")],["2028",TT("scheduled start")]],
     s:[["https://www.icrr.u-tokyo.ac.jp/prwps/wp-content/uploads/HKpressrelease_v1.9_2.pdf","2025-08"],[AX+"1805.04163","2018-05"]]},
    {id:"0vbb", g:"nu", st:"searching", d:"2026-03", t:TT("Is the neutrino its own antiparticle?"),
     x:TT("If the neutrino is its own antiparticle, some nuclei should be able to give off two electrons and no neutrinos at all, a decay that would make matter without making antimatter. KamLAND-Zen in Japan watched 745 kilograms of xenon enriched in xenon-136 and saw none, so that decay must take longer than 3.8 × 10²⁶ years. Planned experiments with a ton or more of material, LEGEND-1000 and nEXO, aim to reach about 10²⁸ years."),
     n:[["> {3.8} × 10²⁶",TT("years: the shortest half-life still allowed for xenon-136 (90 percent confidence)")],["{745} kg",TT("of enriched xenon watched by KamLAND-Zen")],["~10²⁸",TT("years: what LEGEND-1000 and nEXO aim to reach")]],
     s:[[AX+"2406.11438","2026-03"],[AX+"2107.11462","2021-07"],[AX+"2106.16243","2021-06"]]},
    /* ---- the muon and the W */
    {id:"g2", g:"mw", st:"measured", d:"2026-04", t:TT("The muon's magnetism: experiment and theory agree"),
     x:TT("The muon, a heavy cousin of the electron, behaves like a tiny magnet whose strength can be both measured and calculated. In June 2025 Fermilab's Muon g-2 experiment gave its final value, to 127 parts per billion, and a new Standard Model prediction that uses lattice QCD for the hardest piece agrees with it. The prediction is about four times less precise than the measurement, and an older way of computing that piece gives answers that disagree with each other, so the test goes on."),
     n:[["{127} ppb",TT("the precision of Fermilab's final measurement")],["({38} ± {63}) × 10⁻¹¹",TT("experiment minus theory: no gap at today's precision")]],
     s:[[AX+"2506.03069","2025-06"],[AX+"2505.21476","2025-05"],[AX+"2407.10913","2026-04"]]},
    {id:"wmass", g:"mw", st:"measured", d:"2026-05", t:TT("The W boson's mass: one stubborn outlier"),
     x:TT("The Standard Model predicts the W boson's mass from other measurements. In 2022 Fermilab's CDF experiment reported a W noticeably heavier than predicted, which could have pointed to unknown particles. ATLAS (2024) and CMS (2026) have since measured values that match the prediction, and the 2026 world average, which leaves CDF out, agrees with it. Nobody has found what makes the CDF result different."),
     n:[["{80362.5} ± {7.7} MeV",TT("the 2026 world average, without CDF")],["{80357} ± {6} MeV",TT("the Standard Model's prediction")],["{80433.5} ± {9.4} MeV","CDF, 2022"]],
     s:[["https://pdg.lbl.gov/2026/reviews/rpp2026-rev-w-mass.pdf","2026-05"],[AX+"2403.15085","2024-03"],[AX+"2412.13872","2026-04"],["https://news.fnal.gov/2022/04/cdf-collaboration-at-fermilab-announces-most-precise-ever-measurement-of-w-boson-mass/","2022-04"]]},
    /* ---- the Higgs and new colliders */
    {id:"hh", g:"hc", st:"limit", d:"2026-02", t:TT("Does the Higgs boson pull on itself?"),
     x:TT("The shape of the Higgs field depends partly on how strongly Higgs bosons interact with each other. That shows up when one collision makes two Higgs bosons, which is extremely rare. Combining their data in 2026, ATLAS and CMS still could not see such pairs, so the self-coupling is only boxed in. The High-Luminosity LHC is expected to observe the pairs and measure it to better than 30 percent."),
     n:[["{-0.71} … {6.1}",TT("the range still allowed, in units of the Standard Model's value (95 percent confidence)")],["< {30}%",TT("the precision expected from the High-Luminosity LHC")]],
     s:[[AX+"2602.23991","2026-02"],["https://cms-results.web.cern.ch/cms-results/public-results/publications/HIG-25-002/ESU2025_ATLAS_CMS_submitted_ESU.pdf","2025-03"]]},
    {id:"hllhc", g:"hc", st:"building", d:"2026-12", t:TT("The LHC shuts down to come back stronger"),
     x:TT("The Large Hadron Collider made its last collisions of this era on June 27, 2026, and Long Shutdown 3 began two days later. Over up to four years, more than 1.2 kilometers of the collider are being replaced, and ATLAS and CMS are getting new inner trackers, to build the High-Luminosity LHC, which will make many more collisions. The upgraded collider is due back in mid-2030."),
     n:[["> {1.2} km",TT("of the collider being replaced")],["2030",TT("planned restart, in the middle of the year")],["2041",TT("planned end of the LHC's run")]],
     s:[["https://home.cern/science/long-shutdown-3/","2026-12"],["https://home.cern/the-cern-council-decided-to-update-the-european-strategy-for-particle-physics/","2026-05"]]},
    {id:"fcc", g:"hc", st:"decision", d:"2026-05", t:TT("Europe picks its next big collider"),
     x:TT("On May 22, 2026, the CERN Council named the Future Circular Collider, in its electron-positron form, as the preferred next flagship at CERN. The 2025 feasibility study describes a 90.7-kilometer ring about 200 meters under the Geneva area that would first study the Higgs boson with extreme precision, and could later collide protons. Nothing is approved yet: the money has to be found, and the Council aims to decide by 2028."),
     n:[["{90.7} km",TT("around the ring")],["{15} × 10⁹ CHF",TT("estimated cost of the first stage, in Swiss francs")],["2028",TT("the year a decision is aimed for")]],
     s:[["https://home.cern/the-cern-council-decided-to-update-the-european-strategy-for-particle-physics/","2026-05"],["https://home.cern/cern-releases-report-feasibility-possible-future-circular-collider/","2025-03"]]},
    {id:"cepc", g:"hc", st:"hold", d:"2026-09", t:TT("China's CEPC collider is on hold"),
     x:TT("China's Institute of High Energy Physics designed the Circular Electron Positron Collider as its own factory for Higgs bosons. It is not in China's five-year plan for 2026 to 2030, so it will not be built in that time. The institute will keep refining the design, aims to be a major partner in CERN's planned collider, and will propose CEPC again if that collider is not approved before 2030."),
     n:[["2026–2030",TT("the five-year plan that leaves CEPC out")]],
     s:[["https://indico.ijclab.in2p3.fr/event/12648/contributions/40778/attachments/28498/42797/CEPC-Higgs%20Hunting2.pdf","2026-09"]]},
    {id:"eic", g:"hc", st:"building", d:"2026-05", t:TT("The Electron-Ion Collider rises from RHIC"),
     x:TT("Brookhaven's Relativistic Heavy Ion Collider made its final collisions on February 6, 2026, after 25 years, and work to turn it into the Electron-Ion Collider began that April. The new machine will collide spinning electrons with spinning protons and nuclei, mapping how quarks and gluons are arranged inside and how they give the proton its mass and spin. The project expects to start operating before 2040."),
     n:[["{20}–{100} GeV",TT("collision energy")],["~{70}%",TT("of each beam's spins lined up")],["2040",TT("operations are expected to start before this year")]],
     s:[["https://www.ipac26.org/prepress/pdf/WEP1319.pdf","2026-05"],["https://www.bnl.gov/newsroom/news.php?a=122794","2026-02"],["https://www.bnl.gov/newsroom/news.php?a=122807","2026-02"]]},
    /* ---- clocks and antimatter */
    {id:"thclock", g:"ca", st:"achieved", d:"2026-10", t:TT("The first nuclear clocks"),
     x:TT("Almost every nucleus needs X-rays or gamma rays to jump to a higher energy, but thorium-229 has a state so low that an ultraviolet laser near 148 nanometers can reach it. It was excited with a laser for the first time in 2024. In October 2026 two groups, one in Vienna and Braunschweig and one at Tsinghua University in Beijing, ran thorium nuclei held in small crystals as clocks. They are still less stable than the best atomic clocks, but they could become compact, rugged timekeepers and sensitive tests of whether nature's constants drift."),
     n:[["{148.3821} nm",TT("the wavelength of the nuclear transition")],["{8.35574} eV",TT("its energy")],["> {24} h",TT("how long the Vienna clock ran on its own")]],
     s:[["https://www.tuwien.at/fileadmin/Assets/tu-wien/News/2024/Thorium_Preprint.pdf","2024-03"],["https://arxiv.org/pdf/2406.18719","2024-06"],["https://www.nist.gov/news-events/news/2024/09/major-leap-nuclear-clock-paves-way-ultraprecise-timekeeping","2024-09"],[AX+"2606.04997","2026-06"],[AX+"2606.08870","2026-10"],["https://www.tuwien.at/en/tu-wien/news/press-releases/news/die-erste-selbststabilisierende-atomkernuhr-tickt-in-wien","2026-10"],["https://www.tsinghua.edu.cn/info/1175/128595.htm","2026-10"]]},
    {id:"hbarg", g:"ca", st:"measured", d:"2023-11", t:TT("Antimatter falls down"),
     x:TT("In 2023 CERN's ALPHA-g experiment trapped groups of about 100 antihydrogen atoms in a tall magnetic bottle, slowly opened the top and the bottom, and counted where they escaped. Most left through the bottom, as ordinary hydrogen would: antimatter is pulled toward the Earth. The measurement is rough, and experiments at CERN now aim to pin it down to about 1 percent."),
     n:[["{0.75} ± {0.13} ± {0.16} g",TT("antihydrogen's measured fall, in units of ordinary gravity")],["{1}%",TT("the precision now being aimed for")]],
     s:[["https://cerncourier.com/a/alpha-g-clocks-the-freefall-of-antihydrogen/","2023-11"]]},
    {id:"hbarhf", g:"ca", st:"measured", d:"2026-07", t:TT("Antihydrogen's light matches hydrogen's"),
     x:TT("If matter and antimatter obey mirror-image laws, antihydrogen should absorb exactly the same frequencies as hydrogen. In 2026 ALPHA measured a tiny split in antihydrogen's lowest energy level with microwaves and found that it matches hydrogen's to 4 parts per million, 100 times more precisely than its first try in 2017. Cooling positrons with laser-cooled beryllium ions let the team trap about 1,500 antiatoms a run."),
     n:[["{4} ppm",TT("agreement with hydrogen, 2026")],["{400} ppm",TT("the first such measurement, 2017")],["~{1500}",TT("antihydrogen atoms per run")]],
     s:[["https://cerncourier.com/a/antihydrogen-toes-the-line/","2026-07"]]},
    {id:"truck", g:"ca", st:"achieved", d:"2026-06", t:TT("Antimatter goes for a drive"),
     x:TT("CERN's Antimatter Factory is the only place that makes slow antiprotons, and its magnets are too noisy for the finest measurements. The BASE collaboration built a portable superconducting trap, BASE-STEP, and on March 24, 2026, carried 92 antiprotons on a truck around CERN's site and back, the first controlled transport of antimatter. The goal is a trip of about 10 hours to a quieter lab in Düsseldorf, Germany."),
     n:[["{92}",TT("antiprotons on the test drive")],["{4} h",TT("how long the trap runs without outside power")],["{8.2} K",TT("its magnet must stay colder than this")]],
     s:[["https://cerncourier.com/a/antimatter-hits-the-road/","2026-06"],["https://www.mpi-hd.mpg.de/mpi/en/public-relations/news/news-item/antimatter-on-the-move","2026-03"],["https://base.web.cern.ch/first-transport-of-antiprotons-in-our-open-penning-trap-system-base-step/",""]]},
    /* ---- dark matter and new hadrons */
    {id:"lz", g:"dm", st:"searching", d:"2026-09", t:TT("LZ: the most sensitive dark matter search, and one strange event"),
     x:TT("LUX-ZEPLIN watches 10 tonnes of liquid xenon a mile underground in South Dakota for the faint flash of a dark matter particle bumping a xenon nucleus. In December 2025 it reported no sign of light dark matter, and for the first time it saw neutrinos from the Sun bumping xenon nuclei, a fog every later search must see through. In September 2026 it reported one event at an unusually high energy that known backgrounds struggle to explain. With one event at 2.6 standard deviations, the team says plainly that it is not a discovery."),
     n:[["{10} t",TT("of liquid xenon")],["{417}",TT("days of data in the December 2025 result")],["{2.6}σ",TT("how unusual the September 2026 event is, overall")]],
     s:[["https://newscenter.lbl.gov/2025/12/08/lz-sets-a-worlds-best-in-the-hunt-for-galactic-dark-matter/","2025-12"],["https://lz.lbl.gov/","2026-09"],["https://www.bnl.gov/newsroom/news.php?a=123133","2026-09"]]},
    {id:"xlzd", g:"dm", st:"planned", d:"2026-07", t:TT("XLZD: the next giant xenon detector"),
     x:TT("Most of the scientists behind LZ, XENONnT, and DARWIN have joined forces on XLZD, a planned detector with about 60 tonnes of liquid xenon. It would push the dark matter search down to where neutrinos from the Sun and the air become an unavoidable background, and it would also look for a rare decay that could show whether neutrinos are their own antiparticles. Four underground labs, in the United Kingdom, Italy, Canada, and the United States, are candidates; none had been chosen by mid-2026."),
     n:[["{60} t",TT("of liquid xenon in the design")],["> {400}",TT("scientists in the collaboration")]],
     s:[[AX+"2410.17137","2025-10"],["https://indico.global/event/16618/contributions/154467/attachments/74496/144562/20260730-LightDM-2026-Brunner-finalv1.pdf","2026-07"]]},
    {id:"admx", g:"dm", st:"searching", d:"2025-10", t:TT("ADMX: tuning a radio for axions"),
     x:TT("Axions are proposed particles, extremely light, that could be the dark matter and also explain why the strong force respects mirror symmetry. ADMX, at the University of Washington, uses a strong magnet and a tunable microwave cavity cooled close to absolute zero, hoping axions turn into faint radio waves at one exact frequency. Its 2025 results ruled out the hardest-to-see standard kind of axion in a narrow range of masses, if axions are all of the dark matter. No axion has been seen."),
     n:[["{3.27}–{3.34} μeV",TT("the axion masses ruled out in 2025")],["{1.10}–{1.31} GHz",TT("the frequencies of its latest search")]],
     s:[[AX+"2408.15227","2025-05"],[AX+"2504.07279","2025-10"]]},
    {id:"exotic", g:"dm", st:"measured", d:"2026-01", t:TT("Particles of four and five quarks"),
     x:TT("For decades every known hadron was three quarks, like the proton, or a quark and an antiquark. In 2015 CERN's LHCb experiment reported two particles that fit five quarks, called pentaquarks, and in 2021 it found a tetraquark with two charm quarks that lives unusually long. Physicists still argue whether these are tight lumps of quarks or looser molecules of two hadrons. Next on LHCb's list is a tetraquark with two bottom quarks, predicted to be stable against the strong force."),
     n:[["{4449.8} MeV",TT("the narrower of the two 2015 pentaquarks")],["~{3875} MeV",TT("the 2021 tetraquark with two charm quarks")]],
     s:[[AX+"1507.03414","2015-07"],[AX+"2109.01038","2021-09"],["https://cerncourier.com/the-many-flavors-of-lhcb/","2026-01"]]},
    {id:"glue", g:"dm", st:"disputed", d:"2026-09", t:TT("A particle made of glue?"),
     x:TT("The theory of the strong force predicts glueballs: particles made only of gluons, with no quarks inside. In 2024 China's BESIII experiment, using 10 billion J/ψ decays, found that a particle called X(2370) has the spin and parity predicted for the lightest such glueball, and in August 2026 it announced that X(2370) is mostly a glueball. Some theorists dispute that reading, and no other experiment has confirmed it."),
     n:[["{2395} MeV",TT("the measured mass of X(2370)")],["> {11.7}σ",TT("how clearly the particle stands out")]],
     s:[[AX+"2312.05324","2024-05"],["https://english.ihep.cas.cn/bes/hi/202405/t20240517_663054.html","2024-05"],["https://english.ihep.cas.cn/bes/hi/202608/t20260813_1187889.html","2026-08"],[AX+"2609.01342","2026-09"]]},
    /* ---- elements, neutrons, and protons */
    {id:"e120", g:"el", st:"planned", d:"2026-09", t:TT("Hunting element 120"),
     x:TT("Every element from 114 to 118 was made by firing calcium-48 at a heavy target, but no target is heavy enough to reach element 120 that way. In 2024 Berkeley Lab showed that a titanium-50 beam can build superheavy atoms too, making two atoms of livermorium, element 116, in 22 days. The next step is to aim that beam at californium-249, adding 22 protons to 98. In September 2026 the target was still being made at Oak Ridge, and no atom of element 120 had been reported."),
     n:[["{2}",TT("atoms of livermorium made with a titanium-50 beam")],["~{45} mg",TT("of californium-249 needed for the target")],["~{10}×",TT("as long as element 116 took, Berkeley Lab expects")]],
     s:[["https://newscenter.lbl.gov/2024/07/23/a-new-way-to-make-element-116-opens-the-door-to-heavier-atoms/","2024-07"],[AX+"2407.16079","2024-07"],["https://indico2.riken.jp/event/5355/contributions/28965/","2026-09"]]},
    {id:"e119", g:"el", st:"paused", d:"2026", t:TT("RIKEN's search for element 119"),
     x:TT("Japan's RIKEN, which discovered nihonium, element 113, has been firing vanadium-51 at curium-248, hoping their 23 and 96 protons fuse into element 119. The run lasted years, because the odds of fusion are tiny. In 2026 the team said it had reached its planned sensitivity and paused the run without announcing a new element, and that it is planning what to try next."),
     n:[["{23} + {96} = {119}",TT("protons in the beam, the target, and the nucleus hoped for")]],
     s:[["https://indico.gsi.de/event/23727/contributions/95308/attachments/54987/83923/TASCA26_abstract_Morimoto_v3.pdf","2026"]]},
    {id:"island", g:"el", st:"prediction", d:"2024-07", t:TT("The island of stability"),
     x:TT("The superheavy elements made so far fall apart in seconds or less. Nuclear theory predicts that some combinations of protons and neutrons could last noticeably longer, a region nicknamed the island of stability, and Berkeley Lab describes element 120 as lying on its shores. Nobody has yet made nuclei with enough neutrons to land on it, so whether it exists, and how long its nuclei would last, is still open."),
     n:[],
     s:[["https://newscenter.lbl.gov/2024/07/23/a-new-way-to-make-element-116-opens-the-door-to-heavier-atoms/","2024-07"]]},
    {id:"ntau", g:"el", st:"open", d:"2026-01", t:TT("How long does a free neutron live?"),
     x:TT("Outside a nucleus a neutron lasts about 15 minutes before it decays, but two ways of timing it disagree. Bottle experiments trap very cold neutrons and count how many are left; beam experiments count the protons made as neutrons fly past, and they get about 9 to 10 seconds longer. A beam experiment in Japan that counts electrons instead agrees with the bottles, which hints at a hidden error in the proton-counting beams, but the puzzle is not settled."),
     n:[["{877.8} ± {0.3} s",TT("bottles, the most precise average")],["{888.1} ± {2.0} s",TT("beams that count protons, the most precise average")],["~5σ",TT("the size of the gap in a 2026 workshop report; other ways of averaging give 4.0 to 4.6")]],
     s:[["https://www.lanl.gov/media/news/0731-free-neutron-record","2025-07"],[AX+"2106.10375","2021-06"],[AX+"1309.2623","2013-09"],[AX+"2412.19519","2024-12"],["https://cerncourier.com/a/the-beam-bottle-debate-at-psi/","2026-01"]]},
    {id:"rp", g:"el", st:"settled", d:"2026-06", t:TT("How big is a proton? A puzzle closes"),
     x:TT("In 2010 physicists measured the proton with muonic hydrogen, in which a heavy cousin of the electron circles a proton, and found it about 4 percent smaller than older measurements with electrons had said. For more than a decade the gap hinted at new physics. Newer electron measurements, and two very precise hydrogen laser experiments published in 2026 in Germany and in Colorado, now agree with the smaller value, about 0.84 femtometers."),
     n:[["{0.8406} ± {0.0015} fm",TT("ordinary hydrogen, Max Planck Institute of Quantum Optics, 2026")],["{0.84087} ± {0.00039} fm",TT("muonic hydrogen, 2013")],["{0.8751} ± {0.0061} fm",TT("the older value, before 2010")]],
     s:[["https://www.psi.ch/en/news/media-releases/proton-size-puzzle-reinforced","2013-01"],["https://www.energy.gov/science/np/articles/new-measurement-fits-another-piece-proton-radius-puzzle","2020-10"],[AX+"2602.14980","2026-02"],["https://www.mpq.mpg.de/7224282/02-precision-to-the-thirteenth-decimal-place","2026-02"],[AX+"2604.26401","2026-04"],["https://natsci.source.colostate.edu/precise-measurement-by-csu-physicists-helps-resolve-long-standing-proton-radius-puzzle/","2026-06"],[AX+"2604.15546","2026-04"]]},
    {id:"pdecay", g:"el", st:"searching", d:"2026-04", t:TT("Do protons last forever?"),
     x:TT("Some theories that unite the forces of nature predict that protons eventually decay, for example into a positron and a neutral pion. Super-Kamiokande watched a huge tank of water in Japan from 1996 to 2018 and never saw it happen, so that decay must take longer than 2.4 × 10³⁴ years on average. Hyper-Kamiokande, with a much bigger tank, is expected to push the search toward 10³⁵ years."),
     n:[["> {2.4} × 10³⁴",TT("years: Super-Kamiokande's limit for a positron and a neutral pion")],["10³⁵",TT("years: the reach expected of the next detectors")]],
     s:[[AX+"2010.16098","2020-10"],[AX+"2602.23063","2026-04"],[AX+"2203.02029","2022-03"],["https://www.icrr.u-tokyo.ac.jp/prwps/wp-content/uploads/HKpressrelease_v1.9_2.pdf","2025-08"]]}];
  /* a value's numbers in the reader's notation: {1.2} keeps one decimal, {1300} none (a year is never written this way) */
  function nextVal(v){ return String(v).replace(/\{(-?\d+)(?:\.(\d+))?\}/g, function(m, a, b){ return AtomI18N.N(parseFloat(a+(b?"."+b:"")), b?b.length:0); }); }
  /* a year and month (2026-06) in the reader's language; a bare year as it is */
  function nextWhen(d){ if(!d) return ""; if(/^\d{4}$/.test(d)) return d; var p=d.split("-");
    try{ return new Intl.DateTimeFormat(AtomI18N.tagOf(AtomI18N.lang)+"-u-ca-gregory-nu-latn",{year:"numeric",month:"long",timeZone:"UTC"}).format(new Date(Date.UTC(+p[0],+p[1]-1,15))); }catch(e){ return d; } }
  /* a source named by what it is, not by an English title: its arXiv number, or its site */
  function nextSrc(u){ var m=/arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})/.exec(u); if(m) return "arXiv:"+m[1];   /* i18n:skip */
    return u.replace(/^https?:\/\//,"").split("/")[0].replace(/^www\./,""); }
  /* the list, its group chips, and its count. host is any element; o.h is the heading level of each item (3 in the labs) and
     o.g the group to open on. Nothing here asks for anything from the network: the links are links. */
  function upNext(host, o){ o=o||{}; var h=o.h||3, S={g:o.g&&NEXT_G.some(function(x){ return x[0]===o.g; })?o.g:"all"};
    var esc2=function(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); };
    var count=function(g){ return NEXT.filter(function(x){ return g==="all"||x.g===g; }).length; };
    var item=function(x){ return "<article class=\"lb-nx\" data-nx=\""+(x.id)+"\" data-g=\""+(x.g)+"\"><h"+(h)+">"+(esc2(x.t))+"</h"+(h)+">"+"<p class=\"lb-nxst\">"+"<span class=\"lb-nxchip\" data-st=\""+(x.st)+"\">"+(esc2(NEXT_ST[x.st]))+"</span> <span>"+(esc2(TT("Newest source: {date}",{date:nextWhen(x.d)})))+"</span>"+"</p>"+"<p>"+(esc2(x.x))+"</p>"+((x.n.length?"<ul class=\"lb-nxnum\">"+x.n.map(function(n){ return "<li><b dir=\"ltr\">"+esc2(nextVal(n[0]))+"</b> <span>"+esc2(n[1])+"</span></li>"; }).join("")+"</ul>":""))+"<p class=\"lb-nxsrc\">"+"<span>"+(esc2(TT("Sources",{})))+"</span> "+(x.s.map(function(s){ var w=nextWhen(s[1]);
        return "<a href=\""+(esc2(s[0]))+"\" target=\"_blank\" rel=\"noopener\">"+(esc2(nextSrc(s[0])))+"</a>"+((w?" <small>("+esc2(w)+")</small>":"")); }).join(" · "))+"</p>"+"</article>"; };
    host.innerHTML="<div class=\"lb-next\">"+
      "<p class=\"lb-note\">"+esc2(TT("{n} results that are new, under way, or still argued about, as of {date}. Each says where it stands and links to where it was reported.",{n:NEXT.length,date:nextWhen("2026-12")}))+"</p>"+
      "<div class=\"lb-chips lb-nxg\" role=\"group\" aria-label=\""+esc2(TT("Show a group"))+"\">"+[["all",TT("All",{})]].concat(NEXT_G).map(function(g){
        return "<button type=\"button\" data-nxg=\""+(g[0])+"\" aria-pressed=\""+((g[0]===S.g?"true":"false"))+"\">"+(esc2(g[1]))+" <span>"+(count(g[0]))+"</span>"+"</button>"; }).join("")+"</div>"+
      "<p class=\"lb-note lb-nxshown\" role=\"status\"></p>"+
      "<div class=\"lb-nxlist\">"+NEXT.map(item).join("")+"</div></div>";
    function set(g){ S.g=g; [].forEach.call(host.querySelectorAll("[data-nxg]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-nxg")===g?"true":"false"); });
      [].forEach.call(host.querySelectorAll(".lb-nx"),function(a){ a.hidden=!(g==="all"||a.getAttribute("data-g")===g); });
      host.querySelector(".lb-nxshown").textContent=TT("{n} of {m} shown",{n:count(g),m:NEXT.length});
      if(o.onGroup) o.onGroup(g); }
    host.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-nxg]"); if(b&&host.contains(b)) set(b.getAttribute("data-nxg")); });
    set(S.g);
    return {group:function(g){ if(g==="all"||NEXT_G.some(function(x){ return x[0]===g; })) set(g); return S.g; }};
  }

  /* ------------------------------------------------------------ sharing */
  /* links point at the website when the page itself isn't on the web (the
     desktop apps), so a link someone sends always opens for the person who gets it */
  var SITE="https://normansrule.github.io/atom/";
  function linkBase(){ try{ if(/^https?:$/.test(location.protocol)) return location.origin+location.pathname; }catch(e){} return SITE; }
  function fromHash(h){
    h=String(h||"").replace(/^#/,"");
    var b=/^build=(\d{1,3})-(\d{1,3})-(\d{1,3})$/.exec(h); if(b) return {build:[Math.min(118,+b[1]),Math.min(200,+b[2]),Math.min(118,+b[3])]};
    var c=/^challenge=(.+)$/.exec(h); if(c&&challengeParse(c[1])) return {challenge:challengeParse(c[1]).code};
    /* #lab=math&z=79&step=8: any lab, with what to show in it. Numbers are
       bounded, words are matched against a short list, anything else is dropped */
    var m=/^lab=([a-z]+)(?:&(.*))?$/.exec(h);
    if(m){ var LABS_OK={build:1,boxes:1,molecule:1,compare:1,trends:1,nuclides:1,hear:1,pes:1,sun:1,particles:1,next:1,math:1,predict:1,calc:1,bench:1,lessons:1,you:1}, a={}, lab=m[1];
      if(!LABS_OK[lab]) return null;
      if(lab==="boxes"){ lab="build"; a.boxes=true; }
      a.lab=lab;
      (m[2]||"").split("&").forEach(function(kv){ var p=kv.split("="), k=p[0], v=""; try{ v=decodeURIComponent(p[1]||""); }catch(e){ return; }
        if(k==="z"||k==="e"){ var n=+v; if(n>=0&&n<=118&&n===Math.floor(n)) a[k]=n; }
        else if(k==="a"){ var A=+v; if(A>=1&&A<=300&&A===Math.floor(A)) a.a=A; }
        else if(k==="step"){ var st=+v; if(st>=1&&st<=10) a.step=st-1; }
        else if(k==="pair"){ var pr=v.split("-").map(Number); if(pr.length===2&&pr.every(function(x){ return x>=1&&x<=118&&x===Math.floor(x); })) a.pair=pr; }
        else if(k==="preset"){ if(/^\d{1,3}[-,]\d{1,3}m?$/.test(v)) a.preset=v.replace("-",","); }      /* an isotope of the decay calculator: 6-14 */
        else if(k==="prop"||k==="mol"||k==="calc"||k==="id"||k==="view"){ if(/^[a-z0-9_-]{1,24}$/i.test(v)) a[k]=v; }
        else if(k==="goal"){ if(v==="1") a.goal=1; }                                              /* Build: an empty stage and this atom as the goal */
        else if(k==="q"){ if(/^[a-z]:\d{1,3}:\d{1,9}$/.test(v)) a.q=v; }                           /* Predict: one question, by its key */
        else if(k==="line"){ if(/^(\d{1,2},\d{1,2}|\d{1,2}|period|group)$/.test(v)) a.line=v; }
        else if(k==="derive"){ if(/^[a-z0-9-]{1,24}$/.test(v)) a.derive=v; }                       /* The math: a derivation, opened at line=3 */
        else if(k==="chain"){ if(/^[1-4]$/.test(v)) a.chain=+v; } });
      if(a.lab==="build"&&a.z&&a.e==null) a.e=a.z;
      if(a.lab!=="math") delete a.derive;
      if(/^\d+$/.test(a.line||"")&&!a.derive) delete a.line;      /* a bare line number means a line of a derivation */
      return {act:a}; }
    return null;
  }
  /* the link that opens a lab the way it is now */
  function labLink(a){ var q=[]; Object.keys(a).forEach(function(k){ if(k==="lab"||a[k]==null||a[k]===false) return; q.push(k+"="+encodeURIComponent(k==="step"?a[k]+1:(k==="pair"?a[k].join("-"):(k==="preset"?String(a[k]).replace(",","-"):a[k])))); });
    return linkBase()+"#lab="+a.lab+(q.length?"&"+q.join("&"):""); }
  function copyText(text,input,done){
    function fallback(){ var ok=false; try{ if(input){ input.focus(); input.select(); } ok=D.execCommand("copy"); }catch(e){ ok=false; } done(ok); }
    try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ done(true); },fallback); return; } }catch(e){}
    fallback();
  }
  /* printing: one block of plain, printable HTML, alone on the page. The Mac
     app's web view can't print by itself, so it is asked through the one
     message the app listens for. */
  function printHTML(html){
    var d=D.querySelector("body > .lb-print"); if(!d){ d=D.createElement("div"); d.className="lb-print"; D.body.appendChild(d); }
    d.innerHTML=html; D.documentElement.classList.add("lb-printing");
    function done(){ D.documentElement.classList.remove("lb-printing"); window.removeEventListener("afterprint",done); D.removeEventListener("pointerdown",done,true); D.removeEventListener("keydown",done,true); }
    window.addEventListener("afterprint",done);
    setTimeout(function(){
      try{ var h=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.atomPrint; if(h) h.postMessage("print"); else window.print(); }catch(e){ try{ window.print(); }catch(e2){} }
      setTimeout(function(){ D.addEventListener("pointerdown",done,true); D.addEventListener("keydown",done,true); },400);
    },60);
  }

  /* ------------------------------------------------------------ the labs */
  /* seven tabs; Explore and Experiment hold more than one lab, on a rail under
     the tabs. A lab is still named by its own id everywhere (show("hear"),
     the "lab:hear" event), whichever tab holds it. */
  var GROUPS=[["build",TT("Build"),["build"]],["explore",TT("Explore"),["compare","trends","nuclides","hear","pes","sun","particles","next"]],["math",TT("The math"),["math"]],["predict",TT("Predict"),["predict"]],
    ["experiment",TT("Experiment"),["calc","bench"]],["lessons",TT("Lessons"),["lessons"]],["you",TT("You"),["you"]]];
  var PANE_NAME={math:TT("The math"),compare:TT("Compare"),trends:TT("Trends"),nuclides:TT("Nuclides"),hear:TT("Hear"),pes:TT("Electron energies"),sun:TT("The Sun"),particles:TT("Particles",{}),next:TT("Up and coming"),calc:TT("Calculate"),bench:TT("Workbench")};
  var TABS=[]; GROUPS.forEach(function(g){ g[2].forEach(function(p){ TABS.push([p,PANE_NAME[p]||g[1],g[0]]); }); });
  function groupOf(p){ for(var i=0;i<GROUPS.length;i++) if(GROUPS[i][0]===p||GROUPS[i][2].indexOf(p)>=0) return GROUPS[i]; return null; }
  var GOALS=[
    {id:"h",    text:TT("Make a hydrogen atom"),                              test:function(p,n,e){ return p===1&&e===1; }},
    {id:"he4",  text:TT("Make an alpha particle: helium-4 with no electrons"),test:function(p,n,e){ return p===2&&n===2&&e===0; }},
    {id:"c14",  text:TT("Make carbon-14, the radiocarbon clock"),             test:function(p,n){ return p===6&&n===8; }},
    {id:"f",    text:TT("Make a fluoride ion, F⁻, the one in toothpaste"),    test:function(p,n,e){ return p===9&&e===10; }},
    {id:"na",   text:TT("Make a sodium ion, Na⁺, the one in table salt"),     test:function(p,n,e){ return p===11&&e===10; }},
    {id:"fe56", text:TT("Make iron-56, among the most tightly bound nuclei"), test:function(p,n){ return p===26&&n===30; }},
    {id:"u235", text:TT("Make uranium-235, the fuel of nuclear reactors"),    test:function(p,n){ return p===92&&n===143; }},
    {id:"drip", text:TT("Find the edge: add neutrons to oxygen until one won't stay"), test:function(p,n){ return p===8&&n>8&&nuclide(8,8+n).kind==="unbound"; }}
  ];
  var CALCS=[["light",TT("Light from an atom")],["decay",TT("Radioactive decay")],["emc",TT("E = mc²")],["molar",TT("Molar mass")]];
  var RULES={aufbau:TT("Lowest energy first (the Aufbau principle): fill 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p, 5s, 4d, 5p, in that order."),
    pauli:TT("Two to a box, opposite spins (the Pauli exclusion principle). The boxes keep this rule for you."),
    hund:TT("Spread out before pairing up (Hund's rule): in a subshell, every box gets one electron before any box gets a second.")};

  /* ------------------------------------------------------------ bonds: where the electrons are (2.2) */
  /* A Lewis structure from what a molecule's data already holds, its atoms and its bonds. Each atom brings its valence
     electrons (the last digit of its group). The rule for lone pairs, which the data lists only for a center atom: every
     valence electron an atom does not put into a bond stays on it, so lone electrons = valence - the orders of its bonds.
     The electrons "around" an atom are its lone ones plus both electrons of every bond it is in. An ionic compound shares
     nothing: the metal's valence electrons move to the nonmetal, which then holds eight. */
  function lewis(m){ var at, bonds=m.ionic?[]:m.bonds, tot=0;
    if(m.ionic){ var c=parseFormula(m.f); at=[]; Object.keys(c).forEach(function(s){ for(var i=0;i<c[s];i++){ var v=valence(SYM[s]), cat=v<=3; at.push({s:s,v:v,bond:0,lone:cat?0:8,q:cat?v:v-8}); } }); }
    else { at=m.atoms.map(function(a){ return {s:a[0],v:valence(SYM[a[0]]),bond:0,q:0}; }); bonds.forEach(function(b){ at[b[0]].bond+=b[2]; at[b[1]].bond+=b[2]; }); at.forEach(function(a){ a.lone=Math.max(0,a.v-a.bond); }); }
    at.forEach(function(a){ tot+=a.v; a.around=a.lone+2*a.bond; a.want=a.s==="H"?2:8; });
    return {atoms:at, bonds:bonds, total:tot}; }
  /* a flat drawing: each atom has four sides (east, west, south, north); bonded neighbors take sides first, lone pairs the sides left */
  var SIDE=[[1,0],[-1,0],[0,1],[0,-1]];
  function lewisFlat(m,L){ var n=L.atoms.length, pos=[], used=[], lp=[], nb=[], i, root=m.center>=0?m.center:0;
    for(i=0;i<n;i++){ used.push([0,0,0,0]); nb.push([]); lp.push([]); }
    L.bonds.forEach(function(b){ nb[b[0]].push(b[1]); nb[b[1]].push(b[0]); });
    if(m.ionic) L.atoms.forEach(function(a,k){ pos[k]=[k*2.3,0]; });
    else { pos[root]=[0,0]; (function place(a,from){ var order=nb[a].length>1||from>=0?[1,0,2,3]:[0,1,2,3];
        nb[a].forEach(function(c){ if(pos[c]) return; var s=-1, k; for(k=0;k<4;k++) if(!used[a][order[k]]){ s=order[k]; break; } if(s<0) s=0;
          used[a][s]=1; used[c][s^1]=1; pos[c]=[pos[a][0]+SIDE[s][0],pos[a][1]+SIDE[s][1]]; place(c,a); }); })(root,-1); }
    L.atoms.forEach(function(a,k){ var pairs=a.lone/2, free=[0,1,2,3].filter(function(s){ return !used[k][s]; });
      /* an end atom: the sides beside its bond first and the far side last, unless it has a single pair; a center: north, then south */
      if(nb[k].length===1){ var far=[0,1,2,3].filter(function(s){ return used[k][s]; })[0]^1, perp=free.filter(function(s){ return s!==far; }); free=pairs===1?[far].concat(perp):perp.concat([far]); }
      else free.sort(function(x,y){ return y-x; });
      for(var j=0;j<pairs&&j<free.length;j++) lp[k].push(free[j]); });
    return {pos:pos, lp:lp}; }
  /* the pull on each shared pair: a vector along the bond toward the more electronegative atom, as long as the difference in
     electronegativity. Their sum is the molecule's net dipole in the same units (a comparison, not debyes). */
  function bondPulls(m){ return m.ionic?[]:m.bonds.map(function(b){ var p=m.atoms[b[0]], q=m.atoms[b[1]], d=EN[SYM[q[0]]-1]-EN[SYM[p[0]]-1], L=Math.hypot(q[1]-p[1],q[2]-p[2],q[3]-p[3])||1;
    return {i:b[0], j:b[1], d:d, v:[(q[1]-p[1])/L*d,(q[2]-p[2])/L*d,(q[3]-p[3])/L*d]}; }); }
  function dipole(m){ var s=[0,0,0]; bondPulls(m).forEach(function(b){ s[0]+=b.v[0]; s[1]+=b.v[1]; s[2]+=b.v[2]; }); return s; }
  /* sodium and chlorine before and after the hand-over, radii in picometers, all from data the labs already carry: the atoms
     from the table's atomic radii (ARAD, Slater 1964), Na+ from the molecule data (COVR.Na, an ionic radius), and Cl- as what
     is left of the distance between neighbors in the salt crystal (2.82 Å in the molecule data) once Na+ has its share.
     Shannon (1976), Acta Cryst. A32, 751, gives six-coordinate Cl- as 181 pm and Na+ as 102 pm. */
  function ionSizes(){ var m=MOLS.filter(function(x){ return x.ionic; })[0], d=1e9, a0=m.atoms.filter(function(a){ return a[0]==="Na"; })[0];
    m.atoms.forEach(function(a){ if(a[0]==="Cl") d=Math.min(d,Math.hypot(a[1]-a0[1],a[2]-a0[2],a[3]-a0[3])); });
    return {na:ARAD[10], cl:ARAD[16], nai:Math.round(COVR.Na*100), cli:Math.round((d-COVR.Na)*100)}; }

  function mount(host,opt){
    opt=opt||{};
    var th=function(){ return opt.theme(); };
    var cur="build", curG="build", lastIn={}, built={}, Z=opt.element?opt.element():1, api={}, COL={};
    /* while a link, a lesson step, or a mission's "Show me" is setting the labs up, what happens is shown, not done:
       nothing is scored, and the events that tell a mission "the student did it" are held back */
    var SHOWN=0;
    function ev(e){ if(SHOWN&&/^(build:\d|goal:|orbital:|calc:(line|decay|molar|listen)|hear:\d|mol:)/.test(e)) return; if(opt.onEvent) opt.onEvent(e); }
    /* particle and lab colors are CSS custom properties (--lb-p, --lb-e, ...),
       so the canvases use exactly the colors the buttons and labels use */
    function col(k){ if(!COL[k]) COL[k]=(getComputedStyle(host).getPropertyValue("--lb-"+k)||"").trim()||th().ink2; return COL[k]; }
    host.classList.add("lb");
    host.innerHTML="<div class=\"lb-tabs\" role=\"tablist\" aria-label=\""+(TT("Labs"))+"\">"+((GROUPS.map(function(g,i){
        return "<button type=\"button\" role=\"tab\" id=\"lbTab-"+(((((g[0])))))+"\" data-lg=\""+(((((g[0])))))+"\" aria-controls=\"lbGroup-"+(((((g[0])))))+"\" aria-selected=\""+((((((i?"false":"true"))))))+"\" tabindex=\""+((((((i?-1:0))))))+"\">"+(((((g[1])))))+((((((g[0]==="you"?' <span class="lb-due" hidden></span>':''))))))+"</button>"; }).join('')))+"</div>"+((GROUPS.map(function(g,i){ return "<div class=\"lb-group\" role=\"tabpanel\" id=\"lbGroup-"+(((((g[0])))))+"\" data-lgp=\""+(((((g[0])))))+"\" aria-labelledby=\"lbTab-"+(((((g[0])))))+"\""+((((((i?' hidden':''))))))+">"+((((((g[2].length>1?"<div class=\"lb-subtabs lb-rail\" role=\"group\" aria-label=\""+(((g[1])))+"\">"+(((g[2].map(function(p,j){ return "<button type=\"button\" id=\"lbTab-"+(((((p)))))+"\" data-lt=\""+(((((p)))))+"\" aria-pressed=\""+((((((j?"false":"true"))))))+"\">"+(((((PANE_NAME[p])))))+"</button>"; }).join(''))))+"</div>":''))))))+(((((g[2].map(function(p,j){ return "<div class=\"lb-pane\" id=\"lbPane-"+(((((p)))))+"\" data-lp=\""+(((((p)))))+"\""+((((((j?' hidden':''))))))+">"+"</div>"; }).join(''))))))+"</div>"; }).join('')))+"<div class=\"lb-toast\" role=\"status\" aria-live=\"polite\">"+"</div>";
    var $=function(s){ return host.querySelector(s); }, pane=function(t){ return host.querySelector('[data-lp="'+t+'"]'); };
    var tabsEl=$(".lb-tabs");
    /* a strip that scrolls sideways (a phone): the chosen tab is brought to the middle by moving the strip, never the page,
       and the strip fades at whichever edge has more */
    function fade(s){ if(!s) return; var l=s.scrollLeft>2, r=s.scrollLeft<s.scrollWidth-s.clientWidth-2, v=(l?"l":"")+(r?"r":""); if(s.getAttribute("data-fade")!==v){ if(v) s.setAttribute("data-fade",v); else s.removeAttribute("data-fade"); } }
    function reveal(b){ if(!b||!b.offsetParent) return; var s=b.parentNode;
      if(s.scrollWidth>s.clientWidth+1){ var bb=b.getBoundingClientRect(), sb=s.getBoundingClientRect(); s.scrollLeft=Math.max(0,s.scrollLeft+bb.left-sb.left-(s.clientWidth-bb.width)/2); }
      fade(s); }
    host.addEventListener("scroll",function(e){ var t=e.target; if(t&&t.classList&&(t.classList.contains("lb-tabs")||t.classList.contains("lb-subtabs"))) fade(t); },true);
    var onShow=[];      /* told after every change of lab (the lesson strip listens) */
    /* t is a lab (hear) or a tab (explore: the lab you had open in it last) */
    function show(t){
      var g=groupOf(t); if(!g) return; if(t===g[0]&&g[2].indexOf(t)<0) t=lastIn[g[0]]||g[2][0];
      if(!pane(t)) return; if(t!==cur) AtomI18N.stopSpeaking(); if(t!=="calc"&&C.listen){ C.listen=false; if(built.calc) calcForm(); } cur=t; curG=g[0]; lastIn[g[0]]=t;
      [].forEach.call(tabsEl.querySelectorAll('[role="tab"]'),function(b){ var on=b.getAttribute("data-lg")===g[0]; b.setAttribute("aria-selected",on?"true":"false"); b.tabIndex=on?0:-1; });
      [].forEach.call(host.querySelectorAll(".lb-group"),function(p){ p.hidden=p.getAttribute("data-lgp")!==g[0]; });
      [].forEach.call(host.querySelectorAll(".lb-rail [data-lt]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-lt")===t?"true":"false"); });
      [].forEach.call(host.querySelectorAll(".lb-pane"),function(p){ p.hidden=p.getAttribute("data-lp")!==t; });
      host.setAttribute("data-tab",t); host.setAttribute("data-group",g[0]);
      if(!built[t]){ built[t]=true; BUILD[t](pane(t)); }
      if(REFRESH[t]) REFRESH[t]();
      reveal(tabsEl.querySelector('[aria-selected="true"]')); reveal(host.querySelector('.lb-group:not([hidden]) .lb-rail [aria-pressed="true"]'));
      [].forEach.call(pane(t).querySelectorAll(".lb-subtabs"),function(s){ reveal(s.querySelector('[aria-pressed="true"]')); });
      onShow.forEach(function(f){ try{ f(t); }catch(e){} });
      dirty=true; ev("lab:"+t); addrSoon();
    }
    /* ---- the address follows the labs: the lab, its view, its element, and its step, in the same form a shared link has
       (#lab=math&z=26&step=4). A change inside a lab rewrites the entry; a change of lab adds one, so Back steps through
       the labs and a reload returns to the same place. Nothing is written until the reader has used the labs. */
    var ADDR={on:false, want:false, lab:"", quiet:0}, addrT=0;
    function hereAct(){ var a={lab:cur};
      try{
        if(cur==="build"){
          if(bmode==="boxes"){ a.lab="boxes"; a.z=OB.z; }
          else if(bmode==="molecule"){ a.lab="molecule"; if(MOL.m) a.mol=MOL.m.id; if(MX.view) a.view="e"; }
          else if(B.goal){ a.z=B.goal.p; a.a=B.goal.p+B.goal.n; a.e=B.goal.e; a.goal=1; }
          else if(B.p>=1){ a.z=B.p; a.a=B.p+B.n; a.e=B.e; } }
        else if(cur==="math"){ if(DV.on&&DV.id){ a.derive=DV.id; a.line=DV.line; } else { a.z=mz(); a.step=MA.ch; } }
        else if(cur==="compare"){ if(CMP.a&&CMP.b) a.pair=[CMP.a,CMP.b]; }
        else if(cur==="trends"){ if(TR.p) a.prop=TR.p; if(TR.line==="group") a.line=TR.line; }
        else if(cur==="nuclides"){ if(NU.chain) a.chain=NU.chain.i+1; else if(NU.z>=1){ a.z=NU.z; a.a=NU.z+NU.n; } }
        else if(cur==="hear"){ if(H.z) a.z=H.z; }
        else if(cur==="pes"){ if(PE.z&&!PE.guess) a.z=PE.z; }
        else if(cur==="calc"){ a.calc=C.tab; if(C.tab==="light"&&C.cz===1) a.line=C.nu+","+C.nl; if(C.tab==="decay"&&C.hl) a.preset=C.hl; }
        else if(cur==="lessons"){ if(LS.open) a.id=LS.open; }
        else if(cur==="particles"){ if(SM.view&&SM.view!=="chart") a.view=SM.view; }
        else if(cur==="next"){ if(NXG!=="all") a.view=NXG; }
        else if(cur==="predict"){ if(Qs.pin) a.q=Qs.pin; }
      }catch(e){}
      return a; }
    function hereHash(){ if(cur==="predict"&&Qs.mode==="challenge"&&CH) return "#challenge="+CH.ch.code;      /* a challenge keeps its own link */
      var u=labLink(hereAct()); return u.slice(u.indexOf("#")); }
    function addrNow(){ if(!ADDR.on||ADDR.quiet) return;
      /* written when the reader acts inside the labs, or when the address already is a lab's (so a scene's #cloud is never overwritten from afar) */
      try{ var h=hereHash(), was=location.hash; if(!ADDR.want&&!/^#(lab|challenge|build)=/.test(was)) return; ADDR.want=false;
        if(was!==h){ var url=location.pathname+location.search+h;
          if(ADDR.lab&&ADDR.lab!==cur&&/^#(lab|challenge|build)=/.test(was)) history.pushState({atomLab:cur},"",url); else history.replaceState({atomLab:cur},"",url); }
        else if(!(history.state&&history.state.atomLab)) history.replaceState({atomLab:cur},"",location.pathname+location.search+h);
        ADDR.lab=cur; mineAdd(h); }catch(e){} }
    /* the addresses the labs wrote in this tab: coming back to one of them is not arriving by a shared link */
    function mineList(){ try{ var l=JSON.parse(sessionStorage.getItem("atom.addr")||"[]"); return Array.isArray(l)?l:[]; }catch(e){ return []; } }
    function mineAdd(h){ try{ var l=mineList(); if(l.indexOf(h)<0){ l.push(h); sessionStorage.setItem("atom.addr",JSON.stringify(l.slice(-40))); } }catch(e){} }
    /* Back and Forward between entries the labs wrote. The page listens for a change of fragment only, and none is announced
       when the rest of the address differs too (the page rewrites ?el= as elements are picked), so the labs listen themselves. */
    window.addEventListener("popstate",function(){ if(!ADDR.on) return; var sp=fromHash(location.hash); if(sp) api.open(sp); });
    function addrSoon(want){ if(want) ADDR.want=true; if(!ADDR.on||ADDR.quiet) return; clearTimeout(addrT); addrT=setTimeout(addrNow,90); }
    /* the first thing the reader does inside the labs marks this entry with the lab as it stood (before the handlers below change it) */
    function addrTouch(e){ if(e.type==="keydown"&&!/^(Enter| |Arrow|Home|End)/.test(e.key||"")) return; if(!ADDR.on){ ADDR.on=true; ADDR.want=true; addrNow(); } addrSoon(true); }
    ["click","keydown","change","input"].forEach(function(t){ host.addEventListener(t,addrTouch,true); });
    tabsEl.addEventListener("click",function(e){ var b=e.target.closest("[data-lg]"); if(b) show(b.getAttribute("data-lg")); });
    tabsEl.addEventListener("keydown",function(e){ var order=GROUPS.map(function(g){ return g[0]; }), i=order.indexOf(curG), n=null;
      if(e.key==="ArrowRight"||e.key==="ArrowLeft") n=order[(i+(e.key==="ArrowRight"?1:order.length-1))%order.length];
      else if(e.key==="Home") n=order[0]; else if(e.key==="End") n=order[order.length-1];
      if(n){ e.preventDefault(); show(n); $('[data-lg="'+n+'"]').focus(); } });
    host.addEventListener("click",function(e){ var r=e.target.closest(".lb-rail [data-lt]"); if(r) show(r.getAttribute("data-lt")); });
    var toastT=0;
    /* the toast is always in the page and only its words change, so screen
       readers hear every one */
    var toastAt=0;
    /* two things said within a second (a score and the badge it earned) are both kept */
    function toast(msg){ var t=$(".lb-toast"), now=Date.now(); if(t.textContent&&now-toastAt<1000&&t.textContent.indexOf(msg)<0) msg=t.textContent+" "+msg; toastAt=now;
      t.textContent=msg; clearTimeout(toastT); toastT=setTimeout(function(){ t.textContent=""; },msg.length>90?7000:4200); toastPut(); }
    /* above the labs' top edge when there is room there (an arrival by link), else at the foot of the window */
    function toastPut(){ var t=$(".lb-toast"), top=host.getBoundingClientRect().top, up=top-10-t.offsetHeight, ok=up>=72&&top<window.innerHeight-40; if(t.textContent){ t.style.top=ok?up+"px":""; t.style.bottom=ok?"auto":""; } }
    window.addEventListener("scroll",toastPut,{passive:true});
    /* a browser refuses (and logs) a vibration asked for before the reader has touched the page */
    function buzz(ms){ try{ if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); }catch(e){} }
    function celebrate(got){ if(got&&got.length){ toast(TT("Badge earned: {got}",{got:got.map(function(b){ return b.name; }).join(", ")})); buzz(18); } }
    function refreshDue(){ var n=Progress.stats().due, b=$(".lb-due"); if(b){ b.hidden=!n; b.textContent=n?TT("{n} to review",{n:n}):""; } }
    Progress.on(function(kind){ refreshDue(); if(cur==="you"&&built.you) REFRESH.you(); if(kind==="sync"||kind==="reset"){ if(built.build) readBuild(); } });
    var dirty=true;
    function catC(e){ return opt.catColor?opt.catColor(e[5]):CAT[e[5]][1]; }
    function tile(z,big){ var e=el(z); return "<span class=\"lb-tile"+((((((big?' big':''))))))+"\" style=\"--cat:"+(((((catC(e))))))+"\"><i>"+(((((z)))))+"</i><b>"+(((((e[1])))))+"</b><span>"+(((((e[2])))))+"</span></span>"; }
    function shareBlock(link,code,what){
      return "<div class=\"lb-sharebox\">"+"<p class=\"lb-note\">"+(((((what)))))+"</p>"+"<div class=\"lb-linkrow\">"+"<input class=\"lb-input\" readonly value=\""+(((((esc(link))))))+"\" aria-label=\""+(esc(TT("Link to share")))+"\">"+"<button type=\"button\" class=\"lb-btn go\" data-copy>"+((((TT("Copy link")))))+"</button>"+"</div>"+((((((code?"<p class=\"lb-note\">"+TT("Or have them type this code in Predict: <b class=\"lb-code\">{code}</b>",{code:esc(code)})+"</p>":''))))))+"</div>";
    }
    host.addEventListener("click",function(e){ var c=e.target.closest("[data-copy]"); if(!c) return;
      var box=c.closest(".lb-sharebox"), inp=box&&box.querySelector("input"); if(!inp) return;
      copyText(inp.value,inp,function(ok){ toast(ok?TT("Link copied."):TT("Select the link and copy it.")); if(!ok){ inp.focus(); inp.select(); } }); });

    /* ======================================================== Build */
    /* own: the reader changed a count with a control (an atom a link, a lesson, or "Show me" delivered is shown, not scored).
       goal: an atom to build from an empty stage ({p,n,e}, then done or shown). */
    var B={p:0,n:0,e:0,own:false,goal:null}, bmode="atom";
    function deliver(p,n,e){ B.p=p; B.n=n; B.e=e; B.own=false; B.goal=null; }
    function setGoal(p,n,e){ B.p=0; B.n=0; B.e=0; B.own=false; B.goal={p:p,n:n,e:e,done:false,shown:false}; }
    function goalIso(){ return isoName(B.goal.p,B.goal.p+B.goal.n); }
    function buildState(){ var p=B.p, n=B.n, e=B.e, a=p+n, q=p-e; return {p:p,n:n,e:e,a:a,q:q,info:nuclide(p,a),cfg:p>=1?ionConfig(p,e):[]}; }
    function drawBuild(now){
      var c=host.querySelector('[data-c="atom"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), s=buildState(), cx=w/2, cy=h/2, R=Math.min(w,h)/2-16;
      g.clearRect(0,0,w,h);
      var shells=shellsFrom(s.cfg), ns=Math.max(1,shells.length), nucR=Math.min(R*0.34,R*0.07*Math.pow(Math.max(1,s.a),1/3)+8);
      var gap=(R-nucR-10)/Math.max(ns,3);
      g.lineWidth=1; shells.forEach(function(cnt,k){ var r=nucR+10+gap*(k+0.7);
        g.lineWidth=1; g.strokeStyle=T.ink3; g.globalAlpha=0.45; g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.stroke(); g.globalAlpha=1;
        var spin=opt.calm?0:now/1000*(0.6/(k+1)), er=Math.max(3,Math.min(6,gap*0.18)), ec=col("e");
        for(var i=0;i<cnt;i++){ var ang=spin+i*6.2832/cnt+k*0.4, x=cx+Math.cos(ang)*r, y=cy+Math.sin(ang)*r;
          /* a short trail behind each electron along its orbit, then the
             electron as a small lit sphere with a glow */
          if(!opt.calm){ g.strokeStyle=ec; g.lineWidth=er*0.9; g.lineCap="round"; for(var q=1;q<=5;q++){ g.globalAlpha=0.16*(1-q/6); g.beginPath(); g.arc(cx,cy,r,ang-0.09*q,ang-0.09*(q-1)); g.stroke(); } g.globalAlpha=1; g.lineCap="butt"; }
          var hg=g.createRadialGradient(x,y,er*0.5,x,y,er*2.6); hg.addColorStop(0,ec); hg.addColorStop(1,"rgba(0,0,0,0)"); g.globalAlpha=0.28; g.fillStyle=hg; g.beginPath(); g.arc(x,y,er*2.6,0,6.2832); g.fill(); g.globalAlpha=1;
          var eg=g.createRadialGradient(x-er*0.35,y-er*0.35,er*0.1,x,y,er); eg.addColorStop(0,"#ffffff"); eg.addColorStop(0.35,ec); eg.addColorStop(1,ec);
          g.fillStyle=eg; g.beginPath(); g.arc(x,y,er,0,6.2832); g.fill(); }
      });
      g.font="500 14px Archivo, sans-serif";
      shells.forEach(function(cnt,k){ if(cnt){ g.fillStyle=T.ink2; label(g,TT("Shell {k}: {cnt, plural, one {# electron} other {# electrons}}",{k:(k+1),cnt:cnt}),16,28+k*22,T,"left"); } });
      if(s.a>0&&s.p<=118&&s.n<=200){
        var pk=packNucleus(s.p,s.n), A=pk.A, pos=pk.pos, ord=[], k, sc=0;
        for(k=0;k<A;k++){ ord.push(k); sc=Math.max(sc,Math.hypot(pos[3*k],pos[3*k+1])); }
        sc=sc>0?(nucR-5)/sc:0; ord.sort(function(i,j){ return pos[3*i+2]-pos[3*j+2]; });
        var r=Math.max(3,Math.min(13,(nucR-2)/Math.max(1,Math.pow(A,1/3))*0.95));
        /* the nucleons back to front: a lit sphere, the far ones shaded darker,
           and the shadow each nearer one casts where they touch */
        var zmin=1e9, zmax=-1e9; ord.forEach(function(i){ zmin=Math.min(zmin,pos[3*i+2]); zmax=Math.max(zmax,pos[3*i+2]); });
        var P2=ord.map(function(i){ return [cx+pos[3*i]*sc, cy+pos[3*i+1]*sc, pos[3*i+2], pk.kind[i]===1]; });
        P2.forEach(function(q,oi){ var x=q[0], y=q[1], pr=q[3], gr=g.createRadialGradient(x-r*0.35,y-r*0.4,r*0.08,x-r*0.1,y-r*0.1,r*1.1);
          gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.18,pr?T.pF[0]:T.nF[0]); gr.addColorStop(0.7,pr?T.pF[1]:T.nF[1]); gr.addColorStop(1,T.rim||"rgba(0,0,0,.6)");
          g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill();
          if(zmax>zmin){ var sh=0.35*(1-(q[2]-zmin)/(zmax-zmin)); if(sh>0.02){ g.globalAlpha=sh; g.fillStyle="#000"; g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill(); g.globalAlpha=1; } }
          if(r>4){ g.save(); g.beginPath(); g.arc(x,y,r,0,6.2832); g.clip();
            for(var oj=oi+1;oj<P2.length;oj++){ var t=P2[oj], dd=Math.hypot(t[0]-x,t[1]-y); if(dd>r*2.1) continue;
              var sg=g.createRadialGradient(t[0],t[1],r*0.9,t[0],t[1],r*1.45); sg.addColorStop(0,"rgba(0,0,0,0.38)"); sg.addColorStop(1,"rgba(0,0,0,0)");
              g.fillStyle=sg; g.beginPath(); g.arc(t[0],t[1],r*1.45,0,6.2832); g.fill(); }
            g.restore(); } });
      }
      g.fillStyle=T.ink2;
      if(s.p===0&&s.n===0&&s.e===0){ g.font="500 15px Archivo, sans-serif"; label(g,TT("Add a proton to begin"),cx,cy,T); }
      else if(s.p===0&&s.e>0){ label(g,TT("Electrons need a nucleus with protons to hold them"),cx,h-16,T); }
      else if(s.a+s.e<5&&w>=330){ label(g,TT("Drag a particle onto the atom, or press one below"),cx,h-16,T); }
      return !opt.calm&&s.e>0&&s.p>0;
    }
    function ionTitle(s){ var e=el(s.p), nmA=anionName(s.p,s.q); return s.q?(nmA?cap(TT("{anion} ion",{anion:nmA})):TT("{Name} ion",{Name:e[2]})):TT("{Name} atom",{Name:e[2]}); }
    function chargeText(q){ return q>0?"+"+q:(q<0?"−"+(-q):TT("0, neutral")); }
    /* everything a sighted reader sees updates at once; the one line a screen
       reader hears is written once the clicking stops */
    function readBuild(){
      var P=pane("build"); if(!P) return;
      var s=buildState(), info=s.info, p=s.p;
      [["p",p],["n",s.n],["e",s.e]].forEach(function(x){ var i=$('[data-in="'+x[0]+'"]'); if(i&&D.activeElement!==i) i.value=x[1]; });
      var tw=$(".lb-tilewrap"), h3=$(".lb-idt h3");
      if(p>=1&&p<=118){ var e=el(p), sym=e[1]+(s.q?supNum(chargeStr(s.q)):"");
        tw.innerHTML=tile(p,true); h3.innerHTML=esc(ionTitle(s))+' <span class="lb-sym">'+supNum(s.a)+esc(sym)+'</span>'; }
      else { tw.innerHTML=''; h3.textContent=TT("No element yet"); }
      var cvA=host.querySelector('[data-c="atom"]'); if(cvA) cvA.setAttribute("aria-label",TT("{what}: {p, plural, one {# proton} other {# protons}}, {n, plural, one {# neutron} other {# neutrons}}, {e, plural, one {# electron} other {# electrons}}. {title}.",{what:(p>=1?cap(isoName(p,s.a)):TT("Particles")),p:p,n:s.n,e:s.e,title:info.title}));
      $(".lb-facts").innerHTML=
        "<div>"+"<dt>"+((TT("Mass number")))+"</dt>"+"<dd>"+(((s.a)))+"</dd>"+"</div>"+"<div>"+"<dt>"+((TT("Charge")))+"</dt>"+"<dd>"+(((chargeText(s.q))))+"</dd>"+"</div>"+"<div class=\"lb-tone-"+((((info.tone||"none"))))+"\">"+"<dt>"+((TT("Nucleus")))+"</dt>"+"<dd>"+(((esc(info.title))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((TT("Electrons by shell")))+"</dt>"+"<dd>"+((((s.cfg.length?shellsFrom(s.cfg).join(", "):TT("none",{})))))+"</dd>"+"</div>";
      $(".lb-bsay").innerHTML=esc(info.text)+(s.cfg.length?' <span class="lb-cfg">'+(s.q?TT("The ion's electrons"):TT("Its electrons"))+': '+cfgText(s.cfg,true)+'.'+(s.q>0&&s.cfg.length&&p>20&&p<31?" "+TT("A positive ion gives up its outermost electrons first, so a transition metal loses its 4s electrons before any 3d ones."):"")+'</span>':'')+
        (Math.abs(s.q)>3&&p>0?" "+TT("<span class=\"lb-cfg\">Real atoms rarely gain or lose more than three electrons.</span>"):'');
      var cb=$('[data-b="common"]'); if(cb){ cb.textContent=p>=1&&p<=118&&synthetic(p)?TT("Longest-lived isotope"):TT("Most common isotope"); cb.disabled=!(p>=1&&p<=118); }
      [].forEach.call(P.querySelectorAll('[data-b="card"],[data-b="fall"],[data-b="share"]'),function(b){ b.disabled=!(p>=1&&p<=118); });
      /* the goal a lesson or a card set, or a word about an atom that arrived ready-made */
      var gl=$(".lb-bgoal"), G=B.goal, gh="";
      if(G){ var gv={iso:goalIso(),p:G.p,n:G.n,e:G.e};
        gh=G.done?"<span class=\"lb-mark\" aria-hidden=\"true\">✓</span> "+TT("Done: you built {iso}.",gv)
          :(G.shown?TT("This is {iso}. It was shown to you, so it does not count yet. Press Start over, then build it yourself.",gv)
            :TT("Goal: build {iso} yourself. It takes {p, plural, one {# proton} other {# protons}}, {n, plural, one {# neutron} other {# neutrons}}, and {e, plural, one {# electron} other {# electrons}}.",gv)+" <button type=\"button\" class=\"lb-link\" data-b=\"goalshow\">"+TT("Show me")+"</button>"); }
      else if(!B.own&&p>=1) gh=TT("This atom arrived ready-made. Change any count and what you make is yours.");
      if(gl.getAttribute("data-h")!==gh){ gl.setAttribute("data-h",gh); gl.innerHTML=gh; gl.hidden=!gh; }
      /* the challenges fold away: the one to try next is always in view */
      var nDone=GOALS.filter(function(g){ return Progress.goal(g.id); }).length, nextG=GOALS.filter(function(g){ return !Progress.goal(g.id); })[0];
      $(".lb-goals").innerHTML="<summary>"+TT("<b>Challenges</b> <span>{nDone} of {length} done</span>",{nDone:nDone,length:GOALS.length})+(nextG?TT("<em>Next: {nextG}</em>",{nextG:esc(nextG.text)}):TT("<em>All done.</em>"))+"</summary>"+"<ul>"+(GOALS.map(function(g){ var done=Progress.goal(g.id); return "<li class=\""+((((((done?"done":""))))))+"\"><span class=\"lb-mark\" role=\"img\" aria-label=\""+((((((done?TT("done",{}):TT("not yet")))))))+"\">"+((((((done?"✓":"○"))))))+"</span> "+(((((esc(g.text))))))+"</li>"; }).join(''))+"</ul>";
      dirty=true;
    }
    function summary(){ var s=buildState(); return s.p>=1?TT("{ionTitle}, {iso}: {s}, charge {charge}.",{ionTitle:ionTitle(s),iso:isoName(s.p,s.a),s:AtomI18N.low(s.info.title),charge:chargeText(s.q)}):(s.n||s.e?TT("{n, plural, one {# neutron} other {# neutrons}} and {e, plural, one {# electron} other {# electrons}}, no element.",{n:s.n,e:s.e}):TT("Nothing built.")); }
    var buildTimer=0;
    function settle(){
      var s=buildState(), got=[];
      $(".lb-sum").textContent=summary();
      if(s.p>=1&&s.p<=118&&opt.select&&s.p!==Z){ Z=s.p; opt.select(s.p); }
      if(B.own){
        if(s.p>=1&&s.p<=118){
          got=got.concat(Progress.mark("built",s.p,{A:s.a,q:s.q,unstable:s.info.kind==="radioactive",unbound:s.info.kind==="unbound"}));
          ev("build:"+s.p+":"+s.a+":"+s.q);
        }
        GOALS.forEach(function(g){ if(g.test(s.p,s.n,s.e)) ev("goal:"+g.id); });
        GOALS.forEach(function(g){ if(!Progress.goal(g.id)&&g.test(s.p,s.n,s.e)){ got=got.concat(Progress.mark("goal",s.p,g.id)); toast(TT("Challenge done: {g}",{g:g.text.replace(/^Make /,"").replace(/^./,function(c){ return c.toUpperCase(); })})); } });
        var G=B.goal; if(G&&!G.done&&!G.shown&&s.p===G.p&&s.n===G.n&&s.e===G.e){ G.done=true; toast(TT("You built it: {iso}.",{iso:goalIso()})); ev("build:goal"); }
      }
      celebrate(got); readBuild(); addrSoon();
    }
    /* own is false only when the labs themselves set the atom (a link, a lesson, "Show me") */
    function changed(own){ if(own!==false) B.own=true; readBuild(); clearTimeout(buildTimer); buildTimer=setTimeout(settle,500); }
    function setB(k,v){ var max={p:118,n:200,e:118}[k]; B[k]=Math.max(0,Math.min(max,Math.round(+v||0))); changed(); }
    var BUILD={}, REFRESH={};
    BUILD.build=function(P){
      P.innerHTML="<div class=\"lb-subtabs\" role=\"group\" aria-label=\""+((TT("What to build")))+"\">"+"<button type=\"button\" data-bm=\"atom\" aria-pressed=\"true\">"+((TT("An atom")))+"</button>"+"<button type=\"button\" data-bm=\"boxes\" aria-pressed=\"false\">"+((TT("Orbital boxes")))+"</button>"+"<button type=\"button\" data-bm=\"molecule\" aria-pressed=\"false\">"+((TT("A molecule")))+"</button>"+"</div>"+"<div data-bmode=\"atom\">"+"<div class=\"lb-cols\">"+"<div class=\"lb-stagewrap\">"+"<p class=\"lb-bgoal\" role=\"status\" hidden>"+"</p>"+"<canvas class=\"lb-cv lb-atomcv\" data-c=\"atom\" role=\"img\" aria-label=\""+((TT("The atom you are building")))+"\">"+"</canvas>"+"<div class=\"lb-tray\" role=\"group\" aria-label=\""+((TT("Particles: press one to add it, or drag it onto the atom")))+"\">"+"<button type=\"button\" class=\"lb-tok p\" data-add=\"p\">"+((TT("<b aria-hidden=\"true\">p⁺</b><span>+ proton</span>")))+"</button>"+"<button type=\"button\" class=\"lb-tok n\" data-add=\"n\">"+((TT("<b aria-hidden=\"true\">n</b><span>+ neutron</span>")))+"</button>"+"<button type=\"button\" class=\"lb-tok e\" data-add=\"e\">"+((TT("<b aria-hidden=\"true\">e⁻</b><span>+ electron</span>")))+"</button>"+"</div>"+"<details class=\"lb-goals\">"+"</details>"+"</div>"+"<div class=\"lb-side\">"+"<div class=\"lb-id\">"+"<span class=\"lb-tilewrap\"></span>"+"<div class=\"lb-idt\">"+"<h3>"+"</h3>"+"<p class=\"lb-sum\" role=\"status\">"+"</p>"+"<p class=\"lb-idlinks\">"+"<button type=\"button\" class=\"lb-link\" data-b=\"card\">"+((TT("Open its card")))+"</button>"+((((opt.fall?"<button type=\"button\" class=\"lb-link\" data-b=\"fall\">"+TT("Fall into it")+"</button>":''))))+"<button type=\"button\" class=\"lb-link\" data-b=\"share\" aria-expanded=\"false\">"+((TT("Share this atom")))+"</button>"+"</p>"+"</div>"+"</div>"+"<div class=\"lb-bshare\" hidden>"+"</div>"+"<div class=\"lb-counters\">"+((([["p",TT("Protons"),TT("decide the element"),TT("One fewer proton"),TT("One more proton")],["n",TT("Neutrons"),TT("decide the isotope"),TT("One fewer neutron"),TT("One more neutron")],["e",TT("Electrons"),TT("decide the charge"),TT("One fewer electron"),TT("One more electron")]].map(function(x){
            return "<div class=\"lb-ctr "+(((((x[0])))))+"\"><label for=\"lbIn-"+(((((x[0])))))+"\"><b>"+(((((x[1])))))+"</b><span>"+(((((x[2])))))+"</span>"+"</label>"+"<div class=\"lb-step\">"+"<button type=\"button\" data-step=\""+(((((x[0])))))+"\" data-d=\"-1\" aria-label=\""+((esc(x[3])))+"\">−"+"</button>"+"<input id=\"lbIn-"+(((((x[0])))))+"\" type=\"number\" inputmode=\"numeric\" min=\"0\" max=\""+((((((x[0]==="n"?200:118))))))+"\" data-in=\""+(((((x[0])))))+"\"><button type=\"button\" data-step=\""+(((((x[0])))))+"\" data-d=\"1\" aria-label=\""+((esc(x[4])))+"\">+"+"</button>"+"</div>"+"</div>"; }).join(''))))+"</div>"+"<dl class=\"lb-facts\">"+"</dl>"+"<p class=\"lb-say lb-bsay\">"+"</p>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn sm\" data-b=\"common\">"+((TT("Most common isotope")))+"</button>"+"<button type=\"button\" class=\"lb-btn sm\" data-b=\"neutral\">"+((TT("Make it neutral")))+"</button>"+"<button type=\"button\" class=\"lb-btn sm ghost\" data-b=\"clear\">"+((TT("Start over")))+"</button>"+"</div>"+"</div>"+"</div>"+"</div>"+"<div data-bmode=\"boxes\" hidden>"+"</div>"+"<div data-bmode=\"molecule\" hidden>"+"</div>";
      P.addEventListener("click",function(e){
        var m=e.target.closest("[data-bm]"); if(m){ setBMode(m.getAttribute("data-bm")); return; }
        var a=e.target.closest("[data-add]"), st=e.target.closest("[data-step]"), b=e.target.closest("[data-b]");
        if(a&&!dragMoved){ setB(a.getAttribute("data-add"),B[a.getAttribute("data-add")]+1); }
        if(st) setB(st.getAttribute("data-step"),B[st.getAttribute("data-step")]+(+st.getAttribute("data-d")));
        if(b&&!b.disabled){ var k=b.getAttribute("data-b");
          if(k==="common"&&B.p>=1){ B.n=commonA(B.p)-B.p; changed(); }
          if(k==="neutral"){ B.e=B.p; changed(); }
          if(k==="clear"){ B.p=0; B.n=0; B.e=0; if(B.goal){ B.goal.shown=false; B.own=false; changed(false); } else changed(); }
          if(k==="goalshow"&&B.goal){ var G0=B.goal; B.p=G0.p; B.n=G0.n; B.e=G0.e; B.own=false; G0.shown=true; changed(false); var so=P.querySelector('[data-b="clear"]'); if(so) so.focus(); }
          if(k==="card"&&B.p>=1&&opt.card) opt.card(B.p);
          if(k==="fall"&&B.p>=1&&opt.fall) opt.fall(B.p);
          if(k==="share"){ var sb=$(".lb-bshare"), open=sb.hidden; sb.hidden=!open; b.setAttribute("aria-expanded",open?"true":"false");
            if(open) sb.innerHTML=shareBlock(TT("{linkBase}#build={p}-{n}-{e}",{linkBase:linkBase(),p:B.p,n:B.n,e:B.e}),"",TT("Anyone who opens this link gets this same atom in the Build lab: {summary}",{summary:summary()})); } }
      });
      P.addEventListener("input",function(e){ var i=e.target.closest("[data-in]"); if(i&&i.value!=="") setB(i.getAttribute("data-in"),i.value); });
      P.addEventListener("change",function(e){ var i=e.target.closest("[data-in]"); if(i) setB(i.getAttribute("data-in"),i.value); });
      /* drag a particle from the tray onto the atom: the main button or one
         finger only, and a cancelled touch leaves nothing behind */
      var drag=null, dragMoved=false;
      function endDrag(){ if(drag&&drag.ghost) drag.ghost.remove(); if(drag&&drag.raf) cancelAnimationFrame(drag.raf); drag=null; setTimeout(function(){ dragMoved=false; },0); }
      P.addEventListener("pointerdown",function(e){ var t=e.target.closest("[data-add]"); if(!t||!e.isPrimary||e.button>0) return; drag={k:t.getAttribute("data-add"),x:e.clientX,y:e.clientY,ghost:null}; dragMoved=false; });
      window.addEventListener("pointermove",function(e){ if(!drag||!e.isPrimary) return;
        if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){ dragMoved=true; var gh=D.createElement("div"); gh.className="lb-ghost "+drag.k; gh.setAttribute("aria-hidden","true"); gh.textContent={p:"p⁺",n:"n",e:"e⁻"}[drag.k]; D.body.appendChild(gh); drag.ghost=gh; }
        if(drag.ghost){ drag.tx=e.clientX; drag.ty=e.clientY; if(opt.calm){ drag.ghost.style.left=e.clientX+"px"; drag.ghost.style.top=e.clientY+"px"; } else if(!drag.raf) ghostStep(); } });
      /* the particle you drag has a little mass: it follows the pointer on a
         spring, leaning into the direction of motion, and settles when you stop */
      function ghostStep(){ var d=drag; if(!d||!d.ghost){ return; }
        if(d.gx===undefined){ d.gx=d.tx; d.gy=d.ty; d.vx=0; d.vy=0; }
        d.vx=d.vx*0.72+(d.tx-d.gx)*0.22; d.vy=d.vy*0.72+(d.ty-d.gy)*0.22; d.gx+=d.vx; d.gy+=d.vy;
        var sp=Math.hypot(d.vx,d.vy), sq=Math.min(0.18,sp*0.012), ang=Math.atan2(d.vy,d.vx);
        d.ghost.style.left=d.gx+"px"; d.ghost.style.top=d.gy+"px";
        d.ghost.style.transform="translate(-50%,-50%) rotate("+ang.toFixed(3)+"rad) scale("+(1+sq).toFixed(3)+","+(1-sq).toFixed(3)+") rotate("+(-ang).toFixed(3)+"rad)";
        if(sp>0.05||Math.hypot(d.tx-d.gx,d.ty-d.gy)>0.5) d.raf=requestAnimationFrame(ghostStep); else d.raf=0; }
      window.addEventListener("pointerup",function(e){ if(!drag||!e.isPrimary) return; var d=drag;
        if(d.ghost){ var cv=P.querySelector('[data-c="atom"]'), c=cv?cv.getBoundingClientRect():null;
          if(c&&e.clientX>=c.left&&e.clientX<=c.right&&e.clientY>=c.top&&e.clientY<=c.bottom) setB(d.k,B[d.k]+1); }
        endDrag(); });
      window.addEventListener("pointercancel",endDrag);
      window.addEventListener("blur",function(){ if(drag) endDrag(); });
      readBuild(); $(".lb-sum").textContent=summary();
    };
    /* Build on an empty stage with one atom as the goal: what "Build iron" on a card, today's task, and a lesson step ask for */
    function buildGoal(p,n,e){ setGoal(p,n,e); show("build"); setBMode("atom"); changed(false); }
    REFRESH.build=function(){ if(bmode==="atom") readBuild(); };
    function setBMode(m){ bmode=m; var P=pane("build");
      [].forEach.call(P.querySelectorAll("[data-bm]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-bm")===m?"true":"false"); });
      [].forEach.call(P.querySelectorAll("[data-bmode]"),function(d){ d.hidden=d.getAttribute("data-bmode")!==m; });
      if(m==="boxes"){ if(!OB.built){ OB.built=true; buildBoxes(P.querySelector('[data-bmode="boxes"]')); } if(B.p>=1&&B.p<=54&&OB.z!==B.p&&!OB.any()) boxTarget(B.p); }
      else if(m==="molecule"){ if(!MOL.built){ MOL.built=true; var mp=P.querySelector('[data-bmode="molecule"]'); buildMol(mp); } else molSync(); }
      else readBuild();
      reveal(P.querySelector('[data-bm][aria-pressed="true"]'));
      dirty=true; ev("build:mode:"+m); addrSoon();
    }

    /* ======================================================== Orbital boxes */
    var OB={z:8, built:false, occ:{}, any:function(){ for(var k in OB.occ) if(OB.occ[k].some(function(v){ return v>0; })) return true; return false; }};
    function boxRows(z){ var want=configOf(z), last=0;
      want.forEach(function(x){ for(var i=0;i<ORDER.length;i++) if(ORDER[i][0]===x[0]&&ORDER[i][1]===x[1]) last=Math.max(last,i); });
      return ORDER.slice(0,Math.min(11,last+2)); }
    function subName(r){ return r[0]+"spdf"[r[1]]; }
    function boxTarget(z){ OB.z=z; OB.shown=false; OB.occ={}; boxRows(z).forEach(function(r){ OB.occ[r[0]+","+r[1]]=new Array(2*r[1]+1).fill(0); }); renderBoxes(); }
    function placed(){ var n=0; for(var k in OB.occ) OB.occ[k].forEach(function(v){ n+=v; }); return n; }
    var SPIN=[TT("empty",{}),TT("one electron, spin up"),TT("two electrons, opposite spins")];
    function renderBoxes(){
      var P=pane("build").querySelector('[data-bmode="boxes"]'); if(!P||!OB.built) return;
      var rows=boxRows(OB.z).slice().reverse();
      P.querySelector(".lb-board").innerHTML=rows.map(function(r){ var k=r[0]+","+r[1], a=OB.occ[k];
        return "<div class=\"lb-orow\" data-l=\""+((((("spdf"[r[1]])))))+"\"><span class=\"lb-olab\">"+(((((subName(r))))))+"</span><div class=\"lb-oboxes\" role=\"group\" aria-label=\""+((esc(TT("{sub} subshell",{sub:subName(r)}))))+"\">"+(((((a.map(function(v,i){ return "<button type=\"button\" class=\"lb-box s"+(((((v)))))+"\" data-o=\""+(((((k)))))+","+(((((i)))))+"\" aria-label=\""+((esc(TT("{sub} box {n}: {state}",{sub:subName(r),n:i+1,state:SPIN[v]}))))+"\"><span aria-hidden=\"true\">"+(((((["","↑","↑↓"][v])))))+"</span>"+"</button>"; }).join(''))))))+"</div>"+"</div>"; }).join('');
      P.querySelector(".lb-oid").innerHTML=(tile(OB.z,true))+"<div class=\"lb-idt\">"+"<h3>"+TT("Fill the boxes for {esc}",{esc:esc(lc(OB.z))})+"</h3>"+"<p class=\"lb-ocount\">"+TT("{placed} of {z} electrons placed",{placed:placed(),z:OB.z})+"</p>"+"</div>";
    }
    function boxCheck(){
      var z=OB.z, want={}, have={}, tot=placed(), msg=[], hundBad="", firstGap="";
      configOf(z).forEach(function(x){ want[x[0]+","+x[1]]=x[2]; });
      for(var k in OB.occ){ var a=OB.occ[k], n=a.reduce(function(s,v){ return s+v; },0); have[k]=n;
        if(n>0&&n<2*a.length&&a.indexOf(2)>=0&&a.indexOf(0)>=0) hundBad=hundBad||k; }
      var rCount=tot===z, rFill=true;
      Object.keys(Object.assign({},want,have)).forEach(function(k){ if((have[k]||0)!==(want[k]||0)) rFill=false; });
      if(!rFill){ for(var i=0;i<ORDER.length;i++){ var k2=ORDER[i][0]+","+ORDER[i][1]; if((have[k2]||0)<(want[k2]||0)){ firstGap=subName(ORDER[i]); break; } } }
      var rHund=!hundBad, ok=rCount&&rFill&&rHund;
      if(!rCount) msg.push(tot<z?TT("You have placed {tot} electrons; a neutral {el} atom has {z}.",{tot:tot,el:lc(z),z:z}):TT("You have placed {tot} electrons, {tot2} more than a neutral {el} atom has.",{tot:tot,tot2:(tot-z),el:lc(z),z:z}));
      if(rCount&&!rFill) msg.push((firstGap?TT("The {firstGap} subshell should hold more before electrons go higher.",{firstGap:firstGap}):TT("Some electrons are in the wrong subshell."))+" "+(EXCEPT[z]?TT("{El} is one of the exceptions to the filling order: {EXCEPT_WHY}.",{El:cap(lc(z)),EXCEPT_WHY:(EXCEPT_WHY[z]||TT("two of its subshells are very close in energy")),z:z}):""));
      if(!rHund){ var hb=hundBad.split(","); msg.push(TT("In {hb}{v}, one box has a pair while another is still empty. Give each box one electron first.",{hb:hb[0],v:"spdf"[+hb[1]]}));
        if(rCount&&rFill) msg.push(TT("The counts are right, so only Hund's rule is left.")); }
      return {ok:ok, rules:[[TT("Right number of electrons"),rCount],[TT("Lowest energy first"),rFill],[TT("Spread out before pairing up"),rHund]], msg:msg};
    }
    function buildBoxes(P){
      P.innerHTML="<div class=\"lb-cols boxes\">"+"<div class=\"lb-boardwrap\">"+"<div class=\"lb-board\">"+"</div>"+"<p class=\"lb-note\">"+TT("Higher boxes have more energy. Press a box to add an electron: once for one, twice for a pair, three times to empty it.")+"</p>"+"</div>"+"<div class=\"lb-side\">"+"<div class=\"lb-id lb-oid\">"+"</div>"+"<ul class=\"lb-rules\">"+"<li data-r=\"aufbau\">"+(esc(RULES.aufbau))+"</li>"+"<li data-r=\"pauli\">"+(esc(RULES.pauli))+"</li>"+"<li data-r=\"hund\">"+(esc(RULES.hund))+"</li>"+"</ul>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-ob=\"check\">"+TT("Check my boxes")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-ob=\"show\">"+TT("Show me")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-ob=\"next\">"+TT("Another element")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-ob=\"mine\">"+TT("Use the atom I built")+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-ob=\"clear\">"+TT("Clear")+"</button>"+"</div>"+"<div class=\"lb-fb lb-ofb\" role=\"status\">"+"</div>"+"</div>"+"</div>";
      P.addEventListener("click",function(e){
        var bx=e.target.closest("[data-o]"), b=e.target.closest("[data-ob]");
        if(bx){ var p=bx.getAttribute("data-o").split(","), k=p[0]+","+p[1], i=+p[2]; OB.occ[k][i]=(OB.occ[k][i]+1)%3;
          var v=OB.occ[k][i]; bx.className="lb-box s"+v; bx.firstChild.textContent=["","↑","↑↓"][v]; bx.setAttribute("aria-label",TT("{subName} box {i}: {SPIN}",{subName:subName([+p[0],+p[1]]),i:(i+1),SPIN:SPIN[v]}));
          P.querySelector(".lb-ocount").textContent=TT("{placed} of {z} electrons placed",{placed:placed(),z:OB.z}); var fb=P.querySelector(".lb-ofb"); fb.className="lb-fb lb-ofb"; fb.innerHTML=""; }
        if(!b) return; var k2=b.getAttribute("data-ob");
        if(k2==="check"){ var r=boxCheck(), fb2=P.querySelector(".lb-ofb");
          fb2.className="lb-fb lb-ofb "+(r.ok?"ok":"bad");
          fb2.innerHTML='<p class="lb-verdict"><span aria-hidden="true">'+(r.ok?"✓":"✗")+'</span> '+(r.ok?TT("Right. {esc} is {esc2}.",{esc:esc(cap(lc(OB.z))),esc2:esc(configStr(OB.z,true))}):TT("Not yet."))+'</p>'+
            (r.ok&&OB.shown?'<p>'+TT("These are the boxes Atom filled for you, so they do not count yet. Press Clear and fill them yourself.")+'</p>':'')+
            '<ul class="lb-rulecheck">'+r.rules.map(function(x){ return "<li class=\""+((((((x[1]?"ok":"bad"))))))+"\"><span class=\"lb-mark\" role=\"img\" aria-label=\""+((((((x[1]?"kept":"broken"))))))+"\">"+((((((x[1]?"✓":"✗"))))))+"</span> "+(((((esc(x[0]))))))+"</li>"; }).join('')+'</ul>'+
            r.msg.map(function(m){ return '<p>'+esc(m)+'</p>'; }).join('');
          if(r.ok&&!OB.shown){ var got=Progress.mark("orbital",OB.z); celebrate(got); ev("orbital:"+OB.z); } }
        if(k2==="show"){ boxTarget(OB.z); configOf(OB.z).forEach(function(x){ var a=OB.occ[x[0]+","+x[1]]; if(!a) return; var m=a.length, c=x[2];
            for(var i=0;i<m;i++) a[i]=c>=m+i+1?2:(c>i?1:0); }); OB.shown=true; renderBoxes(); }
        if(k2==="clear") boxTarget(OB.z);
        if(k2==="next"){ var nz=OB.z; while(nz===OB.z) nz=1+Math.floor(Math.random()*36); boxTarget(nz); }
        if(k2==="mine"){ if(B.p>=1&&B.p<=54){ var same=OB.z===B.p&&!OB.any(); if(!same) boxTarget(B.p); toast(same?TT("Already showing {el}, the atom you built.",{el:lc(B.p),z:B.p}):TT("Empty boxes for {el}, the atom you built.",{el:lc(B.p),z:B.p})); }
          else toast(B.p>54?TT("Build an element up to xenon (54) first; past it the boxes get too many to fill by hand."):TT("Build an atom first (Build, An atom), then come back.")); }
        if(k2!=="check"&&!bx){ var fb3=P.querySelector(".lb-ofb"); fb3.className="lb-fb lb-ofb"; fb3.innerHTML=""; }
      });
      boxTarget(B.p>=1&&B.p<=54?B.p:OB.z);
    }

    /* ======================================================== A molecule: its electrons, and its Lewis structure (2.2)
       Added around the molecule builder, which keeps its own drawing and its own text: a second way to draw the same molecule
       (each bond shaded by where its shared pair sits, the pull of each bond, and their sum), the hand-over that makes salt,
       and a Lewis structure under the stage. */
    var MX={view:false, hold:false, m:null, u:0, t0:0, hot:-1};
    function molP(){ var P=pane("build"); return P&&P.querySelector('[data-bmode="molecule"]'); }
    function molFrame(now){ if(MX.view) return drawMolE(now); if(MX.hold) MOL.last=now; var r=drawMol(now); return MX.hold?!!MOL.drag:r; }
    /* the electron view is read, not watched: it faces the reader and turns only when the reader turns it */
    function molFace(){ MOL.yaw=0.3; MOL.pitch=0.22; }
    function molView(on){ MX.view=!!on; if(on) molFace(); molSync(); if(on) toast(TT("Showing where the bond electrons sit.")); }
    function lwName(a){ return a.s+(a.q?supNum((Math.abs(a.q)>1?Math.abs(a.q):"")+(a.q>0?"+":"−")):""); }
    /* what the electron view shows, in words: the picture's text alternative, and the caption under it */
    function molWords(m){
      if(m.ionic){ var z=ionSizes(); return MX.u>=1?TT("After the hand-over: Na⁺ is {c} pm in radius, smaller than the atom it was ({a} pm). Cl⁻ is {d} pm, larger than the atom it was ({b} pm). The {d} pm is what is left of the {s} pm measured between neighbors in a salt crystal once Na⁺ has its share. Opposite charges now hold them together. Drawn to scale.",{a:z.na,b:z.cl,c:z.nai,d:z.cli,s:z.nai+z.cli})
        :TT("Before the hand-over: a sodium atom, about {a} pm in radius, with one outer electron, and a chlorine atom, about {b} pm, with seven. Drawn to scale.",{a:z.na,b:z.cl}); }
      var seen={}, out=[], pull={}, neg=[]; bondPulls(m).forEach(function(b){ var A=m.atoms[b.i][0], B=m.atoms[b.j][0], hi=b.d>=0?B:A, lo=b.d>=0?A:B, k=lo+hi; if(Math.abs(b.d)>=0.4) pull[hi]=1; if(seen[k]) return; seen[k]=1;
        out.push(A===B?TT("Two {a} atoms pull equally, so the pair they share sits in the middle.",{a:A}):Math.abs(b.d)<0.4?TT("In a bond between {a} and {b} the pair is shared almost evenly.",{a:lo,b:hi}):TT("In a bond between {a} and {b} the shared pair sits closer to {b}, so {b} is slightly negative (δ−) and {a} slightly positive (δ+).",{a:lo,b:hi})); });
      var d=dipole(m), mag=Math.hypot(d[0],d[1],d[2]); neg=Object.keys(pull);
      out.push(mag>0.05?TT("The pulls add up to a net pull, so the molecule has a negative end and a positive end."):(neg.length?TT("The pulls are equal and point opposite ways, so they cancel: no net pull."):TT("Nothing pulls harder than anything else: no net pull.")));
      return out.join(" "); }
    function lewisHTML(m){ var L=lewis(m), F=lewisFlat(m,L), U=58, pad=40, xs=F.pos.map(function(p){ return p[0]*U; }), ys=F.pos.map(function(p){ return p[1]*U; }),
        x0=Math.min.apply(null,xs)-pad, y0=Math.min.apply(null,ys)-pad, w=Math.max.apply(null,xs)-x0+pad, h=Math.max.apply(null,ys)-y0+pad, s="", lines=[], dots=[], groups=[], seen={};
      L.bonds.forEach(function(b){ var p=F.pos[b[0]], q=F.pos[b[1]], dx=q[0]-p[0], dy=q[1]-p[1], k; lines.push(L.atoms[b[0]].s+["","–","=","≡"][b[2]]+L.atoms[b[1]].s);
        for(k=0;k<b[2];k++){ var o=(k-(b[2]-1)/2)*7; s+='<line data-a="'+b[0]+' '+b[1]+'" x1="'+((p[0]+dx*0.3)*U-dy*o)+'" y1="'+((p[1]+dy*0.3)*U+dx*o)+'" x2="'+((p[0]+dx*0.7)*U-dy*o)+'" y2="'+((p[1]+dy*0.7)*U+dx*o)+'"/>'; } });
      L.atoms.forEach(function(a,i){ var cx=F.pos[i][0]*U, cy=F.pos[i][1]*U, key=[a.s,a.lone,a.bond,a.q].join();
        s+='<text data-a="'+i+'" x="'+cx+'" y="'+(cy+7)+'">'+a.s+'</text>'+(a.q?'<text class="q" x="'+(cx+(a.lone?31:9+6*a.s.length))+'" y="'+(cy-(a.lone?21:9))+'">'+(a.q>0?"+":"−")+'</text>':'');
        F.lp[i].forEach(function(sd){ var d=SIDE[sd]; [-1,1].forEach(function(o){ s+='<circle data-a="'+i+'" cx="'+(cx+d[0]*20-d[1]*4.5*o)+'" cy="'+(cy+d[1]*20+d[0]*4.5*o)+'" r="2.7"/>'; }); });
        if(a.lone) dots.push(TT("{n} on {sym}",{n:a.lone/2,sym:lwName(a)}));
        if(seen[key]==null){ seen[key]=groups.length; groups.push({a:a,i:i,n:1}); } else groups[seen[key]].n++; });
      var label=TT("Lewis structure of {name}, {f}. Lines, each a shared pair: {lines}. Lone pairs: {dots}.",{name:m.name,f:fSub(m.f),lines:lines.length?AtomI18N.list(lines):TT("none",{}),dots:dots.length?AtomI18N.list(dots):TT("none",{})});
      return "<h3 class=\"lb-h\">"+(TT("Lewis structure"))+"</h3>"+"<p class=\"lb-note\">"+(TT("A Lewis structure is a flat map of the outer electrons: each line is a pair that two atoms share, and each pair of dots is a lone pair that stays on one atom."))+"</p>"+"<div class=\"lb-lwrow\">"+"<svg class=\"lb-lewis\" role=\"img\" aria-label=\""+(esc(label))+"\" viewBox=\""+([x0,y0,w,h].join(" "))+"\" width=\""+(w)+"\" height=\""+(h)+"\">"+(s)+"</svg>"+"<ul class=\"lb-lwlist\">"+(groups.map(function(G){ var a=G.a, who=G.n>1?TT("Each {sym}",{sym:lwName(a)}):lwName(a), v={who:who,lone:a.lone,sh:2*a.bond,n:a.around};
          var t=m.ionic?(a.q>0?TT("{who}: no outer electrons left. It gave them away, and the full shell underneath is now its outer shell.",v):TT("{who}: {n} electrons around it, counting what it took. A full octet.",v))
            :(a.around===a.want?(a.want===2?TT("{who}: {sh} shared = 2 electrons around it, which fills hydrogen's shell.",v):TT("{who}: {lone} in lone pairs + {sh} shared = {n} electrons around it. A full octet.",v))
              :TT("{who}: {lone} in lone pairs + {sh} shared = only {n} electrons around it. This is an exception to the octet rule.",v));
          return "<li"+((m.ionic||a.around===a.want?"":" class=\"x\""))+"><button type=\"button\" class=\"lb-link\" data-lw=\""+(G.i)+"\" aria-pressed=\""+((MX.hot===G.i))+"\">"+(esc(t))+"</button>"+"</li>"; }).join(''))+"</ul>"+"</div>"+"<p class=\"lb-note\">"+(TT("The octet rule: atoms tend to end up with eight outer electrons around them, counting shared pairs for both atoms. Hydrogen stops at two."))+" "+((m.ionic?TT("Nothing is shared here, so there are no lines: the metal's outer electron now sits with the nonmetal."):TT("Outer electrons in all: {t}. Each one is in the drawing, as a dot or as half of a line. Press a line of the list to light up the electrons it counts.",{t:L.total})))+"</p>"; }
    /* after anything changes in the molecule view: the Lewis structure, the words of the picture, the controls, and the hint */
    function molSync(){ var P=molP(); if(!P||!P.querySelector(".lb-mxbar")) return; var m=MOL.m, box=P.querySelector(".lb-lewisbox"), cv=P.querySelector('[data-c="mol"]'), cap=P.querySelector(".lb-mxcap");
      if(MX.m!==m){ MX.m=m; MX.u=opt.calm?1:0; MX.t0=0; MX.hot=-1; if(MX.view) molFace(); }
      box.hidden=!m; if(m){ var hh=lewisHTML(m); if(box.getAttribute("data-m")!==m.id+MX.hot){ box.setAttribute("data-m",m.id+MX.hot); box.innerHTML=hh; molHot(); } }
      var ion=!!(m&&m.ionic&&MX.view), pb=P.querySelector("[data-mxp]"), words=m&&MX.view?molWords(m):"";
      P.querySelector("[data-mxv]").setAttribute("aria-pressed",MX.view?"true":"false");
      pb.hidden=!ion||!!opt.calm; pb.textContent=MX.u>=1?TT("Play it again"):TT("Play the hand-over"); P.querySelector(".lb-mxturn").hidden=ion;
      P.querySelector("[data-mxh]").hidden=MX.view||!!opt.calm;      /* nothing turns by itself in the electron view, or with motion paused */
      cap.hidden=!words; words=AtomI18N.bidi(words); if(cap.textContent!==words) cap.textContent=words;
      cap.classList.toggle("ion",ion);
      if(m) cv.setAttribute("aria-label",MX.view?TT("{name}, {f}, drawn by where its electrons sit. {words}",{name:m.name,f:fSub(m.f),words:words})
        :(m.angle&&!m.ionic?TT("{name}, {f}, as balls and sticks: {shape}, {angle} degrees.",{name:m.name,f:fSub(m.f),shape:AtomI18N.low(m.shape),angle:m.angle}):TT("{name}, {f}, as balls and sticks: {shape}.",{name:m.name,f:fSub(m.f),shape:AtomI18N.low(m.shape)})));
      else { cv.setAttribute("aria-label",TT("The atoms you have picked, not yet a molecule Atom can draw."));
        /* a mix that is a real molecule Atom has no drawing for is called by its name, not treated as a mistake */
        var hint=P.querySelector(".lb-mhint"), hb=bagHill(MOL.bag), real=REALMOL[hb];
        if(hint&&real){ var mine=TT("{f} is a real molecule, {name}, but Atom does not draw it yet.",{f:fSub(real[0]),name:real[1]}), none=hint.textContent===TT("None of Atom's molecules uses that mix of atoms. Take one away, or start over.");
          if(hint.textContent.indexOf(mine)!==0) hint.textContent=mine+" "+(none?TT("Take one away, or pick one of the {n} below.",{n:MOLS.length}):hint.textContent); } }
      dirty=true; addrSoon(); }
    function molHot(){ var P=molP(); if(!P) return; [].forEach.call(P.querySelectorAll(".lb-lewis [data-a]"),function(x){ x.classList.toggle("hot",MX.hot>=0&&(" "+x.getAttribute("data-a")+" ").indexOf(" "+MX.hot+" ")>=0); }); }
    /* real molecules the eight atoms of the tray can make that Atom has no drawing for, by Hill formula */
    var REALMOL={CO:["CO",TT("carbon monoxide")],FH:["HF",TT("hydrogen fluoride")],O3:["O3",TT("ozone",{})],H2O2:["H2O2",TT("hydrogen peroxide")],C2H6:["C2H6",TT("ethane",{})],C2H4:["C2H4",TT("ethene",{})],C2H2:["C2H2",TT("ethyne",{})],
      CHN:["HCN",TT("hydrogen cyanide")],Cl2:["Cl2",TT("chlorine gas")],F2:["F2",TT("fluorine gas")],NO:["NO",TT("nitric oxide")],NO2:["NO2",TT("nitrogen dioxide")]};
    function molExtras(P){
      var wrap=P.querySelector(".lb-stagewrap.mol"), cv=P.querySelector('[data-c="mol"]'), tray=P.querySelector(".lb-mtray"), cols=P.querySelector(".lb-cols.mol"); if(!wrap||!cv||!cols) return;
      /* the canvas is something to operate, not a picture: arrow keys and dragging turn it */
      cv.setAttribute("role","application"); cv.setAttribute("aria-roledescription",TT("molecule viewer")); cv.setAttribute("aria-describedby","lbMxKeys");
      var bar=D.createElement("div"); bar.className="lb-mxbar"; bar.setAttribute("role","group"); bar.setAttribute("aria-label",TT("How to draw it"));
      bar.innerHTML="<button type=\"button\" class=\"lb-btn sm\" data-mxv aria-pressed=\"false\">"+TT("Show the electrons")+"</button>"+"<button type=\"button\" class=\"lb-btn sm go\" data-mxp hidden>"+"</button>"+
        "<span class=\"lb-mxturn\">"+[[-1,0,"◀",TT("Turn it left")],[1,0,"▶",TT("Turn it right")],[0,-1,"▲",TT("Tilt it up")],[0,1,"▼",TT("Tilt it down")]].map(function(x){ return "<button type=\"button\" class=\"lb-btn sm\" data-mxt=\""+(x[0])+","+(x[1])+"\" aria-label=\""+(esc(x[3]))+"\"><span aria-hidden=\"true\">"+(x[2])+"</span>"+"</button>"; }).join('')+
        "<button type=\"button\" class=\"lb-btn sm\" data-mxh aria-pressed=\"false\">"+TT("Hold it still")+"</button>"+"</span>"+"<span class=\"lb-vh\" id=\"lbMxKeys\">"+TT("Arrow keys or drag to turn it.")+"</span>";
      wrap.insertBefore(bar,tray||null);
      var cap=D.createElement("p"); cap.className="lb-mxcap"; cap.hidden=true; wrap.insertBefore(cap,tray||null);
      var note=D.createElement("p"); note.className="lb-note lb-mxnote"; note.textContent=TT("Atom can draw {n} molecules from these eight atoms. They are listed under \"Or pick one\".",{n:MOLS.length}); wrap.appendChild(note);
      var box=D.createElement("section"); box.className="lb-lewisbox"; box.setAttribute("aria-label",TT("Lewis structure")); box.hidden=true; cols.appendChild(box);
      bar.addEventListener("click",function(e){ var t=e.target.closest("[data-mxt]"), hb=e.target.closest("[data-mxh]");
        if(e.target.closest("[data-mxv]")) molView(!MX.view);
        if(e.target.closest("[data-mxp]")){ MX.u=0; MX.t0=-1; molSync(); }
        if(t){ var d=t.getAttribute("data-mxt").split(","); MOL.yaw+=0.35*d[0]; MOL.pitch=Math.max(-1.4,Math.min(1.4,MOL.pitch+0.25*d[1])); dirty=true; }
        if(hb){ MX.hold=!MX.hold; hb.setAttribute("aria-pressed",MX.hold?"true":"false"); dirty=true; } });
      box.addEventListener("click",function(e){ var b=e.target.closest("[data-lw]"); if(!b) return; var i=+b.getAttribute("data-lw"); MX.hot=MX.hot===i?-1:i;
        [].forEach.call(box.querySelectorAll("[data-lw]"),function(x){ x.setAttribute("aria-pressed",MX.hot===+x.getAttribute("data-lw")?"true":"false"); }); box.setAttribute("data-m",MOL.m.id+MX.hot); molHot(); });
      molSync();
    }
    function drawMolE(now){
      var c=host.querySelector('[data-c="mol"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), m=MOL.m, ec=col("e"); g.clearRect(0,0,w,h); g.font="600 14px Archivo, sans-serif";
      /* the electron color at a given strength (the color is a six-digit hex in both themes; anything else is used as it is) */
      function tint(c,a){ var q=/^#([0-9a-f]{6})$/i.exec(c), n=q?parseInt(q[1],16):0; return q?"rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+a.toFixed(2)+")":c; }
      function dot(x,y){ g.fillStyle=T.plate; g.beginPath(); g.arc(x,y,4,0,6.2832); g.fill(); g.fillStyle=T.ink; g.beginPath(); g.arc(x,y,2.6,0,6.2832); g.fill(); }
      if(!m){ g.fillStyle=T.ink2; label(g,TT("Make a molecule to see its electrons"),w/2,h/2,T); return false; }
      if(m.ionic) return drawHand(g,w,h,T,now,dot);
      MOL.last=now;
      var cy=Math.cos(MOL.yaw), sy=Math.sin(MOL.yaw), cp=Math.cos(MOL.pitch), sp=Math.sin(MOL.pitch), R=0;
      function rot(x,y,z){ var x1=x*cy+z*sy, z1=-x*sy+z*cy; return [x1,y*cp-z1*sp,y*sp+z1*cp]; }
      var P3=m.atoms.map(function(a){ R=Math.max(R,Math.hypot(a[1],a[2],a[3])+(COVR[a[0]]||0.7)*0.6); return rot(a[1],a[2],a[3]); });
      var sc=Math.min(w*0.34,h*0.42)/Math.max(1,R), cx=w/2, cyy=h/2-4, wd=Math.max(6,sc*0.13);
      var S=P3.map(function(p){ var k=1/(1-p[2]/(R*6+1e-6)); return [cx+p[0]*sc*k,cyy-p[1]*sc*k,k,0]; }), pulls=bondPulls(m), net=[0,0,0], pull=m.atoms.map(function(){ return 0; });
      /* each bond is a band that thickens and deepens toward the atom that holds the shared pair closer; the pair itself is drawn where it sits */
      pulls.forEach(function(b,bi){ var o=m.bonds[bi][2], A=S[b.i], B=S[b.j], s=Math.min(1,Math.abs(b.d)/1.8), dir=b.d>=0?1:-1, dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, k;
        net[0]+=b.v[0]; net[1]+=b.v[1]; net[2]+=b.v[2]; if(Math.abs(b.d)>=0.4){ pull[b.i]-=b.d; pull[b.j]+=b.d; }
        for(k=0;k<o;k++){ var off=(k-(o-1)/2)*wd*1.5, wa=wd*(1-dir*s*0.45)/2, wb=wd*(1+dir*s*0.45)/2, ax=A[0]+nx*off, ay=A[1]+ny*off, bx=B[0]+nx*off, by=B[1]+ny*off, gr=g.createLinearGradient(ax,ay,bx,by);
          gr.addColorStop(0,tint(ec,0.6-dir*s*0.45)); gr.addColorStop(1,tint(ec,Math.min(1,0.6+dir*s*0.45))); g.fillStyle=gr;
          g.beginPath(); g.moveTo(ax+nx*wa,ay+ny*wa); g.lineTo(bx+nx*wb,by+ny*wb); g.lineTo(bx-nx*wb,by-ny*wb); g.lineTo(ax-nx*wa,ay-ny*wa); g.closePath(); g.fill();
          var fr=0.5+dir*0.24*s, px=A[0]+dx*fr+nx*off, py=A[1]+dy*fr+ny*off; dot(px-dx/L*4.5,py-dy/L*4.5); dot(px+dx/L*4.5,py+dy/L*4.5); } });
      var order=S.map(function(p,i){ return i; }).sort(function(i,j){ return P3[i][2]-P3[j][2]; });
      order.forEach(function(i){ var p=S[i], r=Math.max(9,(COVR[m.atoms[i][0]]||0.7)*sc*0.4*p[2]), base=CPK[m.atoms[i][0]]||"#999", gr=g.createRadialGradient(p[0]-r*0.3,p[1]-r*0.35,r*0.1,p[0],p[1],r);
        gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.3,base); gr.addColorStop(1,base); g.fillStyle=gr; g.beginPath(); g.arc(p[0],p[1],r,0,6.2832); g.fill(); g.strokeStyle=T.ink3; g.lineWidth=1; g.stroke(); p[3]=r; });
      /* the center's lone pairs are electrons too */
      if(m.lpDir&&m.center>=0){ var c2=S[m.center]; m.lpDir.forEach(function(d){ var v=rot(d[0],d[1],d[2]), L2=Math.hypot(v[0],v[1]); if(L2<0.25) return; var ux=v[0]/L2, uy=-v[1]/L2;
        [-1,1].forEach(function(o){ dot(c2[0]+ux*(c2[3]+9)-uy*5*o,c2[1]+uy*(c2[3]+9)+ux*5*o); }); }); }
      /* the pull of each polar bond, beside it, on the side away from the middle */
      pulls.forEach(function(b){ if(Math.abs(b.d)<0.4) return; var A=S[b.d>0?b.i:b.j], B=S[b.d>0?b.j:b.i], dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2, hl=Math.min(L*0.3,8+9*Math.abs(b.d));
        if((mx-cx)*nx+(my-cyy)*ny<0){ nx=-nx; ny=-ny; } mx+=nx*(wd*1.3+12); my+=ny*(wd*1.3+12); arrow(g,mx-dx/L*hl,my-dy/L*hl,mx+dx/L*hl,my+dy/L*hl,T.ink2,2); });
      g.fillStyle=T.ink; order.forEach(function(i){ var p=S[i], d=pull[i]; label(g,m.atoms[i][0]+(d>0.3?" δ−":(d<-0.3?" δ+":"")),p[0]+p[3]*0.75+8,p[1]-p[3]*0.75-4,T); });
      /* their sum: an arrow from the middle, or a ring where an arrow would be when they cancel */
      var mag=Math.hypot(net[0],net[1],net[2]), kc=col("build");
      if(mag>0.05){ var nv=rot(net[0],net[1],net[2]), len=Math.min(Math.min(w,h)*0.3,18+30*mag)/mag, ex=cx+nv[0]*len, ey=cyy-nv[1]*len; arrow(g,cx,cyy,ex,ey,T.plate,7); arrow(g,cx,cyy,ex,ey,kc,3.5); }
      else { g.strokeStyle=T.plate; g.lineWidth=7; g.beginPath(); g.arc(cx,cyy,7,0,6.2832); g.stroke(); g.strokeStyle=kc; g.lineWidth=3; g.beginPath(); g.arc(cx,cyy,7,0,6.2832); g.stroke(); }
      g.fillStyle=T.ink; label(g,mag>0.05?TT("Net pull: the arrow points to the negative end"):TT("The pulls cancel: no net pull"),w/2,h-14,T);
      return !!MOL.drag;
    }
    /* salt: sodium hands its outer electron to chlorine. Played once when asked; with reduced motion, the end of it. */
    function drawHand(g,w,h,T,now,dot){ var z=ionSizes(), u=MX.u;
      if(opt.calm&&u<1){ u=MX.u=1; MX.t0=0; molSync(); }      /* motion paused: the end of it, with its caption */
      if(MX.t0<0) MX.t0=now; if(MX.t0){ u=MX.u=Math.max(0,Math.min(1,(now-MX.t0)/3200)); if(u>=1){ MX.t0=0; molSync(); toast(TT("Hand-over done: sodium is now Na⁺ and chlorine is now Cl⁻.")); } }
      var e=u*u*(3-2*u), rA=z.na+(z.nai-z.na)*e, rB=z.cl+(z.cli-z.cl)*e, D=(z.na+z.cl+70)+((z.nai+z.cli)-(z.na+z.cl+70))*e,      /* apart at first; touching, as in the crystal, at the end */
        sc=Math.min((w-28)/(z.na+z.na+z.cl+70+z.cl),(h-96)/(2*Math.max(z.na,z.cli))), cy=h/2-6, xa=w/2-(rA+D+rB)*sc/2+rA*sc, xb=xa+D*sc;
      [[xa,rA,"Na",e>0.5?"Na⁺":"Na"],[xb,rB,"Cl",e>0.5?"Cl⁻":"Cl"]].forEach(function(q){ var r=q[1]*sc, gr=g.createRadialGradient(q[0],cy,r*0.1,q[0],cy,r); gr.addColorStop(0,CPK[q[2]]); gr.addColorStop(1,CPK[q[2]]);
        g.globalAlpha=0.3; g.fillStyle=gr; g.beginPath(); g.arc(q[0],cy,r,0,6.2832); g.fill(); g.globalAlpha=1; g.strokeStyle=T.ink2; g.lineWidth=1.5; g.beginPath(); g.arc(q[0],cy,r,0,6.2832); g.stroke();
        g.fillStyle=T.ink; g.font="600 17px Archivo, sans-serif"; label(g,q[3],q[0],cy+6,T); g.font="500 14px Archivo, sans-serif"; g.fillStyle=T.ink2; label(g,TT("{r} pm",{r:Math.round(q[1])}),q[0],cy+r+20,T); });
      /* chlorine's seven outer electrons: three pairs and one alone, facing sodium; the one that travels joins it */
      var rb=rB*sc-7; [[-1.5708,1],[1.5708,1],[0,1],[3.1416,0]].forEach(function(a){ var ux=Math.cos(a[0]), uy=Math.sin(a[0]);
        if(a[1]) [-1,1].forEach(function(o){ dot(xb+ux*rb-uy*5*o,cy+uy*rb+ux*5*o); }); else dot(xb+ux*rb-uy*5,cy+uy*rb+ux*5); });
      var sx=xa+rA*sc-7, tx=xb-rb, ty=cy+5, mx=sx+(tx-sx)*e, my=cy+(ty-cy)*e-Math.sin(e*3.1416)*18; dot(mx,my);
      if(e>0.02&&e<0.98){ g.strokeStyle=col("e"); g.lineWidth=2; g.beginPath(); g.arc(mx,my,7,0,6.2832); g.stroke(); }
      g.fillStyle=T.ink2; g.font="500 14px Archivo, sans-serif"; label(g,TT("Drawn to scale"),w/2,h-12,T);
      return !!MX.t0; }

    /* ======================================================== Predict */
    var Qs={q:null,answered:false,mode:"mix",r:rng((Date.now()^0x5bd1e995)>>>0),streak:0,recent:[]}, CH=null;
    /* "9 minutes", "3 hours", "2 days": how long until a question comes back */
    function waitWords(ms){ return ms<90*60e3?amount(Math.max(1,Math.round(ms/60e3)),"min"):(ms<36*3600e3?amount(Math.round(ms/3600e3),"h"):amount(Math.round(ms/864e5),"d")); }
    function pickKey(){
      var due=Progress.due(Qs.mode==="this"?Z:0), key=null;
      if(Qs.mode==="review"){ while(due.length&&!makeQ(due[0])){ Progress.forget(due.shift()); } key=due[0]||null; if(!key) Qs.mode="mix"; }
      else if(due.length&&Qs.r()<0.3){ key=due[Math.floor(Qs.r()*due.length)]; if(!makeQ(key)){ Progress.forget(key); key=null; } }
      for(var tries=0;tries<16&&!key;tries++){
        var z=Qs.mode==="this"?Z:(Qs.r()<0.4?Z:(Qs.r()<0.5?Progress.daily().z:1+Math.floor(Qs.r()*(Qs.r()<0.7?56:103))));
        key=newKey(z,Qs.r,{avoidIdent:z===Z});
        if(key&&tries<12&&Qs.recent.indexOf(key)>=0) key=null;      /* not one of the last five asked, missed or not, while there is anything else to ask */
      }
      return key;
    }
    function nextQuestion(focus){
      var key;
      if(Qs.mode==="challenge"){ if(CH.i>=CH.keys.length) return renderSummary(focus); key=CH.keys[CH.i]; }
      else { key=pickKey(); if(key){ Qs.recent.push(key); if(Qs.recent.length>5) Qs.recent.shift(); } }
      Qs.pin=null; Qs.q=makeQ(key); Qs.answered=false; renderQ(focus); addrSoon();
    }
    function modesHTML(){ var st=Progress.stats(), nx=st.due?null:Progress.next(), wt=nx?waitWords(nx.t-Date.now()):"";
      /* Review says when it opens, and how many questions are waiting, while it is closed */
      var m=[["mix",TT("Mixed")],["this",TT("About {Name}",{Name:nm(Z),z:Z})],["review",st.due?TT("Review ({n})",{n:st.due}):(nx?TT("Review in {t}",{t:wt}):TT("Review"))]];
      var why=nx?TT("{n, plural, one {# question is waiting.} other {# questions are waiting.}} The first comes back in {t}.",{n:nx.n,t:wt}):TT("Nothing to review yet. A question you miss comes back here.");
      if(CH) m.push(["challenge",TT("Challenge")]);
      return m.map(function(x){ return "<button type=\"button\" data-qm=\""+((((x[0]))))+"\" aria-pressed=\""+(((((Qs.mode===x[0])))))+"\""+(((((x[0]==="review"&&!st.due?' disabled title="'+esc(why)+'"':'')))))+">"+((((esc(x[1])))))+"</button>"; }).join('')+   /* i18n:skip */
        '<span class="lb-score">'+(Qs.mode==="challenge"?TT("Question {v} of {CH} · {CH2} right",{v:Math.min(CH.i+(Qs.answered?0:1),CH.keys.length),CH:CH.keys.length,CH2:CH.results.filter(function(r){ return r.ok; }).length}):(Qs.streak?TT("Streak {streak} · {right} right so far",{streak:Qs.streak,right:st.right}):TT("{right} right so far",{right:st.right})))+'</span>';
    }
    function renderModes(){ var P=pane("predict"); if(P) P.querySelector(".lb-qmodes").innerHTML=modesHTML(); }
    function renderQ(focus){
      var P=pane("predict"), q=Qs.q; renderModes(); P.querySelector(".lb-qcard").hidden=false; P.querySelector(".lb-qsum").hidden=true;
      if(!q){ P.querySelector(".lb-qtext").textContent=TT("No question fits those choices. Try Mixed."); P.querySelector(".lb-qans").innerHTML=""; P.querySelector(".lb-qvis").innerHTML=""; return; }
      P.querySelector(".lb-qtext").textContent=q.text;
      P.querySelector(".lb-qvis").innerHTML=(q.tiles||[q.z]).map(function(z){ return tile(z,true); }).join('');
      var a=P.querySelector(".lb-qans");
      if(q.choices) a.innerHTML='<div class="lb-choices">'+q.choices.map(function(c){ return "<button type=\"button\" class=\"lb-choice\" data-ch=\""+(((esc(c.v))))+"\">"+(((esc(c.label))))+"</button>"; }).join('')+'</div>';
      else a.innerHTML="<form class=\"lb-qform\">"+"<input id=\"lbAns\" class=\"lb-input\" aria-labelledby=\"lbQ\" aria-describedby=\"lbFb\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" inputmode=\""+((((((q.input==="numeric"?"numeric":"text"))))))+"\" placeholder=\""+(((((esc(q.hint||""))))))+"\">"+"<button type=\"submit\" class=\"lb-btn go\">"+((((TT("Check")))))+"</button>"+"</form>";
      var fb=P.querySelector(".lb-fb"); fb.innerHTML=''; fb.className="lb-fb";
      P.querySelector(".lb-next").hidden=true;
      if(focus&&cur==="predict"){ var f0=P.querySelector("#lbAns")||P.querySelector("[data-ch]"); if(f0) try{ f0.focus({preventScroll:true}); }catch(e){} }
    }
    function answerQ(v){
      if(Qs.answered||!Qs.q) return; var P=pane("predict"), q=Qs.q, fb=P.querySelector(".lb-fb"), ai=P.querySelector("#lbAns");
      /* nothing typed, or an answer of the wrong kind (a number where a name is wanted): that is not a miss. Say what is wanted and wait. */
      var kind=q.choices?"":(String(v).trim()===""?TT("Type an answer first."):(q.bad?q.bad(v):""));
      if(kind){ fb.className="lb-fb try"; fb.innerHTML="<p>"+esc(kind)+"</p>"; if(ai){ ai.setAttribute("aria-invalid","true"); try{ ai.focus({preventScroll:true}); }catch(e){} } return; }
      if(ai) ai.removeAttribute("aria-invalid");
      var r=q.check(v); Qs.answered=true;
      Qs.streak=r.ok?Qs.streak+1:0;
      var got=Progress.answer(Qs.q.key,Qs.q.z,r.ok);
      if(Qs.mode==="challenge"){ CH.results.push({text:Qs.q.text, ok:r.ok, answer:r.answer, given:String(v)}); CH.i++; }
      fb.className="lb-fb "+(r.ok?"ok":"bad");
      fb.innerHTML='<p class="lb-verdict"><span aria-hidden="true">'+(r.ok?"✓":"✗")+'</span> '+(r.ok?TT("Right."):TT("Not quite. The answer is {r}.",{r:esc(r.answer)}))+'</p><p>'+esc(r.why)+'</p>'+
        (r.ok||Qs.mode==="challenge"?'':"<p class=\"lb-later\">"+TT("This question will come back in a few minutes, then later in the week.")+"</p>");
      [].forEach.call(P.querySelectorAll("[data-ch]"),function(b){ var cv=b.getAttribute("data-ch"); b.disabled=true;
        if(cv===String(r.right)) b.classList.add("ok"); else if(cv===String(v)) b.classList.add("bad"); });
      var inp=P.querySelector("#lbAns"); if(inp) inp.readOnly=true;
      var nx=P.querySelector(".lb-next"); nx.textContent=Qs.mode==="challenge"&&CH.i>=CH.keys.length?TT("See my score"):TT("Next question"); nx.hidden=false; nx.focus({preventScroll:true});
      ev(r.ok?"quiz:right":"quiz:wrong");
      if(r.ok) buzz(10);
      celebrate(got); renderModes();
    }
    /* a challenge half done survives a reload: Simpler, Term help, and the language menu all
       reload the page, and a student in the middle of an exit check should not lose it. Kept
       for this tab only (sessionStorage), for half an hour, and only the answers given so far. */
    function challengeHold(){ try{
      if(CH&&CH.results.length&&CH.i<CH.keys.length) sessionStorage.setItem("atom.challenge",JSON.stringify({code:CH.ch.code,results:CH.results,t:Date.now()}));
      else sessionStorage.removeItem("atom.challenge"); }catch(e){} }
    window.addEventListener("pagehide",challengeHold);
    function challengeHeld(){ try{ var raw=sessionStorage.getItem("atom.challenge"); if(!raw) return null; sessionStorage.removeItem("atom.challenge");
      var h=JSON.parse(raw); if(!h||typeof h.code!=="string"||!Array.isArray(h.results)||!(Date.now()-h.t<1800000)) return null;
      return {code:h.code, results:h.results.map(function(r){ r=r||{}; return {text:String(r.text||""),ok:!!r.ok,answer:String(r.answer||""),given:String(r.given||"")}; })}; }catch(e){ return null; } }
    function challengeResume(){ var h=challengeHeld(); if(!h||!challengeParse(h.code)) return false;
      show("predict"); if(!challengeStart(h.code)) return false;
      CH.results=h.results.slice(0,CH.keys.length-1); CH.i=CH.results.length; CH.resumed=true; nextQuestion(false); return true; }
    function challengeStart(code){
      var ch=challengeParse(code); if(!ch) return false;
      CH={ch:ch, keys:challengeKeys(ch), i:0, results:[]}; Qs.mode="challenge";
      var P=pane("predict"); if(P){ P.querySelector(".lb-maker").hidden=true; var mk=P.querySelector('[data-qx="make"]'); if(mk) mk.setAttribute("aria-expanded","false"); }
      nextQuestion(true); return true;
    }
    function resultsHTML(forPrint){
      var right=CH.results.filter(function(r){ return r.ok; }).length;
      return ((forPrint?"<h1>"+TT("Atom challenge")+"</h1>"+"<p>"+TT("Code {CH} · {esc}",{CH:esc(CH.ch.code),esc:esc(AtomI18N.date())})+"</p>":''))+"<p class=\"lb-tscore\">"+TT("<b>{right} of {CH}</b> right",{right:right,CH:CH.results.length})+"</p>"+"<ol class=\"lb-results\">"+(CH.results.map(function(r){
          return "<li class=\""+((((((r.ok?"ok":"bad"))))))+"\"><span class=\"lb-mark\" role=\"img\" aria-label=\""+((((((r.ok?TT("right",{}):TT("wrong",{})))))))+"\">"+((((((r.ok?"✓":"✗"))))))+"</span> "+(((((esc(r.text))))))+((((((r.ok?'':" <i>"+TT("The answer: {r}",{r:esc(r.answer)})+"</i>"))))))+"</li>"; }).join(''))+"</ol>";
    }
    function renderSummary(focus){
      var P=pane("predict"), right=CH.results.filter(function(r){ return r.ok; }).length, s=P.querySelector(".lb-qsum");
      var got=Progress.mark("challenge",0,{code:CH.ch.code, score:right, n:CH.results.length}); celebrate(got); ev("challenge:done");
      P.querySelector(".lb-qcard").hidden=true; s.hidden=false;
      s.innerHTML="<h3 class=\"lb-h\" tabindex=\"-1\">"+TT("Challenge finished")+"</h3>"+(resultsHTML(false))+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-qx=\"print\">"+TT("Print my results")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-qx=\"again\">"+TT("Try it again")+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-qx=\"leave\">"+TT("Back to practice")+"</button>"+"</div>";
      renderModes(); if(focus) try{ s.querySelector("h3").focus({preventScroll:true}); }catch(e){}
    }
    function makerHTML(){
      var allTypes=Object.keys(QLABEL);
      return "<h3 class=\"lb-h\">"+((TT("Make a challenge")))+"</h3>"+"<p class=\"lb-note\">"+((TT("Pick the elements and the kinds of questions. Everyone who opens the link, or types the code, gets the same questions in the same order. Nothing is sent anywhere: the questions are rebuilt from the code itself.")))+"</p>"+"<label class=\"lb-field\">"+((TT("Elements")))+"<input class=\"lb-input\" data-mk=\"els\" value=\"H He Li C N O Na Fe\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\""+((TT("Symbols or names, with spaces or commas between them")))+"\">"+"</label>"+"<div class=\"lb-chips\">"+"<button type=\"button\" data-mkf=\"first20\">"+((TT("The first 20")))+"</button>"+"<button type=\"button\" data-mkf=\"row2\">"+((TT("Lithium to neon")))+"</button>"+"<button type=\"button\" data-mkf=\"explored\">"+((TT("Ones I have explored")))+"</button>"+"<button type=\"button\" data-mkf=\"metals\">"+((TT("Metals you use every day")))+"</button>"+"</div>"+"<label class=\"lb-field\">"+((TT("Number of questions")))+"<select data-mk=\"n\">"+((([5,10,15,20].map(function(n){ return "<option"+((((n===10?' selected':''))))+">"+(((n)))+"</option>"; }).join(''))))+"</select>"+"</label>"+"<fieldset class=\"lb-types\">"+"<legend>"+((TT("Kinds of questions")))+"</legend>"+(((allTypes.map(function(k){ return "<label>"+"<input type=\"checkbox\" data-mkt=\""+(((k)))+"\""+(((("nqcsbvi".indexOf(k)>=0?' checked':''))))+"> "+(((esc(QLABEL[k]))))+"</label>"; }).join(''))))+"</fieldset>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-mk=\"make\">"+((TT("Make the challenge")))+"</button>"+"</div>"+"<div class=\"lb-mkout\">"+"</div>"+"<form class=\"lb-codeform\">"+"<label class=\"lb-field\">"+((TT("Have a code or a link?<span class=\"lb-pair\">")))+"<input class=\"lb-input\" data-mk=\"code\" autocomplete=\"off\" spellcheck=\"false\" autocapitalize=\"off\" placeholder=\"A1. ...\">"+"<button type=\"submit\" class=\"lb-btn\">"+((TT("Start it")))+"</button>"+"</span>"+"</label>"+"</form>";
    }
    BUILD.predict=function(P){
      P.innerHTML="<div class=\"lb-quiz\">"+"<div class=\"lb-qmodes\" role=\"group\" aria-label=\""+((TT("Which questions")))+"\">"+"</div>"+"<div class=\"lb-qcard\">"+"<div class=\"lb-qvis\">"+"</div>"+"<p class=\"lb-qtext\" id=\"lbQ\" aria-live=\"polite\">"+"</p>"+"<div class=\"lb-qans\">"+"</div>"+"<div class=\"lb-fb\" id=\"lbFb\" aria-live=\"polite\">"+"</div>"+"<button type=\"button\" class=\"lb-btn go lb-next\" hidden>"+((TT("Next question")))+"</button>"+"</div>"+"<div class=\"lb-qsum\" hidden>"+"</div>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn ghost\" data-qx=\"make\" aria-expanded=\"false\">"+((TT("Make a challenge, or enter a code")))+"</button>"+"</div>"+"<div class=\"lb-maker\" hidden>"+(((makerHTML())))+"</div>"+"<p class=\"lb-note\">"+((TT("Questions you miss come back after ten minutes, then a day later, then less and less often as you keep getting them right. Get three different questions right about one element and you have mastered it.")))+"</p>"+"</div>";
      P.addEventListener("click",function(e){ var c=e.target.closest("[data-ch]"), m=e.target.closest("[data-qm]"), x=e.target.closest("[data-qx]"), f=e.target.closest("[data-mkf]"), mk=e.target.closest('[data-mk="make"]');
        if(c&&!c.disabled) answerQ(c.getAttribute("data-ch"));
        if(m&&!m.disabled){ var mode=m.getAttribute("data-qm"); if(mode==="challenge"&&!CH) return; Qs.mode=mode; nextQuestion(false); var mb=P.querySelector('[data-qm="'+Qs.mode+'"]'); if(mb) mb.focus(); }
        if(e.target.closest(".lb-next")) nextQuestion(true);
        if(x){ var k=x.getAttribute("data-qx");
          if(k==="make"){ var mkr=P.querySelector(".lb-maker"), open=mkr.hidden; mkr.hidden=!open; x.setAttribute("aria-expanded",open?"true":"false"); if(open){ try{ mkr.scrollIntoView({block:"nearest",behavior:opt.calm?"auto":"smooth"}); }catch(e2){} mkr.querySelector("input").focus({preventScroll:true}); } }
          if(k==="print") printHTML(resultsHTML(true));
          if(k==="again") challengeStart(CH.ch.code);
          if(k==="leave"){ CH=null; Qs.mode="mix"; nextQuestion(true); } }
        if(f){ var which=f.getAttribute("data-mkf"), inp=P.querySelector('[data-mk="els"]'), list=[];
          if(which==="first20") for(var i=1;i<=20;i++) list.push(i);
          if(which==="row2") list=[3,4,5,6,7,8,9,10];
          if(which==="metals") list=[13,22,26,28,29,30,47,50,78,79,82];
          if(which==="explored"){ list=Object.keys(Progress.data().seen).map(Number).sort(function(a,b){ return a-b; }); if(!list.length){ toast(TT("Open a few element cards first.")); return; } }
          inp.value=list.map(function(z){ return el(z)[1]; }).join(" "); }
        if(mk){ var raw=P.querySelector('[data-mk="els"]').value.split(/[\s,;]+/).filter(Boolean), zs=[], bad=[];
          raw.forEach(function(s){ var z=nameOnly(s); if(z&&zs.indexOf(z)<0) zs.push(z); else if(!z) bad.push(s); });
          var types=[].map.call(P.querySelectorAll("[data-mkt]:checked"),function(b){ return b.getAttribute("data-mkt"); }), out=P.querySelector(".lb-mkout");
          if(bad.length){ out.innerHTML="<p class=\"lb-say lb-err\">"+TT("I don't know {esc}. Use element symbols or names.",{esc:esc(bad.join(", "))})+"</p>"; return; }
          if(!zs.length||!types.length){ out.innerHTML="<p class=\"lb-say lb-err\">"+TT("Pick at least one element and one kind of question.")+"</p>"; return; }
          var code=challengeMake(zs,+P.querySelector('[data-mk="n"]').value,types), ch=challengeParse(code), keys=challengeKeys(ch);
          if(!keys.length){ out.innerHTML="<p class=\"lb-say lb-err\">"+TT("None of those kinds of questions fit those elements. Add elements or kinds.")+"</p>"; return; }
          out.innerHTML=(shareBlock(linkBase()+"#challenge="+code,code,TT("{n, plural, one {# question} other {# questions}} about {m, plural, one {# element} other {# elements}}. Send the link, or read out the code.",{n:keys.length,m:zs.length})))+"<div class=\"lb-row\">"+TT("<button type=\"button\" class=\"lb-btn\" data-mk=\"start\" data-code=\"{code}\">Try it here",{code:esc(code)})+"</button>"+"</div>"; }
        var st=e.target.closest('[data-mk="start"]'); if(st) challengeStart(st.getAttribute("data-code"));
      });
      P.addEventListener("submit",function(e){ e.preventDefault();
        if(e.target.closest(".lb-codeform")){ var ci=P.querySelector('[data-mk="code"]'); if(!challengeStart(ci.value)){ ci.setAttribute("aria-invalid","true"); toast(TT("That isn't a challenge code Atom can read. Codes start with A1.")); } else ci.removeAttribute("aria-invalid"); return; }
        var i=P.querySelector("#lbAns"); if(i) answerQ(i.value); });
      nextQuestion();
    };
    REFRESH.predict=function(){ renderModes(); };

    /* ======================================================== Explore: shared */
    function grpOf(z){ return el(z)[6]; }
    function perOf(z){ return el(z)[7]; }
    function isMetal(z){ return !!METAL[el(z)[5]]; }
    function enOf(z){ return EN[z-1]; }
    function radOf(z){ return z<=96?ARAD[z-1]:null; }
    /* Slater's charge felt by the outermost electron (s and p share a value in
       his rules; palladium's is a 4d), which sets size and how tightly the
       atom holds on */
    function zeffOf(z){ var b=outerSub(z); return zEff(z,b[0],b[1]); }
    function tempTxt(K,z){ if(z===2) return TT("never freezes at normal pressure"); if(z===6||z===33) return TT("turns straight to gas at {field} °C",{field:fmt(el(z)[11]-273.15,0)}); return K==null?TT("unknown",{}):fmt(K-273.15,0)+" °C"; }
    var dlId="lbEls"+Math.floor(Math.random()*1e6);
    function elDatalist(){ return "<datalist id=\""+(((dlId)))+"\">"+(((ELEMENTS.map(function(e){ return "<option value=\""+(((esc(e[2]))))+"\">"+(((e[1])))+" · "+(((e[0])))+"</option>"; }).join(''))))+"</datalist>"; }

    /* ======================================================== Compare */
    var CMP={a:0,b:0,follow:true};
    /* the natural partner: the element below in the same column, else above, else the next one */
    function partner(z){ var g=grpOf(z), p=perOf(z), i;
      if(g){ for(i=1;i<=118;i++) if(grpOf(i)===g&&perOf(i)===p+1) return i; for(i=1;i<=118;i++) if(grpOf(i)===g&&perOf(i)===p-1) return i; }
      return z<118?z+1:z-1; }
    var CROWS=[
      {k:"place", label:TT("Place in the table"), txt:function(z){ var e=el(z); return e[6]?TT("Group {g}, period {p}",{g:e[6],p:e[7]}):(e[5]==="ln"?TT("Lanthanides, period {p}",{p:e[7]}):TT("Actinides, period {p}",{p:e[7]})); }},
      {k:"cat",   label:TT("Family"), txt:function(z){ return CAT[el(z)[5]][0]; }},
      {k:"cfg",   label:TT("Electrons"), html:function(z){ return configStr(z).replace(/([spdf])(\d+)/g,"$1<sup>$2</sup>"); }},
      {k:"mass",  label:TT("Atomic mass"), v:function(z){ return el(z)[3]; }, txt:function(z){ var e=el(z); return (e[4]?"["+e[3]+"]":fmt(e[3],3))+" u"; }},
      {k:"rad",   label:TT("Atomic radius"), v:radOf, txt:function(z){ var r=radOf(z); return r?r+" pm":TT("not measured"); }},
      {k:"zeff",  label:TT("Pull on the outer electron"), v:zeffOf, html:function(z){ return TT("Z<sub>eff</sub> = {fmt}",{fmt:fmt(zeffOf(z),2)}); }},
      {k:"en",    label:TT("Electronegativity"), v:enOf, txt:function(z){ var v=enOf(z); return v==null?TT("no value"):fmt(v,2); }},
      {k:"ie",    label:TT("Energy to remove an electron"), v:function(z){ return IE1[z-1]; }, txt:function(z){ var v=IE1[z-1]; return v==null?TT("not measured"):(IE_EST[z]?TT("about {v} eV",{v:fmt(v,2)}):fmt(v,2)+" eV"); }},
      {k:"dens",  label:TT("Density"), v:function(z){ return el(z)[9]; }, txt:function(z){ var d=el(z)[9]; return d==null?TT("unknown",{}):TT("{d} g/cm³",{d:sci(d,3)}); }},
      {k:"melt",  label:TT("Melts at"), v:function(z){ return z===2||z===6||z===33?null:el(z)[10]; }, txt:function(z){ return tempTxt(el(z)[10],z); }},
      {k:"boil",  label:TT("Boils at"), v:function(z){ return z===6||z===33?null:el(z)[11]; }, txt:function(z){ return z===6||z===33?TT("(no liquid at normal pressure)"):tempTxt(el(z)[11]); }},
      {k:"crust", label:TT("In Earth's crust"), v:function(z){ var c=el(z)[14]; return c>0?c:null; }, log:true, txt:function(z){ var c=el(z)[14]; return c>0?sci(c,2)+" ppm":TT("almost none"); }},
      {k:"year",  label:TT("Discovered"), txt:function(z){ var e=el(z), y=e[12]; return y==null||y<0?TT("in ancient times"):String(y); }}
    ];
    /* the one-paragraph reading of the pair: how they sit, what that means */
    function cmpSay(a,b){
      var A=el(a), Bb=el(b), s=[], ng=A[5]==="ng"||Bb[5]==="ng";
      if(a===b) return TT("That is the same element twice. Pick a different second element.");
      var ia=IE1[a-1], ib=IE1[b-1];
      if(A[6]&&A[6]===Bb[6]){
        var up=A[7]<Bb[7]?a:b, lo=up===a?b:a, dp=Math.abs(A[7]-Bb[7]), H=a===1||b===1, He=a===2||b===2;
        if(H) s.push(TT("Hydrogen sits at the top of group 1 because it has one outer electron, like {el}, but it is a nonmetal and behaves very differently from the alkali metals.",{el:lc(lo),z:lo}));
        else if(He) s.push(TT("Helium sits with the noble gases because its only shell is full, though it has two outer electrons where {el} has eight.",{el:lc(lo),z:lo}));
        else s.push(TT("{El} and {other} are in the same column, group {g}, so they have the same number of outer electrons and tend to react alike.",{El:cap(lc(a)),other:AtomI18N.theEl(b),g:A[6],z:a}));
        var li=IE1[lo-1], ui=IE1[up-1];
        var lv={El:cap(lc(lo)),rows:dp,li:(li!=null?fmt(li,2):""),ui:(ui!=null?fmt(ui,2):""),z:lo};
        s.push(li==null||ui==null?TT("{El} is {rows, plural, one {one row} other {# rows}} lower, so its outer electrons are {rows, plural, one {a shell} other {# shells}} farther out.",lv)
          :(li<ui?TT("{El} is {rows, plural, one {one row} other {# rows}} lower, so its outer electrons are {rows, plural, one {a shell} other {# shells}} farther out, and they are held less tightly.",lv)
                 :TT("{El} is {rows, plural, one {one row} other {# rows}} lower, so its outer electrons are {rows, plural, one {a shell} other {# shells}} farther out. Even so, {el} holds its outer electron more tightly ({li} eV against {ui} eV): in heavy atoms the poorly shielding inner d and f electrons, and the effects of relativity, pull the outer ones in.",lv)));
      } else if(A[7]===Bb[7]){
        var left=A[6]&&Bb[6]?(A[6]<Bb[6]?a:b):(a<b?a:b), right=left===a?b:a, rl=radOf(left), rr=radOf(right), il=IE1[left-1], ir=IE1[right-1];
        s.push(TT("{El} and {other} are in the same row, period {p}, so their outer electrons fill the same shell, and {right}, farther along, has more protons pulling on it.",{El:cap(lc(a)),other:AtomI18N.theEl(b),p:A[7],right:AtomI18N.theEl(right),z:a}));
        var dd=el(left)[5]==="tm"&&el(right)[5]==="tm", easier=il!=null&&ir!=null&&ir<il;
        var size=(rl&&rr&&!ng)?(rr<rl?"smaller":(rr===rl?"same":"larger")):"", grip=(il!=null&&ir!=null)?(ir>il?"tighter":"easier"):"";
        /* why the outer electron of the one farther along can be easier to remove */
        var why="";
        if(easier&&!dd){ var pc=0, pn=0; configOf(right).forEach(function(x){ if(x[1]===1&&x[0]>=pn){ pn=x[0]; pc=x[2]; } }); why=pc===1?"newp":(pc===4?"pair":"quirk"); }
        /* one sentence, every piece of it visible to a translator: its size, its grip, how the two join, and why */
        if(size||grip) s.push(TT("Here {size, select, smaller {its atoms are smaller} same {its atoms are about the same size} larger {its atoms are a little larger} other {}}{join, select, but {, but } and { and } other {}}{grip, select, tighter {it holds its outer electron tighter} easier {its outer electron is easier to remove} other {}}{why, select, newp {: that electron is the first in a new p subshell, a little higher in energy} pair {: that electron shares a p orbital with another, and their repulsion makes it easier to pull off} quirk {: a quirk of how its subshells fill} other {}}.{dd, select, yes { Across the transition metals the new electrons go into an inner d shell, so size and grip change only a little.} other {}}",
          {size:size,grip:grip,join:(size&&grip?(easier&&!dd?"but":"and"):""),why:why,dd:(dd?"yes":"no")}));
      } else s.push(TT("{El} and {other} share neither a row nor a column.",{El:cap(lc(a)),other:AtomI18N.theEl(b),z:a}));
      var ra=radOf(a), rb=radOf(b), lanth=A[6]&&A[6]===Bb[6]&&A[6]>=3&&A[6]<=12&&Math.min(A[7],Bb[7])===5&&Math.max(A[7],Bb[7])===6;
      /* noble gas radii are calculated, the rest come from bonds, so they aren't compared */
      if(lanth){ var hv=A[7]>Bb[7]?a:b; s.push(TT("Despite the extra shell, {el}'s atoms are about the same size: the 14 lanthanides before it pull the shells in, the lanthanide contraction.",{el:lc(hv),z:hv})); }
      else if(ra&&rb&&ra!==rb&&!ng){ var big=ra>rb?a:b, r=Math.max(ra,rb)/Math.min(ra,rb); s.push(r<1.15?TT("{El}'s atoms are slightly wider.",{El:cap(lc(big)),z:big}):(r<1.6?TT("{El}'s atoms are about {v} percent wider.",{El:cap(lc(big)),v:Math.round((r-1)*100),z:big}):TT("{El}'s atoms are about {r} times as wide.",{El:cap(lc(big)),r:fmt(r,1),z:big}))); }
      var ea=enOf(a), eb=enOf(b), mA=isMetal(a), mB=isMetal(b);
      var pr2=Math.min(a,b)*1000+Math.max(a,b);
      if(pr2===55079) s.push(TT("Both are metals, yet gold is electronegative enough to take cesium's electron: together they make a salt, cesium auride, CsAu."));
      else if(pr2===37079) s.push(TT("Both are metals, yet gold is electronegative enough to take rubidium's electron: together they make a salt, rubidium auride, RbAu."));
      else if(mA&&mB) s.push(TT("Both are metals: if they combine, it is usually as an alloy, a mixture of metal atoms, rather than a compound."));
      else if(ng){ var nob=A[5]==="ng"?a:b, oth=nob===a?b:a;
        s.push((nob===54||nob===36)&&(oth===9||oth===8)?(nob===54?TT("{El} is a noble gas, yet it does bond to {other}: xenon fluorides and oxides exist.",{El:cap(lc(nob)),other:AtomI18N.theEl(oth),z:nob}):TT("{El} is a noble gas, yet it does bond to {other}: krypton difluoride exists.",{El:cap(lc(nob)),other:AtomI18N.theEl(oth),z:nob})):TT("A noble gas has a full outer shell, so it bonds with almost nothing."));
      }
      else if(ea!=null&&eb!=null){ var d=Math.round(Math.abs(ea-eb)*100)/100, hi2=ea>eb?a:b, ionic=(mA!==mB)&&d>1.7;
        var bv={d:fmt(d,2),el:lc(hi2),z:hi2};
        s.push(d<0.4?TT("Their electronegativities differ by {d}. A bond between them would be shared almost evenly (a rule of thumb).",bv)
          :(ionic?(pr2===11017?TT("Their electronegativities differ by {d}. A bond between them would be mostly ionic: {el} would take the electrons, which is what table salt is (a rule of thumb).",bv)
                              :TT("Their electronegativities differ by {d}. A bond between them would be mostly ionic: {el} would take the electrons, the way chlorine takes sodium's in table salt (a rule of thumb).",bv))
          :(d<1.0?TT("Their electronegativities differ by {d}. A bond between them would be polar, with {el} holding the shared electrons closer (a rule of thumb).",bv)
                 :TT("Their electronegativities differ by {d}. A bond between them would be very polar, with {el} holding the shared electrons much closer (a rule of thumb).",bv))));
      }
      return s.join(" ");
    }
    function renderCompare(){
      var P=pane("compare"); if(!P||!built.compare) return; var a=CMP.a, b=CMP.b;
      [["a",a],["b",b]].forEach(function(x){ var i=P.querySelector('[data-cz="'+x[0]+'"]'); if(i&&D.activeElement!==i) i.value=nm(x[1]); i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); });
      var er=P.querySelector(".lb-ferr"); er.hidden=true; er.textContent="";
      P.querySelector(".lb-cmpids").innerHTML=[a,b].map(function(z){ return TT("<button type=\"button\" class=\"lb-cmpid\" data-cpick=\"{z}\">{tile}<span><b>{esc}</b><i>{esc2}</i><em>Open its card</em></span>",{z:z,tile:tile(z,true).replace('<span class="lb-tile','<span aria-hidden="true" class="lb-tile'),esc:esc(nm(z)),esc2:esc(CAT[el(z)[5]][0])})+"</button>"; }).join('<span class="lb-vs" aria-hidden="true">'+TT("and",{})+'</span>');
      P.querySelector(".lb-cmpsay").textContent=cmpSay(a,b);
      var colA=catC(el(a)), colB=catC(el(b));
      P.querySelector(".lb-ctable").innerHTML="<thead>"+"<tr>"+"<th scope=\"col\">"+TT("Property")+"</th>"+"<th scope=\"col\">"+(esc(nm(a)))+"</th>"+"<th scope=\"col\">"+(esc(nm(b)))+"</th>"+"</tr>"+"</thead>"+"<tbody>"+(CROWS.map(function(r){
          var va=r.v?r.v(a):null, vb=r.v?r.v(b):null, mx=null;
          if(va!=null&&vb!=null&&va>0&&vb>0) mx=r.log?Math.max(Math.log10(va),Math.log10(vb))-Math.min(0,Math.log10(Math.min(va,vb)))+1:Math.max(va,vb);
          function w(v){ if(mx==null||v==null) return 0; return r.log?Math.max(4,100*(Math.log10(v)-Math.min(0,Math.log10(Math.min(va,vb)))+1)/mx):Math.max(2,100*v/mx); }
          function cell(z,v,c){ return '<td>'+(r.html?r.html(z):esc(r.txt(z)))+(mx!=null?"<i class=\"lb-cbar\" style=\"--w:"+(((((w(v).toFixed(1))))))+"%;--cat:"+(((((c)))))+"\" aria-hidden=\"true\"></i>":'')+'</td>'; }
          return '<tr><th scope="row">'+esc(r.label)+'</th>'+cell(a,va,colA)+cell(b,vb,colB)+'</tr>'; }).join(''))+"</tbody>";
      P.querySelector(".lb-ctable").setAttribute("aria-label",TT("{Name} and {Name2}, side by side",{Name:nm(a),Name2:nm(b),z:a}));
    }
    var PAIRS=[[11,17,TT("Sodium and chlorine")],[6,14,TT("Carbon and silicon")],[79,47,TT("Gold and silver")],[2,10,TT("Helium and neon")],[26,13,TT("Iron and aluminum")],[8,16,TT("Oxygen and sulfur")],[3,55,TT("Lithium and cesium")]];
    BUILD.compare=function(P){
      if(!CMP.a){ CMP.a=Z||26; CMP.b=partner(CMP.a); }
      P.innerHTML=((((elDatalist()))))+"<div class=\"lb-cmp\">"+"<form class=\"lb-cmpform\">"+"<label class=\"lb-field\">"+((((TT("First element"))+"<input class=\"lb-input\" data-cz=\"a\" list=\""+((dlId))+"\" autocomplete=\"off\" spellcheck=\"false\">")))+"</label>"+"<button type=\"button\" class=\"lb-btn sm ghost\" data-cx=\"swap\">"+(((TT("Swap them"))))+"</button>"+"<label class=\"lb-field\">"+((((TT("Second element"))+"<input class=\"lb-input\" data-cz=\"b\" list=\""+((dlId))+"\" autocomplete=\"off\" spellcheck=\"false\">")))+"</label>"+"</form>"+"<p class=\"lb-err lb-ferr\" role=\"alert\" id=\""+(dlId)+"e\" hidden>"+"</p>"+"<div class=\"lb-chips lb-pairs\" role=\"group\" aria-label=\""+(((TT("Pairs worth comparing"))))+"\">"+((((PAIRS.map(function(p){ return "<button type=\"button\" data-cpair=\""+(((p[0])))+","+(((p[1])))+"\">"+(((esc(p[2]))))+"</button>"; }).join('')))))+"</div>"+"<div class=\"lb-cmpids\">"+"</div>"+"<p class=\"lb-say lb-cmpsay\" aria-live=\"polite\">"+"</p>"+"<div class=\"lb-twrap\">"+"<table class=\"lb-ctable\">"+"</table>"+"</div>"+"<p class=\"lb-note\">"+(((TT("Electronegativity: Pauling scale. Energy to remove an electron: the first ionization energy, from the NIST Atomic Spectra Database. Pull on the outer electron: Slater's estimate of the charge it feels."))))+"</p>"+"</div>";
      /* a name Atom does not know is answered in words beside the field, not by a colored border alone */
      function setFrom(i){ var z=zOf(i.value), er=P.querySelector(".lb-ferr"); if(!z){ if(i.value.trim()){ i.setAttribute("aria-invalid","true"); i.setAttribute("aria-describedby",er.id); er.textContent=noElement(i.value); er.hidden=false; } return; }
        if(i.getAttribute("data-cz")==="a"){ CMP.a=z; CMP.follow=false; } else CMP.b=z; renderCompare(); ev("compare:"+Math.min(CMP.a,CMP.b)+"-"+Math.max(CMP.a,CMP.b)); }
      P.addEventListener("change",function(e){ var i=e.target.closest("[data-cz]"); if(i) setFrom(i); });
      P.addEventListener("keydown",function(e){ var i=e.target.closest("[data-cz]"); if(i&&e.key==="Enter"){ e.preventDefault(); setFrom(i); } });
      P.addEventListener("submit",function(e){ e.preventDefault(); });
      P.addEventListener("click",function(e){ var sw=e.target.closest('[data-cx="swap"]'), pr=e.target.closest("[data-cpair]"), pk=e.target.closest("[data-cpick]");
        if(sw){ var t=CMP.a; CMP.a=CMP.b; CMP.b=t; CMP.follow=false; renderCompare(); }
        if(pr){ var v=pr.getAttribute("data-cpair").split(","); CMP.a=+v[0]; CMP.b=+v[1]; CMP.follow=false; renderCompare(); ev("compare:"+Math.min(CMP.a,CMP.b)+"-"+Math.max(CMP.a,CMP.b)); }
        if(pk&&opt.card) opt.card(+pk.getAttribute("data-cpick")); });
      renderCompare();
    };
    REFRESH.compare=function(){ renderCompare(); };

    /* ======================================================== Trends */
    var TR={p:"en", line:"period", built:false};
    var TPROPS={
      en:{name:TT("Electronegativity"), unit:"", d:2, get:enOf,
        period:TT("Across a row it rises: each step adds a proton, and the new electron goes into the same shell, so the pull on shared electrons grows. Helium, neon, and argon have no value because they form no stable compounds; krypton and xenon bond to fluorine, so they have one."),
        group:TT("Down a column of the main groups it falls: each step adds a shell, so the outer electrons sit farther from the nucleus, behind more inner electrons. Among the heavy transition metals it often rises instead (gold is more electronegative than copper), because poorly shielding 4f electrons pull the outer ones in: the lanthanide contraction.")},
      ie:{name:TT("Energy to remove an electron"), unit:" eV", d:2, get:function(z){ return IE1[z-1]; },
        period:TT("Across a row it climbs, from an alkali metal that gives up its lone outer electron easily to a noble gas that holds on hard. The small dips are real. Where a new p subshell starts (boron, aluminum, gallium) the first p electron is easier to remove, and where a p orbital first holds two electrons (oxygen, sulfur, selenium) their repulsion makes one easier to remove. The biggest drops inside a row come right after a d subshell fills: zinc to gallium, cadmium to indium, and, largest of all, mercury to thallium."),
        group:TT("Down a column of the main groups it falls: the outer electron is shells farther out and easier to pull away. That is why cesium reacts more violently than lithium. In the heavy transition metals it can rise instead: gold holds on tighter than silver.")},
      rad:{name:TT("Atomic radius"), unit:" pm", d:0, get:radOf,
        period:TT("Across a row atoms shrink: the same shell, pulled in by more and more protons. Across the transition metals they hardly change, because the new electrons go into an inner shell. (Atomic radii here are Slater's, from bond lengths; the noble gases' are calculated, so compare them with care.)"),
        group:TT("Down a column of the main groups atoms grow: every row adds a shell of electrons. After the lanthanides they barely grow at all: hafnium is no bigger than zirconium, the lanthanide contraction.")},
      zeff:{name:TT("Pull on the outer electron"), unit:"", d:2, get:zeffOf,
        period:TT("Slater's estimate of the charge the outermost electron feels. Across a row it climbs: each new proton is only partly hidden by the electron added with it, and across the transition metals it climbs slowly, because the new d electrons hide more of it. It goes a long way toward explaining the shrinking radius and the rising electronegativity."),
        group:TT("Down a column it rises only a little: the extra protons are mostly hidden by the extra inner shells. The outer electron is farther away, so it is usually held less tightly.")},
      dens:{name:TT("Density"), unit:" g/cm³", d:3, log:true, get:function(z){ return el(z)[9]; },
        period:TT("Density depends on how atoms pack in a solid as well as how heavy they are. It peaks in the middle of each row (boron and aluminum in the short rows, the transition metals in the long ones), and drops to the gases at the end. Osmium and iridium are the densest ever measured; the row 7 values are predictions."),
        group:TT("Down a column, heavier atoms usually make denser stuff, but packing matters: potassium is less dense than sodium.")},
      melt:{name:TT("Melting point"), unit:" K", d:0, get:function(z){ return el(z)[10]; },
        period:TT("Melting depends on bonding, not just on the atom. It peaks where atoms make the most bonds with each other: carbon in row 2, silicon in row 3, vanadium, molybdenum, and tungsten among the metals, then drops away to the noble gases."),
        group:TT("Down a column the trend runs either way. The alkali metals melt more easily as they get bigger, and so does carbon's group, from carbon down to tin (lead melts a little higher than tin). The halogens go the other way: fluorine melts at −220 °C and iodine at 114 °C, as bigger molecules attract each other more.")},
      boil:{name:TT("Boiling point"), unit:" K", d:0, get:function(z){ return el(z)[11]; },
        period:TT("Like melting, boiling tracks how strongly atoms bond together: highest in the middle of a row, lowest at the noble gases."),
        group:TT("Down the noble gases and the halogens it rises: bigger, softer electron clouds attract each other more strongly (London forces).")},
      mass:{name:TT("Atomic mass"), unit:" u", d:2, get:function(z){ return el(z)[3]; },
        period:TT("Mass rises with atomic number, with a few famous swaps where the table goes by protons, not mass: argon is heavier than potassium, cobalt than nickel, and tellurium than iodine."),
        group:TT("Down a column mass rises fast: each row adds 8, 18, or 32 protons, and at least as many neutrons.")},
      crust:{name:TT("Abundance in Earth's crust"), unit:" ppm", d:0, log:true, get:function(z){ var c=el(z)[14]; return c>0?c:null; },
        period:TT("Abundance doesn't follow the rows. Four elements make up most of the crust (oxygen, silicon, aluminum, and iron), and the rocks sort elements by chemistry. Across the lanthanides you can see the Oddo–Harkins rule: elements with an even atomic number are more common than their odd neighbors, so cerium beats praseodymium and neodymium beats both of its neighbors."),
        group:TT("Down a column abundance mostly falls past row 3: heavier nuclei are harder for stars to make. Row 2 is the exception: lithium, beryllium, and boron are rare because stars destroy them, so sodium, magnesium, and aluminum are far more common.")}
    };
    /* a perceptual color scale, dark to light, that reads in both themes */
    var HEAT=[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]];
    function heat(t){ t=Math.max(0,Math.min(1,t)); var x=t*(HEAT.length-1), i=Math.min(HEAT.length-2,Math.floor(x)), f=x-i, a=HEAT[i], b=HEAT[i+1];
      return "rgb("+[0,1,2].map(function(k){ return Math.round(a[k]+(b[k]-a[k])*f); }).join(",")+")"; }
    function trRange(pr){ var lo=Infinity, hi=-Infinity; for(var z=1;z<=118;z++){ var v=pr.get(z); if(v==null||!(v>0||!pr.log)) continue; v=pr.log?Math.log10(v):v; if(v<lo) lo=v; if(v>hi) hi=v; } return [lo,hi]; }
    function trT(pr,rg,v){ if(v==null||(pr.log&&!(v>0))) return null; v=pr.log?Math.log10(v):v; return (v-rg[0])/((rg[1]-rg[0])||1); }
    function trVal(pr,v){ if(v==null) return TT("no value"); return (pr.log?sci(v,3):fmt(v,pr.d))+pr.unit; }
    /* where the model breaks: Slater's estimate of the energy to remove the
       outer electron, drawn against NIST's measured value for every element */
    function ieEstOf(z){ var b=outerSub(z), sp=slaterParts(z,b[0],b[1]); return MK.Ry*Math.pow(sp.Zeff/(NSTAR[b[0]]||b[0]),2); }
    function trLine(z){ var e=el(z), out=[], i;
      if(TR.line==="group"&&e[6]){ for(i=1;i<=118;i++) if(el(i)[6]===e[6]) out.push(i); return {zs:out, name:TT("down group {e}",{e:e[6]})}; }
      for(i=1;i<=118;i++) if(el(i)[7]===e[7]) out.push(i); return {zs:out, name:TT("across period {e}",{e:e[7]})}; }
    function renderTrends(){
      var P=pane("trends"); if(!P||!built.trends) return; var pr=TPROPS[TR.p], rg=trRange(pr), z=Z||1, e=el(z);
      P.querySelector(".lb-heat").innerHTML=ELEMENTS.map(function(f){ var p=PTable.pos(f[0]), v=pr.get(f[0]), t=trT(pr,rg,v);
        return "<button type=\"button\" data-tz=\""+(((((f[0])))))+"\" class=\""+((((((t==null?"nd":""))))))+((((((f[0]===z?" on":""))))))+"\" style=\""+((((((t==null?'':'--h:'+heat(t)+';'))))))+"grid-row:"+(((((p.r)))))+";grid-column:"+(((((p.c)))))+"\" aria-label=\""+(((((f[1])))))+", "+(((((esc(f[2]))))))+": "+(((((esc(trVal(pr,v)))))))+"\""+((((((f[0]===z?" tabindex=\"0\" aria-pressed=\"true\"":" tabindex=\"-1\" aria-pressed=\"false\""))))))+"><span>"+(((((f[1])))))+"</span>"+"</button>"; }).join('');
      P.querySelector(".lb-hkey").innerHTML="<span>"+(esc(pr.log?sci(Math.pow(10,rg[0]),2):fmt(rg[0],pr.d)))+"</span><i style=\"background:linear-gradient(90deg,"+(HEAT.map(function(c,i){ return heat(i/(HEAT.length-1))+' '+(100*i/(HEAT.length-1))+'%'; }).join(','))+")\" aria-hidden=\"true\"></i><span>"+(esc((pr.log?sci(Math.pow(10,rg[1]),2):fmt(rg[1],pr.d))+pr.unit))+"</span><span class=\"lb-hnd\">"+(TT("No value"))+"</span>"+((pr.log?"<span class=\"lb-hlog\">"+TT("Colors on a log scale")+"</span>":''));
      var gb=P.querySelector('[data-tl="group"]'); gb.disabled=!e[6]; gb.textContent=e[6]?TT("Down group {e}",{e:e[6]}):TT("No group for {el}",{el:lc(z),z:z});
      P.querySelector('[data-tl="period"]').textContent=TT("Across period {e}",{e:e[7]});
      if(TR.line==="group"&&!e[6]) TR.line="period";
      [].forEach.call(P.querySelectorAll("[data-tl]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-tl")===TR.line?"true":"false"); });
      var L=trLine(z), vals=L.zs.map(function(x){ return pr.get(x); }), have=vals.filter(function(v){ return v!=null; });
      var modelSay="";
      if(TR.p==="ie"&&pr.get(z)!=null){ var est=ieEstOf(z), rel=(est-pr.get(z))/pr.get(z), ob=outerSub(z);
        var off=(rel>0?"+":"−")+Math.round(Math.abs(rel)*100)+"%";
        modelSay=" "+(ob[1]===1?TT("Slater's rules estimate {est} eV, {off}: a p electron, where his rules break.",{est:fmt(est,2),off:off}):
          (Math.abs(rel)<0.005?TT("Slater's rules estimate {est} eV, on the nose.",{est:fmt(est,2)}):TT("Slater's rules estimate {est} eV, {off}.",{est:fmt(est,2),off:off}))); }
      /* the value is announced when it changes; the reason beside it is there to read, and is not said again for every element */
      var val='<b>'+esc(TR.p==="ie"&&IE_EST[z]?TT("{El}: {v} (an estimate).",{z:z,El:nm(z),v:trVal(pr,pr.get(z))}):TT("{El}: {v}.",{z:z,El:nm(z),v:trVal(pr,pr.get(z))}))+'</b>'+esc(modelSay), grp=TR.line==="group"&&e[6];
      if(TR.said!==val){ TR.said=val; P.querySelector(".lb-tval").innerHTML=val; }
      P.querySelector(".lb-twhy").textContent=pr[grp?"group":"period"];
      var cv=P.querySelector('[data-c="trend"]');
      cv.setAttribute("aria-label",pr.name+" "+L.name+": "+(have.length?TT("from {trVal} to {trVal2}",{trVal:trVal(pr,Math.min.apply(null,have)),trVal2:trVal(pr,Math.max.apply(null,have))}):TT("no values"))+".");
      /* the cause, in words: one sentence that ties the atoms drawn below to the trend graphed above, and the drawing's description
         (period 1 makes no claim about size: helium's radius on file is calculated and larger than hydrogen's, which comes from bonds) */
      var zs=L.zs.filter(radOf), cv2={n:grp?e[6]:e[7],a:fmt(zeffOf(L.zs[0]),2),b:fmt(zeffOf(L.zs[L.zs.length-1]),2),p:TR.p==="rad"&&!grp&&e[7]===1?"x":TR.p}, miss=L.zs.length-zs.length;
      P.querySelector(".lb-tcap").textContent=(grp?TT("Down group {n} each step adds a ring, so the outer electrons sit farther from the nucleus, while the pull they feel is {a} at the top of the group and {b} at the bottom{p, select, rad {, and the atoms grow} en {; distance usually wins, and the atom's hold on shared electrons weakens} ie {; distance usually wins, and an outer electron gets easier to remove} zeff {: the number graphed here} other {; the property graphed here also depends on how atoms pack and bond, or on the nucleus, and follows this picture only loosely}}.",cv2)
        :TT("Across period {n} every atom has the same number of rings, while the pull on its outer electrons grows from {a} to {b}{p, select, rad {, so the rings are drawn in and the atoms shrink} en {, so each atom holds shared electrons more strongly} ie {, so an outer electron takes more energy to remove} zeff {: the number graphed here} other {; the property graphed here also depends on how atoms pack and bond, or on the nucleus, and follows this picture only loosely}}.",cv2))+
        (zs.indexOf(46)<0?"":" "+TT("Palladium is the exception: its fifth shell is empty, so it shows one ring fewer."))+
        (miss?" "+TT("{n, plural, one {# element here has no measured radius and is not drawn.} other {# elements here have no measured radius and are not drawn.}}",{n:miss}):"");
      P.querySelector('[data-c="tatoms"]').setAttribute("aria-label",TT("Atoms {name}, drawn to scale. For each: its protons, its rings, its radius, and the pull on its outer electrons. {list}.",{name:L.name,list:zs.map(function(x){
        return TT("{el}: {z, plural, one {# proton} other {# protons}}, {n, plural, one {# ring} other {# rings}}, {r} pm, pull {q}",{el:cap(lc(x)),z:x,n:shellsFrom(configOf(x)).length,r:radOf(x),q:fmt(zeffOf(x),2)}); }).join("; ")}));
      TR.seek=dirty=true;
    }
    /* the cause, drawn: the graphed row or column as atoms side by side, to scale by the radii the lab already uses. Rings are
       the occupied shells, dots the electrons in the outer one; in the middle the protons, underneath Slater's charge on the
       outermost electron. One still picture; a long row scrolls sideways rather than shrink to specks. */
    function drawTrendAtoms(T){
      var c=host.querySelector('[data-c="tatoms"]'); if(!c||!c.offsetParent) return;
      var box=c.parentNode, W=box.clientWidth, sm=W<420, gap=sm?4:10, minW=sm?26:30, z0=Z||1, zs=trLine(z0).zs.filter(radOf), mx=0, fl=0; if(!zs.length){ fit(c).g.clearRect(0,0,W,999); return; }
      /* the smallest scale worth drawing: every atom keeps room for its rings around the number in its middle */
      zs.forEach(function(x){ mx=Math.max(mx,radOf(x)); fl=Math.max(fl,((sm?2.2:2.5)*shellsFrom(configOf(x)).length+4)/radOf(x)); });
      var H=c.clientHeight, hi=(H-46)/2/mx, lo=Math.min(hi,fl), tot=function(k){ var t=gap; zs.forEach(function(x){ t+=Math.max(2*radOf(x)*k,minW)+gap; }); return t; };
      /* one scale for the whole line: the largest that fits the strip, and where even the smallest does not fit, the strip scrolls */
      if(tot(lo)<W) for(var i=0;i<12;i++){ var mid=(lo+hi)/2; if(tot(mid)<=W) lo=mid; else hi=mid; }
      var full=tot(lo), wide=full>W+1, cw=wide?Math.ceil(full)+"px":""; if(c.style.width!==cw) c.style.width=cw;
      if(wide) box.tabIndex=0; else box.removeAttribute("tabindex");
      /* the row and the two lines of words under it sit together in the middle of the strip */
      var f=fit(c), g=f.g, x=Math.max(gap,(f.w-full)/2+gap), sx=0, R=mx*lo, cy=(H-2*R-38)/2+R, ty=cy+R+18; g.clearRect(0,0,f.w,f.h); g.textAlign="center";
      zs.forEach(function(q){ var r=radOf(q)*lo, w=Math.max(2*r,minW), cx=x+w/2, sh=shellsFrom(configOf(q)), n=sh.length, on=q===z0, r0=Math.min(8,r*0.3), k; x+=w+gap; if(on) sx=cx;
        for(k=1;k<=n;k++){ g.beginPath(); g.arc(cx,cy,r0+(r-r0)*k/n,0,6.2832); g.strokeStyle=k<n?T.ink3:(on?T.ink:col("explore")); g.lineWidth=k<n?1:(on?2.5:1.5); g.stroke(); }
        g.fillStyle=on?T.ink:col("explore"); for(k=0;k<sh[n-1];k++){ var an=k/sh[n-1]*6.2832-1.5708; g.beginPath(); g.arc(cx+Math.cos(an)*r,cy+Math.sin(an)*r,r<14?1.6:2.4,0,6.2832); g.fill(); }
        g.font="600 12px Archivo, sans-serif"; g.lineWidth=3; g.strokeStyle=T.plate; g.strokeText(q,cx,cy+4); g.fillStyle=T.ink; g.fillText(q,cx,cy+4);
        g.font=(on?"700":"500")+" 13px Archivo, sans-serif"; g.fillStyle=on?T.ink:T.ink2; g.fillText(el(q)[1],cx,ty); g.font="500 12px Archivo, sans-serif"; g.fillText(fmt(zeffOf(q),2),cx,ty+15); });
      if(TR.seek){ TR.seek=false; box.scrollLeft=sx-W/2; }
    }
    function drawTrend(now){
      var c=host.querySelector('[data-c="trend"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), pr=TPROPS[TR.p], z=Z||1, L=trLine(z);
      drawTrendAtoms(T);
      g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif";
      var pts=L.zs.map(function(x){ var v=pr.get(x); return {z:x, v:(v==null||(pr.log&&!(v>0)))?null:(pr.log?Math.log10(v):v)}; }), have=pts.filter(function(p){ return p.v!=null; });
      /* the heading: the property, then (for ionization energy) what the two lines are; each piece
         moves to a line of its own when the chart is too narrow to seat it beside the last */
      var heads=[pr.log?TT("{name} (log scale)",{name:pr.name}):pr.name].concat(TR.p==="ie"?[TT("solid: measured (NIST)"),TT("dashed: Slater's estimate")]:[]), lines=[heads[0]];
      for(var q=1;q<heads.length;q++){ var cand=lines[lines.length-1]+" \u00b7 "+heads[q]; if(g.measureText(cand).width<=w-56-12) lines[lines.length-1]=cand; else lines.push(heads[q]); }
      var x0=56, x1=w-24, y0=10+18*lines.length, y1=h-44;
      g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0,y1); g.lineTo(x1,y1); g.stroke();
      if(!have.length){ g.fillStyle=T.ink2; label(g,TT("No values {name}",{name:L.name}),(x0+x1)/2,(y0+y1)/2,T); return false; }
      var lo=Math.min.apply(null,have.map(function(p){ return p.v; })), hi=Math.max.apply(null,have.map(function(p){ return p.v; })), pad=(hi-lo)*0.12||1;
      var model=TR.p==="ie", epts=model?L.zs.map(function(x){ return pr.get(x)==null?null:ieEstOf(x); }):[];
      if(model){ var ehi=Math.max.apply(null,epts.filter(function(v){ return v!=null; })); if(ehi>hi) hi=ehi; }
      lo-=pad; hi+=pad;
      var X=function(i){ return pts.length>1?x0+16+(x1-x0-32)*i/(pts.length-1):(x0+x1)/2; }, Y=function(v){ return y1-(y1-y0)*(v-lo)/(hi-lo); };
      g.fillStyle=T.ink2; g.textAlign="right";
      [lo+pad,hi-pad].forEach(function(v){ var s=pr.log?sci(Math.pow(10,v),2):fmt(v,pr.d); label(g,s,x0-8,Y(v)+5,T,"right"); g.strokeStyle=T.ink3; g.globalAlpha=0.4; g.beginPath(); g.moveTo(x0,Y(v)); g.lineTo(x1,Y(v)); g.stroke(); g.globalAlpha=1; });
      /* for the energy to remove an electron, Slater's estimate rides along as
         a dashed line, so the eye sees where the rule of thumb holds (outer s
         electrons) and where it does not (p electrons, three to five times too high) */
      if(model){ g.strokeStyle=T.ink2; g.lineWidth=1.5; g.setLineDash([5,4]); g.beginPath(); var es=false;
        epts.forEach(function(v,i){ if(v==null){ es=false; return; } if(!es){ g.moveTo(X(i),Y(v)); es=true; } else g.lineTo(X(i),Y(v)); }); g.stroke(); g.setLineDash([]); }
      g.strokeStyle=col("explore")||T.ink; g.lineWidth=2; g.beginPath(); var started=false;
      pts.forEach(function(p,i){ if(p.v==null){ started=false; return; } if(!started){ g.moveTo(X(i),Y(p.v)); started=true; } else g.lineTo(X(i),Y(p.v)); }); g.stroke();
      var every=Math.max(1,Math.ceil(pts.length*28/Math.max(1,x1-x0-32)));
      pts.forEach(function(p,i){ var x=X(i);
        if(p.v!=null){ g.fillStyle=p.z===z?T.ink:(col("explore")||T.ink); g.beginPath(); g.arc(x,Y(p.v),p.z===z?6:4,0,6.2832); g.fill(); if(p.z===z){ g.strokeStyle=T.plate; g.lineWidth=2; g.stroke(); } }
        if(i%every===0||p.z===z){ g.fillStyle=p.z===z?T.ink:T.ink2; label(g,el(p.z)[1],x,y1+22,T); } });
      g.fillStyle=T.ink2; lines.forEach(function(t,i){ label(g,t,x0,16+18*i,T,"left"); });
      return false;
    }
    BUILD.trends=function(P){
      P.innerHTML="<div class=\"lb-trend\">"+"<div class=\"lb-row lb-tbar\">"+"<label class=\"lb-field\">"+((TT("Color the table by")))+"<select data-tp>"+(((Object.keys(TPROPS).map(function(k){ return "<option value=\""+(((k)))+"\""+((((k===TR.p?' selected':''))))+">"+(((esc(TPROPS[k].name))))+"</option>"; }).join(''))))+"</select>"+"</label>"+"<div class=\"lb-subtabs\" role=\"group\" aria-label=\""+((TT("Graph it")))+"\">"+"<button type=\"button\" data-tl=\"period\" aria-pressed=\"true\">"+((TT("Across the period")))+"</button>"+"<button type=\"button\" data-tl=\"group\" aria-pressed=\"false\">"+((TT("Down the group")))+"</button>"+"</div>"+"</div>"+"<div class=\"lb-cols trend\">"+"<div>"+"<div class=\"lb-heatwrap\">"+"<div class=\"lb-heat\" role=\"group\" aria-label=\""+((TT("The table, colored by the property. Pick an element to graph its row or column. The arrow keys move through the table.")))+"\">"+"</div>"+"</div>"+"<div class=\"lb-hkey\">"+"</div>"+"</div>"+"<div class=\"lb-side\">"+"<div class=\"lb-stagewrap trend\">"+"<canvas class=\"lb-cv\" data-c=\"trend\" role=\"img\">"+"</canvas>"+"</div>"+"<p class=\"lb-say lb-tsay\">"+"<span class=\"lb-tval\" aria-live=\"polite\">"+"</span>"+" "+"<span class=\"lb-twhy\">"+"</span>"+"</p>"+"</div>"+"</div>"+
        "<div class=\"lb-tatoms\">"+"<h3 class=\"lb-h\">"+TT("Why: the atoms themselves, drawn to scale")+"</h3>"+"<div class=\"lb-tascroll\" role=\"group\" aria-label=\""+TT("The atoms, side by side. Scroll sideways to see them all.")+"\">"+"<canvas class=\"lb-cv\" data-c=\"tatoms\" role=\"img\">"+"</canvas>"+"</div>"+
        "<p class=\"lb-say lb-tcap\">"+"</p>"+"<p class=\"lb-note\">"+TT("Each atom is drawn to scale by its radius. The rings are its electron shells, the dots are the electrons in the outer shell, and the number in the middle is its protons. Under each symbol is the pull the outer electrons feel: Slater's estimate of the effective nuclear charge. The radii of the noble gases are calculated and the others come from bond lengths, so compare those with care.")+"</p>"+"</div>"+"</div>";
      P.addEventListener("change",function(e){ if(e.target.matches("[data-tp]")){ TR.p=e.target.value; renderTrends(); ev("trends:"+TR.p); } });
      P.addEventListener("click",function(e){ var t=e.target.closest("[data-tz]"), l=e.target.closest("[data-tl]");
        if(t){ Z=+t.getAttribute("data-tz"); if(opt.select) opt.select(Z); renderTrends(); var nb=P.querySelector('[data-tz="'+Z+'"]'); if(nb) nb.focus(); ev("trends:pick:"+Z); }
        if(l&&!l.disabled){ TR.line=l.getAttribute("data-tl"); renderTrends(); } });
      /* one tab stop for the table: the arrow keys, Home, and End move inside it, the way they do in the main table */
      P.addEventListener("keydown",function(e){ var t=e.target.closest&&e.target.closest("[data-tz]"), d=t&&{ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0],Home:[0,-9],End:[0,9]}[e.key]; if(!d) return; e.preventDefault();
        var p0=PTable.pos(+t.getAttribute("data-tz")), best=0, bd=1e9;
        for(var z=1;z<=118;z++){ var p=PTable.pos(z), dr=p.r-p0.r, dc=p.c-p0.c; if((d[0]&&Math.sign(dr)!==d[0])||(d[1]&&Math.sign(dc)!==Math.sign(d[1]))) continue;
          var cost=d[1]*d[1]>1?(dr?1e9:-Math.abs(dc)):(d[0]?Math.abs(dr)*4+Math.abs(dc)*1.5:Math.abs(dc)*4+Math.abs(dr)*9); if(cost<bd){ bd=cost; best=z; } }
        if(best){ var nb=P.querySelector('[data-tz="'+best+'"]'); [].forEach.call(P.querySelectorAll('.lb-heat [tabindex="0"]'),function(b){ b.tabIndex=-1; }); nb.tabIndex=0; nb.focus(); } });
      /* a still picture has to be drawn again when its box changes size (a window resized, a phone turned) */
      if(window.ResizeObserver) new ResizeObserver(function(){ dirty=true; }).observe(P.querySelector('[data-c="trend"]'));
      renderTrends();
    };
    REFRESH.trends=function(){ renderTrends(); };

    /* ======================================================== Nuclides */
    var NU={z:0, n:0, follow:true, map:null, maxN:0, off:null, hover:null};
    var NKIND=[[TT("Doesn't hold together"),""],[TT("Stable"),"stable"],[TT("Beta-minus decay"),"bm"],[TT("Beta-plus decay or electron capture"),"bp"],[TT("Alpha decay"),"al"],[TT("Beta decay, direction not estimated"),"b"],[TT("Spontaneous fission"),"sf"]];
    var MAGIC=[2,8,20,28,50,82,126];
    function nuColor(k,T){ return [null,T.ink,col("e"),col("bad"),col("warn"),T.ink3,T.ink2][k]; }
    function nuMap(){
      if(NU.map) return; var mx=0, z, n, M=[];
      for(z=0;z<=118;z++){ var row=new Uint8Array(201); for(n=0;n<=200;n++){ var c=nclass(z,z+n); row[n]=c.k; if(c.k&&n>mx) mx=n; } M.push(row); }
      NU.map=M; NU.maxN=Math.min(200,mx+2);
    }
    function nuSet(z,n,follow){ chainStop(); NU.z=Math.max(0,Math.min(118,z)); NU.n=Math.max(0,Math.min(NU.maxN,n)); if(!follow) NU.follow=false; renderNuc(); }
    function nuName(z,a){ return z===0?(a===1?TT("a free neutron"):TT("{n} neutrons",{n:a})):isoName(z,a); }
    function renderNuc(){
      var P=pane("nuclides"); if(!P||!built.nuclides) return; var z=NU.z, n=NU.n, a=z+n, k=NU.map[z][n], info=z?nuclide(z,a):nuclide(0,n);
      var iz=P.querySelector('[data-nu="z"]'), inn=P.querySelector('[data-nu="n"]'); if(D.activeElement!==iz) iz.value=z; if(D.activeElement!==inn) inn.value=n;
      /* a nucleus in one of the four decay chains is measured: the panel says what the chain says, and nothing else */
      var cm=chainOf(z,a), S=cm&&CHAINS[cm.i], s=S&&S[cm.k], dec=s&&s[4], nb=dec&&(NOTABLE[z]||[]).filter(function(r){ return r[0]===a; })[0], txt=info.text;
      if(dec){ var ct=chainText(cm); txt=(k===1?txt:ct[0]+(nb?" "+cap(nb[3])+".":""))+" "+ct[1]; }
      var kw=function(q){ return q?AtomI18N.low(NKIND[q][0]):TT("doesn't hold together"); };
      P.querySelector(".lb-nid").innerHTML=((z?tile(z,true):''))+"<div class=\"lb-idt\">"+"<h3>"+(esc(cap(dec?chainIso(s):nuName(z,a))))+"</h3>"+"<p class=\"lb-nk\">"+"<span class=\"lb-nkdot k"+(k)+"\" aria-hidden=\"true\"></span>"+(esc(z===83&&a===209?TT("Practically stable"):(k?NKIND[k][0]:TT("Falls apart at once"))))+((k&&!dec&&nclass(z,a).est?" "+TT("(an estimate)"):(k>1?" "+TT("(measured)"):'')))+"</p>"+"</div>";
      var say=P.querySelector(".lb-nsay"); txt=AtomI18N.bidi(txt); if(say.textContent!==txt) say.textContent=txt;
      P.querySelector('[data-nx="build"]').disabled=!(z>=1&&z<=118);
      P.querySelector('[data-c="nuc"]').setAttribute("aria-label",TT("The chart of nuclides. Across: neutrons, 0 to {maxN}. Up: protons, 0 to 118. Selected: {nuName}, {k}.",{maxN:NU.maxN,nuName:nuName(z,a),k:kw(k)}));
      /* the inset in words: the four nuclei that touch the one picked */
      var nbr=function(dz,dn){ var z2=z+dz, n2=n+dn; return z2<0||z2>118||n2<0||n2>NU.maxN?TT("off the chart"):TT("{iso} ({kind})",{iso:nuName(z2,z2+n2),kind:kw(NU.map[z2][n2])}); };
      P.querySelector('[data-c="nucz"]').setAttribute("aria-label",TT("The nuclei around {iso}. One fewer neutron: {l}. One more neutron: {r}. One more proton: {u}. One fewer proton: {d}.",{iso:nuName(z,a),l:nbr(0,-1),r:nbr(0,1),u:nbr(1,0),d:nbr(-1,0)}));
      NU.stale=dirty=true; ev("nuclide:"+z+":"+a);
    }
    /* room on the left and below for the numbers and the axis names, each on a line of its own, and above for the magic numbers */
    function nuGeom(w,h){ var cols=NU.maxN+1, rows=119, cs=Math.max(1,Math.min((w-66)/cols,(h-62)/rows)); return {cs:cs, x0:48, y0:h-42, cols:cols, rows:rows}; }
    function drawNuc(now){
      var c=host.querySelector('[data-c="nuc"]'); if(!c||!c.offsetParent) return false;
      /* while a step of a chain is being drawn in the close-up the chart has nothing new to show: it is drawn when the
         selection changes, and once more when the step lands (which catches a new theme or size in the meantime) */
      var was=NU.tween; if(!was||NU.stale){ NU.stale=false; drawNucMap(c); }
      NU.tween=drawNucChain(now); if(was&&!NU.tween) dirty=true;
      return NU.tween;
    }
    function drawNucMap(c){
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), G=nuGeom(w,h), cs=G.cs, z, n;
      g.clearRect(0,0,w,h);
      /* the map is painted once per theme at one pixel per nucleus, then scaled
         up without smoothing, so every square is crisp and none is skipped */
      var key=[T.ink,col("e"),col("bad"),col("warn"),T.ink3].join();
      if(!NU.off||NU.offKey!==key){ var o=D.createElement("canvas"); o.width=NU.maxN+1; o.height=119; var og=o.getContext("2d"), id=og.createImageData(o.width,o.height), rgbs={};
        function rgb(c){ if(rgbs[c]) return rgbs[c]; var t=D.createElement("canvas").getContext("2d"); t.fillStyle=c; t.fillRect(0,0,1,1); return (rgbs[c]=t.getImageData(0,0,1,1).data); }
        for(z=0;z<=118;z++) for(n=0;n<=NU.maxN;n++){ var k=NU.map[z][n]; if(!k) continue; var px=rgb(nuColor(k,T)), q=((118-z)*o.width+n)*4; id.data[q]=px[0]; id.data[q+1]=px[1]; id.data[q+2]=px[2]; id.data[q+3]=255; }
        og.putImageData(id,0,0); NU.off=o; NU.offKey=key; }
      g.imageSmoothingEnabled=false; g.drawImage(NU.off,G.x0,G.y0-119*cs,(NU.maxN+1)*cs,119*cs); g.imageSmoothingEnabled=true;
      /* the magic numbers: closed shells of protons or neutrons */
      g.strokeStyle=T.ink3; g.lineWidth=1; g.setLineDash([3,3]); g.globalAlpha=0.7;
      MAGIC.forEach(function(m){ if(m<=118){ g.beginPath(); g.moveTo(G.x0,G.y0-m*cs-cs/2); g.lineTo(G.x0+(NU.maxN+1)*cs,G.y0-m*cs-cs/2); g.stroke(); }
        if(m<=NU.maxN){ g.beginPath(); g.moveTo(G.x0+m*cs+cs/2,G.y0); g.lineTo(G.x0+m*cs+cs/2,G.y0-119*cs); g.stroke(); } });
      g.setLineDash([]); g.globalAlpha=1;
      /* the line N = Z, where the lightest stable nuclei sit */
      g.strokeStyle=T.ink2; g.globalAlpha=0.5; g.beginPath(); g.moveTo(G.x0,G.y0); g.lineTo(G.x0+Math.min(118,NU.maxN)*cs,G.y0-Math.min(118,NU.maxN)*cs); g.stroke(); g.globalAlpha=1;
      /* the selection, with crosshairs */
      var sx=G.x0+NU.n*cs+cs/2, sy=G.y0-NU.z*cs-cs/2;
      g.strokeStyle=T.ink; g.lineWidth=1; g.globalAlpha=0.5; g.beginPath(); g.moveTo(G.x0,sy); g.lineTo(sx-6,sy); g.moveTo(sx,G.y0); g.lineTo(sx,sy+6); g.stroke(); g.globalAlpha=1;
      g.lineWidth=2; g.strokeRect(sx-6,sy-6,12,12);
      /* both axes numbered every 20 (every 40 where 20 would crowd), their names on the outside line */
      g.font="500 13px Archivo, sans-serif"; g.fillStyle=T.ink2; g.textAlign="center"; var st=cs*20<30?40:20, lx=1e9;
      for(n=0;n<=NU.maxN;n+=st) g.fillText(n,Math.min(G.x0+n*cs+cs/2,w-13),G.y0+16);
      g.fillText(TT("Neutrons →"),G.x0+(NU.maxN+1)*cs/2,h-6);
      /* the magic numbers are named at the top of their lines, where the chart is empty; one too close to its neighbor is left out */
      MAGIC.slice().reverse().forEach(function(m){ var x=G.x0+m*cs+cs/2; if(m>=20&&m<=NU.maxN&&lx-x>=24){ g.fillText(m,x,G.y0-119*cs-6); lx=x; } });
      g.save(); g.translate(14,G.y0-60*cs); g.rotate(-Math.PI/2); g.fillText(TT("Protons →"),0,0); g.restore();
      g.textAlign="right"; for(z=0;z<=118;z+=20) g.fillText(z,G.x0-6,G.y0-z*cs-cs/2+5);
      drawNucPath(g,G,T);
      drawNucZoom();
    }
    function drawNucZoom(){
      var c=host.querySelector('[data-c="nucz"]'); if(!c||!c.offsetParent) return;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), C=7, R=5, cw=w/C, ch=h/R, z0=NU.z, n0=NU.n;
      g.clearRect(0,0,w,h); g.textAlign="center";
      for(var i=0;i<C;i++) for(var j=0;j<R;j++){ var n=n0+i-3, z=z0+2-j; if(z<0||z>118||n<0||n>NU.maxN) continue;
        var k=NU.map[z][n], x=i*cw, y=j*ch;
        if(k){ g.globalAlpha=0.24; g.fillStyle=nuColor(k,T); g.fillRect(x+2,y+2,cw-4,ch-4); g.globalAlpha=1; g.fillStyle=nuColor(k,T); g.fillRect(x+2,y+2,4,ch-4); }
        else { g.strokeStyle=T.ink3; g.globalAlpha=0.35; g.strokeRect(x+2.5,y+2.5,cw-5,ch-5); g.globalAlpha=1; }
        if(k){ g.fillStyle=T.ink; g.font=(k===1?"700 ":"500 ")+Math.max(12,Math.min(15,Math.floor(cw/4.2)))+"px Archivo, sans-serif"; g.fillText(z?el(z)[1]+"-"+(z+n):"n",x+cw/2+2,y+ch/2+5); }
        if(i===3&&j===2){ g.strokeStyle=T.ink; g.lineWidth=2; g.strokeRect(x+1,y+1,cw-2,ch-2); g.lineWidth=1; } }
    }
    BUILD.nuclides=function(P){
      nuMap(); if(!NU.z){ NU.z=Z||6; NU.n=commonA(NU.z)-NU.z; }
      P.innerHTML="<div class=\"lb-cols nuc\">"+"<div>"+"<div class=\"lb-stagewrap nuc\">"+"<canvas class=\"lb-cv\" data-c=\"nuc\" role=\"application\" aria-roledescription=\""+(TT("chart of nuclides"))+"\" aria-describedby=\""+(dlId)+"n\" tabindex=\"0\">"+"</canvas>"+"</div>"+"<ul class=\"lb-nlegend\">"+(((([1,2,3,4,5].map(function(k){ return "<li>"+"<span class=\"lb-nkdot k"+(((((k)))))+"\" aria-hidden=\"true\"></span>"+(((((NKIND[k][0])))))+"</li>"; }).join('')))))+"<li>"+(((TT("<span class=\"lb-nkmagic\" aria-hidden=\"true\"></span>Magic numbers: closed shells"))))+"</li>"+"</ul>"+"<p class=\"lb-note\" id=\""+(dlId)+"n\">"+(TT("Click or tap a square to pick a nucleus. With the chart selected, the arrow keys move one square at a time."))+"</p>"+"<p class=\"lb-note\">"+(TT("Each square is one nucleus: a number of protons and a number of neutrons. Stable nuclei, the isotopes Atom lists, and the members of the four decay chains are measured. The rest of the map, where nuclei stop holding together and which way they decay, is the liquid-drop model's estimate, rough at the edges."))+"</p>"+"</div>"+"<div class=\"lb-side\">"+"<div class=\"lb-row lb-nin\">"+"<label class=\"lb-field\">"+(((TT("Protons"))))+"<input type=\"number\" min=\"0\" max=\"118\" data-nu=\"z\" inputmode=\"numeric\">"+"</label>"+"<label class=\"lb-field\">"+(((TT("Neutrons"))))+"<input type=\"number\" min=\"0\" max=\"200\" data-nu=\"n\" inputmode=\"numeric\">"+"</label>"+"</div>"+"<div class=\"lb-stagewrap nucz\">"+"<canvas class=\"lb-cv\" data-c=\"nucz\" role=\"img\">"+"</canvas>"+"</div>"+"<div class=\"lb-id lb-nid\">"+"</div>"+"<p class=\"lb-say lb-nsay\" aria-live=\"polite\">"+"</p>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-nx=\"build\">"+(((TT("Build this nucleus"))))+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-nx=\"common\">"+(((TT("Back to the most common isotope"))))+"</button>"+"</div>"+"</div>"+"</div>";
      var cv=P.querySelector('[data-c="nuc"]'), cz=P.querySelector('[data-c="nucz"]');
      function at(e,cnv){ var r=cnv.getBoundingClientRect(), G=nuGeom(r.width,r.height); return {n:Math.floor((e.clientX-r.left-G.x0)/G.cs), z:Math.floor((G.y0-(e.clientY-r.top))/G.cs)}; }
      cv.addEventListener("click",function(e){ var p=at(e,cv); if(p.n>=0&&p.n<=NU.maxN&&p.z>=0&&p.z<=118) nuSet(p.z,p.n); });
      cz.addEventListener("click",function(e){ var r=cz.getBoundingClientRect(), i=Math.floor((e.clientX-r.left)/(r.width/7)), j=Math.floor((e.clientY-r.top)/(r.height/5)); nuSet(NU.z+2-j,NU.n+i-3); });
      cv.addEventListener("keydown",function(e){ var d={ArrowRight:[0,1],ArrowLeft:[0,-1],ArrowUp:[1,0],ArrowDown:[-1,0]}[e.key]; if(!d) return; e.preventDefault(); nuSet(NU.z+d[0],NU.n+d[1]); });
      P.addEventListener("change",function(e){ var i=e.target.closest("[data-nu]"); if(!i) return; var v=Math.round(+i.value||0); if(i.getAttribute("data-nu")==="z") nuSet(v,NU.n); else nuSet(NU.z,v); });
      P.addEventListener("click",function(e){ var b=e.target.closest("[data-nx]"); if(!b||b.disabled) return; var k=b.getAttribute("data-nx");
        if(k==="build"){ B.p=NU.z; B.n=NU.n; B.e=NU.z; show("build"); setBMode("atom"); changed(); }
        if(k==="common"&&NU.z>=1) nuSet(NU.z,commonA(NU.z)-NU.z); });
      nucChainUI(P);
      if(window.ResizeObserver) new ResizeObserver(function(){ NU.stale=dirty=true; }).observe(cv);
      renderNuc();
    };
    REFRESH.nuclides=function(){ renderNuc(); };

    /* ======================================================== Build: a molecule */
    var MOL={built:false, m:null, bag:{}, yaw:0.5, pitch:0.35, drag:null, last:0};
    var PALETTE=["H","B","C","N","O","F","Na","Cl"];
    function bagHill(bag){ var s="", ks=Object.keys(bag).filter(function(k){ return bag[k]>0; });
      if(!ks.length) return ""; var c={}; ks.forEach(function(k){ c[k]=bag[k]; }); return hill(c); }
    function molOfBag(){ var h=bagHill(MOL.bag); for(var i=0;i<MOLS.length;i++) if(hill(parseFormula(MOLS[i].f))===h) return MOLS[i]; return null; }
    function sub(f){ return esc(f).replace(/(\d+)/g,"<sub>$1</sub>"); }
    function fSub(f){ return String(f).replace(/\d/g,function(d){ return "₀₁₂₃₄₅₆₇₈₉".charAt(+d); }); }
    function molHint(){
      var bag=MOL.bag, n=0, k; for(k in bag) n+=bag[k]; if(!n) return TT("Add atoms from the tray, or pick a molecule below.");
      var c=MOLS.map(function(m){ var need=parseFormula(m.f), add=[], ok=true, more=0;
        for(var a in bag){ if(bag[a]>(need[a]||0)) ok=false; }
        for(var b in need){ var d=need[b]-(bag[b]||0); if(d>0){ add.push(d+" "+b); more+=d; } }
        return ok?{m:m,add:add,more:more}:null; }).filter(Boolean).sort(function(x,y){ return x.more-y.more; });
      if(!c.length) return TT("None of Atom's molecules uses that mix of atoms. Take one away, or start over.");
      var one=function(x){ return {x:AtomI18N.list(x.add),m:x.m.name.toLowerCase(),f:fSub(x.m.f)}; }, p=one(c[0]);
      if(c.length<2) return TT("Add {x} to make {m}, {f}.",p);
      var q=one(c[1]); return TT("Add {x} to make {m}, {f}. Or add {y} to make {m2}, {f2}.",{x:p.x,m:p.m,f:p.f,y:q.x,m2:q.m,f2:q.f});
    }
    function renderMol(){
      var P=pane("build").querySelector('[data-bmode="molecule"]'); if(!P||!MOL.built) return;
      var m=molOfBag(), h=bagHill(MOL.bag); MOL.m=m;
      P.querySelector(".lb-mbag").innerHTML=TT("<span class=\"lb-mlabel\">Your atoms</span> <b>{m}</b>",{m:(m?sub(m.f):(h?sub(h):TT("none yet")))});
      [].forEach.call(P.querySelectorAll("[data-mp]"),function(b){ b.setAttribute("aria-pressed",m&&b.getAttribute("data-mp")===m.id?"true":"false"); });
      var out=P.querySelector(".lb-mout"), hint=P.querySelector(".lb-mhint");
      if(!m){ out.hidden=true; hint.textContent=molHint(); dirty=true; molSync(); return; }
      hint.textContent=""; out.hidden=false;
      var c=parseFormula(m.f), mm=molar(m.f), pairs={};
      m.bonds.forEach(function(b){ var A=m.atoms[b[0]][0], Bq=m.atoms[b[1]][0], key=[A,Bq].sort().join("–")+b[2]; if(!pairs[key]) pairs[key]={a:A,b:Bq,o:b[2],n:0}; pairs[key].n++; });
      var bonds=m.ionic?[TT("Ionic: each Na⁺ is held by the six Cl⁻ around it (difference in electronegativity {fmt})",{fmt:fmt(Math.abs(EN[16]-EN[10]),2)})]:
        Object.keys(pairs).map(function(k){ var p=pairs[k], d=Math.abs(EN[zOf(p.a)-1]-EN[zOf(p.b)-1]);
          return TT("{n, plural, one {# {o, select, 2 {double bond} 3 {triple bond} other {single bond}}} other {# {o, select, 2 {double bonds} 3 {triple bonds} other {single bonds}}}}, {pair}: {how, select, even {shared evenly} almost {shared almost evenly (difference {d})} polar {polar (difference {d})} other {very polar (difference {d})}}",
            {n:p.n,o:String(p.o),pair:p.a+(p.o===2?"=":(p.o===3?"≡":"–"))+p.b,how:(p.a===p.b?"even":(d<0.4?"almost":(d<1.0?"polar":"very"))),d:fmt(d,2)}); });
      P.querySelector(".lb-mname").innerHTML=esc(m.name)+' <span class="lb-sym">'+sub(m.f)+'</span>';
      P.querySelector(".lb-mfacts").innerHTML=
        "<div>"+"<dt>"+(((TT("Molar mass"))))+"</dt>"+"<dd>"+((((fmt(mm,3)))))+" g/mol"+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Shape"))))+"</dt>"+"<dd>"+((((esc(m.shape)))))+(((((m.angle&&m.angle!==180?', '+fmt(m.angle,1)+'°':(m.angle===180?', 180°':''))))))+"</dd>"+"</div>"+(((((m.ionic?'':"<div>"+"<dt>"+TT("Lone pairs on the center")+"</dt>"+"<dd>"+((m.center<0?TT("no center atom"):m.lp))+"</dd>"+"</div>")))))+"<div>"+"<dt>"+(((((m.ionic?TT("Overall"):TT("Polar molecule"))))))+"</dt>"+"<dd>"+(((((m.ionic?TT("An ionic crystal"):(m.polar?TT("Yes"):"No"))))))+"</dd>"+"</div>";
      P.querySelector(".lb-mbonds").innerHTML=bonds.map(function(b){ return '<li>'+esc(b)+'</li>'; }).join('');
      P.querySelector(".lb-mwhy").textContent=m.why;
      P.querySelector(".lb-mkey").innerHTML=Object.keys(c).map(function(s){ return "<li>"+"<i style=\"--c:"+(((((CPK[s])))))+"\" aria-hidden=\"true\"></i>"+((m.ionic?esc(TT("{sym} {el}, as the ion {ion}",{sym:s,el:lc(zOf(s)),ion:(s==="Na"?"Na⁺":"Cl⁻"),z:zOf(s)})):s+" "+esc(lc(zOf(s)))))+"</li>"; }).join('');
      dirty=true; molSync();
    }
    function drawMol(now){
      var c=host.querySelector('[data-c="mol"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), m=MOL.m, dt=MOL.last?Math.min(100,now-MOL.last):16; MOL.last=now;
      if(!opt.calm&&!MOL.drag) MOL.yaw+=dt*0.00035;
      g.clearRect(0,0,w,h);
      var atoms, bonds=[];
      if(m){ atoms=m.atoms.map(function(a){ return [a[0],a[1],a[2],a[3]]; }); bonds=m.bonds; }
      else { atoms=[]; var list=[]; for(var k in MOL.bag) for(var i=0;i<MOL.bag[k];i++) list.push(k);
        list.forEach(function(s,i){ var an2=i/Math.max(1,list.length)*6.2832; atoms.push([s,Math.cos(an2)*1.6,Math.sin(an2*2)*0.3,Math.sin(an2)*1.6]); }); }
      if(!atoms.length){ g.fillStyle=T.ink2; g.font="500 15px Archivo, sans-serif"; label(g,TT("Add an atom to begin"),w/2,h/2,T); return false; }
      var cy=Math.cos(MOL.yaw), sy=Math.sin(MOL.yaw), cp=Math.cos(MOL.pitch), sp=Math.sin(MOL.pitch), R=0;
      var P3=atoms.map(function(a){ var x=a[1]*cy+a[3]*sy, z1=-a[1]*sy+a[3]*cy, y=a[2]*cp-z1*sp, z=a[2]*sp+z1*cp; R=Math.max(R,Math.hypot(a[1],a[2],a[3])+(COVR[a[0]]||0.7)*0.6); return {s:a[0],x:x,y:y,z:z}; });
      var sc=Math.min(w,h)*0.40/Math.max(1.2,R), cx=w/2, cyy=h/2;
      /* a little perspective: what is nearer is drawn a little larger */
      function psc(p){ return 1/(1-p.z/(R*6+1e-6)); }
      function sxy(p){ var k=psc(p); return [cx+p.x*sc*k, cyy-p.y*sc*k]; }
      function rad(p){ return Math.max(8,(COVR[p.s]||0.7)*sc*0.55*psc(p)); }
      function shade(hex,f){ var n=parseInt(hex.slice(1),16), r=(n>>16)&255, gg=(n>>8)&255, b=n&255;
        return "rgb("+Math.round(r*f)+","+Math.round(gg*f)+","+Math.round(b*f)+")"; }
      var LIGHT=[-0.45,-0.55];
      /* bonds first, then atoms back to front */
      /* bonds as rods: each half in its atom's color, lit along the top
         edge like a cylinder; a dashed line for an ionic contact */
      bonds.forEach(function(b){ var p=P3[b[0]], q=P3[b[1]], A=sxy(p), Bq=sxy(q), dx=Bq[0]-A[0], dy=Bq[1]-A[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
        if(b[2]===0){ g.strokeStyle=T.ink3; g.lineWidth=1.5; g.setLineDash([4,4]); g.beginPath(); g.moveTo(A[0],A[1]); g.lineTo(Bq[0],Bq[1]); g.stroke(); g.setLineDash([]); return; }
        var wdt=Math.max(3,sc*0.11), offs=b[2]===2?[-wdt*1.1,wdt*1.1]:(b[2]===3?[-wdt*1.6,0,wdt*1.6]:[0]), M=[(A[0]+Bq[0])/2,(A[1]+Bq[1])/2];
        offs.forEach(function(o){ [[A,M,CPK[p.s]||"#999"],[M,Bq,CPK[q.s]||"#999"]].forEach(function(seg){
          var gr=g.createLinearGradient(seg[0][0]+nx*wdt*0.6,seg[0][1]+ny*wdt*0.6,seg[0][0]-nx*wdt*0.6,seg[0][1]-ny*wdt*0.6);
          gr.addColorStop(0,shade(seg[2],1)); gr.addColorStop(0.3,shade(seg[2],0.98)); gr.addColorStop(1,shade(seg[2],0.45));
          g.strokeStyle=gr; g.lineWidth=wdt; g.lineCap="butt"; g.beginPath(); g.moveTo(seg[0][0]+nx*o,seg[0][1]+ny*o); g.lineTo(seg[1][0]+nx*o,seg[1][1]+ny*o); g.stroke(); }); });
        g.lineCap="butt"; });
      /* lone pairs on the center atom: two dots each, pointing where the pair sits */
      /* (drawn just outside the atom, along where the pair points) */
      if(m&&m.lpDir&&m.center>=0){ var cc=P3[m.center], c2=sxy(cc), rc=rad(cc);
        m.lpDir.forEach(function(d){ var x=d[0]*cy+d[2]*sy, z1=-d[0]*sy+d[2]*cy, y=d[1]*cp-z1*sp, L2=Math.hypot(x,y); if(L2<0.25) return;
          var ux=x/L2, uy=-y/L2, px=c2[0]+ux*(rc+12), py=c2[1]+uy*(rc+12);
          g.fillStyle=T.ink2; [-1,1].forEach(function(o){ g.beginPath(); g.arc(px-uy*5*o,py+ux*5*o,3,0,6.2832); g.fill(); }); }); }
      var order=P3.map(function(p,i){ return i; }).sort(function(i,j){ return P3[i].z-P3[j].z; });
      /* atoms back to front: a lit sphere (bright toward the light, dark at
         the far limb, a small specular glint), then the shadow each nearer
         atom casts on it where they touch, which is what makes two spheres
         read as touching rather than as two discs */
      order.forEach(function(i,oi){ var p=P3[i], s=sxy(p), r=rad(p), base=CPK[p.s]||"#999";
        var gr=g.createRadialGradient(s[0]+LIGHT[0]*r*0.6,s[1]+LIGHT[1]*r*0.6,r*0.05,s[0]+LIGHT[0]*r*0.15,s[1]+LIGHT[1]*r*0.15,r*1.15);
        gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.12,shade(base,1)); gr.addColorStop(0.6,shade(base,0.78)); gr.addColorStop(1,shade(base,0.38));
        g.fillStyle=gr; g.beginPath(); g.arc(s[0],s[1],r,0,6.2832); g.fill();
        /* the glint */
        g.fillStyle="rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(s[0]+LIGHT[0]*r*0.5,s[1]+LIGHT[1]*r*0.5,r*0.22,r*0.14,Math.atan2(LIGHT[1],LIGHT[0])+1.5708,0,6.2832); g.fill();
        /* contact shadows from the atoms in front */
        g.save(); g.beginPath(); g.arc(s[0],s[1],r,0,6.2832); g.clip();
        for(var oj=oi+1;oj<order.length;oj++){ var q=P3[order[oj]], t=sxy(q), rq=rad(q), dd=Math.hypot(t[0]-s[0],t[1]-s[1]);
          if(dd>r+rq*1.1) continue;
          var sg=g.createRadialGradient(t[0],t[1],rq*0.9,t[0],t[1],rq*1.45); sg.addColorStop(0,"rgba(0,0,0,0.42)"); sg.addColorStop(1,"rgba(0,0,0,0)");
          g.fillStyle=sg; g.beginPath(); g.arc(t[0],t[1],rq*1.45,0,6.2832); g.fill(); }
        g.restore();
        g.strokeStyle="rgba(0,0,0,0.35)"; g.lineWidth=1; g.beginPath(); g.arc(s[0],s[1],r,0,6.2832); g.stroke(); });
      if(!(m&&m.ionic)){ g.font="600 14px Archivo, sans-serif"; g.fillStyle=T.ink;
        /* a label only for an atom you can see: one hidden behind another gets none */
        order.forEach(function(i){ var p=P3[i], s=sxy(p), r=rad(p);
          var hid=P3.some(function(q,j){ if(j===i||q.z<=p.z) return false; var t=sxy(q), rq=rad(q); return Math.hypot(t[0]-s[0],t[1]-s[1])<rq*0.8; });
          if(!hid) label(g,p.s,s[0]+r*0.8,s[1]-r*0.8,T); }); }
      return !opt.calm||!!MOL.drag;
    }
    function buildMol(P){
      P.innerHTML="<div class=\"lb-cols mol\">"+"<div class=\"lb-stagewrap mol\">"+"<canvas class=\"lb-cv\" data-c=\"mol\" role=\"img\" tabindex=\"0\">"+"</canvas>"+"<div class=\"lb-tray lb-mtray\" role=\"group\" aria-label=\""+((TT("Atoms: press one to add it")))+"\">"+(((PALETTE.map(function(s){ return "<button type=\"button\" class=\"lb-atok\" data-ma=\""+(((((s)))))+"\" aria-label=\""+(((((s)))))+": "+(TT("add an atom of {el}",{el:lc(zOf(s))}))+"\"><i style=\"--c:"+(((((CPK[s])))))+"\" aria-hidden=\"true\"></i>"+(((((s)))))+"</button>"; }).join(''))))+"</div>"+"</div>"+"<div class=\"lb-side\">"+"<div class=\"lb-row lb-mbagrow\">"+"<p class=\"lb-mbag\">"+"</p>"+"<button type=\"button\" class=\"lb-btn sm\" data-mx=\"undo\">"+((TT("Take one away")))+"</button>"+"<button type=\"button\" class=\"lb-btn sm ghost\" data-mx=\"clear\">"+((TT("Start over")))+"</button>"+"</div>"+"<p class=\"lb-say lb-mhint\" role=\"status\">"+"</p>"+"<div class=\"lb-mout\">"+"<h3 class=\"lb-mname\">"+"</h3>"+"<dl class=\"lb-facts lb-mfacts\">"+"</dl>"+"<ul class=\"lb-mbonds\">"+"</ul>"+"<p class=\"lb-say lb-mwhy\">"+"</p>"+"<ul class=\"lb-mkey\">"+"</ul>"+"</div>"+"<h3 class=\"lb-h\">"+((TT("Or pick one")))+"</h3>"+"<div class=\"lb-chips lb-mpick\" role=\"group\" aria-label=\""+((TT("Molecules")))+"\">"+(((MOLS.map(function(m){ return "<button type=\"button\" data-mp=\""+(((((m.id)))))+"\" aria-pressed=\"false\">"+(((((esc(m.name))))))+" <span>"+(((((fSub(m.f))))))+"</span>"+"</button>"; }).join(''))))+"</div>"+"</div>"+"</div>";
      var hist=[];
      function setBag(f){ MOL.bag={}; var c=parseFormula(f); for(var k in c) MOL.bag[k]=c[k]; }
      P.addEventListener("click",function(e){ var a=e.target.closest("[data-ma]"), x=e.target.closest("[data-mx]"), pk=e.target.closest("[data-mp]");
        var before=MOL.m;
        if(a){ var s=a.getAttribute("data-ma"); hist.push(s); MOL.bag[s]=(MOL.bag[s]||0)+1; }
        if(x){ var k=x.getAttribute("data-mx"); if(k==="clear"){ MOL.bag={}; hist=[]; } if(k==="undo"){ var last=hist.pop(); if(!last){ for(var q in MOL.bag) if(MOL.bag[q]>0) last=q; } if(last&&MOL.bag[last]>0) MOL.bag[last]--; } }
        if(pk){ var m=MOLS.filter(function(z){ return z.id===pk.getAttribute("data-mp"); })[0]; setBag(m.f); hist=[]; }
        if(a||x||pk){ renderMol(); if(MOL.m&&MOL.m!==before){ ev("mol:"+MOL.m.id); if(a) toast(TT("You made {MOL}, {fSub}.",{MOL:AtomI18N.low(MOL.m.name),fSub:fSub(MOL.m.f)})); } } });
      var cv=P.querySelector('[data-c="mol"]');
      cv.addEventListener("pointerdown",function(e){ if(!e.isPrimary) return; MOL.drag={x:e.clientX,y:e.clientY,yaw:MOL.yaw,pitch:MOL.pitch}; try{ cv.setPointerCapture(e.pointerId); }catch(er){} dirty=true; });
      cv.addEventListener("pointermove",function(e){ if(!MOL.drag) return; MOL.yaw=MOL.drag.yaw+(e.clientX-MOL.drag.x)*0.01; MOL.pitch=Math.max(-1.4,Math.min(1.4,MOL.drag.pitch+(e.clientY-MOL.drag.y)*0.01)); dirty=true; });
      ["pointerup","pointercancel"].forEach(function(t){ cv.addEventListener(t,function(){ MOL.drag=null; dirty=true; }); });
      cv.addEventListener("keydown",function(e){ var d={ArrowLeft:[-0.2,0],ArrowRight:[0.2,0],ArrowUp:[0,-0.2],ArrowDown:[0,0.2]}[e.key]; if(!d) return; e.preventDefault(); MOL.yaw+=d[0]; MOL.pitch=Math.max(-1.4,Math.min(1.4,MOL.pitch+d[1])); dirty=true; });
      setBag("H2O"); renderMol(); molExtras(P);
    }

    /* ======================================================== Electron energies (photoelectron spectroscopy)
       Shine X-rays on the atoms and count the electrons that fly out by the
       energy it took to free them: one peak per subshell, as tall as the
       number of electrons in it. The energies here are Slater's estimates
       (the same the rest of Atom uses), and the lab says so: the pattern is
       the lesson, the exact numbers are not. 1 eV = 0.0964853 MJ/mol.
       Beside the spectrum, the atom's shells and the energy bookkeeping of
       one event: the photon's energy is the energy that removed the electron
       plus the kinetic energy the electron leaves with. */
    var PE={z:0, follow:true, guess:null, right:0, tries:0, run:0, sel:0, t0:0};
    var EV_MJ=0.0964853;
    var PE_RUN=4200;
    /* the peaks of one element (pesLevels in labs-data.js, with the photon PES_HV), kept until the element changes: a run redraws
       sixty times a second. Slater gives the s and p electrons of one shell the same energy; those two stand as a pair. */
    var PEM={z:0, p:null}, PEW={};
    function pesPeaks(z){
      if(PEM.z===z) return PEM.p;
      var out=pesLevels(z);
      out.forEach(function(p){ p.name=p.n+OLET[p.l]; p.mj=p.eV*EV_MJ; p.ke=PES_HV-p.eV; p.pair=p.l<2&&out.some(function(q){ return q!==p&&q.n===p.n&&q.l<2; });
        var m=pesMeas(z,p.n,p.l,p===out[out.length-1]); p.meas=m?m.eV*EV_MJ:0; p.msrc=m?m.src:""; });
      PEM={z:z, p:out}; return out;
    }
    function pesZ(){ return PE.guess?PE.guess.z:(PE.z||Z||1); }
    function peHidden(){ return !!PE.guess&&!PE.guess.done; }
    /* how far into a run, 0 to 1 and past; -1 when none is on. The run is stamped from the frame clock on its first frame. */
    function peU(now){ if(!PE.run||opt.calm) return -1; if(PE.run<0||PE.run>now) PE.run=now||1; var u=(now-PE.run)/PE_RUN; return u>=0?u:0; }
    /* a label on its plate, each text measured once */
    function peW(g,t){ var k=g.font+t; return PEW[k]||(PEW[k]=g.measureText(t).width); }
    function peLab(g,t,x,y,T,al){ var w=peW(g,t), x0=al==="left"?x:(al==="right"?x-w:x-w/2); g.textAlign=al||"center";
      g.save(); g.globalAlpha=0.86; g.fillStyle=T.plate; g.fillRect(x0-3,y-14,w+6,20); g.restore(); g.fillText(t,x,y); }
    function drawPes(now){
      var c=host.querySelector('[data-c="pes"]'); if(!c||!c.offsetParent) return false;
      if(!(now>=0)) now=0;   /* a clock that is negative or not a number counts as stopped */
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), z=pesZ(), peaks=pesPeaks(z), hidden=peHidden(), u=peU(now);
      g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif";
      /* the axis title takes two lines where one will not fit (a phone, or a longer language) */
      var axis=PEM.ax||(PEM.ax=TT("energy to remove the electron, MJ/mol (log scale)")), two=null;
      if(peW(g,axis)>w-16){ var ws=axis.split(" "), best=1, bd=1e9; for(var q=1;q<ws.length;q++){ var d0=Math.abs(peW(g,ws.slice(0,q).join(" "))-peW(g,ws.slice(q).join(" "))); if(d0<bd){ bd=d0; best=q; } } two=[ws.slice(0,best).join(" "),ws.slice(best).join(" ")]; }
      var x0=48, x1=w-20, y0=34, y1=h-52-(two?16:0), lo=Math.log10(0.1), hi=Math.log10(Math.max(2000,peaks[0].mj*1.6));
      var X=function(mj){ return x1-(x1-x0)*(Math.log10(mj)-lo)/(hi-lo); };   /* the convention: the most tightly bound on the left */
      var mx=Math.max.apply(null,peaks.map(function(p){ return p.count; }));
      g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(x0,y1); g.lineTo(x1,y1); g.stroke();
      [0.1,1,10,100,1000,10000].forEach(function(t){ if(Math.log10(t)>hi) return; var x=X(t); g.strokeStyle=T.ink3; g.globalAlpha=0.35; g.beginPath(); g.moveTo(x,y0); g.lineTo(x,y1); g.stroke(); g.globalAlpha=1; g.fillStyle=T.ink2; peLab(g,AtomI18N.N(t,1,true),x,y1+20,T); });
      g.fillStyle=T.ink2; if(two){ peLab(g,two[0],(x0+x1)/2,h-24,T); peLab(g,two[1],(x0+x1)/2,h-7,T); } else peLab(g,axis,(x0+x1)/2,h-8,T);
      /* Slater's rules give the s and p electrons of one shell the same energy, so those two
         bars would land one on top of the other and hide the shorter. They stand side by
         side instead, s on the left (where a measured spectrum has it), and the pane's
         note says so. A peak the photon cannot reach is a dashed outline, and the peak
         picked has a mark under the axis. Every bar first, then every label, so no bar crosses a label. */
      var room=y1-y0-62, mark=u>=0&&u<1?Math.min(peaks.length-1,Math.floor(u*peaks.length)):PE.sel;
      peaks.forEach(function(p,i){ p.x=X(p.mj)+(p.pair?(p.l===0?-6:6):0); p.y=y1-room*p.count/mx*(p.ke<0?1:peGrow(u,now,p));
        g.fillStyle=g.strokeStyle=col("sub-"+"spdf"[p.l])||T.ink;
        if(p.ke<0){ g.lineWidth=1.5; g.setLineDash([4,3]); g.strokeRect(p.x-3.25,p.y+0.75,6.5,y1-p.y-0.75); g.setLineDash([]); } else g.fillRect(p.x-4,p.y,8,y1-p.y);
        if(i===mark&&!hidden){ g.fillStyle=T.ink; g.beginPath(); g.moveTo(p.x,y1+2); g.lineTo(p.x-5,y1+9); g.lineTo(p.x+5,y1+9); g.fill(); } });
      /* the measured energy of each subshell that has one: a diamond on the axis, in the subshell's color */
      if(PE.meas&&!hidden){ peaks.forEach(function(p){ if(!p.meas) return; var mx2=X(p.meas); g.fillStyle=col("sub-"+"spdf"[p.l])||T.ink; g.strokeStyle=T.ink; g.lineWidth=1.5;
          g.beginPath(); g.moveTo(mx2,y1-7); g.lineTo(mx2+6,y1); g.lineTo(mx2,y1+7); g.lineTo(mx2-6,y1); g.closePath(); g.fill(); g.stroke(); });
        g.fillStyle=T.ink; peLab(g,PEM.ml||(PEM.ml=TT("◆ measured")),x1-2,y0+8,T,"right"); }
      peRain(g,peaks,y0,u,now);
      /* a label goes above its bar; if another label is already there it steps aside or up a line */
      var placed=[];
      function put(text,cx,y){ var tw=peW(g,text)+8, tries=[[0,0],[8,0],[-8,0],[16,0],[-16,0],[0,-18],[10,-18],[-10,-18],[0,-36]], k, bx, by;
        for(k=0;k<tries.length;k++){ bx=Math.max(tw/2+2,Math.min(w-tw/2-2,cx+tries[k][0])); by=y+tries[k][1]; if(by<y0+6) continue;
          if(!placed.some(function(r){ return Math.abs(r[0]-bx)<(r[2]+tw)/2&&Math.abs(r[1]-by)<17; })) break; }
        if(k===tries.length){ bx=cx; by=y; }
        placed.push([bx,by,tw]); peLab(g,text,bx,by,T); }
      g.fillStyle=T.ink;
      peaks.filter(function(p){ return p.pair&&!hidden; }).forEach(function(p){
        var topY=Math.min.apply(null,peaks.filter(function(q){ return q.pair&&q.n===p.n; }).map(function(q){ return q.y; }));
        put(p.name+" ×"+p.count,X(p.mj),topY-8-(p.l===0?18:0)); });
      peaks.filter(function(p){ return hidden||!p.pair; }).forEach(function(p){ put(hidden?String(p.count):p.name+" ×"+p.count,p.x,p.y-8); });
      g.fillStyle=T.ink; if(PEM.zt!==z+"|"+hidden){ PEM.zt=z+"|"+hidden; PEM.t=hidden?TT("A mystery element: read its shells, then name it"):nm(z)+": "+configStr(z,true).replace(/<sup>(\d+)<\/sup>/g,function(m0,d){ return supNum(d); }).replace(/<[^>]+>/g,"").replace(/([spdf])(\d+)/g,function(m0,a,d){ return a+supNum(d); }); }
      peLab(g,PEM.t,(x0+x1)/2,y0-14,T);
      var moving=drawPat(now,u,peaks,hidden,T);
      if(u>=1) peEnd(true);
      return (u>=0&&u<1)||moving;
    }
    /* the atom beside the spectrum: its shells, the one the picked peak comes from lit, a photon in, and the electron out.
       Every electron is given the same time to fly, so how far it gets is how fast it is: the square root of its share of
       the photon's energy. Underneath, the photon's energy as one bar, split into the part that removed the electron and
       the part it keeps. During a run the peaks take turns, left to right. */
    function drawPat(now,u,peaks,hidden,T){
      var c=host.querySelector('[data-c="pat"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, n=peaks.length, run=u>=0&&u<1, i=run?Math.min(n-1,Math.floor(u*n)):Math.min(PE.sel,n-1), p=peaks[i], a=1, moving=false, k;
      g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif"; g.lineCap="round";
      if(run) a=u*n-i; else if(PE.t0&&!opt.calm){ if(PE.t0<0||PE.t0>now) PE.t0=now||1; a=(now-PE.t0)/1300; if(a>=1){ a=1; PE.t0=0; } else if(!(a>=0)) a=0; moving=!!PE.t0; }
      var H1=h-96, cx=Math.min(w*0.36,H1/2+8), cy=H1/2+6, R=Math.min(cx-10,H1/2-10), nmax=Math.max.apply(null,peaks.map(function(q){ return q.n; })), rad=function(m){ return R*(0.2+0.8*m/nmax); };
      if(hidden){ g.strokeStyle=T.ink3; g.setLineDash([3,5]); g.beginPath(); g.arc(cx,cy,R*0.7,0,6.2832); g.stroke(); g.setLineDash([]); g.fillStyle=T.ink; g.font="600 26px Archivo, sans-serif"; g.textAlign="center"; g.fillText("?",cx,cy+9); return false; }
      var sc=col("sub-"+"spdf"[p.l])||T.ink, ec=col("e"), r=rad(p.n), a0=-0.7854, ex=cx+r*Math.cos(a0), ey=cy+r*Math.sin(a0), v=p.ke>0?Math.sqrt(p.ke/PES_HV):0;
      /* the three lines of words for this peak, made once */
      if(!p.t) p.t=v>0?[TT("energy to remove the electron: {n} eV",{n:AtomI18N.N(p.eV,0)}),TT("kinetic energy left over: {n} eV",{n:AtomI18N.N(p.ke,0)}),TT("{n}% of top speed",{n:AtomI18N.N(v*100,0)})]:
        [TT("it would take {n} eV: too much",{n:AtomI18N.N(p.eV,0)}),TT("no electron leaves")];
      for(k=1;k<=nmax;k++){ g.strokeStyle=k===p.n?sc:T.ink3; g.lineWidth=k===p.n?2.5:1; g.globalAlpha=k===p.n?1:0.55; g.beginPath(); g.arc(cx,cy,rad(k),0,6.2832); g.stroke();
        var on=peaks.filter(function(q){ return q.n===k; }).sort(function(q1,q2){ return (q1===p?-1:0)-(q2===p?-1:0)||q1.l-q2.l; }), tot=on.reduce(function(s,q){ return s+q.count; },0), j=0;
        on.forEach(function(q){ for(var m=0;m<q.count;m++,j++){ var an=a0+j*6.2832/tot; g.globalAlpha=q===p?1:0.55; g.fillStyle=q===p?sc:T.ink2; g.beginPath(); g.arc(cx+rad(k)*Math.cos(an),cy+rad(k)*Math.sin(an),q===p?3:(tot>18?1.5:2.2),0,6.2832);
          if(q===p&&!m&&v>0&&a>0.3){ g.lineWidth=1.5; g.stroke(); } else g.fill(); } }); }   /* the place the electron left is an empty ring */
      g.globalAlpha=1; g.fillStyle=col("p"); g.beginPath(); g.arc(cx,cy,4.5,0,6.2832); g.fill();
      g.fillStyle=T.ink; peLab(g,p.name+", n = "+p.n,8,20,T,"left");
      /* the photon comes in from the left along the line the electron will leave on */
      var pin=Math.min(1,a/0.3), L=w-14-ex, fly=a<=0.3?0:(a-0.3)/0.7; fly=fly*fly*(3-2*fly);
      g.strokeStyle=T.ink; g.lineWidth=1.5; g.globalAlpha=a<1?1:0.5; smWavy(g,4,ey,4+(ex-8)*pin,ey,3.5,Math.max(2,(ex-8)/14),-a*14); g.globalAlpha=1;
      if(v>0){ var px=ex+L*v*fly; g.strokeStyle=ec; g.lineWidth=2; g.beginPath(); g.moveTo(ex,ey); g.lineTo(px,ey); g.stroke();
        if(fly>0.02){ g.beginPath(); g.moveTo(px+7,ey); g.lineTo(px,ey-5); g.lineTo(px,ey+5); g.fillStyle=ec; g.fill(); }
        g.beginPath(); g.arc(px,ey,4.5,0,6.2832); g.fillStyle=ec; g.fill();
        if(a>=1){ g.fillStyle=T.ink; peLab(g,p.t[2],w-8,ey+(ey>36?-12:24),T,"right"); } }
      /* the bookkeeping bar */
      var bx=12, bw=w-24, by=h-66, be=Math.min(1,p.eV/PES_HV), wb=Math.max(2,Math.round(bw*be));
      g.fillStyle=T.ink; peLab(g,PEM.hv||(PEM.hv=TT("the photon: {n} eV",{n:AtomI18N.N(PES_HV,0)})),bx,by-8,T,"left");
      if(v>0){ g.fillStyle=sc; g.fillRect(bx,by,wb,16); g.fillStyle=ec; g.globalAlpha=0.4; g.fillRect(bx+wb,by,bw-wb,16); g.globalAlpha=1; g.strokeStyle=ec; g.lineWidth=1.5; g.strokeRect(bx+wb+0.75,by+0.75,Math.max(0,bw-wb-1.5),14.5);
        g.fillStyle=T.ink; peLab(g,p.t[0],bx,by+34,T,"left"); peLab(g,p.t[1],bx+bw,by+56,T,"right"); }
      else { g.strokeStyle=sc; g.lineWidth=1.5; g.setLineDash([4,3]); g.strokeRect(bx+0.75,by+0.75,bw-1.5,14.5); g.setLineDash([]);
        g.fillStyle=T.ink; peLab(g,p.t[0],bx,by+34,T,"left"); peLab(g,p.t[1],bx+bw,by+56,T,"right"); }
      return moving;
    }
    /* the sentence that goes with the atom drawing, as text and as the drawing's own description */
    function pesBar(){
      var P=pane("pes"), z=pesZ(), peaks=pesPeaks(z), hidden=peHidden(), p=peaks[Math.min(PE.sel,peaks.length-1)], out=P.querySelector(".lb-pbar"), s;
      var v={name:p.name, n:p.n, hv:fmt(PES_HV,0), be:fmt(p.eV,0), mj:fmt(p.mj,p.mj>=10?0:(p.mj>=1?1:2)), ke:fmt(p.ke,0)};
      s=hidden?TT("The atom stays hidden until you name the element. Then pick a peak to see the shell it comes from."):(p.ke>0?
        TT("<b>{name}:</b> the photon carries {hv} eV. Removing one of these electrons, from shell {n}, takes about {be} eV ({mj} MJ/mol, its place on the chart), so it leaves with the other {ke} eV as kinetic energy.",v):
        TT("<b>{name}:</b> by this lab's estimate, removing one of these electrons, from shell {n}, would take about {be} eV. The photon carries {hv} eV, so it cannot free them, and their peak is drawn as a dashed outline.",v)+
        /* where the estimate is under twice the photon's energy the real answer could go either way, and the lab says so */
        (p.eV<2*PES_HV?" "+TT("The estimate is not far above the photon's energy, and Slater's rule runs high for inner shells, so a real instrument may still free them."):""));
      if(PE.said!==s){ PE.said=s; out.innerHTML=s; P.querySelector('[data-c="pat"]').setAttribute("aria-label",(hidden?"":TT("The atom's shells, with shell {n} lit, a photon coming in, and the energy bar.",{n:p.n})+" ")+out.textContent); }
      [].forEach.call(P.querySelectorAll("[data-pk]"),function(b){ b.setAttribute("aria-pressed",+b.getAttribute("data-pk")===PE.sel?"true":"false"); });
      P.querySelector('[data-c="pes"]').setAttribute("aria-label",TT("The element’s photoelectron spectrum: one peak per subshell")+". "+(hidden?
        TT("The mystery element's peaks, from the left, hold {peaks}.",{peaks:AtomI18N.list(peaks.map(function(q){ return String(q.count); }))}):
        TT("{El}. Its peaks, from the left, hold {peaks}: {n} electrons in all.",{z:z,El:nm(z),peaks:AtomI18N.list(peaks.map(function(q){ return q.count+" ("+q.name+")"; })),n:z})+" "+TT("The {name} peak is marked.",{name:p.name})));
    }
    function pesPick(i){ PE.sel=i; PE.t0=opt.calm?0:-1; pesBar(); dirty=true; ev("pes:peak:"+pesPeaks(pesZ())[i].name); }
    /* a run ends: the button offers another, and one message says so */
    function peEnd(done){ var P=pane("pes"), b=P&&P.querySelector("[data-pp='run']"); PE.run=0; if(!b) return; b.textContent=done?TT("Run it again"):TT("Run the experiment"); b.removeAttribute("aria-disabled");
      if(done) toast(TT("The run is done: {n, plural, one {# peak} other {# peaks}} counted.",{n:pesPeaks(pesZ()).filter(function(p){ return p.ke>0; }).length})); dirty=true; }
    function pesSay(){
      var P=pane("pes"), z=pesZ(), peaks=pesPeaks(z), top=peaks[0], last=peaks[peaks.length-1];
      var v={z:z, El:esc(nm(z)), n:peaks.length, name:top.name, top:fmt(top.mj,top.mj>=10?0:1), top2:fmt(top.eV,0), count:top.count, name2:last.name, last:fmt(last.mj,2), meas:(IE1[z-1]?fmt(IE1[z-1]*EV_MJ,2):"")};
      var s=IE1[z-1]?
        TT("<b>{El}:</b> {n, plural, one {# peak} other {# peaks}}, one per subshell. The peak farthest left is {name} at about {top} MJ/mol ({top2} eV): {count, plural, one {its # electron sits} other {its # electrons sit}} closest to the nucleus. The easiest to remove is {name2} at about {last} MJ/mol (measured: {meas} MJ/mol). A peak’s height is how many electrons share that energy; its position is how tightly they are held.",v):
        TT("<b>{El}:</b> {n, plural, one {# peak} other {# peaks}}, one per subshell. The peak farthest left is {name} at about {top} MJ/mol ({top2} eV): {count, plural, one {its # electron sits} other {its # electrons sit}} closest to the nucleus. The easiest to remove is {name2} at about {last} MJ/mol. A peak’s height is how many electrons share that energy; its position is how tightly they are held.",v);
      if(PE.psay!==s){ PE.psay=s; P.querySelector(".lb-psay").innerHTML=s; }
    }
    function pesGuessNew(){
      var pool=[], z, opts; for(z=3;z<=36;z++) pool.push(z);
      z=pool[Math.floor(Math.random()*pool.length)]; opts=[z];
      while(opts.length<4){ var o=pool[Math.floor(Math.random()*pool.length)]; if(opts.indexOf(o)<0&&configOf(o).length===configOf(z).length) opts.push(o); if(opts.length<4&&Math.random()<0.02) opts.push(pool[Math.floor(Math.random()*pool.length)]); }
      opts=opts.filter(function(v,i,a){ return a.indexOf(v)===i; }).slice(0,4); while(opts.length<4){ var o2=pool[Math.floor(Math.random()*pool.length)]; if(opts.indexOf(o2)<0) opts.push(o2); }
      opts.sort(function(a,b){ return a-b; }); PE.guess={z:z, opts:opts, done:false}; pesRenderGuess();
      /* nothing on screen names an element until the guess: not the field, not the paragraph */
      PE.psay=""; pane("pes").querySelector(".lb-psay").textContent=""; REFRESH.pes(); ev("pes:guess");
    }
    function pesRenderGuess(){
      var P=pane("pes"), g=P.querySelector(".lb-pguess"), G=PE.guess;
      if(!G){ g.innerHTML=''; return; }
      g.innerHTML="<p class=\"lb-qtext\">"+TT("Count the electrons in each peak, from the left. Which element is it?")+"</p>"+"<div class=\"lb-choices\">"+(G.opts.map(function(z){ return "<button type=\"button\" class=\"lb-choice\" data-pgz=\""+(((z)))+"\""+((((G.done?' disabled':''))))+">"+(((esc(nm(z)))))+"</button>"; }).join(''))+"</div>"+((G.done?"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-pp=\"guess\">"+TT("Another one")+"</button>"+TT("<span class=\"lb-score\">{right} of {tries} right</span>",{right:PE.right,tries:PE.tries})+"</div>":''));
    }
    BUILD.pes=function(P){
      PE.z=PE.z||Z||1;
      P.innerHTML=(((elDatalist())))+"<div class=\"lb-pes\">"+"<p class=\"lb-note\">"+((TT("Photoelectron spectroscopy: X-rays knock electrons out of the atoms, and each one leaves with the X-ray’s energy minus the energy that held it. Count the electrons by that energy and the shells appear as peaks: one per subshell, as tall as the number of electrons in it, farther left the more tightly they are held. It is how the shell structure of the table was confirmed, and a core skill in AP Chemistry (Topic 1.6).")))+"</p>"+"<div class=\"lb-row\">"+"<label class=\"lb-field\">"+(((TT("Element"))+"<input class=\"lb-input\" data-pz list=\""+((dlId))+"\" autocomplete=\"off\" spellcheck=\"false\">"))+"</label>"+"<button type=\"button\" class=\"lb-btn\" data-pp=\"guess\">"+((TT("Mystery element")))+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-pp=\"run\">"+((TT("Run the experiment")))+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-pp=\"meas\" aria-pressed=\"false\">"+TT("Measured values")+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-pp=\"follow\" hidden>"+((TT("Follow the table")))+"</button>"+"</div>"+
        "<p class=\"lb-ferr\" id=\"lbPzErr\" role=\"alert\" hidden></p>"+
        "<div class=\"lb-pcols\">"+"<div class=\"lb-stagewrap pes\">"+"<canvas class=\"lb-cv\" data-c=\"pes\" role=\"img\" aria-label=\""+((TT("The element’s photoelectron spectrum: one peak per subshell")))+"\">"+"</canvas>"+"</div>"+
        "<div class=\"lb-stagewrap pat\">"+"<canvas class=\"lb-cv\" data-c=\"pat\" role=\"img\" aria-label=\"\"></canvas>"+"</div>"+"</div>"+
        "<div class=\"lb-chips lb-ppeaks\" role=\"group\" aria-label=\""+esc(TT("Pick a peak to see its shell"))+"\"></div>"+
        "<p class=\"lb-say lb-pbar\" role=\"status\"></p>"+
        "<div class=\"lb-pmeas\" hidden></div>"+
        "<div class=\"lb-pguess\" aria-live=\"polite\">"+"</div>"+"<p class=\"lb-say lb-psay\" aria-live=\"polite\">"+"</p>"+"<p class=\"lb-note\">"+((TT("The energies are Slater’s estimates, the same rule of thumb the rest of Atom uses, so they are only roughly right: closest for the outermost s electrons, a fifth to a half too high for the 1s shell, and two to five times too high for the other inner shells and for outer p electrons (Trends, under Explore, shows that gap). His rules also give the s and p electrons of one shell the same energy, so their two bars stand side by side here; in a measured spectrum they are two separate peaks, with the s peak to the left. Read the pattern: how many peaks, how tall, in what order.")))+" "+
        TT("The photon here is the 9.25 keV X-ray of a gallium source, one that laboratory instruments use; a dashed bar marks electrons it cannot remove. The tighter an electron was held, the less of that energy it has left and the slower it leaves; top speed is the speed of an electron that kept all of it.")+"</p>"+"</div>";
      var zi=P.querySelector("[data-pz]"), ze=P.querySelector("#lbPzErr");
      /* a name Atom does not know is answered in words under the field, not by a colored border alone */
      function zErr(v){ var t=v?TT("No element called \"{name}\". Type a name, a symbol, or a number from 1 to 118.",{name:v}):""; ze.hidden=!v; t=AtomI18N.bidi(t); if(ze.textContent!==t) ze.textContent=t;
        if(v){ zi.setAttribute("aria-invalid","true"); zi.setAttribute("aria-describedby","lbPzErr"); } else { zi.removeAttribute("aria-invalid"); zi.removeAttribute("aria-describedby"); } }
      function setZ(){ var z=zOf(zi.value), v=zi.value.trim(); if(!z){ if(v) zErr(v); return; } zErr(""); PE.follow=false; PE.guess=null; pesRenderGuess(); PE.z=z; REFRESH.pes(); ev("pes:z:"+z); }
      zi.addEventListener("change",setZ); zi.addEventListener("input",function(){ zErr(""); }); zi.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); setZ(); } });
      /* a click on the spectrum picks the nearest peak; the buttons under it do the same from the keyboard */
      P.querySelector('[data-c="pes"]').addEventListener("click",function(e){ if(peHidden()) return; var x=e.clientX-this.getBoundingClientRect().left, best=-1, bd=18;
        pesPeaks(pesZ()).forEach(function(p,i){ var d=Math.abs(p.x-x); if(d<bd){ bd=d; best=i; } }); if(best>=0) pesPick(best); });
      P.addEventListener("click",function(e){ var p=e.target.closest("[data-pp]"), gz=e.target.closest("[data-pgz]"), pk=e.target.closest("[data-pk]");
        if(pk){ pesPick(+pk.getAttribute("data-pk")); return; }
        if(gz&&PE.guess&&!PE.guess.done){ var G=PE.guess, pick=+gz.getAttribute("data-pgz"), ok=pick===G.z; G.done=true; PE.tries++; if(ok) PE.right++;
          pesRenderGuess(); [].forEach.call(P.querySelectorAll("[data-pgz]"),function(b){ var v=+b.getAttribute("data-pgz"); if(v===G.z) b.classList.add("ok"); else if(v===pick) b.classList.add("bad"); });
          var held=pesPeaks(G.z).map(function(q){ return q.count+" ("+q.name+")"; }).join(", ");
          P.querySelector(".lb-psay").textContent=ok?
            TT("Right: {el}. Its peaks, from the left, hold {peaks}: {n} electrons in all.",{z:G.z,peaks:held,n:G.z}):
            TT("It was {el}, not {other}. Its peaks, from the left, hold {peaks}: {n} electrons in all.",{z:G.z,other:AtomI18N.theEl(pick),peaks:held,n:G.z});
          if(ok){ var got=Progress.mark("seen",G.z); celebrate(got); } ev("pes:guess:"+(ok?"right":"wrong")); REFRESH.pes(); return; }
        if(!p) return; var k=p.getAttribute("data-pp");
        if(k==="run"){ if(PE.run) return; ev("pes:run"); if(opt.calm){ toast(TT("With reduced motion on, the finished spectrum is shown at once.")); return; }
          PE.run=-1; PE.t0=0; p.textContent=TT("Counting…"); p.setAttribute("aria-disabled","true"); dirty=true; return; }
        if(k==="guess") pesGuessNew();
        if(k==="meas"){ PE.meas=!PE.meas; p.setAttribute("aria-pressed",PE.meas?"true":"false"); ev("pes:meas:"+(PE.meas?"on":"off")); PE.key=""; REFRESH.pes();
          var pm=pesPeaks(pesZ()), nm2=pm.filter(function(q){ return q.meas; }).length;
          toast(PE.meas?(peHidden()?TT("Measured values will show once you name the element."):TT("Measured values shown for {n} of {m, plural, one {# subshell} other {# subshells}}.",{n:nm2,m:pm.length})):TT("Measured values hidden.")); }
        if(k==="follow"){ PE.follow=true; PE.z=Z; REFRESH.pes(); } });
      REFRESH.pes();
    };
    REFRESH.pes=function(){ var P=pane("pes"); if(!P||!built.pes) return; var z=pesZ(), G=PE.guess, hid=peHidden(), inp=P.querySelector("[data-pz]"), key=z+"|"+hid;
      if(PE.run) peEnd(false);
      if(inp){ if(D.activeElement!==inp) inp.value=hid?"":nm(z); inp.placeholder=hid?TT("Mystery element"):""; }
      var fb=P.querySelector("[data-pp='follow']"); if(fb) fb.hidden=!!PE.follow;
      /* a new element: its own peaks to pick from, the first one picked, and the measured labels forgotten */
      if(PE.key!==key){ PE.key=key; PE.sel=0; PE.t0=0; PEW={}; var pk=P.querySelector(".lb-ppeaks"); pk.hidden=hid; P.querySelector("[data-pp='run']").textContent=TT("Run the experiment");
        pk.innerHTML=hid?"":pesPeaks(z).map(function(p,i){ return "<button type=\"button\" data-pk=\""+(i)+"\" aria-pressed=\"false\">"+(p.name)+"</button>"; }).join(""); }
      pesTable(P,z,hid);
      if(!G){ if(P.querySelector(".lb-pguess").firstChild) pesRenderGuess(); pesSay(); } pesBar(); dirty=true; };
    /* the same comparison in numbers, for a reader who cannot see the diamonds or wants the figures */
    function pesTable(P,z,hid){ var box=P.querySelector(".lb-pmeas"), on=!!PE.meas&&!hid, k=on?z+"|"+AtomI18N.lang:""; box.hidden=!on; if(box.getAttribute("data-k")===k) return; box.setAttribute("data-k",k); if(!on){ box.innerHTML=""; return; }
      function mj(x){ return fmt(x,x>=100?0:(x>=10?1:2)); }
      box.innerHTML="<table class=\"lb-table\"><caption>"+TT("{El}: Slater’s estimate beside the measured value, in MJ/mol",{z:z,El:esc(nm(z))})+"</caption><thead><tr><th scope=\"col\">"+TT("Subshell")+"</th><th scope=\"col\">"+TT("Estimate")+"</th><th scope=\"col\">"+TT("Measured")+"</th><th scope=\"col\">"+TT("Estimate ÷ measured")+"</th></tr></thead><tbody>"+
        pesPeaks(z).map(function(p){ return "<tr><th scope=\"row\">"+p.name+"</th><td>"+mj(p.mj)+"</td><td>"+(p.meas?mj(p.meas)+(p.msrc==="ie"?" *":""):TT("not measured"))+"</td><td>"+(p.meas?fmt(p.mj/p.meas,p.mj/p.meas>=10?0:1):"")+"</td></tr>"; }).join("")+"</tbody></table>"+
        "<p class=\"lb-note\">"+TT("Measured, for inner electrons: the X-ray absorption edge of the element as it is usually found, from the tables of Elam, Ravel, and Sieber (2002). A p, d, or f subshell has two edges close together, averaged here. An electron held by less than 40 eV is left out, because in a solid it is shared with the neighbors and no longer belongs to one atom.")+" "+
        TT("* The outermost electron: the single atom’s first ionization energy, from NIST.")+"</p>"; }

    /* ======================================================== The Sun
       The Sun's light, with its dark lines: light that the atoms in the Sun's
       atmosphere take out on the way up. Overlay an element's own bright
       lines and see whether they land on dark ones. That is how, by 1860,
       people knew what the Sun is made of without going there, and how helium
       was found there before it was found on Earth. */
    var FRAUN=[["K",393.366,20],["H",396.847,20],["h",410.174,1],["G",430.790,26],["Hγ",434.047,1],["e",438.355,26],["d",466.814,26],["F",486.134,1],["c",495.761,26],["b4",516.733,12],["b2",517.270,12],["b1",518.362,12],["E",527.039,26],["D2",588.995,11],["D1",589.592,11],["C",656.281,1],["B",686.719,0],["A",759.370,0]];
    var SUN_POOL=[1,2,3,11,12,19,20,26,10];   /* the candidates: five are in the Sun's dark lines, helium is the famous exception */
    var SN={pick:0, found:{}, tried:{}};
    function vacNm(wAir){ var s=1000/wAir, s2=s*s; return wAir*(1+0.0000834254+0.02406147/(130-s2)+0.00015998/(38.9-s2)); }   /* Edlen's air to vacuum */
    function sunMatches(z){ var L=PTable.lineList(z); if(!L) return {lines:[],hits:[]}; var hits=[];
      L.lines.forEach(function(p){ FRAUN.forEach(function(fr){ if(fr[2]===z&&Math.abs(vacNm(fr[1])-p[0])<0.35) hits.push(fr); }); });
      return {lines:L.lines, hits:hits.filter(function(v,i,a){ return a.indexOf(v)===i; })}; }
    function drawSun(now){
      var c=host.querySelector('[data-c="sun"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(); g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif";
      var x0=16, x1=w-16, y0=28, y1=Math.round(h*0.52), y2=y1+18, y3=h-40, span=VIS1+10-VIS0, X=function(wl){ return x0+(x1-x0)*(wl-VIS0)/span; };
      /* the Sun's continuum, then the dark lines cut into it */
      for(var x=x0;x<x1;x++){ var wl=VIS0+(x-x0)*span/(x1-x0); g.fillStyle=wlRGB(wl); g.fillRect(x,y0,1,y1-y0); }
      var lastLx=-99, groups={b:"b (Mg)",D:"D (Na)"};
      FRAUN.forEach(function(fr){ var x=X(vacNm(fr[1])); g.fillStyle="#000"; g.globalAlpha=fr[2]?0.92:0.6; g.fillRect(x-1,y0,fr[2]===11||fr[2]===12||fr[2]===20||fr[2]===1?2.5:1.5,y1-y0); g.globalAlpha=1; });
      FRAUN.forEach(function(fr){ var x=X(vacNm(fr[1])), key=fr[0].charAt(0), name=groups[key]&&/^[bD]\d$/.test(fr[0])?groups[key]:fr[0];
        if(x-lastLx<16){ if(groups[key]&&/^[bD]\d$/.test(fr[0])) return; } /* one name per cluster */
        g.fillStyle=T.ink2; g.font="500 11px Archivo, sans-serif"; g.textAlign="center"; g.fillText(name,x,x-lastLx<30?y0-18:y0-6); lastLx=x; });
      g.font="500 14px Archivo, sans-serif";
      /* the chosen element's bright lines, underneath, on black */
      g.fillStyle="#000"; g.fillRect(x0,y2,x1-x0,y3-y2);
      if(SN.pick){ var M=sunMatches(SN.pick);
        M.lines.forEach(function(p){ if(p[0]<VIS0||p[0]>VIS1+10) return; var x=X(p[0]), hit=M.hits.some(function(fr){ return Math.abs(vacNm(fr[1])-p[0])<0.35; });
          g.fillStyle=wlRGB(p[0]); g.globalAlpha=0.5+0.5*Math.min(1,p[1]); g.fillRect(x-1.5,y2,3,y3-y2); g.globalAlpha=1;
          if(hit){ g.strokeStyle=T.light?"#111":"#fff"; g.lineWidth=1.5; g.beginPath(); g.moveTo(x,y1); g.lineTo(x,y2); g.stroke(); } });
        g.fillStyle=T.ink; label(g,TT("{El}'s own light",{z:SN.pick,El:nm(SN.pick)}),(x0+x1)/2,y3+20,T); }
      else { g.fillStyle=T.ink2; label(g,TT("Pick an element below to lay its lines under the Sun's"),(x0+x1)/2,y3+20,T); }
      g.fillStyle=T.ink2; g.textAlign="left"; g.fillText(VIS0+" nm",x0,y1+13); g.textAlign="right"; g.fillText((VIS1+10)+" nm",x1,y1+13);
      return false;
    }
    function sunSay(){
      var P=pane("sun"), z=SN.pick, say=P.querySelector(".lb-ssay"), foundN=Object.keys(SN.found).length, inSun=[1,11,12,20,26];
      if(!z){ say.textContent=""; return; }
      var M=sunMatches(z), own=FRAUN.filter(function(fr){ return fr[2]===z; });
      var v={z:z, El:esc(nm(z)), n:M.hits.length, lines:AtomI18N.list(M.hits.map(function(fr){ return (fr[0])+" ("+(fmt(vacNm(fr[1]),1))+" nm)"; }))};
      if(z===2) say.innerHTML=TT("<b>Helium:</b> no dark line. Its strongest yellow line, D3 at 587.7 nm, sits right beside sodium's pair but the Sun's quiet surface is too cool to take it out of the light. Helium was found in 1868 as a <i>bright</i> line in the Sun's chromosphere during an eclipse, 27 years before it was found on Earth, and named for the Sun (helios).");
      else if(own.length&&z===20) say.innerHTML=TT("<b>{El}: in the Sun.</b> {n, plural, one {# of its lines lands on a dark line} other {# of its lines land on dark lines}}: {lines}. {El} in the Sun's atmosphere, here as ions that have lost one electron, absorbs exactly the colors it would emit.",v);
      else if(own.length) say.innerHTML=TT("<b>{El}: in the Sun.</b> {n, plural, one {# of its lines lands on a dark line} other {# of its lines land on dark lines}}: {lines}. {El} atoms in the Sun's atmosphere absorb exactly the colors they would emit.",v);
      /* potassium's two strong lines are real dark lines in the Sun; they lie just past the red edge of this picture */
      else if(z===19) say.innerHTML=TT("<b>{El}:</b> none of its lines land on the dark lines drawn here. Its two strong lines are in the deep red, at {a} and {b} nm, just past the edge of this picture, and the Sun does show both as dark lines. {El} is in the Sun too.",{z:z,El:esc(nm(z)),a:fmt(vacNm(766.490),1),b:fmt(vacNm(769.896),1)});
      else say.innerHTML=TT("<b>{El}:</b> none of its lines land on the Sun's dark lines. That does not prove it is absent, only that it is too rare or too cool here to leave a mark.",v);
      /* the drawing's own description follows the drawing: the element laid under the Sun and what its lines did */
      P.querySelector('[data-c="sun"]').setAttribute("aria-label",TT("The Sun’s spectrum with its dark lines, and the chosen element’s bright lines beneath")+". "+say.textContent);
      var names=AtomI18N.list(inSun.filter(function(k){ return SN.found[k]; }).map(function(k){ return lc(k); }));
      P.querySelector(".lb-sfound").textContent=!foundN?TT("Found in the Sun so far: nothing yet (0 of 5)."):
        (foundN<inSun.length?TT("Found in the Sun so far: {names} ({n} of {total}).",{names:names,n:foundN,total:inSun.length}):
        TT("All five found: {names}. A star's light tells you what is in it. How much is another matter: the Sun is about 74 percent hydrogen and 25 percent helium by mass, and everything else together is under 2 percent.",{names:names}));
      if(foundN===inSun.length&&!SN.doneSaid){ SN.doneSaid=true; toast(TT("All five found.")); ev("sun:all"); }
    }
    BUILD.sun=function(P){
      P.innerHTML="<div class=\"lb-sun\">"+"<p class=\"lb-note\">"+TT("Spread the Sun’s light into a rainbow and it is cut by thin dark lines: colors that atoms in the Sun’s atmosphere swallow on the way out. Fraunhofer mapped them in 1814 and gave them letters. Pick an element and its own bright lines appear underneath; where they line up with dark lines, that element is in the Sun. (A and B are oxygen in Earth’s air, not the Sun. Wavelengths are given in vacuum, as everywhere in Atom; tables that give them in air read 0.1 to 0.2 nm lower.)")+"</p>"+"<div class=\"lb-stagewrap sun\">"+"<canvas class=\"lb-cv\" data-c=\"sun\" role=\"img\" aria-label=\""+(((TT("The Sun’s spectrum with its dark lines, and the chosen element’s bright lines beneath"))))+"\">"+"</canvas>"+"</div>"+"<div class=\"lb-chips lb-schips\">"+((((SUN_POOL.map(function(z){ return "<button type=\"button\" data-sz=\""+(((((z)))))+"\" aria-pressed=\"false\">"+(((((el(z)[1])))))+" <span>"+(((((nm(z))))))+"</span>"+"</button>"; }).join('')))))+"</div>"+"<p class=\"lb-say lb-ssay\" aria-live=\"polite\">"+"</p>"+"<p class=\"lb-note lb-sfound\">"+(((TT("Found in the Sun so far: nothing yet (0 of 5)."))))+"</p>"+"</div>";
      P.addEventListener("click",function(e){ var b=e.target.closest("[data-sz]"); if(!b) return; var z=+b.getAttribute("data-sz"); SN.pick=z; SN.tried[z]=1;
        if(sunMatches(z).hits.length) SN.found[z]=1;
        [].forEach.call(P.querySelectorAll("[data-sz]"),function(x){ x.setAttribute("aria-pressed",+x.getAttribute("data-sz")===z?"true":"false"); });
        sunSay(); dirty=true; ev("sun:"+z); if(sunMatches(z).hits.length){ var got=Progress.mark("heard",z); celebrate(got); } });
      sunSay();
    };
    REFRESH.sun=function(){ dirty=true; };

    /* Electron energies, run: each bar grows as its electrons are counted, a little unevenly, the way counts come in, and every
       bar comes to rest at its full height as the run ends (u is how far into the run, 0 to 1; -1 when no run is on) */
    function peGrow(u,now,p){ if(u<0||u>=1) return 1; var g=Math.min(1,u*(0.86+0.28*Math.sin(p.mj*9.7+p.l*2.1))), e=u*u*(3-2*u);
      return Math.max(0.02,Math.min(1,g+(1-g)*e*e+0.05*Math.sin(now*0.011+p.mj*31)*(1-u))); }
    function peRain(g,peaks,y0,u,now){ if(u<0||u>=1) return;
      peaks.forEach(function(p,i){ if(p.ke<0) return; for(var k=0;k<3;k++){ var ph=((now*0.0011*(1+0.13*k)+i*0.37+k*0.31)%1), y=y0+6+(p.y-y0-10)*ph; if(y>=p.y-3) continue;
        g.globalAlpha=(1-u)*0.9; g.fillStyle=col("e"); g.beginPath(); g.arc(p.x+(k-1)*2,y,2.2,0,6.2832); g.fill(); } }); g.globalAlpha=1; }

    /* ======================================================== Particles (the Standard Model)
       The seventeen particles on the usual chart, a card for the one you pick,
       four buttons that light the chart by force, four of the model's rules
       drawn as they happen (a photon traded between two electrons, a W turning
       a neutron into a proton, gluons swapping the colors of quarks, a particle
       meeting its antiparticle), and a builder that makes a proton, a neutron,
       or one of their cousins out of three quarks.
       The data is SMP and HADRON in labs-data.js (PDG, 2026 edition). The
       drawings are diagrams in time, left to right; they are not simulations.
       Their clock is the frame clock: SM.at is the time into the rule, in
       seconds, and it only ever moves forward or holds still. */
    var SM={pick:"e", scene:"repel", t0:0, at:0, pause:false, step:0, ph:0, force:"", q:["u","u","d"], c:[0,1,2]};
    function smName(id){ return ({u:TT("up quark"),c:TT("charm quark"),t:TT("top quark"),d:TT("down quark"),s:TT("strange quark"),b:TT("bottom quark"),
      e:TT("electron",{}),mu:TT("muon",{}),tau:TT("tau",{}),ne:TT("electron neutrino"),nm:TT("muon neutrino"),nt:TT("tau neutrino"),
      g:TT("gluon",{}),ph:TT("photon",{}),Z:TT("Z boson"),W:TT("W boson"),H:TT("Higgs boson")})[id]; }
    function smSay(id){ return ({
      u:TT("Two of the three quarks in every proton, and one of the three in every neutron."),
      d:TT("One of the three quarks in every proton, and two of the three in every neutron."),
      c:TT("A heavy copy of the up quark, found in 1974 inside a particle called the J/ψ."),
      s:TT("A heavy copy of the down quark. It turns up in the kaons that cosmic rays make in the air."),
      t:TT("The heaviest particle known, about as heavy as an atom of tungsten. It decays before it can join anything."),
      b:TT("A heavier copy of the down quark. Its slow decays let experiments compare matter with antimatter."),
      e:TT("The particle of chemistry: every bond in every molecule is electrons shared or handed over."),
      mu:TT("A heavy copy of the electron, 207 times its mass. Cosmic rays send about one a minute through each square centimeter of you."),
      tau:TT("A heavier copy still, 3,477 times the electron's mass. It lasts 0.29 trillionths of a second."),
      ne:TT("Made in the Sun's core. Its antiparticle leaves every beta-minus decay. Almost nothing stops either."),
      nm:TT("Made when cosmic rays strike the air, and in accelerator beams. It can arrive as another kind."),
      nt:TT("The last of the matter particles to be seen, in 2000 at Fermilab."),
      g:TT("Carries the strong force between quarks. It feels that force itself, which is why a quark can never be pulled free."),
      ph:TT("Light. It carries the electromagnetic force and has no mass, so that force reaches any distance."),
      W:TT("Carries the weak force, and carries charge, so it can turn one kind of particle into another."),
      Z:TT("Carries the weak force without changing what a particle is. Counting its decays showed there are three kinds of neutrino."),
      H:TT("A ripple in the Higgs field, the field that gives the W, the Z, the quarks, and the electron's family their rest mass.")})[id]; }
    function smFound(id){ return ({u:TT("1968, at SLAC"),d:TT("1968, at SLAC"),s:TT("1947, inside the kaon; understood as a quark in 1964"),c:"1974",b:"1977",t:"1995",
      e:"1897",mu:"1936",tau:"1975",ne:"1956",nm:"1962",nt:"2000",g:"1979",ph:TT("proposed in 1905, confirmed in 1922"),W:"1983",Z:"1983",H:"2012"})[id]; }
    function smAnti(p){ if(p.fam==="q") return TT("Its antiparticle has the opposite charge, {q}, and the opposite color.",{q:smCharge({q3:-p.q3})});
      if(p.fam==="l"&&p.q3) return TT("Its antiparticle has the opposite charge, {q}.",{q:smCharge({q3:-p.q3})});
      if(p.fam==="l") return TT("Its antiparticle is an antineutrino. Whether the two are really one particle is not known.");
      if(p.id==="W") return TT("The W⁺ and the W⁻ are each other's antiparticles.");
      if(p.id==="g") return TT("It comes in eight combinations of color. The antiparticle of a gluon is another gluon.");
      return TT("It is its own antiparticle."); }
    /* the card and the force buttons read the same answer, smLit() in labs-data.js, so they cannot disagree */
    function smFeels(p){ var a=[]; if(smLit("s",p)===1) a.push(TT("the strong force")); if(smLit("e",p)===1) a.push(TT("electromagnetism",{})); if(smLit("w",p)===1) a.push(TT("the weak force"));
      return a.length===3?TT("Feels all three forces of the Standard Model, and gravity."):(a.length?TT("Feels {forces}, and gravity.",{forces:AtomI18N.list(a)}):TT("Feels gravity, and none of the three forces of the Standard Model itself.")); }
    var SM_FORCES=["s","e","w","h"];
    function smForceName(k){ return AtomI18N.cap(({s:TT("the strong force"),e:TT("electromagnetism",{}),w:TT("the weak force"),h:TT("the Higgs field")})[k]); }
    function smForceSay(k){ return ({
      s:TT("The strong force acts only on the six quarks and on the gluon that carries it."),
      e:TT("Electromagnetism acts on everything with electric charge, which is the six quarks, the electron, the muon, the tau, and the W; the photon (dashed) carries it and has no charge of its own."),
      w:TT("The weak force acts on all twelve matter particles, on the W and Z that carry it, and on the Higgs boson."),
      h:TT("The Higgs field gives mass to the six quarks, the electron, the muon, the tau, the W, the Z, and the Higgs boson itself; whether it gives the neutrinos (dashed) their tiny mass is not known.")})[k]; }
    var SM_SCENES=["repel","decay","color","annihilate"];
    /* the particles each rule draws, and its clock: the length of one pass, the three moments the step buttons stop on, and when the second and third steps begin */
    var SM_IN={repel:["e","ph"],decay:["u","d","e","ne","W"],color:["u","d","g"],annihilate:["e","ph"]};
    var SM_CLK={repel:[7,1.2,2.6,4.4,2,3.6],decay:[9,0.6,2.9,6.5,1.4,3.2],color:[1.7,0.03,0.85,1.62,0.17,1.53],annihilate:[8,1.5,4,6.2,3.6,4.6]};
    var SM_ORD=[[0,1,2],[1,0,2],[1,2,0],[0,2,1],[2,0,1],[2,1,0]];   /* which color each quark has after 0 to 5 trades; the sixth brings back the first */
    function smSceneName(k){ return ({repel:TT("Electrons repel"),decay:TT("A neutron decays"),color:TT("Quarks trade color"),annihilate:TT("Matter meets antimatter")})[k]; }
    function smSceneSay(k){ return ({
      repel:TT("Two electrons never touch. One gives off a photon, the other takes it in, and both change course. Every push and pull of electricity and magnetism is photons traded this way."),
      decay:TT("A down quark in the neutron turns into an up quark by giving off a W⁻, which becomes an electron and an antineutrino. The neutron is now a proton. This is beta decay."),
      color:TT("Quarks carry a kind of charge called color, drawn here as red, green, and blue. They hold together by trading gluons, and each trade swaps the colors of the two quarks. The three colors always add up to none."),
      annihilate:TT("An electron and its antiparticle, the positron, meet and are gone. Their mass leaves as two photons of 511 keV each. A PET scan is made from pairs of photons like these.")})[k]; }
    function smStepSay(k,i){ return ({
      repel:[TT("Two electrons come toward each other."),TT("One sends out a photon and the other takes it in."),TT("Both leave on new paths. They never touched.")],
      decay:[TT("A neutron: one up quark and two down quarks."),TT("One down quark turns into an up quark and gives off a W⁻. The neutron is now a proton."),TT("The W⁻ turns into an electron and an antineutrino, and they fly away.")],
      color:[TT("Three quarks, one of each color."),TT("A gluon leaves one quark and carries its color to another."),TT("The two quarks have swapped colors. The three still add up to none.")],
      annihilate:[TT("An electron and a positron come toward each other."),TT("They meet, and both are gone."),TT("Two photons carry their energy away in opposite directions.")]})[k][i-1]; }
    function smPhase(t){ var K=SM_CLK[SM.scene], u=t%K[0]; return u<K[4]?1:(u<K[5]?2:3); }
    function smCard(){ var P=pane("particles"); if(!P) return; var p=smP(SM.pick), box=P.querySelector(".lb-smcard"), sc=smScale(p),
        rules=SM_SCENES.filter(function(k){ return SM_IN[k].indexOf(p.id)>=0; });
      /* the name and what the particle is are announced; the facts under them are there to read */
      box.firstChild.innerHTML="<h3>"+"<span class=\"lb-smsym\" data-fam=\""+(p.fam)+"\" aria-hidden=\"true\">"+(smSym(p))+"</span>"+(esc(AtomI18N.cap(smName(p.id))))+"</h3>"+"<p>"+(esc(smSay(p.id)))+"</p>";
      box.lastChild.innerHTML="<dl class=\"lb-smfacts\">"+"<div><dt>"+TT("Mass",{})+"</dt><dd>"+esc(smMass(p))+(sc?"<small>"+esc(sc)+"</small>":"")+"</dd></div>"+"<div><dt>"+TT("Charge",{})+"</dt><dd>"+esc(smCharge(p))+"</dd></div>"+
        "<div><dt>"+TT("Spin",{})+"</dt><dd>"+p.spin+"</dd></div>"+"<div><dt>"+TT("Found",{})+"</dt><dd>"+esc(smFound(p.id))+"</dd></div>"+"</dl>"+
        "<p>"+esc(smFeels(p))+" "+esc(smAnti(p))+"</p>"+
        "<p class=\"lb-note\">"+TT("Spin is the fixed amount of turning a particle carries, as if it were a tiny top: 1/2 for every matter particle, 1 for the force carriers, 0 for the Higgs.")+
        (p.fam==="q"||p.id==="g"?" "+TT("Color is the strong force's kind of charge. It has nothing to do with the colors you see."):"")+"</p>"+
        (rules.length?"<p class=\"lb-row\"><span>"+TT("See it in a rule:")+"</span>"+rules.map(function(k){ return "<button type=\"button\" class=\"lb-btn sm\" data-smgo=\""+k+"\">"+esc(smSceneName(k))+"</button>"; }).join("")+"</p>":"");
      [].forEach.call(P.querySelectorAll("[data-smp]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-smp")===SM.pick?"true":"false"); }); }
    /* the pause button, the three step buttons, the caption of the step shown, and the words that stand in for the drawing */
    function smCtl(){ var P=pane("particles"), k=SM.scene, s=SM.step; if(!P) return;
      P.querySelector("[data-smx]").setAttribute("aria-pressed",SM.pause?"true":"false");
      [].forEach.call(P.querySelectorAll("[data-smstep]"),function(b){ b.setAttribute("aria-pressed",+b.getAttribute("data-smstep")===s?"true":"false"); });
      P.querySelector(".lb-smstep").textContent=s?smStepSay(k,s):"";
      P.querySelector('[data-c="sm"]').setAttribute("aria-label",smSceneName(k)+". "+(s?TT("Step {n} of 3",{n:s})+". "+smStepSay(k,s):smSceneSay(k))); dirty=true; }
    function smScene(k){ var P=pane("particles"); SM.scene=k; SM.t0=0; SM.at=0; SM.pause=false; SM.step=0; SM.ph=0; if(!P) return;
      [].forEach.call(P.querySelectorAll("[data-sms]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-sms")===k?"true":"false"); });
      [].forEach.call(P.querySelectorAll("[data-smp]"),function(b){ if(SM_IN[k].indexOf(b.getAttribute("data-smp"))>=0) b.setAttribute("data-in","1"); else b.removeAttribute("data-in"); });
      P.querySelector(".lb-smsay").textContent=smSceneSay(k);
      P.querySelector(".lb-smin").textContent=TT("Underlined on the chart: {names}.",{names:AtomI18N.list(SM_IN[k].map(smName))});
      smCtl(); }
    /* a force button lights the tiles the force acts on; pressing it again puts the chart back */
    function smForce(k){ var P=pane("particles"); SM.force=SM.force===k?"":k; if(!P) return;
      [].forEach.call(P.querySelectorAll("[data-smf]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-smf")===SM.force?"true":"false"); });
      [].forEach.call(P.querySelectorAll("[data-smp]"),function(b){ var v=SM.force?smLit(SM.force,smP(b.getAttribute("data-smp"))):0; if(v) b.setAttribute("data-lit",v); else b.removeAttribute("data-lit"); });
      P.querySelector(".lb-smfsay").textContent=SM.force?smForceSay(SM.force):""; }
    /* three quarks: their charges added in thirds, their colors, and the name of what they make */
    function smHadSay(s){ return ({p:TT("That is a proton (p): two up quarks and one down quark. Every atom's nucleus holds at least one."),
      n:TT("That is a neutron (n): one up quark and two down quarks. Every nucleus but ordinary hydrogen's holds them."),
      "Δ⁺⁺":TT("That is the Δ⁺⁺ (delta): three up quarks. It is real, but it falls apart almost at once."),
      "Δ⁻":TT("That is the Δ⁻ (delta): three down quarks. Like the Δ⁺⁺, it falls apart almost at once."),
      "Λ":TT("That is the Λ (lambda): a neutron with one down quark traded for a strange quark."),
      "Σ⁺":TT("That is the Σ⁺ (sigma): a proton with its down quark traded for a strange quark."),
      "Σ⁻":TT("That is the Σ⁻ (sigma): a neutron with its up quark traded for a strange quark."),
      "Ξ⁰":TT("That is the Ξ⁰ (xi): one up quark and two strange quarks."),
      "Ξ⁻":TT("That is the Ξ⁻ (xi): one down quark and two strange quarks."),
      "Ω⁻":TT("That is the Ω⁻ (omega): three strange quarks.")})[s]||TT("Atom has no name for a particle made of these three quarks."); }
    function smHad(){ var P=pane("particles"); if(!P) return; if(SM.mode==="m") return smMes(P); var H=hadron(SM.q,SM.c), bag=P.querySelector(".lb-smbag"), q=(H.q3>0?"+":(H.q3<0?"−":""))+Math.abs(H.q3/3);
      bag.setAttribute("data-ok",H.white?"1":"0");
      bag.innerHTML=SM.q.map(function(id,i){ return "<span class=\"lb-smq\" data-col=\""+SM.c[i]+"\"><b>"+id+"</b><small>"+smCharge(smP(id))+"</small></span>"; }).join("<i>+</i>")+"<i>=</i><strong>"+q+"</strong>";
      P.querySelector(".lb-smhsay").textContent=TT("The charges add up to {q}.",{q:q})+" "+(H.white?
        TT("One red, one green, one blue: the colors cancel, so the strong force can hold the three together.")+" "+smHadSay(H.sym):
        TT("Two of these quarks have the same color, so the colors do not cancel, and no particle like that is ever seen. Give each quark a different color.")); }
    /* a quark and an antiquark: the antiquark is drawn as a ring of the anticolor; the pair is always colorless */
    function smMes(P){ var M=meson(SM.mq,SM.ma), bag=P.querySelector(".lb-smbag"), q=(M.q3>0?"+":(M.q3<0?"−":""))+Math.abs(M.q3/3), ap=smP(SM.ma);
      bag.setAttribute("data-ok","1");
      bag.innerHTML="<span class=\"lb-smq\" data-col=\"0\"><b>"+SM.mq+"</b><small>"+smCharge(smP(SM.mq))+"</small></span><i>+</i>"+
        "<span class=\"lb-smq\" data-col=\"0\" data-anti=\"1\"><b>"+SM.ma+"̄</b><small>"+smCharge({q3:-ap.q3})+"</small></span><i>=</i><strong>"+q+"</strong>";
      P.querySelector(".lb-smhsay").textContent=TT("The charges add up to {q}.",{q:q})+" "+TT("A quark and an antiquark always pair a color with its own anticolor, so the colors cancel.")+" "+smMesonSay(M.sym,M.mev); }
    function smWavy(g,x0,y0,x1,y1,amp,waves,ph){ var n=Math.max(12,Math.round(Math.hypot(x1-x0,y1-y0)/3)), dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
      g.beginPath(); for(var i=0;i<=n;i++){ var s=i/n, a=amp*Math.sin(s*waves*6.2832+ph); if(i) g.lineTo(x0+dx*s+nx*a,y0+dy*s+ny*a); else g.moveTo(x0+dx*s+nx*a,y0+dy*s+ny*a); } g.stroke(); }
    function smCurly(g,x0,y0,x1,y1,r,loops){ var n=loops*14, dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, nx=-uy, ny=ux;
      g.beginPath(); for(var i=0;i<=n;i++){ var s=i/n, a=s*loops*6.2832, along=s*L+r*0.9*Math.sin(a)-0, side=r*(Math.cos(a)-1)*-0.5; if(i) g.lineTo(x0+ux*along+nx*side,y0+uy*along+ny*side); else g.moveTo(x0,y0); } g.stroke(); }
    function smDot(g,x,y,r,c,s,T){ g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill(); if(s){ g.fillStyle=T.plate; g.font="700 13px Archivo, sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(s,x,y+1); g.textBaseline="alphabetic"; } }
    function drawSM(now){
      var c=host.querySelector('[data-c="sm"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(); g.clearRect(0,0,w,h); g.font="600 14px Archivo, sans-serif"; g.lineCap="round";
      var E=col("sub-s"), PH=col("sub-p"), NU=col("sub-d"), POS=col("hear"), QC=[col("qr"),col("qg"),col("qb")], k=SM.scene, K=SM_CLK[k], t;
      var sm=function(a,b,x){ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
      /* the time into the rule. It is stamped from the frame clock on the first frame after a press (a press's own clock can run
         ahead of the frame's), it holds while paused, and it is never negative and never not a number. */
      if(!(now>=0)) now=0;
      if(opt.calm) t=SM.step?K[SM.step]:({repel:3.4,decay:6.5,color:1.2,annihilate:4.6})[k];
      else { if(!SM.pause){ if(!SM.t0||SM.t0>now) SM.t0=now-SM.at*1000; SM.at=(now-SM.t0)/1000; } if(!(SM.at>=0)) SM.at=0; t=SM.at; }
      if(k==="repel"){ var u=t%7, p=sm(0.3,4.6,u), vx=w*0.5, A=[[w*0.08,h*0.84],[vx,h*0.64],[w*0.92,h*0.9]], B=[[w*0.08,h*0.16],[vx,h*0.36],[w*0.92,h*0.1]];
        [A,B].forEach(function(Q){ var q=p<0.5?p*2:1, x=Q[0][0]+(Q[1][0]-Q[0][0])*q, y=Q[0][1]+(Q[1][1]-Q[0][1])*q; g.strokeStyle=E; g.lineWidth=2.5; g.beginPath(); g.moveTo(Q[0][0],Q[0][1]); g.lineTo(x,y);
          if(p>=0.5){ var q2=(p-0.5)*2; x=Q[1][0]+(Q[2][0]-Q[1][0])*q2; y=Q[1][1]+(Q[2][1]-Q[1][1])*q2; g.lineTo(x,y); } g.stroke(); smDot(g,x,y,7,E); g.fillStyle=T.ink; label(g,"e⁻",x,y+(Q===A?-16:26),T); });
        var ex=sm(0.42,0.52,p); if(ex>0){ g.globalAlpha=ex*(0.45+0.55*(1-sm(0.6,1,p))); g.strokeStyle=PH; g.lineWidth=2.5; smWavy(g,vx,A[1][1],vx,A[1][1]+(B[1][1]-A[1][1])*ex,6,4,-t*8); g.globalAlpha=1; g.fillStyle=T.ink; label(g,"γ",vx+22,h*0.5+5,T); }
      } else if(k==="decay"){ var u2=t%9, cx=w*0.18, cy=h*0.5, R=Math.max(26,Math.min(48,h*0.19)), turned=sm(1.4,2.0,u2), vx2=w*0.56, wx=cx+R+4+(vx2-cx-R-4)*sm(1.9,3.2,u2), out=sm(3.2,5.6,u2);
        g.strokeStyle=T.ink3; g.lineWidth=1.5; g.beginPath(); g.arc(cx,cy,R,0,6.2832); g.stroke();
        [["u",0],["d",1],[turned>0.5?"u":"d",2]].forEach(function(q,i){ var a=i*2.0944+(opt.calm?0:t*0.5); smDot(g,cx+Math.cos(a)*R*0.5,cy+Math.sin(a)*R*0.5,i===2?10*(1+0.5*Math.sin(3.1416*turned)):10,QC[q[1]],q[0],T); });
        g.fillStyle=T.ink; label(g,turned>0.5?TT("proton",{}):TT("neutron",{}),cx,Math.min(h-8,cy+R+22),T);
        if(u2>1.9){ g.strokeStyle=PH; g.lineWidth=2.5; g.globalAlpha=1-0.6*sm(5.6,8.4,u2); smWavy(g,cx+R+4,cy,wx,cy,6,Math.max(1,(wx-cx-R)/26),-t*8); g.globalAlpha=1; if(wx-cx>R+50){ g.fillStyle=T.ink; label(g,"W⁻",(cx+R+wx)/2,cy-16,T); } }
        if(out>0){ var ex2=vx2+(w-vx2-30)*out, ey=cy-h*0.3*out, ny2=cy+h*0.3*out; g.strokeStyle=E; g.lineWidth=2.5; g.beginPath(); g.moveTo(vx2,cy); g.lineTo(ex2,ey); g.stroke(); smDot(g,ex2,ey,6,E);
          g.strokeStyle=NU; g.setLineDash([6,5]); g.beginPath(); g.moveTo(vx2,cy); g.lineTo(ex2,ny2); g.stroke(); g.setLineDash([]); smDot(g,ex2,ny2,5,NU);
          if(out>0.5){ g.fillStyle=T.ink; label(g,"e⁻",ex2-18,ey-12,T); label(g,"ν̄",ex2-18,ny2+22,T); } }
      } else if(k==="color"){ var cx3=w/2, cy3=h/2, R3=Math.min(w,h)*0.3, step=Math.floor(t/1.7), fr=t/1.7-step, order=SM_ORD[step%6], from=step%3, to=(step+1)%3,
          pos=[0,1,2].map(function(q){ var a=q*2.0944-1.5708+(opt.calm?0:t*0.25); return [cx3+Math.cos(a)*R3,cy3+Math.sin(a)*R3]; });
        g.strokeStyle=T.ink3; g.lineWidth=1; g.setLineDash([3,6]); g.beginPath(); g.arc(cx3,cy3,R3+34,0,6.2832); g.stroke(); g.setLineDash([]);
        var gx=pos[from][0]+(pos[to][0]-pos[from][0])*sm(0.1,0.9,fr), gy=pos[from][1]+(pos[to][1]-pos[from][1])*sm(0.1,0.9,fr);
        g.strokeStyle=QC[order[from]]; g.lineWidth=2.5; smCurly(g,pos[from][0],pos[from][1],gx,gy,7,Math.max(1,Math.round(Math.hypot(gx-pos[from][0],gy-pos[from][1])/16)));
        [0,1,2].forEach(function(q){ var ci=order[q]; if(fr>0.9&&(q===from||q===to)) ci=order[q===from?to:from]; smDot(g,pos[q][0],pos[q][1],16,QC[ci],q===2?"d":"u",T); });
        g.fillStyle=T.ink; label(g,"g",(pos[from][0]+pos[to][0])/2+ (cx3-(pos[from][0]+pos[to][0])/2)*0.35,(pos[from][1]+pos[to][1])/2+(cy3-(pos[from][1]+pos[to][1])/2)*0.35+5,T);
      } else { var u4=t%8, p4=sm(0.3,3.6,u4), cy4=h*0.5, xl=w*0.08+(w*0.42)*p4, xr=w*0.92-(w*0.42)*p4, gone=sm(3.6,3.9,u4), fly=sm(3.8,7,u4);
        if(gone<1){ g.globalAlpha=1-gone; g.strokeStyle=E; g.lineWidth=2.5; g.beginPath(); g.moveTo(w*0.08,cy4); g.lineTo(xl,cy4); g.stroke(); smDot(g,xl,cy4,7,E); g.strokeStyle=POS; g.beginPath(); g.moveTo(w*0.92,cy4); g.lineTo(xr,cy4); g.stroke(); smDot(g,xr,cy4,7,POS);
          g.fillStyle=T.ink; label(g,"e⁻",xl,cy4-16,T); label(g,"e⁺",xr,cy4-16,T); g.globalAlpha=1; }
        if(u4>3.6){ if(u4<4.6){ g.globalAlpha=1-(u4-3.6); g.strokeStyle=PH; g.lineWidth=2; g.beginPath(); g.arc(w/2,cy4,6+(u4-3.6)*70,0,6.2832); g.stroke(); g.globalAlpha=1; }
          var dx4=w*0.4*fly, dy4=h*0.34*fly; g.strokeStyle=PH; g.lineWidth=2.5; smWavy(g,w/2,cy4,w/2-dx4,cy4-dy4,6,Math.max(1,dx4/22),-t*10); smWavy(g,w/2,cy4,w/2+dx4,cy4+dy4,6,Math.max(1,dx4/22),-t*10);
          if(fly>0.35){ g.fillStyle=T.ink; label(g,"γ",w/2-dx4+8,cy4-dy4+26,T); label(g,"γ",w/2+dx4-8,cy4+dy4-14,T); } } }
      /* the step buttons show how far the drawing has come */
      var ph=smPhase(t); if(ph!==SM.ph){ SM.ph=ph; [].forEach.call(c.parentNode.parentNode.querySelectorAll("[data-smstep]"),function(b){ if(+b.getAttribute("data-smstep")===ph) b.setAttribute("data-now","1"); else b.removeAttribute("data-now"); }); }
      return !opt.calm&&!SM.pause;
    }
    BUILD.particles=function(P){
      var tiles=SMP.map(function(p){ return "<button type=\"button\" class=\"lb-smt\" data-smp=\""+(p.id)+"\" data-fam=\""+(p.fam)+"\" aria-pressed=\"false\" data-gr=\""+((p.row+1))+"\" data-gc=\""+((p.col+1))+"\"><b>"+(smSym(p))+"</b><span>"+(esc(smName(p.id)))+"</span>"+"</button>"; }).join("");
      var opts=function(a,v){ return a.map(function(o){ return "<option value=\""+o[0]+"\""+(String(o[0])===String(v)?" selected":"")+">"+esc(AtomI18N.cap(o[1]))+"</option>"; }).join(""); },
        QS=["u","d","s"].map(function(id){ return [id,smName(id)]; }), CS=[[0,TT("red",{})],[1,TT("green",{})],[2,TT("blue",{})]], AS=[["u",TT("up antiquark")],["d",TT("down antiquark")],["s",TT("strange antiquark")]];
      P.innerHTML="<div class=\"lb-sm\">"+"<p class=\"lb-note\">"+(TT("Everything on the periodic table is made of three of these: the up quark, the down quark, and the electron. The Standard Model is the whole list, seventeen particles, and the rules for how they push, pull, and change one another. It has passed nearly every test since the 1970s, and it leaves out gravity, dark matter, and why neutrinos have mass. Pick a particle, then watch four of the rules at work."))+"</p>"+"<div class=\"lb-chips lb-smviews\" role=\"group\" aria-label=\""+(esc(TT("Parts of this lab")))+"\">"+(SM_VIEWS.map(function(k){ return "<button type=\"button\" data-smv=\""+(k)+"\" aria-pressed=\""+((k===SM.view?"true":"false"))+"\">"+(esc(smViewName(k)))+"</button>"; }).join(""))+"</div>"+"<div data-smview=\"chart\">"+"<div class=\"lb-smtop\">"+"<div class=\"lb-smchart\">"+"<div class=\"lb-smgrid\" role=\"group\" aria-label=\""+(esc(TT("The seventeen particles")))+"\">"+(tiles)+"</div>"+"<p class=\"lb-smkey\">"+"<span data-fam=\"q\">"+(TT("Quarks",{}))+"</span><span data-fam=\"l\">"+(TT("Leptons",{}))+"</span><span data-fam=\"b\">"+(TT("Force carriers"))+"</span><span data-fam=\"h\">"+(TT("Higgs",{}))+"</span>"+"</p>"+"<h3 class=\"lb-h\">"+(TT("Light the chart by force"))+"</h3>"+"<div class=\"lb-chips\" role=\"group\" aria-label=\""+(esc(TT("Light the chart by force")))+"\">"+(SM_FORCES.map(function(k){ return "<button type=\"button\" data-smf=\""+(k)+"\" aria-pressed=\"false\">"+(esc(smForceName(k)))+"</button>"; }).join(""))+"</div>"+"<p class=\"lb-note lb-smfsay\" role=\"status\">"+"</p>"+"</div>"+"<div class=\"lb-smcard\">"+"<div role=\"status\">"+"</div>"+"<div>"+"</div>"+"</div>"+"<div class=\"lb-smrules\">"+"<h3 class=\"lb-h\">"+(TT("Four rules at work"))+"</h3>"+"<div class=\"lb-subtabs\" role=\"group\" aria-label=\""+(esc(TT("A rule to watch")))+"\">"+(SM_SCENES.map(function(k){ return "<button type=\"button\" data-sms=\""+(k)+"\" aria-pressed=\"false\">"+(esc(smSceneName(k)))+"</button>"; }).join(""))+"</div>"+"<div class=\"lb-stagewrap sm\">"+"<canvas class=\"lb-cv\" data-c=\"sm\" role=\"img\" aria-label=\"\">"+"</canvas>"+"</div>"+"<div class=\"lb-row lb-smctl\">"+"<button type=\"button\" class=\"lb-btn sm\" data-smx aria-pressed=\"false\""+((opt.calm?" hidden":""))+">"+(TT("Pause",{}))+"</button>"+"<span class=\"lb-chips\" role=\"group\" aria-label=\""+(esc(TT("Stop on a step")))+"\">"+([1,2,3].map(function(i){ return "<button type=\"button\" data-smstep=\""+(i)+"\" aria-pressed=\"false\" aria-label=\""+(esc(TT("Step {n} of 3",{n:i})))+"\">"+(i)+"</button>"; }).join(""))+"</span><span class=\"lb-smstep\" role=\"status\"></span>"+"</div>"+"<p class=\"lb-note lb-smsay\" role=\"status\">"+"</p>"+"<p class=\"lb-note lb-smin\">"+"</p>"+"</div>"+"<div class=\"lb-smb\">"+"<h3 class=\"lb-h lb-smbh\">"+(TT("Build a particle from three quarks"))+"</h3>"+"<div class=\"lb-chips\" role=\"group\" aria-label=\""+(esc(TT("What to build")))+"\">"+"<button type=\"button\" data-smhm=\"b\" aria-pressed=\"true\">"+(TT("Three quarks"))+"</button>"+"<button type=\"button\" data-smhm=\"m\" aria-pressed=\"false\">"+(TT("A quark and an antiquark"))+"</button>"+"</div>"+"<p class=\"lb-note lb-smbn\">"+(TT("Quarks are never found alone. Three of them, one of each color, make a particle like the proton. Pick three quarks and watch their charges add up."))+"</p>"+"<p class=\"lb-smbag\" aria-hidden=\"true\">"+"</p>"+"<div class=\"lb-smslots\" data-smslots=\"b\">"+([0,1,2].map(function(i){ return "<div>"+"<span aria-hidden=\"true\">"+((i+1))+"</span><select data-hq=\""+(i)+"\" aria-label=\""+(esc(TT("Quark {n}",{n:i+1})))+"\">"+(opts(QS,SM.q[i]))+"</select>"+"<select data-hc=\""+(i)+"\" aria-label=\""+(esc(TT("Color of quark {n}",{n:i+1})))+"\">"+(opts(CS,SM.c[i]))+"</select>"+"</div>"; }).join(""))+"</div>"+"<div class=\"lb-smslots\" data-smslots=\"m\" hidden>"+"<div>"+"<span aria-hidden=\"true\">1</span><select data-mq aria-label=\""+(esc(TT("The quark")))+"\">"+(opts(QS,SM.mq))+"</select>"+"</div>"+"<div>"+"<span aria-hidden=\"true\">2</span><select data-ma aria-label=\""+(esc(TT("The antiquark")))+"\">"+(opts(AS,SM.ma))+"</select>"+"</div>"+"</div>"+"<p class=\"lb-say lb-smhsay\" role=\"status\">"+"</p>"+"</div>"+"</div>"+"<p class=\"lb-note\">"+(TT("Masses and charges are the Particle Data Group's 2026 values. Each drawing runs in time from left to right and shows what happens, not how often or how fast."))+" "+(TT("The three-quark particles and their quarks are from the same tables. Where two particles are made of the same three quarks, the lighter one is named."))+"</p>"+"</div>"+(SM_VIEWS.slice(1).map(function(k){ return "<div class=\"lb-smv\" data-smview=\""+(k)+"\" hidden>"+"</div>"; }).join(""))+"</div>";
      P.addEventListener("click",function(e){ var vb=e.target.closest("[data-smv]"), hm=e.target.closest("[data-smhm]"); if(vb){ smView(vb.getAttribute("data-smv")); ev("particles:"+SM.view); return; } if(hm){ smMode(hm.getAttribute("data-smhm")); ev("hadron:mode:"+SM.mode); return; }
        var b=e.target.closest("[data-smp]"), s=e.target.closest("[data-sms],[data-smgo]"), f=e.target.closest("[data-smf]"), st=e.target.closest("[data-smstep]");
        if(b){ SM.pick=b.getAttribute("data-smp"); smCard(); ev("particle:"+SM.pick); }
        if(s){ smScene(s.getAttribute("data-sms")||s.getAttribute("data-smgo")); ev("rule:"+SM.scene);
          if(s.hasAttribute("data-smgo")) try{ P.querySelector(".lb-stagewrap.sm").scrollIntoView({block:"nearest",behavior:opt.calm?"auto":"smooth"}); }catch(er){} }
        if(f){ smForce(f.getAttribute("data-smf")); ev("force:"+SM.force); }
        if(e.target.closest("[data-smx]")){ if(SM.pause){ SM.pause=false; SM.step=0; SM.t0=0; } else { SM.pause=true; SM.step=smPhase(SM.at); } smCtl(); }
        if(st){ SM.step=+st.getAttribute("data-smstep"); SM.pause=true; SM.at=SM_CLK[SM.scene][SM.step]; smCtl(); ev("rule:step:"+SM.step); } });
      P.addEventListener("change",function(e){ var q=e.target.closest("[data-hq]"), c=e.target.closest("[data-hc]"), mq=e.target.closest("[data-mq],[data-ma]");
        if(mq){ if(mq.hasAttribute("data-mq")) SM.mq=mq.value; else SM.ma=mq.value; smHad(); ev("meson:"+SM.mq+SM.ma); return; }
        if(q) SM.q[+q.getAttribute("data-hq")]=q.value; if(c) SM.c[+c.getAttribute("data-hc")]=+c.value;
        if(q||c){ smHad(); ev("hadron:"+SM.q.join("")); } });
      smCard(); smScene(SM.scene); smMode(SM.mode); if(SM.view!=="chart") smView(SM.view);
    };
    /* coming back to the lab, the rule picks up where it was: the next frame stamps the clock again */
    REFRESH.particles=function(){ SM.t0=0; dirty=true; };

    /* ======================================================== Particles, the four new parts (2.4)
       The Particles lab opens on the seventeen, as before; a row of chips switches to Fermions and bosons, Gluons and color,
       The Higgs up close, and Reactions and antimatter. Each part is built the first time it is shown. The data and the
       arithmetic are module-level in labs-smdata.js (the self-test checks them there); this is the drawing and the words.
       Two canvases move, and only while something happens: the tube between two quarks while it snaps, and the ball in the
       Higgs field's trough while it rolls. With motion paused each shows its end state at once. Nothing makes a sound. */
    var SM_VIEWS=["chart","spin","color","higgs","react"], SMV_BUILT={chart:true};
    SM.view="chart"; SM.mode="b"; SM.mq="u"; SM.ma="d"; SM.lv={n:0, f:true}; SM.tube={s:12, snapAt:0, was:false}; SM.hat={t0:0, roll:false, at:1}; SM.rx="n";
    function smViewName(k){ return ({chart:TT("The seventeen"),spin:TT("Fermions and bosons"),color:TT("Gluons and color"),higgs:TT("The Higgs up close"),react:TT("Reactions and antimatter")})[k]; }
    function smView(k){ var P=pane("particles"); if(SM_VIEWS.indexOf(k)<0) k="chart"; SM.view=k; if(!P) return;
      if(!SMV_BUILT[k]){ SMV_BUILT[k]=true; SMV_BUILD[k](P.querySelector('[data-smview="'+k+'"]')); }
      [].forEach.call(P.querySelectorAll("[data-smview]"),function(d){ d.hidden=d.getAttribute("data-smview")!==k; });
      [].forEach.call(P.querySelectorAll("[data-smv]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-smv")===k?"true":"false"); });
      if(k==="chart") SM.t0=0; dirty=true; addrSoon(); }
    function n1(x){ return x===0?"0":(x>=100?AtomI18N.N(x,1):(x>=1?AtomI18N.N(x,2):AtomI18N.N(x,3))); }
    function sgn(n){ return n>0?"+"+n:(n<0?"−"+(-n):"0"); }
    function chipOf(id){ var p=smP(id); return "<span class=\"lb-smchip\" data-fam=\""+p.fam+"\"><b>"+smSym(p)+"</b> "+esc(smName(id))+"</span>"; }
    var SMV_BUILD={};

    /* ---- Fermions and bosons: two families read from the spin field, then the ladder */
    SMV_BUILD.spin=function(V){ var K=smKinds();
      V.innerHTML="<h3 class=\"lb-h\">"+(TT("Two kinds of particle"))+"</h3>"+"<p class=\"lb-note\">"+(TT("Every particle carries spin, a fixed amount of turning, as if it were a tiny top that can never stop. Spin comes in steps of one half, and that one number sorts all seventeen particles into two families that behave in opposite ways."))+"</p>"+"<div class=\"lb-smkinds\">"+"<div>"+"<h4 class=\"lb-h\">"+(esc(TT("Fermions, spin 1/2: {n} of the seventeen",{n:K.f.length})))+"</h4>"+"<p class=\"lb-note\">"+(TT("No two identical fermions can be in the same state at the same time. This is the exclusion principle, and it is why matter takes up room: the quarks and electrons that make atoms cannot all crowd into one place."))+"</p>"+"<p class=\"lb-smchips\">"+(K.f.map(chipOf).join(""))+"</p>"+"</div>"+"<div>"+"<h4 class=\"lb-h\">"+(esc(TT("Bosons, whole-number spin: {n} of the seventeen",{n:K.b.length})))+"</h4>"+"<p class=\"lb-note\">"+(TT("Any number of identical bosons can share one state, and they tend to. The force carriers and the Higgs are bosons."))+"</p>"+"<p class=\"lb-smchips\">"+(K.b.map(chipOf).join(""))+"</p>"+"</div>"+"</div>"+"<h3 class=\"lb-h\">"+(TT("Fill the levels"))+"</h3>"+"<p class=\"lb-note\">"+(TT("A ladder of energy levels, the lowest at the bottom. Add identical particles one at a time and see where each one has to go."))+"</p>"+"<div class=\"lb-row lb-lvctl\">"+"<span class=\"lb-chips\" role=\"group\" aria-label=\""+(esc(TT("What the particles are")))+"\">"+"<button type=\"button\" data-lvf=\"1\" aria-pressed=\"true\">"+(TT("Fermions",{}))+"</button>"+"<button type=\"button\" data-lvf=\"0\" aria-pressed=\"false\">"+(TT("Bosons",{}))+"</button>"+"</span>"+"<button type=\"button\" class=\"lb-btn sm\" data-lv=\"add\">"+(TT("Add one"))+"</button>"+"<button type=\"button\" class=\"lb-btn sm\" data-lv=\"take\">"+(TT("Take one away"))+"</button>"+"<button type=\"button\" class=\"lb-btn sm ghost\" data-lv=\"empty\">"+(TT("Empty the ladder"))+"</button>"+"</div>"+"<div class=\"lb-ladder"+((opt.calm?"":" anim"))+"\" aria-hidden=\"true\">"+"</div>"+"<p class=\"lb-say lb-lvsay\" role=\"status\">"+"</p>"+"<p class=\"lb-note lb-lvatom\">"+"</p>"+"<h3 class=\"lb-h\">"+(TT("Bosons in step"))+"</h3>"+"<ul class=\"lb-smbos\">"+"<li>"+(TT("<b>Lasers.</b> A laser makes light whose photons share one state: the same color, the same direction, and the same timing. Photons are bosons, so they can."))+"</li>"+"<li>"+(TT("<b>Superconductors.</b> In a cold metal two electrons can pair up (Cooper, 1956; the full theory is Bardeen, Cooper, and Schrieffer, 1957). A pair of fermions acts as a boson, so the pairs can all share one state and carry a current with no resistance."))+"</li>"+"<li>"+(TT("<b>The first Bose-Einstein condensate.</b> In 1995 a team at JILA, in Colorado, cooled a thin gas of atoms below 200 nanokelvins, 200 billionths of a degree above absolute zero, and the atoms piled into the lowest state together (Anderson, Ensher, Matthews, Wieman, and Cornell, Science, 1995). An atom made of an even number of fermions counts as a boson."))+"</li>"+"<li>"+(TT("<b>Superfluid helium.</b> Below 2.1768 kelvins, its lambda point, liquid helium-4 flows with no friction at all. A helium-4 atom is six fermions (two protons, two neutrons, and two electrons), so it is a boson."))+"</li>"+"</ul>";
      /* the lambda point is the ITS-90 value as the BIPM's Guide to the Realization of the ITS-90 (vapor-pressure scales,
         section 2.1, 2018) states it: 2.1768 K at 5041.8 Pa. The JILA paper: Science 269, 198-201 (1995); its record at NIST is
         titled "... below 200 nanokelvins". Cooper: Phys. Rev. 104, 1189 (1956); BCS: Phys. Rev. 108, 1175 (1957). */
      V.addEventListener("click",function(e){ var b=e.target.closest("[data-lv],[data-lvf]"); if(!b) return;
        if(b.hasAttribute("data-lvf")){ SM.lv.f=b.getAttribute("data-lvf")==="1"; ev("levels:"+(SM.lv.f?"fermions":"bosons")); }
        else { var k=b.getAttribute("data-lv"); SM.lv.n=k==="add"?Math.min(LADDER*2,SM.lv.n+1):(k==="take"?Math.max(0,SM.lv.n-1):0); ev("levels:"+SM.lv.n); }
        smLevels(V); });
      smLevels(V); };
    function smLevels(V){ var n=SM.lv.n, f=SM.lv.f, L=fillLevels(n,f), top=0, i, h="";
      for(i=0;i<L.length;i++) if(L[i]) top=i+1;
      for(i=L.length-1;i>=0;i--){ var dots=""; for(var j=0;j<L[i];j++) dots+="<i data-s=\""+(f?(j%2?"d":"u"):"b")+"\">"+(f?(j%2?"↓":"↑"):"")+"</i>";
        h+="<div class=\"lb-lv\""+(L[i]?" data-on=\"1\"":"")+"><span>"+esc(TT("Level {n}",{n:i+1}))+"</span><span class=\"lb-lvs\">"+dots+"</span></div>"; }
      V.querySelector(".lb-ladder").innerHTML=h;
      [].forEach.call(V.querySelectorAll("[data-lvf]"),function(b){ b.setAttribute("aria-pressed",(b.getAttribute("data-lvf")==="1")===f?"true":"false"); });
      V.querySelector('[data-lv="add"]').disabled=n>=LADDER*2; V.querySelector('[data-lv="take"]').disabled=n<=0;
      V.querySelector(".lb-lvsay").textContent=!n?TT("The ladder is empty. Add a particle."):(f?
        TT("{n, plural, one {One fermion: it sits on level 1.} other {{n} fermions: they fill the levels up to level {top}, two to a level, one spinning up and one spinning down.}}",{n:n,top:top}):
        TT("{n, plural, one {One boson: it sits on level 1.} other {{n} bosons: all of them share level 1, the lowest.}}",{n:n}));
      V.querySelector(".lb-lvatom").textContent=!n?"":(f?TT("Electrons are fermions, so atoms fill their levels the same way. {The_el} has this many electrons, and they sit as {cfg}. Real atoms have more room on most levels than this ladder (an s level holds 2 electrons, a p level 6, a d level 10), because those levels have several states of the same energy; each state still holds two electrons at most, one up and one down.",{z:n,cfg:cfgText(configOf(n))}):
        TT("If electrons were bosons, every electron in every atom would sit in the lowest level. There would be no shells, no periodic table, and no chemistry.")); }

    /* ---- Gluons and color: the count, the tube that snaps, asymptotic freedom, and the proton's mass */
    var TUBE_SNAP=82;     /* where the cartoon snaps, in the slider's own units: a drawing's choice, not a distance */
    SMV_BUILD.color=function(V){ var g=gluonCount(), cells="", i, j, hs=higgsShare()*100, u=smP("u").mev, d=smP("d").mev;
      for(i=0;i<3;i++) for(j=0;j<3;j++) cells+="<span data-c=\""+(i)+"\" data-a=\""+(j)+"\""+((i===j?" data-mix=\"1\"":""))+"><i></i><i></i></span>";
      V.innerHTML="<h3 class=\"lb-h\">"+(TT("Three colors, eight gluons"))+"</h3>"+"<p class=\"lb-note\">"+(TT("The strong force has three kinds of charge, called red, green, and blue; an antiquark carries an anticolor. A gluon carries one color and one anticolor at once."))+"</p>"+"<div class=\"lb-smglu\">"+"<div class=\"lb-smgrid3\" aria-hidden=\"true\">"+(cells)+"</div>"+"<div>"+"<p class=\"lb-say\">"+(esc(TT("{a} colors × {a} anticolors = {b} pairings, less the one colorless mix: {g} gluons.",{a:SM_COLORS,b:SM_COLORS*SM_COLORS,g:g})))+"</p>"+"<p class=\"lb-note\">"+(TT("In the grid, a filled dot is a color and a ring an anticolor. The six pairings of two different colors are gluons on their own. The three pairings of a color with its own anticolor (dashed) mix into two more gluons and one colorless combination, which is not a gluon."))+"</p>"+"</div>"+"</div>"+"<p class=\"lb-note\">"+(TT("Because gluons carry color themselves, they pull on each other. Photons carry no charge and pass straight through one another; gluons cannot. Between two quarks the gluons gather into a narrow tube."))+"</p>"+"<h3 class=\"lb-h\">"+(TT("Pull a quark out"))+"</h3>"+"<p class=\"lb-note\">"+(TT("A quark and an antiquark held by a tube of gluon field. Stretch the tube: the energy in it keeps growing as it gets longer. When there is enough, the tube snaps, and that energy becomes a new quark and antiquark. You get two particles, never a lone quark."))+"</p>"+"<div class=\"lb-stagewrap smtube\">"+"<canvas class=\"lb-cv\" data-c=\"smtube\" role=\"img\" aria-label=\"\">"+"</canvas>"+"</div>"+"<p class=\"lb-row lb-smtubectl\">"+"<label>"+(TT("Stretch the tube"))+" <input type=\"range\" min=\"0\" max=\"100\" step=\"1\" value=\""+(SM.tube.s)+"\" data-smtube>"+"</label>"+"</p>"+"<p class=\"lb-say lb-smtubesay\" role=\"status\">"+"</p>"+"<p class=\"lb-note\">"+(TT("A cartoon: the drawing is not to scale, and the point where it snaps is not a measured distance."))+" <a href=\"#lab=math&amp;derive=quark\">"+TT("See the math")+"</a></p>"+"<h3 class=\"lb-h\">"+(TT("Close up, the force lets go"))+"</h3>"+"<p class=\"lb-note\">"+(esc(TT("Quarks pressed close together, or struck very hard, barely feel the strong force; farther apart, it grows strong, which is why the tube above never lets a quark go. This is asymptotic freedom, and David Gross, David Politzer, and Frank Wilczek shared the 2004 Nobel Prize in Physics for discovering it. The force's strength is a number called the strong coupling: at the energy of the Z boson's mass it is {a}.",{a:AtomI18N.N(ALPHA_S.v,4)+" ± "+AtomI18N.N(ALPHA_S.u,4)})))+"</p>"+"<h3 class=\"lb-h\">"+(TT("Where the proton's mass comes from"))+"</h3>"+"<p class=\"lb-note\">"+(TT("A lattice calculation (Yang and others, Physical Review Letters, 2018) splits the proton's mass into four parts:"))+"</p>"+"<div class=\"lb-smbars\">"+(PMASS.map(function(x){ return "<div class=\"lb-smbar\"><span>"+esc(({quark:TT("Energy of the quarks: their motion and their pull on each other"),glue:TT("Energy of the gluon field"),anomaly:TT("Anomaly energy, a purely quantum effect of the gluons"),masses:TT("Quark masses, counted over everything inside the proton")})[x.k])+"</span>"+
          "<i style=\"--w:"+x.p+"%\"></i><b dir=\"ltr\">"+AtomI18N.N(x.p,0)+"% <small>± "+x.u[0]+" ± "+x.u[1]+"</small></b></div>"; }).join(""))+"<div class=\"lb-smbar hi\">"+"<span>"+(esc(TT("The masses the Higgs field gives the proton's three quarks")))+"</span><i style=\"--w:"+(hs.toFixed(2))+"%\"></i><b dir=\"ltr\">"+(AtomI18N.N(hs,2))+"%</b>"+"</div>"+"</div>"+"<p class=\"lb-note\">"+(esc(TT("Up, up, and down: {u} + {u} + {d} = {s} MeV, out of the proton's {p} MeV, about {n} percent. The {q} percent piece is larger because it counts quark mass over everything inside the proton, including the quark and antiquark pairs that come and go, strange ones among them. Either way, nearly all of your mass is energy: quarks in motion and the gluon field between them.",{u:AtomI18N.N(u,2),d:AtomI18N.N(d,2),s:AtomI18N.N(2*u+d,2),p:AtomI18N.N(MK.mp,3),n:AtomI18N.N(Math.round(hs),0),q:PMASS[3].p})))+"</p>";
      var r=V.querySelector("[data-smtube]");
      r.addEventListener("input",function(){ SM.tube.s=+r.value; var snap=SM.tube.s>=TUBE_SNAP; if(snap&&!SM.tube.was){ SM.tube.snapAt=0; ev("tube:snap"); } SM.tube.was=snap; smTubeSay(V); dirty=true; });
      SM.tube.was=SM.tube.s>=TUBE_SNAP; smTubeSay(V); };
    function smTubeSay(V){ var s=SM.tube.s, c=V.querySelector('[data-c="smtube"]');
      V.querySelector(".lb-smtubesay").textContent=s>=TUBE_SNAP?TT("Snap. The energy became a new quark and antiquark, and now there are two pairs, each colorless. No quark came out alone."):
        (s<30?TT("The tube is short. The quark and the antiquark sit close together."):TT("The tube is stretched. The energy stored in it grows with its length."));
      c.setAttribute("aria-label",s>=TUBE_SNAP?TT("A cartoon of the tube after it snapped: two pairs of a quark and an antiquark, each joined by a short tube."):TT("A cartoon of a quark, left, and an antiquark, right, joined by a tube of gluon field. The longer the tube, the more energy it holds.")); }
    function drawTube(now){ var c=host.querySelector('[data-c="smtube"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), s=SM.tube.s, cy=h*0.58, R=13, QC=[col("qr"),col("qg"),col("qb")], snapped=s>=TUBE_SNAP, x0=w*0.1, span=w*0.8;
      g.clearRect(0,0,w,h); g.font="600 13px Archivo, sans-serif"; g.lineCap="round";
      var quark=function(x,ci,anti){ g.lineWidth=3; if(anti){ g.fillStyle=T.plate; g.beginPath(); g.arc(x,cy,R,0,6.2832); g.fill(); g.strokeStyle=QC[ci]; g.beginPath(); g.arc(x,cy,R-1.5,0,6.2832); g.stroke(); }
          else { g.fillStyle=QC[ci]; g.beginPath(); g.arc(x,cy,R,0,6.2832); g.fill(); }
          g.fillStyle=anti?T.ink:T.plate; g.textAlign="center"; g.textBaseline="middle"; g.font="700 14px Archivo, sans-serif"; g.fillText(anti?"q̄":"q",x,cy+1); g.textBaseline="alphabetic"; g.font="600 13px Archivo, sans-serif"; },
        tube=function(a,b,ci){ if(b-a<2) return; g.globalAlpha=0.32; g.fillStyle=QC[ci]; g.beginPath(); g.moveTo(a,cy-8); g.lineTo(b,cy-8); g.arc(b,cy,8,-1.5708,1.5708); g.lineTo(a,cy+8); g.arc(a,cy,8,1.5708,4.7124); g.fill(); g.globalAlpha=1;
          g.strokeStyle=QC[ci]; g.lineWidth=1.5; smCurly(g,a,cy,b,cy,5,Math.max(1,Math.round((b-a)/14))); };
      if(!snapped){ var x1=x0+Math.max(2*R+8,span*s/100); tube(x0,x1,0); quark(x0,0,false); quark(x1,0,true);
        /* the energy the tube holds grows with its length: drawn as a bar, with no scale */
        var e=(x1-x0)/span; g.fillStyle=T.ink3; g.fillRect(x0,h*0.16,span,6); g.fillStyle=col("bench"); g.fillRect(x0,h*0.16,span*e,6); g.fillStyle=T.ink; label(g,TT("Energy in the tube"),x0,h*0.16-8,T,"left");
      } else { var xe=x0+span*TUBE_SNAP/100, mid=(x0+xe)/2;
        if(!SM.tube.snapAt) SM.tube.snapAt=now||1;
        var age=opt.calm?9:((now||0)-SM.tube.snapAt)/1000, open=Math.min(1,age/0.5), gap=(2*R+10)*open;
        tube(x0,mid-gap/2,0); tube(mid+gap/2,xe,1); quark(x0,0,false); quark(mid-gap/2,0,true); quark(mid+gap/2,1,false); quark(xe,1,true);
        if(age<0.9){ g.globalAlpha=1-age/0.9; g.strokeStyle=col("bench"); g.lineWidth=2; g.beginPath(); g.arc(mid,cy,10+age*90,0,6.2832); g.stroke(); g.globalAlpha=1; }
        g.fillStyle=T.ink; label(g,TT("Two pairs, each colorless"),mid,h*0.16+4,T);
        return age<0.9; }
      return false; }

    /* ---- The Higgs up close: the field and the ripple, the hat, the masses, the discovery, and the decays */
    SMV_BUILD.higgs=function(V){ var ms=SMP.filter(function(p){ return p.mev>0; }).sort(function(a,b){ return a.mev-b.mev; }), lo=Math.log(0.1)/Math.LN10, hi=Math.log(1e6)/Math.LN10,
        ratio=smP("t").mev/smP("e").mev, found=AtomI18N.date(new Date(Date.UTC(2012,6,4,12)));
      var pct=function(br){ var p=br*100; return AtomI18N.N(p,p>=1?1:(p>=0.1?3:4)); },
        stTxt=function(x){ return x.st==="obs"?TT("Observed, {y}",{y:x.y}):(x.st==="ev"?TT("Evidence only, {y}",{y:x.y}):TT("Not yet seen")); };
      var PDGH="<a href=\"https://pdg.lbl.gov/2026/reviews/rpp2026-rev-higgs-boson.pdf\" target=\"_blank\" rel=\"noopener\">pdg.lbl.gov</a> · <a href=\"https://home.cern/atlas-strengthens-the-case-for-the-origin-of-mass/\" target=\"_blank\" rel=\"noopener\">home.cern</a>";   /* i18n:skip */
      var PAPERS=[["https://doi.org/10.1016/j.physletb.2012.08.020","ATLAS, Phys. Lett. B 716 (2012) 1"],["https://doi.org/10.1016/j.physletb.2012.08.021","CMS, Phys. Lett. B 716 (2012) 30"],["https://home.cern/cern-experiments-observe-particle-consistent-with-long-sought-higgs-boson/","home.cern"]];   /* i18n:skip */
      V.innerHTML="<h3 class=\"lb-h\">"+(TT("A field, and a ripple in it"))+"</h3>"+"<p class=\"lb-note\">"+(TT("The Higgs field fills all of space, everywhere and always, and particles that interact with it gain mass. The Higgs boson is something else: a ripple in that field, made when enough energy is packed into one spot. Finding the ripple in 2012 was the proof that the field is there."))+"</p>"+"<h3 class=\"lb-h\">"+(TT("Why the field is never zero"))+"</h3>"+"<div class=\"lb-stagewrap smhat\">"+"<canvas class=\"lb-cv\" data-c=\"smhat\" role=\"img\" aria-label=\""+(esc(TT("The energy of the Higgs field drawn against the field's strength: a hump in the middle, where the field is zero, and a low trough around it. A ball rests in the trough, away from the middle.")))+"\">"+"</canvas>"+"</div>"+"<p class=\"lb-row lb-smrollrow\""+((opt.calm?" hidden":""))+">"+"<button type=\"button\" class=\"lb-btn sm\" data-smroll>"+(TT("Let the ball roll"))+"</button>"+"</p>"+"<p class=\"lb-note\">"+(TT("The drawing is the field's energy, the shape physicists call the Mexican hat. At the middle the field is zero, but that is a hilltop, and nature settles at the bottom. The bottom is a ring where the field is not zero, so even empty space holds some Higgs field."))+"</p>"+"<p class=\"lb-note\">"+(TT("A Higgs boson is the field ringing up and down the wall of the trough. Rolling around the ring costs no energy; in the Standard Model those motions become part of the W and Z bosons."))+"</p>"+"<p class=\"lb-note\">"+(TT("A drawing of the shape only: its axes carry no numbers."))+"</p>"+"<h3 class=\"lb-h\">"+(TT("Heavier particles pull harder"))+"</h3>"+"<p class=\"lb-note\">"+(esc(TT("How strongly a particle interacts with the Higgs field grows with its mass; for the quarks and leptons it is in proportion to the mass. Each step of this scale is ten times the last, because the top quark is about {n} times as heavy as the electron.",{n:AtomI18N.N(Math.round(ratio/10000)*10000,0)})))+"</p>"+"<div class=\"lb-smbars log\">"+(ms.map(function(p){ var x=(Math.log(p.mev)/Math.LN10-lo)/(hi-lo)*100;
          return "<div class=\"lb-smbar\" data-fam=\""+(p.fam)+"\"><span><b>"+(smSym(p))+"</b> "+(esc(smName(p.id)))+"</span><i style=\"--w:"+(x.toFixed(1))+"%\"></i><b dir=\"ltr\">"+(esc(smMass(p)))+"</b>"+"</div>"; }).join(""))+"</div>"+"<p class=\"lb-note\">"+(TT("Left off: the photon and the gluon, which have no mass, and the neutrinos, whose masses are too small to have been measured; whether the Higgs field gives them theirs is not known."))+"</p>"+"<h3 class=\"lb-h\">"+(esc(TT("Found: {date}",{date:found})))+"</h3>"+"<p class=\"lb-note\">"+(TT("At a seminar at CERN on July 4, 2012, the ATLAS and CMS experiments each reported a new particle near 125 GeV, at about five standard deviations, the level physicists require before they claim a discovery. Their papers followed in Physics Letters B that year."))+"</p>"+"<p class=\"lb-nxsrc\">"+"<span>"+(TT("Sources",{}))+"</span> "+(PAPERS.map(function(x){ return "<a href=\""+(x[0])+"\" target=\"_blank\" rel=\"noopener\">"+(esc(x[1]))+"</a>"; }).join(" · "))+"</p>"+"<h3 class=\"lb-h\">"+(TT("How the Higgs boson decays"))+"</h3>"+"<p class=\"lb-note\">"+(TT("A Higgs boson lasts far too briefly to see. It decays into lighter particles, and the Standard Model predicts the share of each kind. The bars show those predicted shares; each step of the scale is ten times the last."))+"</p>"+"<div class=\"lb-smbars log dec\">"+(HDEC.map(function(x){ var wv=(Math.log(x.br)/Math.LN10+4)/4*100;
          return "<div class=\"lb-smbar\" data-st=\""+(x.st)+"\"><span dir=\"ltr\">H → "+(x.c)+"</span><i style=\"--w:"+(wv.toFixed(1))+"%\"></i><b dir=\"ltr\">"+(pct(x.br))+"%</b><em>"+(esc(stTxt(x)))+"</em>"+"</div>"; }).join(""))+"</div>"+"<p class=\"lb-note\">"+(esc(TT("The predicted total width is {w} MeV; the measured one so far is {m} MeV (+{a}, −{b}), which agrees. A particle that lives a short time has a mass that is slightly smeared out, and the width is that spread.",{w:AtomI18N.N(H_WIDTH,1),m:AtomI18N.N(H_WIDTH_MEAS[0],1),a:AtomI18N.N(H_WIDTH_MEAS[1],1),b:AtomI18N.N(H_WIDTH_MEAS[2],1)})))+"</p>"+"<p class=\"lb-note\">"+(TT("Two muons: in December 2026 ATLAS reported this decay at 4.3 standard deviations, its closest yet to the five needed to call it observed; that result is preliminary. Two gluons: nobody searches for this decay directly, because ordinary collisions make the same spray of particles far more often."))+"</p>"+"<p class=\"lb-nxsrc\">"+"<span>"+(TT("Sources",{}))+"</span> "+(PDGH)+"</p>";
      V.querySelector("[data-smroll]").addEventListener("click",function(){ SM.hat.roll=true; SM.hat.t0=0; SM.hat.at=0; ev("higgs:roll"); dirty=true; }); };
    function hatV(x){ return (x*x-1)*(x*x-1); }
    function drawHat(now){ var c=host.querySelector('[data-c="smhat"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), sx=Math.min(w*0.3,h*0.95), X=function(x){ return w/2+x*sx; }, Y=function(v){ return h*0.84-v*(h*0.66/2.43); }, k;
      g.clearRect(0,0,w,h); g.lineCap="round"; g.font="600 13px Archivo, sans-serif";
      var rr=host.querySelector(".lb-smrollrow"); if(rr&&rr.hidden!==!!opt.calm) rr.hidden=!!opt.calm;
      /* the ring of lowest energy, seen at a slant, behind the curve */
      g.strokeStyle=T.ink3; g.lineWidth=1; g.setLineDash([4,6]); g.beginPath(); g.ellipse(X(0),Y(0),sx,h*0.07,0,0,6.2832); g.stroke(); g.setLineDash([]);
      g.strokeStyle=col("sub-s"); g.lineWidth=3; g.beginPath(); for(k=0;k<=120;k++){ var x=-1.56+3.12*k/120; if(k) g.lineTo(X(x),Y(hatV(x))); else g.moveTo(X(x),Y(hatV(x))); } g.stroke();
      g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(X(0),Y(0)+6); g.lineTo(X(0),h*0.08); g.stroke();
      /* where the ball is: on the hilltop when a roll starts, then down into the trough with a little sway that dies away */
      var xb=1, busy=false;
      if(SM.hat.roll&&!opt.calm){ if(!SM.hat.t0) SM.hat.t0=now||1; var t=((now||0)-SM.hat.t0)/1000;
        if(t<0.5) xb=0.04; else { var u=t-0.5; xb=1-0.96*Math.exp(-u*2.2)*Math.cos(u*4.4); busy=u<3.2; } if(!busy){ SM.hat.roll=false; xb=1; } }
      else SM.hat.roll=false;
      var yb=Y(hatV(xb)), r=9, sl=4*xb*(xb*xb-1)*(h*0.66/2.43)/sx, nx=sl/Math.sqrt(1+sl*sl), ny=-1/Math.sqrt(1+sl*sl);
      g.fillStyle=col("bench"); g.beginPath(); g.arc(X(xb)+nx*r,yb+ny*r,r,0,6.2832); g.fill();
      g.fillStyle=T.ink; label(g,TT("Field zero: a hilltop"),X(0),Y(1)-22,T); label(g,TT("Lowest energy"),X(1),Y(0)+24,T); label(g,TT("Lowest energy"),X(-1),Y(0)+24,T);
      label(g,TT("Energy",{}),X(0)+8,h*0.08+4,T,"left");
      return busy; }
    function drawSM2(now){ return SM.view==="color"?drawTube(now):(SM.view==="higgs"?drawHat(now):false); }

    /* ---- Reactions and antimatter: what an antiparticle is, and the checker */
    SMV_BUILD.react=function(V){ var fx=function(c){ return c.a.map(function(k){ return RP[k].h; }).join(" + ")+" → "+c.b.map(function(k){ return RP[k].h; }).join(" + "); };
      V.innerHTML="<h3 class=\"lb-h\">"+TT("Antimatter")+"</h3>"+
        "<p class=\"lb-note\">"+TT("Every particle has an antiparticle with exactly the same mass and the opposite charges: its electric charge, its color, and the numbers counted below. The positron is the antielectron. A few particles, like the photon, are their own antiparticles. When a particle meets its antiparticle, both can vanish into energy.")+"</p>"+
        "<p class=\"lb-note\">"+TT("A quark and an antiquark make a meson, such as a pion or a kaon. Three quarks make a baryon, such as the proton.")+" <button type=\"button\" class=\"lb-btn sm\" data-smgomeson>"+TT("Build a meson")+"</button></p>"+
        "<h3 class=\"lb-h\">"+TT("Can this happen?")+"</h3>"+
        "<p class=\"lb-note\">"+TT("Nature keeps careful books. In every reaction ever seen, the electric charge, the number of baryons (protons, neutrons, and their cousins), and the number of each kind of lepton are the same before and after, and a particle can only decay into things lighter than itself. One exception is known: a neutrino can change kind as it travels, which shifts the count of each kind of lepton but not their total. Pick a reaction and check its books.")+"</p>"+
        "<div class=\"lb-chips lb-rxpick\" role=\"group\" aria-label=\""+esc(TT("A reaction to check"))+"\">"+RX.map(function(c){ return "<button type=\"button\" data-rx=\""+(c.id)+"\" aria-pressed=\"false\" dir=\"ltr\">"+(fx(c))+"</button>"; }).join("")+"</div>"+
        "<p class=\"lb-say lb-rxv\" role=\"status\"></p>"+
        "<div class=\"lb-rxwrap\"><table class=\"lb-rxt\"><thead><tr><th scope=\"col\">"+TT("Rule",{})+"</th><th scope=\"col\">"+TT("Before",{})+"</th><th scope=\"col\">"+TT("After",{})+"</th><th scope=\"col\">"+TT("Kept?",{})+"</th></tr></thead><tbody></tbody></table></div>"+
        "<p class=\"lb-note lb-rxsay\"></p>"+
        "<p class=\"lb-note\">"+esc(TT("Masses are in MeV. A neutrino's mass is under {n} eV and counts as zero here. Spin is kept when the number of fermions changes by an even number, because two half spins make a whole one.",{n:AtomI18N.N(NU_EV,2)}))+"</p>";
      V.addEventListener("click",function(e){ var b=e.target.closest("[data-rx]"); if(b){ SM.rx=b.getAttribute("data-rx"); smRx(V); ev("react:"+SM.rx); }
        if(e.target.closest("[data-smgomeson]")){ smView("chart"); smMode("m"); var P=pane("particles"), s=P&&P.querySelector(".lb-smb"); if(s) try{ s.scrollIntoView({block:"nearest",behavior:opt.calm?"auto":"smooth"}); var q=s.querySelector("[data-mq]"); if(q) q.focus({preventScroll:true}); }catch(er){} } });
      smRx(V); };
    function smRxSay(id){ var N=AtomI18N.N, X=RX_NUM; return ({
      n:TT("Beta decay. A free neutron lasts {t} seconds on average, then becomes a proton, an electron, and an antineutrino. Every book balances: the electron's lepton number is cancelled by the antineutrino's.",{t:N(X.n,1)}),
      mu:TT("A muon lasts {t} millionths of a second on average and becomes an electron and two neutrinos. Its muon number leaves with the muon neutrino, and the electron's lepton number is cancelled by the electron antineutrino.",{t:N(X.mu,5)}),
      pi:TT("A positive pion lasts {t} billionths of a second on average, and {p} percent of the time it becomes a muon and a muon neutrino.",{t:N(X.pi,3),p:N(X.piBr,4)}),
      pi0:TT("A neutral pion is its own antiparticle. It lasts {t} seconds on average and {p} percent of the time becomes two photons.",{t:N(X.pi0,2)+" × 10⁻¹⁷",p:N(X.pi0Br,3)}),
      pet:TT("Positron emission, the first half of a PET scan. A free proton cannot do this: it is lighter than a neutron and a positron together. Inside some nuclei it can, when the nucleus left behind is lighter. Fluorine-18, used in PET scans, does it with a half-life of {t} minutes and becomes oxygen-18.",{t:N(X.f18,2)}),
      ann:TT("The second half of a PET scan. The positron meets an electron and both vanish. Nearly at rest, each brings {m} MeV of mass, so they leave as two photons of {k} keV each, flying apart in opposite directions. The scanner finds the fluorine-18 by catching both.",{m:N(smP("e").mev,8),k:N(annihilationKeV(),0)}),
      pdec:TT("A proton turning into a positron and a photon keeps the charge and has mass to spare, yet it would destroy a baryon and make a lepton from nothing. No proton has ever been seen to decay. Super-Kamiokande watched a huge tank of water in Japan from 1996 to 2018 for the decay most often predicted, into a positron and a neutral pion, and saw none: if it happens, it takes longer than {t} years on average.",{t:N(X.pLim,1)+" × 10³⁴"}),
      nbad:TT("A neutron turning into just a proton and an electron keeps the charge and the baryon number, but it makes an electron's lepton number from nothing, and one fermion cannot become two. The missing piece is the antineutrino; the energy it carries off unseen is how it was first inferred.")})[id]; }
    function smRx(V){ var c=RX.filter(function(x){ return x.id===SM.rx; })[0]||RX[0], r=rxCheck(c), yes="<span data-ok=\"1\">✓ "+TT("yes",{})+"</span>", no="<span data-ok=\"0\">✗ "+TT("no",{})+"</span>";
      var row=function(name,a,b,ok){ return "<tr><th scope=\"row\">"+name+"</th><td dir=\"ltr\">"+a+"</td><td dir=\"ltr\">"+b+"</td><td>"+(ok?yes:no)+"</td></tr>"; };
      var q=function(x){ return sgn(Math.round(x/3)); };
      V.querySelector(".lb-rxt tbody").innerHTML=row(TT("Electric charge"),q(r.q[0]),q(r.q[1]),r.ok.q)+row(TT("Baryon number"),sgn(r.B[0]),sgn(r.B[1]),r.ok.B)+
        row(TT("Electron number"),sgn(r.L[0][0]),sgn(r.L[0][1]),r.ok.L[0])+row(TT("Muon number"),sgn(r.L[1][0]),sgn(r.L[1][1]),r.ok.L[1])+row(TT("Tau number"),sgn(r.L[2][0]),sgn(r.L[2][1]),r.ok.L[2])+
        row(TT("Fermions (spin)"),String(r.f[0]),String(r.f[1]),r.ok.f)+row(TT("Mass, lighter after"),n1(r.m[0]),n1(r.m[1]),r.ok.m);
      [].forEach.call(V.querySelectorAll("[data-rx]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-rx")===c.id?"true":"false"); });
      var v=V.querySelector(".lb-rxv"); v.setAttribute("data-v",r.verdict);
      v.textContent=r.verdict==="yes"?TT("Allowed: every rule is kept, and this is seen in nature."):(r.verdict==="no"?TT("Forbidden: a rule is broken, and this has never been seen."):TT("Every rule is kept but the mass: a free proton cannot do this, but inside some nuclei it can."));
      V.querySelector(".lb-rxsay").textContent=smRxSay(c.id);
      /* on a narrow phone, in a language with long words, the table can still scroll sideways: then a keyboard must reach it */
      var w=V.querySelector(".lb-rxwrap"); requestAnimationFrame(function(){ var over=w.scrollWidth>w.clientWidth+2;
        if(over){ w.tabIndex=0; w.setAttribute("role","region"); w.setAttribute("aria-label",TT("Can this happen?")); } else { w.removeAttribute("tabindex"); w.removeAttribute("role"); w.removeAttribute("aria-label"); } }); }

    /* ---- the meson builder beside the baryon builder (labs-sm.js draws the bag; smMode switches it) */
    function smMode(m){ var P=pane("particles"); SM.mode=m==="m"?"m":"b"; if(!P) return;
      [].forEach.call(P.querySelectorAll("[data-smhm]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-smhm")===SM.mode?"true":"false"); });
      [].forEach.call(P.querySelectorAll("[data-smslots]"),function(d){ d.hidden=d.getAttribute("data-smslots")!==SM.mode; });
      P.querySelector(".lb-smbh").textContent=SM.mode==="m"?TT("Build a particle from a quark and an antiquark"):TT("Build a particle from three quarks");
      P.querySelector(".lb-smbn").textContent=SM.mode==="m"?TT("A quark and an antiquark make a meson. Pick one of each and watch their charges add up."):TT("Quarks are never found alone. Three of them, one of each color, make a particle like the proton. Pick three quarks and watch their charges add up.");
      smHad(); }
    function smMesonSay(sym, m){ var M=m==null?"":AtomI18N.N(m,m===134.9768?4:(m===493.677?3:5)); return ({
      "π⁰":TT("That is the neutral pion (π⁰), {m} MeV: a quantum mix of up with anti-up and down with anti-down. It is its own antiparticle.",{m:M}),
      "π⁺":TT("That is the positive pion (π⁺), {m} MeV, the lightest meson with a charge.",{m:M}),
      "π⁻":TT("That is the negative pion (π⁻), {m} MeV, the antiparticle of the π⁺.",{m:M}),
      "K⁺":TT("That is the positive kaon (K⁺), {m} MeV: an up quark with a strange antiquark.",{m:M}),
      "K⁻":TT("That is the negative kaon (K⁻), {m} MeV, the antiparticle of the K⁺.",{m:M}),
      "K⁰":TT("That is a neutral kaon (K⁰): a down quark with a strange antiquark."),
      "K̄⁰":TT("That is the neutral antikaon (K̄⁰): a strange quark with a down antiquark.")})[sym]||TT("A strange quark and its own antiquark make heavier neutral mesons, such as the φ, which Atom does not list."); }

    BUILD.next=function(P){ NXA=upNext(P,{h:3,g:NXG,onGroup:function(g){ NXG=g; ev("next:"+g); addrSoon(); }}); };
    var NXA=null, NXG="all";

    /* ======================================================== motion in the labs that were already here
       Nuclides: one of the four natural decay series (main branch; half-lives from the IAEA Live
       Chart of Nuclides), stepped through in a close-up of the chart that follows the nucleus, with
       every half-life on one logarithmic axis beside it. The reader steps; Play steps for them and
       can be paused. Nothing moves in calm mode. (The photoelectron run lives in labs-spec.js.) */
    /* where a time sits on the bars' axis, 0.1 microseconds to 10^18 seconds, in percent */
    function chainX(sec){ return Math.max(1,Math.min(100,(Math.log10(sec)+7)*4)).toFixed(1)+"%"; }
    /* the step in words (said once, by the status line) and the close-up's description */
    function chainSay(){ var P=pane("nuclides"), C=NU.chain, p=P&&P.querySelector(".lb-nchain"); if(!p) return; if(!C){ p.textContent=""; return; }
      var S=CHAINS[C.i], s=S[C.k], end=S[S.length-1], v={iso:chainIso(s),a:chainCount(S,S.length,"a"),b:chainCount(S,S.length,"b"),start:isoName(S[0][0],S[0][1])};
      var t=s===end?TT("The chain ends at {iso}, which is stable. It took {a, plural, one {# alpha decay} other {# alpha decays}} and {b, plural, one {# beta decay} other {# beta decays}} to get here from {start}.",v)
        :TT("Step {k} of {n}: {iso}, half-life {hl}. It goes by {mode} to {next}.",{k:C.k+1,n:S.length-1,iso:v.iso,hl:chainHL(s),mode:modeWords(s[4]==="a"?"alpha":"beta-"),next:chainIso(S[C.k+1])});
      t=AtomI18N.bidi(t); if(p.textContent!==t) p.textContent=t;
      P.querySelector('[data-c="nucc"]').setAttribute("aria-label",TT("A close-up of the decay chain from {start} to {end}: neutrons across, protons up. Marked: {iso}. So far, {a, plural, one {# alpha decay} other {# alpha decays}} (each two squares down and two left) and {b, plural, one {# beta decay} other {# beta decays}} (each one square up and one left).",
        {start:v.start,end:chainIso(end),iso:v.iso,a:chainCount(S,C.k,"a"),b:chainCount(S,C.k,"b")})); }
    /* the buttons, the bars, and the words follow the chain; with no chain the close-up is put away */
    function chainUI(){ var P=pane("nuclides"), C=NU.chain, box=P&&P.querySelector(".lb-nchainbody"); if(!box) return; box.hidden=!C;
      [].forEach.call(P.querySelectorAll("[data-nc]"),function(b){ b.setAttribute("aria-pressed",C&&+b.getAttribute("data-nc")===C.i?"true":"false"); });
      /* the step is said once, by the chain's own line: the panel beside it follows in silence */
      P.querySelector(".lb-nsay").setAttribute("aria-live",C?"off":"polite"); chainSay(); if(!C) return;
      P.querySelector('[data-ncx="back"]').setAttribute("aria-disabled",C.k?"false":"true");
      P.querySelector('[data-ncx="next"]').setAttribute("aria-disabled",C.k<CHAINS[C.i].length-1?"false":"true");
      P.querySelector('[data-ncx="play"]').textContent=C.play?TT("Pause",{}):TT("Play",{});
      [].forEach.call(P.querySelectorAll(".lb-nhl li"),function(li,q){ if(q===C.k) li.setAttribute("aria-current","step"); else li.removeAttribute("aria-current"); }); }
    function chainGo(k){ var C=NU.chain, S=CHAINS[C.i]; k=Math.max(0,Math.min(S.length-1,k)); C.f=opt.calm?k:C.k; C.k=k; C.t0=0; NU.z=S[k][0]; NU.n=S[k][1]-S[k][0]; renderNuc(); chainUI(); }
    /* Play takes a step every few seconds, long enough to read one; it stops at the end, when another lab is opened, and when the page is hidden */
    function chainPause(){ var C=NU.chain; if(!C) return; clearTimeout(C.timer); C.play=false; chainUI(); }
    function chainTick(){ var C=NU.chain, last=C&&CHAINS[C.i].length-1; if(!C||!C.play) return; if(cur!=="nuclides"||D.hidden||C.k>=last) return chainPause();
      chainGo(C.k+1); if(C.k>=last) chainPause(); else C.timer=setTimeout(chainTick,3600); }
    function chainStop(){ if(!NU.chain) return; clearTimeout(NU.chain.timer); NU.chain=null; chainUI(); }
    function chainStart(i){ var P=pane("nuclides"), S=CHAINS[i], box=P.querySelector(".lb-nchainbox"); if(NU.chain) clearTimeout(NU.chain.timer);
      NU.chain={i:i,k:0,f:0,t0:0,play:false}; NU.follow=false; P.querySelector(".lb-nsay").setAttribute("aria-live","off");
      P.querySelector(".lb-nhl").innerHTML=S.map(function(s){ var m=s[4], sec=m?chainSec(s):0;
        return "<li>"+"<b class=\""+((m||""))+"\">"+((m?(m==="a"?"α":"β"):""))+"</b><span>"+(esc(cap(chainIso(s))))+"</span><span>"+(esc(m?chainHL(s):TT("Stable")))+"</span>"+((m?"<i class=\"lb-nht\" aria-hidden=\"true\"><i class=\""+(m)+((sec>1e18?" off":""))+"\" style=\"width:"+(chainX(sec))+"\"></i></i>":""))+"</li>"; }).join("");
      chainGo(0); ev("chain:"+i);
      /* the close-up opens under the button that asked for it: bring it into view, all of it where it fits */
      try{ box.scrollIntoView({block:box.offsetHeight<window.innerHeight-120?"nearest":"start",behavior:opt.calm?"auto":"smooth"}); }catch(e){} }
    /* on the chart itself: the whole path, alpha steps in one color and beta steps in another, brighter as far as the chain has come */
    function drawNucPath(g,G,T){ var C=NU.chain; if(!C) return; var S=CHAINS[C.i], cs=G.cs, pt=function(s){ return [G.x0+(s[1]-s[0]+0.5)*cs, G.y0-(s[0]+0.5)*cs]; };
      g.lineCap="round"; [5,2].forEach(function(lw){ for(var k=0;k<S.length-1;k++){ var a=pt(S[k]), b=pt(S[k+1]); g.lineWidth=lw; g.globalAlpha=lw>2||k<C.k?1:0.5;
        g.strokeStyle=lw>2?T.plate:(S[k][4]==="a"?col("build"):col("explore")); g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); } }); g.globalAlpha=1; g.lineCap="butt"; }
    /* the close-up: a window of the chart, cells big enough to read, that follows the nucleus down the chain. An alpha
       step is two squares down and two left, a beta step one up and one left. True while the last step is still being drawn. */
    function drawNucChain(now){ var C=NU.chain, c=host.querySelector('[data-c="nucc"]'); if(!C||!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), S=CHAINS[C.i], cs=w<420?44:48, gx=46, pw=w-gx, ph=h-40, R=cs*0.37, end=S[S.length-1], n, z;
      if(!C.t0) C.t0=now; var u=opt.calm?1:Math.max(0,Math.min(1,(now-C.t0)/600)), e=u*u*(3-2*u), A=S[C.f], B2=S[C.k], N=function(s){ return s[1]-s[0]; }, zl=end[0], zh=0;
      S.forEach(function(s){ zl=Math.min(zl,s[0]); zh=Math.max(zh,s[0]); });
      /* the window's left and bottom edges, in cells: centered on the nucleus, kept inside the chain's own box */
      var edge=function(c0,lo,hi,span){ return hi-lo<span?(lo+hi-span)/2:Math.max(lo,Math.min(hi-span,c0-span/2)); };
      var L=edge(N(A)+(N(B2)-N(A))*e+0.5,N(end)-1,N(S[0])+2,pw/cs), Bt=edge(A[0]+(B2[0]-A[0])*e+0.5,zl-1,zh+2,ph/cs);
      var X=function(q){ return gx+(q-L)*cs; }, Y=function(q){ return ph-(q-Bt+1)*cs; };
      g.clearRect(0,0,w,h); g.save(); g.beginPath(); g.rect(gx,0,pw,ph); g.clip();
      for(n=Math.max(0,Math.floor(L));n<=Math.min(NU.maxN,L+pw/cs);n++) for(z=Math.max(0,Math.floor(Bt));z<=Math.min(118,Bt+ph/cs);z++){ var k=NU.map[z][n]; if(!k) continue;
        g.globalAlpha=0.16; g.fillStyle=nuColor(k,T); g.fillRect(X(n)+1,Y(z)+1,cs-2,cs-2); }
      /* every step as an arrow: faint ahead, full behind, and the one being taken grows */
      S.forEach(function(s,q){ if(s===end) return; var t=S[q+1], x0=X(N(s))+cs/2, y0=Y(s[0])+cs/2, dx=(N(t)-N(s))*cs, dy=(s[0]-t[0])*cs, d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d, len=d-2*R-13;
        [[0.3,1],[1,q>=C.k?0:(q===C.f?e:1)]].forEach(function(p){ if(!p[1]) return; var xe=x0+ux*(R+3+len*p[1]), ye=y0+uy*(R+3+len*p[1]);
          g.globalAlpha=p[0]; g.strokeStyle=g.fillStyle=s[4]==="a"?col("build"):col("explore"); g.lineWidth=3; g.beginPath(); g.moveTo(x0+ux*(R+3),y0+uy*(R+3)); g.lineTo(xe,ye); g.stroke();
          g.beginPath(); g.moveTo(xe+ux*7,ye+uy*7); g.lineTo(xe-uy*5,ye+ux*5); g.lineTo(xe+uy*5,ye-ux*5); g.fill(); }); });
      g.globalAlpha=1; g.textAlign="center";
      S.forEach(function(s,q){ var x=X(N(s))+cs/2, y=Y(s[0])+cs/2, on=q===C.k;
        g.fillStyle=on?T.ink:T.plate; g.beginPath(); g.arc(x,y,R,0,6.2832); g.fill(); g.strokeStyle=q>C.k?T.ink3:T.ink; g.lineWidth=s===end?3:1.5; g.stroke();
        g.fillStyle=on?T.plate:(q>C.k?T.ink2:T.ink); g.font="600 13px Archivo, sans-serif"; g.fillText(el(s[0])[1],x,y-2); g.font="500 12px Archivo, sans-serif"; g.fillText(s[1]+(s[5]||""),x,y+10); });
      g.restore(); g.fillStyle=T.ink2; g.font="500 12px Archivo, sans-serif"; g.textAlign="center";
      for(n=Math.ceil(L);n<=L+pw/cs-1;n++) g.fillText(n,X(n)+cs/2,ph+15);
      g.fillText(TT("Neutrons →"),gx+pw/2,h-6); g.save(); g.translate(13,ph/2); g.rotate(-Math.PI/2); g.fillText(TT("Protons →"),0,0); g.restore();
      g.textAlign="right"; for(z=Math.ceil(Bt);z<=Bt+ph/cs-1;z++) g.fillText(z,gx-8,Y(z)+cs/2+4);
      return u<1; }
    /* for a link or a lesson: open a chain by its number. For the self-test, which runs outside any one mounted lab: the table and its clock */
    api.chain=function(i){ show("nuclides"); if(CHAINS[i]) chainStart(i); };
    function nucChainUI(P){ var Y=halfLifeSeconds("1 y"), tk=[[1e-6,TT("{n, plural, one {# microsecond} other {# microseconds}}",{n:1})],[1,amount(1,"s")],[Y,amount(1,"y")],[1e9*Y,TT("1 billion years")]];
      P.insertAdjacentHTML("beforeend","<div class=\"lb-nchainbox\">"+"<div class=\"lb-row\">"+"<h3 class=\"lb-h\">"+(TT("Follow a decay chain"))+"</h3>"+"<div class=\"lb-chips\">"+(CHAINS.map(function(S,i){ return "<button type=\"button\" data-nc=\""+(i)+"\" aria-pressed=\"false\">"+(esc(AtomI18N.cap(isoName(S[0][0],S[0][1]))))+"</button>"; }).join(""))+"</div>"+"</div>"+"<div class=\"lb-nchainbody\" hidden>"+"<div>"+"<div class=\"lb-stagewrap nucc\">"+"<canvas class=\"lb-cv\" data-c=\"nucc\" role=\"img\">"+"</canvas>"+"</div>"+"<div class=\"lb-row lb-nctl\">"+"<button type=\"button\" class=\"lb-btn\" data-ncx=\"back\">"+(TT("Previous step"))+"</button>"+"<button type=\"button\" class=\"lb-btn go\" data-ncx=\"next\">"+(TT("Next step"))+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-ncx=\"play\">"+"</button>"+"</div>"+"<p class=\"lb-say lb-nchain\" role=\"status\">"+"</p>"+"<p class=\"lb-note lb-nckeys\">"+"<span><i class=\"lb-nckey\" aria-hidden=\"true\"></i>"+(TT("Alpha decay: two protons and two neutrons leave, a step two squares down and two to the left."))+"</span><span><i class=\"lb-nckey b\" aria-hidden=\"true\"></i>"+(TT("Beta decay: a neutron becomes a proton, a step one square up and one to the left."))+"</span>"+"</p>"+"</div>"+"<div class=\"lb-side\">"+"<h3 class=\"lb-h\">"+(TT("Half-lives along the chain"))+"</h3>"+"<ol class=\"lb-nhl\" style=\""+(tk.map(function(t,i){ return "--t"+i+":"+chainX(t[0]); }).join(";"))+"\">"+"</ol>"+"<p class=\"lb-nhax\" aria-hidden=\"true\">"+(tk.map(function(t){ return "<span style=\"left:"+chainX(t[0])+"\">"+t[1]+"</span>"; }).join(""))+"</p>"+"<p class=\"lb-note\">"+(TT("The scale is logarithmic: each equal step to the right multiplies the time by the same amount, so microseconds and billions of years fit on one line. In old rock, every nucleus in the chain is made as fast as it decays. That is why a long-lived parent keeps a steady supply of its short-lived daughters, each in an amount in proportion to its half-life."))+"</p>"+"</div>"+"</div>"+"</div>");
      P.addEventListener("click",function(e){ var b=e.target.closest("[data-nc]"), x=e.target.closest("[data-ncx]"), C=NU.chain; if(b) return chainStart(+b.getAttribute("data-nc"));
        if(!x||!C||x.getAttribute("aria-disabled")==="true") return; var k=x.getAttribute("data-ncx");
        if(k!=="play"){ chainPause(); chainGo(C.k+(k==="next"?1:-1)); }
        else if(C.play) chainPause();
        /* Play from the end starts over, and leaves time to read the first step */
        else { var re=C.k===CHAINS[C.i].length-1; if(re) chainGo(0); C.play=true; chainUI(); C.timer=setTimeout(chainTick,re?3600:300); } }); }

    /* ======================================================== The math */
    /* Ten steps through the atom you pick, from the outside in, each with the
       classical picture or the quantum one, the equations, the numbers for
       that element worked through, a picture that moves, and a question to
       try. Every number is computed here from Atom's own data (Slater's rules,
       the measured ionization energies, the liquid-drop model the rest of the
       app uses); the constants are CODATA 2022, the same set the rest of Atom uses. Equations are MathML, so they
       read as math, scale with the text, and can be spoken. */
    var MA={z:0, follow:true, ch:0, r:0, nu:3, nl:2, waves:3, on:2, ol:1, om:0, mix:false, sub:"", zr:0, nn:-1, qr:1.0, nucleon:"p", play:true, t0:0};
    function mz(){ return MA.z||Z||1; }
    function rAtom(z){ var r=radOf(z); if(r) return r; var n=outerN(z), ns=NSTAR[n]||n; return Math.round(MK.a0*ns*ns/zeffOf(z)); }
    /* ---- the ten steps */
    var MCH=[
      {id:"pull", kind:TT("Classical"), short:TT("The pull")},
      {id:"orbit", kind:TT("Classical"), short:TT("An orbit")},
      {id:"collapse", kind:TT("Classical"), short:TT("The crisis")},
      {id:"bohr", kind:TT("Quantum"), short:TT("Bohr's rule")},
      {id:"waves", kind:TT("Quantum"), short:TT("Matter waves")},
      {id:"cloud", kind:TT("Quantum"), short:TT("Schrödinger")},
      {id:"many", kind:TT("Quantum"), short:TT("Many electrons")},
      {id:"rel", kind:TT("Relativity"), short:TT("Relativity")},
      {id:"nucleus", kind:TT("Nuclear"), short:TT("The nucleus")},
      {id:"quarks", kind:TT("Particle"), short:TT("Quarks")}
    ];
    function mathNums(){
      var z=mz(), o={z:z};
      var zf=zeffOf(z), r=MA.r||rAtom(z), rm=r*1e-12;
      o.zf=zf; o.r=r; o.F=MK.kC*zf*MK.e*MK.e/(rm*rm); o.U=-MK.ke2*zf/(r/1000);
      o.Fg=MK.G*MK.me*(nucMass(z)/MK.mp*MK.mpkg)/(rm*rm);   /* gravity from the whole nucleus: mass is never shielded */
      o.v=Math.sqrt(MK.kC*zf*MK.e*MK.e/(MK.me*rm)); o.T=2*Math.PI*rm/o.v; o.Eo=o.U/2;
      var ie=IE1[z-1]; o.ie=ie; o.rmatch=ie?MK.ke2*zf/(2*ie)*1000:null;
      o.tc=Math.pow(rm,3)/(4*zf*MK.re*MK.re*MK.c);
      o.acc=MK.kC*zf*MK.e*MK.e/(MK.me*rm*rm); o.P=2/3*MK.kC*MK.e*MK.e*o.acc*o.acc/Math.pow(MK.c,3);
      var nu=MA.nu, nl=MA.nl; o.rn=function(n){ return n*n*MK.a0/z; }; o.En=function(n){ return bohrE(z,n); };
      o.line=bohrLine(z,nu,nl); o.v1c=z*MK.alpha;
      o.lam=function(n){ return 2*Math.PI*o.rn(n)/n; };
      o.sub=MA.sub||((function(b){ return b[0]+","+b[1]; })(outerSub(z)));
      var sp=o.sub.split(","); o.sn=+sp[0]; o.sl=+sp[1]; o.sl_=slaterParts(z,o.sn,o.sl);
      o.nstar=NSTAR[o.sn]||o.sn; o.ieEst=MK.Ry*Math.pow(o.sl_.Zeff/o.nstar,2);
      var zr=MA.zr||z; o.zr=zr; o.za=zr*MK.alpha; o.gam=o.za<1?1/Math.sqrt(1-o.za*o.za):Infinity;
      o.eB=-MK.Ry*zr*zr; o.eD=o.za<1?MK.mec2*1e6*(Math.sqrt(1-o.za*o.za)-1):null;
      var N=MA.nn>=0?MA.nn:commonA(z)-z, A=z+N; o.N=N; o.A=A; o.R=MK.r0*Math.pow(A,1/3);
      o.vol=SEMF.aV*A; o.surf=-SEMF.aS*Math.pow(A,2/3); o.coul=-SEMF.aC*z*(z-1)/Math.pow(A,1/3); o.asym=-SEMF.aA*(A-2*z)*(A-2*z)/A;
      o.pair=(z%2===0&&N%2===0)?SEMF.aP/Math.sqrt(A):((z%2===1&&N%2===1)?-SEMF.aP/Math.sqrt(A):0);
      /* the formula's answer, the measured one where Atom has it (AME2020), and
         the one the later numbers use: measured first, then the formula, and
         nothing for a lone proton or a nucleus the formula says flies apart */
      var bm=(typeof BA_MEAS!=="undefined"&&BA_MEAS[z+"-"+A]!=null)?BA_MEAS[z+"-"+A]*A:null;
      o.Bf=bindingSEMF(z,A); o.Bm=A===1?0:bm; o.Bsrc=A===1?"none":(bm!=null?"measured":"formula");
      o.B=o.Bm!=null?o.Bm:Math.max(0,o.Bf); o.BA=o.B/A; o.dm=o.B/MK.u; o.M=z*MK.mp+N*MK.mn-o.B;
      o.barrier=MK.ke2*z/(o.R+MK.rp); o.ratio=rAtom(z)*1000/o.R;
      o.ups=2*z+N; o.downs=z+2*N; o.qm=o.ups*MK.mu+o.downs*MK.md; o.qfrac=o.qm/o.M;
      o.lamY=MK.hbarc/MK.mpi; o.Vc=MK.ke2/MA.qr;
      return o;
    }
    function nf(x,d){ return fmt(x,d); }
    function sciT(x,d){ return sci(x,d||3); }
    /* what each step says, shows and asks; returns {title,q,idea,eqs:[[mathml,plugged]],facts:[[dt,dd]],check:{q,a,tol,unit,why},limit,alt} */
    function mathText(id,o){
      var z=o.z, E=lc(z), Ecap=nm(z);
      if(id==="pull"){
        var F2=o.F/4;
        return {title:TT("How hard the nucleus pulls on {E}'s outer electron",{E:E,z:z}), q:TT("If the electron were a tiny charged ball and nothing else, how strong is the pull?"),
          idea:TT("{z} Then it is Coulomb's law, the same law that makes a balloon stick to a wall.",{z:(z===1?TT("Hydrogen's nucleus is one proton, and its one electron feels all of its charge; there is nothing in between."):
                z===2?TT("Helium's nucleus carries 2 positive charges, and each electron feels a little less than both: the other electron spends part of its time between it and the nucleus. Slater's rules estimate what is left, the effective charge."):
                TT("{cap}'s nucleus carries {z} positive charges, but its outer electron doesn't feel all of them: the electrons in the inner shells sit between and cancel part of it. Slater's rules estimate what is left, the effective charge.",{cap:cap(E),z:z}))}),
          eqs:[[MM(mi("F")+eq_+mfrac(mi("k")+mo("⁢")+msub(mi("q"),mn_(1))+mo("⁢")+msub(mi("q"),mn_(2)),msup(mi("r"),mn_(2)))),TT("Coulomb's law: the pull grows with both charges and falls with the square of the distance.")],
            [MM(Zeff_+eq_+mi("Z")+mo("−")+mi("S")+eq_+mn_(z)+mo("−")+mn_(nf(z-o.zf,2))+eq_+mn_(nf(o.zf,2))),TT("The charge the outer electron feels, after the inner electrons shield S of it.")],
            [MM(mi("F")+eq_+mfrac(mi("k")+mo("⁢")+Zeff_+mo("⁢")+msup(mi("e"),mn_(2)),msup(mi("r"),mn_(2)))),TT("= (8.988 × 10⁹ N·m²/C²) × {nf} × (1.602 × 10⁻¹⁹ C)² ÷ ({sciT} m)² = {nf2} nanonewtons",{nf:nf(o.zf,2),sciT:sciT(o.r*1e-12,3),nf2:nf(o.F*1e9,2)})],
            [MM(mi("U")+eq_+mo("−")+mfrac(mi("k")+mo("⁢")+Zeff_+mo("⁢")+msup(mi("e"),mn_(2)),mi("r"))),TT("= −1.440 eV·nm × {nf} ÷ {nf2} nm = {nf3} eV, the energy it would take to pull it free if this picture were right",{nf:nf(o.zf,2),nf2:nf(o.r/1000,4),nf3:nf(o.U,2)})]],
          facts:[[TT("Effective charge"),nf(o.zf,2)],[TT("Distance"),nf(o.r,0)+" pm"],[TT("Pull"),nf(o.F*1e9,2)+" nN"],[TT("Electric against the whole nucleus's gravity"),TT("{sciT} times stronger",{sciT:sciT(o.F/o.Fg,2)})]],
          check:{q:TT("Move the electron to twice this distance. What is the pull now, in nanonewtons?"), a:F2*1e9, tol:0.03, unit:"nN",
            why:TT("Double the distance and the pull falls to a quarter, because of the r² below the line: {nf} ÷ 4 = {nf2} nN.",{nf:nf(o.F*1e9,2),nf2:nf(F2*1e9,2)})},
          limit:radOf(z)?TT("An electron is not a tiny ball sitting at one distance; the cloud spreads over a range. This step uses {E}'s measured atomic radius as the distance.",{E:E,z:z}):
            TT("An electron is not a tiny ball sitting at one distance; the cloud spreads over a range. This step uses {E}'s atomic radius estimated from Slater's rules (none has been measured) as the distance.",{E:E,z:z}),
          alt:TT("The nucleus of {E} with the outer electron {nf} picometers away and an arrow for the pull.",{E:E,nf:nf(o.r,0),z:z})};
      }
      if(id==="orbit"){
        var v4=o.v/2;
        return {title:TT("If the electron orbited like a planet"), q:TT("What speed would keep it in a circle, the way gravity keeps the Moon?"),
          idea:TT("Set the electric pull equal to what a circle needs, m v²/r, just as you would for a satellite. The answer is fast: thousands of kilometers a second, going around a few thousand trillion times a second."),
          eqs:[[MM(mfrac(mi("m")+mo("⁢")+msup(mi("v"),mn_(2)),mi("r"))+eq_+mfrac(mi("k")+mo("⁢")+Zeff_+mo("⁢")+msup(mi("e"),mn_(2)),msup(mi("r"),mn_(2)))),TT("The pull supplies exactly the force a circle needs.")],
            [MM(mi("v")+eq_+msqrt(mfrac(mi("k")+mo("⁢")+Zeff_+mo("⁢")+msup(mi("e"),mn_(2)),mi("m")+mo("⁢")+mi("r")))),TT("= {nf} km/s, which is {nf2} percent of the speed of light",{nf:nf(o.v/1000,0),nf2:nf(o.v/MK.c*100,2)})],
            [MM(mi("T")+eq_+mfrac(mn_(2)+pi_+mo("⁢")+mi("r"),mi("v"))),TT("= {sciT} s for one lap, or {sciT2} laps a second",{sciT:sciT(o.T,3),sciT2:sciT(1/o.T,3)})],
            [MM(mi("E")+eq_+mfrac(mi("U"),mn_(2))+eq_+mo("−")+mfrac(mi("k")+mo("⁢")+Zeff_+mo("⁢")+msup(mi("e"),mn_(2)),mn_(2)+mi("r"))),"= "+nf(o.Eo,2)+" eV. "+(o.ie?TT("The measured energy to remove the electron is {nf} eV; a classical orbit would match it at r = {nf2} pm.",{nf:nf(o.ie,2),nf2:nf(o.rmatch,0)}):"")]],
          facts:[[TT("Speed"),nf(o.v/1000,0)+" km/s"],[TT("Laps a second"),sciT(1/o.T,3)],[TT("Orbit energy"),nf(o.Eo,2)+" eV"],[TT("Measured energy to remove it"),o.ie?nf(o.ie,2)+" eV":TT("not measured")]],
          check:{q:TT("Put the orbit four times farther out. What speed keeps it circling, in km/s?"), a:v4/1000, tol:0.03, unit:"km/s",
            why:TT("v goes as 1/√r, so four times the distance halves the speed: {nf} ÷ 2 = {nf2} km/s.",{nf:nf(o.v/1000,0),nf2:nf(v4/1000,0)})},
          limit:TT("Nothing in this picture says which orbits are allowed, so it can't explain why every {E} atom is the same size. The next step shows it is worse than that.",{E:E,z:z}),
          alt:TT("An electron circling {E}'s nucleus, slowed down about ten thousand trillion times so you can see it.",{E:E,z:z})};
      }
      if(id==="collapse"){
        return {title:TT("Why the planet picture can't be right"), q:TT("A charge moving in a circle is accelerating, and accelerating charges give off light. How long would the orbit last?"),
          idea:TT("Every radio antenna works because accelerated charges radiate. An orbiting electron would radiate too, lose energy, and spiral into the nucleus. Work out how fast, and atoms would not last the blink of an eye. They last billions of years, so something in classical physics has to give."),
          eqs:[[MM(mi("P")+eq_+mfrac(mn_(2)+mo("⁢")+mi("k")+mo("⁢")+msup(mi("e"),mn_(2))+mo("⁢")+msup(mi("a"),mn_(2)),mn_(3)+mo("⁢")+msup(mi("c"),mn_(3)))),TT("Larmor's formula: the power an accelerated charge radiates. At the start that is {sciT} watts, from one electron.",{sciT:sciT(o.P,3)})],
            [MM(mfrac(mi("dE"),mi("dt"))+eq_+mo("−")+mi("P")+mo("⇒")+mfrac(mi("dr"),mi("dt"))+eq_+mo("−")+mfrac(mn_(4)+mo("⁢")+Zeff_+mo("⁢")+msubsup(mi("r"),mi("e"),mn_(2))+mo("⁢")+mi("c"),mn_(3)+mo("⁢")+msup(mi("r"),mn_(2)))),TT("Losing energy means falling inward, faster and faster (rₑ is the classical electron radius, 2.818 × 10⁻¹⁵ m).")],
            [MM(mi("t")+eq_+mfrac(msubsup(mi("r"),mn_(0),mn_(3)),mn_(4)+mo("⁢")+Zeff_+mo("⁢")+msubsup(mi("r"),mi("e"),mn_(2))+mo("⁢")+mi("c"))),"= ("+sciT(o.r*1e-12,3)+" m)³ ÷ (4 × "+nf(o.zf,2)+" × (2.818 × 10⁻¹⁵ m)² × 2.998 × 10⁸ m/s) = "+timeWords(o.tc)]],
          facts:[[TT("Starting distance"),nf(o.r,0)+" pm"],[TT("Time to fall in"),timeWords(o.tc)],[TT("Light given off at the start"),sciT(o.P,3)+" W"],[TT("How long real atoms last"),TT("billions of years")]],
          check:{q:TT("Start the orbit at twice the distance. How long would the fall take, in picoseconds?"), a:o.tc*8*1e12, tol:0.03, unit:"ps",
            why:TT("The time goes as r³, so twice the distance takes 2³ = 8 times as long: {timeWords} × 8 = {timeWords2}.",{timeWords:timeWords(o.tc),timeWords2:timeWords(o.tc*8)})},
          limit:TT("This is the crisis physicists faced around 1911, after Rutherford found the nucleus. Classical physics predicts collapse; real atoms are stable. The rest of this tab is how that was fixed."),
          alt:TT("The electron spiraling into {E}'s nucleus as it radiates, the whole fall stretched to a few seconds.",{E:E,z:z})};
      }
      if(id==="bohr"){
        var nu2=MA.nu<8?MA.nu+1:MA.nu, nl2=MA.nu<8?MA.nl:Math.max(1,MA.nl-1), L2=bohrLine(z,nu2,nl2);
        if(nu2===MA.nu&&nl2===MA.nl){ nl2=MA.nl===1?2:1; if(nl2>=nu2) nl2=nu2-1; L2=bohrLine(z,nu2,nl2); }
        return {title:TT("Bohr's rule: only some orbits are allowed"), q:TT("What if the electron's angular momentum can only come in whole steps of ℏ?"),
          idea:TT("In 1913 Niels Bohr simply declared it: the orbit's angular momentum must be a whole number times ℏ, and an electron in an allowed orbit does not radiate. Light comes out only when it jumps down from one orbit to another. The rule is exact for one electron, so this step uses {ionWords}.",{ionWords:ionWords(z)}),
          eqs:[[MM(mi("m")+mo("⁢")+mi("v")+mo("⁢")+mi("r")+eq_+mi("n")+mo("⁢")+hbar_+mo(",")+mspace()+mi("n")+eq_+mn_(1)+mo(",")+mn_(2)+mo(",")+mn_(3)+mo("…")),TT("The one new rule. Combine it with the circular orbit from step 2.")],
            [MM(msub(mi("r"),mi("n"))+eq_+mfrac(msup(mi("n"),mn_(2))+mo("⁢")+msub(mi("a"),mn_(0)),mi("Z"))),TT("r₁ = {nf} pm; r{subNum} = {nf2} pm (a₀ = 52.918 pm, the Bohr radius)",{nf:nf(o.rn(1),3),subNum:subNum(MA.nu),nf2:nf(o.rn(MA.nu),2)})],
            [MM(msub(mi("E"),mi("n"))+eq_+mo("−")+mfrac(mn_("13.606 eV")+mo("⁢")+msup(mi("Z"),mn_(2)),msup(mi("n"),mn_(2)))),TT("E₁ = {nf} eV; E{subNum} = {nf2} eV; E{subNum2} = {nf3} eV (with the small correction for the nucleus recoiling)",{nf:nf(o.En(1),z>9?0:2),subNum:subNum(MA.nu),nf2:nf(o.En(MA.nu),2),subNum2:subNum(MA.nl),nf3:nf(o.En(MA.nl),2)})],
            [MM(mi("λ")+eq_+mfrac(mi("h")+mo("⁢")+mi("c"),msub(mi("E"),mi(TT("upper",{})))+mo("−")+msub(mi("E"),mi(TT("lower",{}))))),TT("= 1239.84 eV·nm ÷ {nf} eV = {nf2} nm, {lightWord}",{nf:nf(o.line.E,3),nf2:nf(o.line.w,o.line.w<10?4:2),lightWord:lightWord(o.line.w)})]],
          facts:[[TT("Atom"),cap(ionName(z))],[TT("Innermost orbit"),nf(o.rn(1),3)+" pm"],[TT("Jump {nu} → {nl}",{nu:MA.nu,nl:MA.nl}),nf(o.line.w,o.line.w<10?4:2)+" nm"],[TT("Speed in orbit 1"),TT("{nf}% of light",{nf:nf(o.v1c*100,2)})]],
          check:{q:TT("What wavelength comes out when the electron falls from {nu2} to {nl2}, in nanometers?",{nu2:nu2,nl2:nl2}), a:L2.w, tol:0.01, unit:"nm",
            why:TT("ΔE = 13.606 eV × {z}² × (1/{nl2}² − 1/{nu2}²) × {nf} = {nf2} eV, and λ = 1239.84 ÷ that = {nf3} nm.",{z:z,nl2:nl2,nu2:nu2,nf:nf(redF(z),6),nf2:nf(L2.E,3),nf3:nf(L2.w,L2.w<10?4:2)})},
          limit:TT("Bohr's rule gets one-electron atoms right and fails for everything else, and it can't say why the rule holds. Step 5 gives the reason; step 7 deals with many electrons."),
          alt:TT("The allowed orbits of {ionName}, with the electron jumping from orbit {nu} to orbit {nl} and giving off light.",{ionName:ionName(z),nu:MA.nu,nl:MA.nl})};
      }
      if(id==="waves"){
        var l2=o.lam(2), n_=Math.round(MA.waves), frac=Math.abs(MA.waves-n_);
        return {title:TT("The electron as a wave"), q:TT("Why would only whole steps of ℏ be allowed?"),
          idea:TT("Louis de Broglie's answer, in 1924: an electron is also a wave, with wavelength λ = h/p. A wave running around a loop only survives if it meets itself in step, so a whole number of wavelengths must fit around the orbit. That is Bohr's rule, explained. Slide the number of waves and watch what happens when it isn't whole."),
          eqs:[[MM(mi("λ")+eq_+mfrac(mi("h"),mi("p"))+eq_+mfrac(mi("h"),mi("m")+mo("⁢")+mi("v"))),TT("de Broglie's relation: every particle has a wavelength.")],
            [MM(mn_(2)+pi_+mo("⁢")+mi("r")+eq_+mi("n")+mo("⁢")+mi("λ")+mo("⇔")+mi("m")+mo("⁢")+mi("v")+mo("⁢")+mi("r")+eq_+mi("n")+mo("⁢")+hbar_),TT("Fitting n waves around the loop is the same statement as Bohr's rule.")],
            [MM(msub(mi("λ"),mi("n"))+eq_+mfrac(mn_(2)+pi_+mo("⁢")+msub(mi("r"),mi("n")),mi("n"))),TT("For {ionName}: λ₁ = {nf} pm, λ{subNum} = {nf2} pm",{ionName:ionName(z),nf:nf(o.lam(1),2),subNum:subNum(n_),nf2:nf(o.lam(n_),2)})]],
          facts:[[TT("Waves around the loop"),nf(MA.waves,2)],[TT("Closes on itself?"),frac<0.02?TT("Yes: it reinforces"):TT("No: it cancels itself")],[TT("Wavelength in orbit 1"),nf(o.lam(1),2)+" pm"],[TT("Electron's momentum"),sciT(MK.h/(o.lam(1)*1e-12),3)+" kg·m/s"]],
          check:{q:TT("What is the electron's wavelength in orbit 2 of {ionName}, in picometers?",{ionName:ionName(z)}), a:l2, tol:0.02, unit:"pm",
            why:TT("λ₂ = 2π r₂ / 2 = π × {nf} pm = {nf2} pm.",{nf:nf(o.rn(2),3),nf2:nf(l2,2)})},
          limit:TT("A wave on a circle is still a picture. The full wave equation, next, gives clouds rather than rings."),
          alt:frac<0.02?TT("{nf} wavelengths around an orbit; the wave meets itself in step.",{nf:nf(MA.waves,2)}):TT("{nf} wavelengths around an orbit; the ends don't meet, so the wave cancels itself.",{nf:nf(MA.waves,2)})};
      }
      if(id==="cloud"){
        var n=MA.on, l=MA.ol, m=MA.om, rm=MK.a0/(2*z)*(3*n*n-l*(l+1)), nodes=n-l-1, Eb=bohrE(z,n), pb=mixPartner(n,l,m), L=bohrLine(z,Math.max(n,pb[0]),Math.min(n,pb[0])), pair=AtomI18N.list([orbName(n,l,m),orbName(pb[0],pb[1],pb[2])]);
        return {title:TT("Schrödinger's equation: the electron as a cloud"), q:TT("What shape does the electron's wave take in three dimensions?"),
          idea:TT("Erwin Schrödinger wrote the equation the wave obeys, in 1926. Its solutions for {v} are the orbitals: clouds whose brightness is the chance of finding the electron there. Two colors mark where the wave is positive and negative. A single orbital is still: the cloud doesn't move. Turn on the mix and the electron is in two orbitals at once, so the cloud sloshes back and forth; that sloshing charge is what gives off light.",{v:(((ionWords(z))))}),
          eqs:[[MM(mo("−")+mfrac(msup(hbar_,mn_(2)),mn_(2)+mi("m"))+msup(mo("∇"),mn_(2))+mi("ψ")+mo("−")+mfrac(mi("k")+mo("⁢")+mi("Z")+mo("⁢")+msup(mi("e"),mn_(2)),mi("r"))+mi("ψ")+eq_+mi("E")+mo("⁢")+mi("ψ")),TT("Kinetic energy plus the nucleus's pull, acting on the wave ψ, gives back the energy times ψ.")],
            [MM(mi("ψ")+eq_+msub(mi("R"),mrow(mi("n"),mi("l")))+mo("(")+mi("r")+mo(")")+mo("⁢")+msub(mi("Y"),mrow(mi("l"),mi("m")))+mo("(")+mi("θ")+mo(",")+mi("φ")+mo(")")),TT("The solutions split into a part that depends on distance and a part that depends on direction. n = {n}, l = {l}, m = {m}: the {orbName} orbital.",{n:n,l:l,m:m,orbName:orbName(n,l,m)})],
            [MM(mo("⟨")+mi("r")+mo("⟩")+eq_+mfrac(msub(mi("a"),mn_(0)),mn_(2)+mi("Z"))+mo("[")+mn_(3)+msup(mi("n"),mn_(2))+mo("−")+mi("l")+mo("(")+mi("l")+mo("+")+mn_(1)+mo(")")+mo("]")),TT("= {nf} pm on average. It has {nodes, plural, =0 {no spherical nodes} one {# spherical node} other {# spherical nodes}} (n − l − 1) and {l, plural, =0 {no flat or conical ones} one {# flat or conical one} other {# flat or conical ones}} (l).",{nf:nf(rm,rm<10?3:2),nodes:nodes,l:l})],
            [MM(mi("f")+eq_+mfrac(msub(mi("E"),mi(TT("upper",{})))+mo("−")+msub(mi("E"),mi(TT("lower",{}))),mi("h"))),TT("Mixing {pair} (one shell apart, one step of l apart), the cloud sloshes {sciT} times a second, exactly the frequency of the light this jump gives off: {nf} nm, {lightWord}.",{pair:pair,sciT:sciT(L.E/4.135667696e-15,3),nf:nf(L.w,L.w<10?4:2),lightWord:lightWord(L.w)})]],
          facts:[[TT("Orbital"),orbName(n,l,m)],[TT("Energy"),nf(Eb,z>9?1:3)+" eV"],[TT("Average distance"),nf(rm,rm<10?3:2)+" pm"],[TT("Nodes"),TT("{nodes} ({nodes2} spherical, {l} angular)",{nodes:(nodes+l),nodes2:nodes,l:l})]],
          check:{q:TT("How many spherical nodes does a {n}{OLET} orbital have?",{n:(n+1),OLET:OLET[Math.min(l,n)]}), a:(n+1)-Math.min(l,n)-1, tol:0, unit:"",
            why:TT("Spherical (radial) nodes number n − l − 1 = {n} − {v} − 1 = {v2}.",{n:(n+1),v:Math.min(l,n),v2:((n+1)-Math.min(l,n)-1)})},
          limit:TT("Exact for one electron. For more than one, the electrons repel each other and no exact solution exists; step 7 shows the standard estimate."),
          alt:MA.mix?TT("A slice through the {orbName} orbital of {ionName}, mixed with another orbital so the cloud sloshes back and forth.",{orbName:orbName(n,l,m),ionName:ionName(z)}):
            TT("A slice through the {orbName} orbital of {ionName}.",{orbName:orbName(n,l,m),ionName:ionName(z)})};
      }
      if(id==="many"){
        var sl=o.sl_, sub=o.sn+OLET[o.sl], err=o.ie?(o.ieEst-o.ie)/o.ie*100:null;
        return {title:TT("Many electrons: who shields whom"), q:TT("How does a real, neutral {E} atom hold its electrons?",{E:E,z:z}),
          idea:TT("{z} fill the orbitals in order (Pauli lets two share each), then let each electron feel the nucleus minus the electrons that shield it. Slater's rules put numbers on the shielding: inner electrons hide almost all of a proton each, electrons in the same shell only about a third.",{z:(z===1?TT("Hydrogen, with one electron, is the one neutral atom solved exactly (step 5). Add a second electron and each one is pushed by the other as well as pulled by the nucleus, and from there on no exact formula exists. The standard shortcut:"):
                z===2?TT("With 2 electrons, each one is pulled by the nucleus and pushed by the other, and no exact formula exists. The standard shortcut:"):
                TT("With {z} electrons, each one is pulled by the nucleus and pushed by all the others, and no exact formula exists. The standard shortcut:",{z:z}))}),
          eqs:[[MM(mtext(configStr(z).replace(/([spdf])(\d+)/g,function(m0,a,b){ return a+supNum(b); }))),TT("How {E}'s electrons fill the shells, lowest energy first.",{E:E,z:z})],
            [MM(mi("S")+eq_+mo("∑")+mi(TT("count",{}))+mo("×")+mi(TT("share",{}))+eq_+mn_(nf(sl.S,2))),sl.parts.length?sl.parts.map(function(p){ return p.cnt+" × "+nf(p.f,2)+" ("+p.name+")"; }).join(" + ")+" = "+nf(sl.S,2):TT("Nothing to shield it: it is the only electron.")],
            [MM(Zeff_+eq_+mi("Z")+mo("−")+mi("S")+eq_+mn_(nf(sl.Zeff,2))),TT("A {sub} electron in {E} feels about {nf} of the nucleus's {z} charges.",{sub:sub,E:E,nf:nf(sl.Zeff,2),z:z})],
            [MM(mi("E")+mo("≈")+mo("−")+mn_("13.606 eV")+mo("⁢")+msup(mrow(mo("("),mfrac(Zeff_,msup(mi("n"),mo("*"))),mo(")")),mn_(2))),(o.ie&&sub===((function(b){ return b[0]+OLET[b[1]]; })(outerSub(z)))?
              TT("= 13.606 × ({zeff} ÷ {nstar})² = {est} eV to remove it; measured: {meas} eV ({off}%). n* is Slater's effective n.",{zeff:nf(sl.Zeff,2),nstar:nf(o.nstar,1),est:nf(o.ieEst,2),meas:nf(o.ie,2),off:(err>=0?"+":"−")+nf(Math.abs(err),0)}):
              TT("= 13.606 × ({zeff} ÷ {nstar})² = {est} eV to remove it. n* is Slater's effective n.",{zeff:nf(sl.Zeff,2),nstar:nf(o.nstar,1),est:nf(o.ieEst,2)}))]],
          facts:[[TT("Electron"),sub],[TT("Shielding S"),nf(sl.S,2)],[TT("Charge it feels"),TT("{nf} of {z}",{nf:nf(sl.Zeff,2),z:z})],[TT("Estimate to remove it"),nf(o.ieEst,2)+" eV"]],
          check:{q:TT("Use n = {sn} instead of Slater's n* = {nf}. What does the estimate to remove a {sub} electron become, in eV?",{sn:o.sn,nf:nf(o.nstar,1),sub:sub}), a:MK.Ry*Math.pow(sl.Zeff/o.sn,2), tol:0.02, unit:"eV",
            why:"13.606 × ("+nf(sl.Zeff,2)+" ÷ "+o.sn+")² = "+nf(MK.Ry*Math.pow(sl.Zeff/o.sn,2),2)+" eV. "+(o.nstar<o.sn?TT("Slater shrank n to n* = {nf} because his estimates came out too small for big shells.",{nf:nf(o.nstar,1)}):TT("For n up to 3, n* is n, so the estimate does not change."))},
          limit:(o.sl===1?TT("Slater's rules are a rule of thumb from 1930, and this is where they break: for a p electron the estimate comes out three to five times too high, because his rules give s and p electrons of the same shell one shielding value, as if a p electron were held as tightly as an s. For outer s electrons they do better: within about 20 percent for about half the elements, most of them heavy, and up to about twice too high for many light atoms and the first row of transition metals. Trends, under Explore, draws the estimate against the measured value for every element."):
                 TT("Slater's rules are a rule of thumb from 1930: for an outer s electron like this one, the estimate lands within about 20 percent for about half the elements, most of them heavy, and up to about twice too high for many light atoms and the first row of transition metals (p electrons come out far worse). Modern calculations (Hartree–Fock and beyond) solve for all the electrons together. Trends, under Explore, draws the estimate against the measured value for every element."))+"",
          alt:TT("{cap}'s electrons in their shells, with the {sub} electrons highlighted and the inner electrons shielding the nucleus.",{cap:cap(E),sub:sub})};
      }
      if(id==="rel"){
        var zh=0.5/MK.alpha;
        return {title:TT("Near a heavy nucleus, relativity matters"), q:TT("How fast is the innermost electron going, and what does that change?"),
          idea:TT("In Bohr's picture the innermost electron moves at Z × α times the speed of light, where α ≈ 1/137 is the fine-structure constant. For light atoms that is slow. For heavy ones it is a large fraction of light speed: the electron gets heavier, its orbit pulls in, and the outer s orbits follow. That is why gold is yellow and mercury is a liquid. Slide Z to see where the simple formula breaks."),
          eqs:[[MM(mfrac(mi("v"),mi("c"))+mo("≈")+mi("Z")+mo("⁢")+mi("α")+mo(",")+mspace()+mi("α")+eq_+mfrac(msup(mi("e"),mn_(2)),mn_(4)+pi_+msub(mi("ε"),mn_(0))+hbar_+mi("c"))+mo("≈")+mfrac(mn_(1),mn_("137.036"))),TT("For Z = {zr}: v/c ≈ {nf}",{zr:o.zr,nf:nf(o.za,3)})],
            [MM(mi("γ")+eq_+mfrac(mn_(1),msqrt(mn_(1)+mo("−")+msup(mrow(mi("Z"),mi("α")),mn_(2))))),o.za<1?TT("γ = {nf}: the electron is {nf2}% heavier, and its orbit about {nf3}% smaller",{nf:nf(o.gam,3),nf2:nf((o.gam-1)*100,1),nf3:nf((1-1/o.gam)*100,1)}):TT("Zα ≥ 1: the square root fails")],
            [MM(msub(mi("E"),mi("1s"))+eq_+mi("m")+msup(mi("c"),mn_(2))+mo("(")+msqrt(mn_(1)+mo("−")+msup(mrow(mi("Z"),mi("α")),mn_(2)))+mo("−")+mn_(1)+mo(")")),o.eD!=null?TT("Dirac's exact one-electron energy: {nf} eV, against Bohr's {nf2} eV ({nf3}% deeper)",{nf:nf(o.eD,0),nf2:nf(o.eB,0),nf3:nf((o.eD/o.eB-1)*100,1)}):TT("Undefined past Z = 137 for a point nucleus. Real nuclei have size, which pushes the limit to about Z = 170.")]],
          facts:[["Z",String(o.zr)],[TT("Innermost speed"),TT("{nf}% of light",{nf:nf(o.za*100,1)})],[TT("Heavier by"),o.za<1?nf((o.gam-1)*100,1)+"%":"—"],[TT("Orbit smaller by"),o.za<1?nf((1-1/o.gam)*100,1)+"%":"—"]],
          check:{q:TT("At what Z does the innermost electron reach half the speed of light (v/c = Zα = 0.5)?"), a:zh, tol:0.008, unit:"",
            why:TT("Z = 0.5 ÷ α = 0.5 × 137.036 = {nf}, so around element 68 or 69, erbium and thulium.",{nf:nf(zh,1)})},
          limit:TT("These are one-electron estimates for the innermost electron. Real heavy atoms need the Dirac equation for all their electrons together."),
          alt:TT("The innermost electron's orbit for Z = {zr}, drawn smaller than the dashed nonrelativistic orbit by the relativistic contraction.",{zr:o.zr})};
      }
      if(id==="nucleus"){
        var A=o.A, st=nuclide(z,A);
        return {title:TT("The nucleus: tiny, dense, and held together"), q:TT("How big is {iso}'s nucleus, and what holds it together?",{iso:isoName(z,A)}),
          idea:TT("Nuclei are made of protons and neutrons packed like drops of liquid, so the volume grows with the number of nucleons, A. The liquid-drop model counts the glue: every nucleon bonds to its neighbors, the ones on the surface have fewer neighbors, the protons push each other apart, and nature prefers equal numbers of protons and neutrons, in pairs. The total, the binding energy, is mass that disappeared when the nucleus formed: E = mc²."),
          eqs:[[MM(mi("R")+eq_+msub(mi("r"),mn_(0))+mo("⁢")+msup(mi("A"),mfrac(mn_(1),mn_(3)))),TT("= 1.2 fm × {A}^⅓ = {nf} fm. The atom is about {nf2} times wider.",{A:A,nf:nf(o.R,2),nf2:nf(sig(o.ratio,2),0)})],
            [MM(mi("B")+eq_+msub(mi("a"),mi("V"))+mi("A")+mo("−")+msub(mi("a"),mi("S"))+msup(mi("A"),mfrac(mn_(2),mn_(3)))+mo("−")+msub(mi("a"),mi("C"))+mfrac(mi("Z")+mo("(")+mi("Z")+mo("−")+mn_(1)+mo(")"),msup(mi("A"),mfrac(mn_(1),mn_(3))))+mo("−")+msub(mi("a"),mi("A"))+mfrac(msup(mrow(mo("("),mi("A"),mo("−"),mn_(2),mi("Z"),mo(")")),mn_(2)),mi("A"))+mo("±")+mi("δ")),
              "= "+nf(o.vol,0)+" − "+nf(-o.surf,0)+" − "+nf(-o.coul,0)+" − "+nf(-o.asym,1)+(o.pair?(o.pair>0?" + ":" − ")+nf(Math.abs(o.pair),2):" + 0")+" = "+nf(o.Bf,1)+" MeV. "+(o.Bsrc==="none"?TT("A lone proton has nothing to bind to, so its real binding energy is 0; the formula is built for nuclei of many nucleons and means nothing here."):(o.Bf<0?TT("That is a negative number: the formula says this nucleus would fly apart."):TT("That is {nf} MeV per nucleon.",{nf:nf(o.Bf/A,3)}))+(o.Bm!=null?" "+TT("Measured (AME2020): {nf} MeV.",{nf:nf(o.Bm,1)}):""))],
            [MM(mi("Δ")+mi("m")+eq_+mfrac(mi("B"),msup(mi("c"),mn_(2)))),(o.Bsrc==="none"?TT("= {B} MeV ÷ 931.494 MeV per u = {dm} u missing: nothing, because one proton is its own nucleus",{B:nf(o.B,1),dm:nf(o.dm,4)}):
              o.Bsrc==="measured"?TT("= {B} MeV ÷ 931.494 MeV per u = {dm} u missing: the nucleus weighs that much less than its parts (using the measured B)",{B:nf(o.B,1),dm:nf(o.dm,4)}):
              TT("= {B} MeV ÷ 931.494 MeV per u = {dm} u missing: the nucleus weighs that much less than its parts",{B:nf(o.B,1),dm:nf(o.dm,4)}))],
            [MM(msub(mi("V"),mi(TT("barrier",{})))+eq_+mfrac(mi("k")+mo("⁢")+mi("Z")+mo("⁢")+msup(mi("e"),mn_(2)),mi("R")+mo("+")+msub(mi("r"),mi("p")))),TT("= 1.440 MeV·fm × {z} ÷ ({nf} + 0.84) fm = {nf2} MeV for a proton to touch it",{z:z,nf:nf(o.R,2),nf2:nf(o.barrier,2)})]],
          facts:[[TT("Nucleus"),cap(isoName(z,A))+": "+st.title.toLowerCase()],[TT("Radius"),nf(o.R,2)+" fm"],[TT("Binding energy"),nf(o.B,1)+" MeV"+(o.Bsrc==="measured"?TT(", measured"):(o.Bsrc==="formula"?TT(", formula"):""))],[TT("Per nucleon"),nf(o.BA,3)+" MeV"]],
          check:{q:TT("A nucleus with eight times as many nucleons: what is its radius, in femtometers?"), a:2*o.R, tol:0.02, unit:"fm",
            why:TT("R goes as A^⅓, and 8^⅓ = 2, so the radius doubles: 2 × {nf} = {nf2} fm.",{nf:nf(o.R,2),nf2:nf(2*o.R,2)})},
          limit:TT("The liquid-drop model misses the magic numbers (2, 8, 20, 28, 50, 82, 126), where nuclei are extra stable. Its coefficients here are Rohlf's (1994), the same ones Atom uses everywhere."),
          alt:TT("{cap}: {z} protons and {N} neutrons packed together, with the five pieces of its binding energy as bars.",{cap:cap(isoName(z,A)),z:z,N:o.N})};
      }
      /* quarks */
      var V1=MK.ke2/1.0;
      return {title:TT("Inside the nucleons: quarks and the strong force"), q:TT("What holds protons together when their charges push them apart?"),
        idea:TT("Two protons touching repel with about a million electron-volts. Something stronger and very short-ranged must hold them: the strong force. Yukawa's 1935 idea gives its range from the mass of the particle that carries it, the pion. Look deeper and each proton and neutron is three quarks bound by gluons, and almost all of their mass is the energy of the quarks' motion and of the gluon field, not the quarks' own masses."),
        eqs:[[MM(msub(mi("V"),mi("C"))+eq_+mfrac(mi("k")+mo("⁢")+msup(mi("e"),mn_(2)),mi("r"))),TT("= 1.440 MeV·fm ÷ {nf} fm = {nf2} MeV pushing two protons apart",{nf:nf(MA.qr,2),nf2:nf(o.Vc,2)})],
          [MM(mi("λ")+eq_+mfrac(hbar_,msub(mi("m"),mi("π"))+mo("⁢")+mi("c"))+eq_+mfrac(mn_("197.33 MeV·fm"),mn_("139.57 MeV"))),TT("= {nf} fm: the strong force fades within about this distance, like e^(−r/λ)/r",{nf:nf(o.lamY,3)})],
          [MM(mi("p")+eq_+mi("u")+mi("u")+mi("d")+mo(":")+mfrac(mn_(2),mn_(3))+mo("+")+mfrac(mn_(2),mn_(3))+mo("−")+mfrac(mn_(1),mn_(3))+eq_+mn_(1)+mo(",")+mspace()+mi("n")+eq_+mi("u")+mi("d")+mi("d")+mo(":")+mn_(0)),TT("The charges of the quarks add up to the proton's and neutron's.")],
          [MM(mfrac(mrow(mi(TT("quark",{})),mspace(),mi(TT("masses",{}))),mrow(mi(TT("nucleus",{})),mspace(),mi(TT("mass",{}))))+eq_+mfrac(mn_(o.ups+" × 2.16 + "+o.downs+" × 4.70 MeV"),mn_(nf(o.M,0)+" MeV"))),TT("= {nf}%: the rest of {iso}'s mass is the energy of the quarks and gluons moving inside, E = mc²",{nf:nf(o.qfrac*100,2),iso:isoName(z,o.A)})]],
        facts:[[TT("Up quarks"),String(o.ups)],[TT("Down quarks"),String(o.downs)],[TT("Quark rest mass"),nf(o.qm,0)+" MeV"],[TT("Share of the mass"),nf(o.qfrac*100,2)+"%"]],
        check:{q:TT("Add one neutron to {iso}. How many down quarks does the nucleus hold now?",{iso:isoName(z,o.A)}), a:o.downs+2, tol:0, unit:"",
          why:TT("A neutron is up, down, down, so it brings two: {downs} + 2 = {o}.",{downs:o.downs,o:(o.downs+2)})},
        limit:TT("Quark masses are the running masses from the Particle Data Group (about 2.2 and 4.7 MeV) and are only known to a few percent. The strong-force curve shows its shape and range, not a fitted strength."),
        alt:MA.nucleon==="p"?TT("A proton as three quarks joined by gluons, and the electric and strong forces between two protons {nf} femtometers apart.",{nf:nf(MA.qr,2)}):
          TT("A neutron as three quarks joined by gluons, and the electric and strong forces between two protons {nf} femtometers apart.",{nf:nf(MA.qr,2)})};
    }

    /* ---- controls each step offers */
    function mathCtl(id,o){
      var z=o.z, h='';
      function rng(key,label,min,max,step,val,out){ return "<label class=\"lb-mslider\">"+"<span>"+(((((label)))))+" <output data-mo=\""+(((((key)))))+"\">"+(((((out)))))+"</output>"+"</span><input type=\"range\" data-mv=\""+(((((key)))))+"\" min=\""+(((((min)))))+"\" max=\""+(((((max)))))+"\" step=\""+(((((step)))))+"\" value=\""+(((((val)))))+"\">"+"</label>"; }
      function sel(key,label,opts,val){ return "<label class=\"lb-field\">"+(((label)))+"<select data-mv=\""+(((key)))+"\">"+(((opts.map(function(x){ return "<option value=\""+(((x[0])))+"\""+((((String(x[0])===String(val)?' selected':''))))+">"+(((esc(x[1]))))+"</option>"; }).join(''))))+"</select>"+"</label>"; }
      if(id==="pull"||id==="orbit"||id==="collapse") h=(rng("r",TT("Distance from the nucleus"),5,400,1,Math.round(o.r),nf(o.r,0)+" pm"))+"<button type=\"button\" class=\"lb-btn sm ghost\" data-mx=\"r0\">"+TT("Back to {esc}'s radius",{esc:esc(lc(z))})+"</button>";
      else if(id==="bohr"){ var ns=[]; for(var i=1;i<=8;i++) ns.push([i,"n = "+i]); h='<div class="lb-row">'+sel("nu",TT("Jump from"),ns.slice(1),MA.nu)+sel("nl",TT("down to"),ns.slice(0,MA.nu-1),MA.nl)+'</div>'; }
      else if(id==="waves") h=(rng("waves",TT("Waves around the loop"),1,6,0.05,MA.waves,nf(MA.waves,2)))+"<div class=\"lb-chips\" role=\"group\" aria-label=\""+TT("Snap to a whole number")+"\">"+([1,2,3,4,5].map(function(k){ return "<button type=\"button\" data-mw=\""+(((k)))+"\">"+(((k)))+"</button>"; }).join(''))+"</div>";
      else if(id==="cloud"){ var nO=[],lO=[],mO=[],k;
        for(k=1;k<=5;k++) nO.push([k,"n = "+k]); for(k=0;k<MA.on;k++) lO.push([k,"l = "+k+" ("+OLET[k]+")"]); for(k=-MA.ol;k<=MA.ol;k++) mO.push([k,"m = "+k]);
        h="<div class=\"lb-row\">"+(((((sel("on",TT("Shell"),nO,MA.on))))))+(((((sel("ol",TT("Shape"),lO,MA.ol))))))+(((((sel("om",TT("Tilt"),mO,MA.om))))))+"</div>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn sm"+((((((MA.mix?' go':''))))))+"\" data-mx=\"mix\" aria-pressed=\""+((((((MA.mix?"true":"false"))))))+"\">"+((((((MA.mix?TT("Mixing with {function}",{function:(function(b){ return orbName(b[0],b[1],b[2]); })(mixPartner(MA.on,MA.ol,MA.om))}):TT("Mix with the next orbital up")))))))+"</button>"+"<div class=\"lb-chips\" role=\"group\" aria-label=\""+((((TT("Orbitals to try")))))+"\">"+((((([["1,0,0","1s"],["2,1,0","2pz"],["3,2,0","3dz²"],["3,2,2",TT("3dx²−y²")],["4,3,0","4fz³"]].map(function(x){ return "<button type=\"button\" data-mo3=\""+(((x[0])))+"\">"+(((x[1])))+"</button>"; }).join(''))))))+"</div>"+"</div>"; }
      else if(id==="many"){ var cfg=configOf(z), seen={};
        h="<div class=\"lb-chips\" role=\"group\" aria-label=\""+(TT("Pick an electron"))+"\">"+((cfg.filter(function(x){ var k2=x[0]+","+x[1]; if(seen[k2]) return false; seen[k2]=1; return true; }).map(function(x){ var k2=x[0]+","+x[1];
          return "<button type=\"button\" data-msub=\""+(((((k2)))))+"\" aria-pressed=\""+((((((k2===o.sub?"true":"false"))))))+"\">"+(((((x[0])))))+(((((OLET[x[1]])))))+" <span>"+(((((x[2])))))+" e⁻</span>"+"</button>"; }).join('')))+"</div>"; }
      else if(id==="rel") h=(rng("zr",TT("Nuclear charge Z"),1,140,1,o.zr,String(o.zr)))+"<button type=\"button\" class=\"lb-btn sm ghost\" data-mx=\"zr0\">"+TT("Back to {esc}",{esc:esc(lc(z))})+"</button>";
      else if(id==="nucleus"){ var lo=Math.max(0,Math.round(o.N*0.6)-2), hi=Math.round(o.N*1.4)+4; h=(rng("nn",TT("Neutrons"),lo,hi,1,o.N,o.N+" ("+isoName(z,o.A)+")"))+"<button type=\"button\" class=\"lb-btn sm ghost\" data-mx=\"nn0\">"+TT("Back to {esc}",{esc:esc(isoName(z,commonA(z)))})+"</button>"; }
      else h=rng("qr",TT("Distance between two protons"),0.5,4,0.05,MA.qr,nf(MA.qr,2)+" fm")+'<div class="lb-row">'+sel("nucleon",TT("Look inside a"),[["p",TT("proton",{})],["n",TT("neutron",{})]],MA.nucleon)+'</div>';
      return (((h)))+"<button type=\"button\" class=\"lb-btn sm ghost\" data-mx=\"play\">"+((((MA.play?TT("Pause"):TT("Play")))))+"</button>";
    }

    function mathRender(full){
      var P=pane("math"); if(!P||!built.math) return;
      var o=mathNums(), ch=MCH[MA.ch], t=mathText(ch.id,o), z=o.z;
      var inp=P.querySelector("[data-mz]"); if(inp&&D.activeElement!==inp){ inp.value=nm(z); inp.removeAttribute("aria-invalid"); }
      P.querySelector(".lb-mtile").innerHTML=tile(z,true);
      var zn=P.querySelector(".lb-mzname"); if(zn) zn.textContent=zn.getAttribute("data-el")?String(AtomI18N.formed(AtomI18N.el(z),zn.getAttribute("data-el"))):lc(z);
      [].forEach.call(P.querySelectorAll("[data-mch]"),function(b,i){ if(i===MA.ch) b.setAttribute("aria-current","step"); else b.removeAttribute("aria-current"); });
      P.querySelector(".lb-mkind").textContent=TT("Step {MA} of {length} · {kind}",{MA:(MA.ch+1),length:MCH.length,kind:ch.kind});
      /* steps 4 to 6 are worked on the one-electron ion (Fe²⁵⁺ for iron): the
         badge says so where the eye lands, not only in the text */
      var ion=P.querySelector(".lb-mion"), oneE=(ch.id==="bohr"||ch.id==="waves"||ch.id==="cloud")&&z>1;
      ion.hidden=!oneE; if(oneE) ion.textContent=TT("Worked on {ionName}, {el} with one electron",{ionName:ionName(z),el:lc(z),z:z});
      var fb=P.querySelector("[data-mfollow]"); if(fb) fb.hidden=!!MA.follow;
      P.querySelector(".lb-mkind").setAttribute("data-kind",ch.kind.toLowerCase());
      P.querySelector(".lb-mtitle").textContent=t.title;
      P.querySelector(".lb-mq").textContent=t.q;
      P.querySelector(".lb-midea").textContent=t.idea;
      P.querySelector(".lb-meqs").innerHTML=t.eqs.map(function(e){ return '<li><div class="lb-mwide">'+e[0]+'</div><p>'+esc(e[1])+'</p></li>'; }).join('');
      /* an equation wider than the column scrolls sideways; then it must be
         reachable from the keyboard, so it becomes a focusable region */
      requestAnimationFrame(function(){ [].forEach.call(P.querySelectorAll(".lb-mwide"),function(x){ var over=x.scrollWidth>x.clientWidth+2;
        if(over){ x.tabIndex=0; x.setAttribute("role","region"); x.setAttribute("aria-label",TT("Equation (scrolls sideways)")); } else { x.removeAttribute("tabindex"); x.removeAttribute("role"); x.removeAttribute("aria-label"); } }); });
      P.querySelector(".lb-mfacts").innerHTML=t.facts.map(function(f){ return '<div><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>'; }).join('');
      P.querySelector(".lb-mlimit").textContent=t.limit;
      P.querySelector("[data-c='math']").setAttribute("aria-label",t.alt);
      var cq=P.querySelector(".lb-mcq"); if(full||cq.getAttribute("data-q")!==t.check.q){ cq.textContent=t.check.q; cq.setAttribute("data-q",t.check.q); P.querySelector(".lb-mfb").textContent=""; P.querySelector("[data-mans]").value=""; }
      P.querySelector(".lb-munit").textContent=t.check.unit;
      MA.check=t.check;
      if(full) P.querySelector(".lb-mctl").innerHTML=mathCtl(ch.id,o);
      else { [].forEach.call(P.querySelectorAll("[data-mo]"),function(x){ var k=x.getAttribute("data-mo");
        x.textContent=k==="r"?nf(o.r,0)+" pm":k==="waves"?nf(MA.waves,2):k==="zr"?String(o.zr):k==="nn"?o.N+" ("+isoName(z,o.A)+")":k==="qr"?nf(MA.qr,2)+" fm":x.textContent; }); }
      P.querySelector("[data-mnav='-1']").disabled=MA.ch===0;
      var nx=P.querySelector("[data-mnav='1']"); nx.textContent=MA.ch===MCH.length-1?TT("Back to step 1"):TT("Next: {MCH}",{MCH:MCH[MA.ch+1].short});
      dirty=true;
    }
    function mathGo(i){ MA.ch=Math.max(0,Math.min(MCH.length-1,i)); MA.t0=0; mathRender(true); ev("math:"+MCH[MA.ch].id); addrSoon(); }
    function mathSetZ(z){ if(!z) return; MA.z=z; MA.r=0; MA.sub=""; MA.zr=0; MA.nn=-1; mathRender(true); }
    /* ---- derivations: the second view of The math. The player and its text are a file of their own on the
       website, fetched the first time this view opens; in the app they are already here. */
    var DV={on:false, id:"", line:1, player:null};
    function deriveEnv(){ return {nf:nf, ie:ieOf, pick:function(id){ DV.id=id; DV.line=1; deriveView(true); pane("math").querySelector("[data-pick="+id+"]").focus({preventScroll:true}); }, constants:QM.C, line:function(nu,nl){ return bohrLine(1,nu,nl).w; }, color:function(w){ return PTable.wlColor(w); },
      calm:function(){ return !!opt.calm; }, print:function(h){ printHTML(h); ev("math:derive:print"); }, moved:function(l){ DV.line=l; addrSoon(); },
      copy:function(l){ var url=labLink({lab:"math",derive:DV.id,line:l}); copyText(url,null,function(ok){ toast(ok?TT("Link copied: {url}",{url:url}):TT("Could not copy. The link is {url}",{url:url})); }); }}; }
    function deriveLoad(done){
      if(window.AtomDerive){ done(true); return; }
      var me=[].filter.call(D.scripts,function(s){ return /atom-labs\.js/.test(s.src); })[0], base=me?me.src.replace(/atom-labs\.js.*$/,""):"assets/";
      AtomI18N.need("derive").then(function(){
        if(!D.querySelector("link[data-derive]")){ var l=D.createElement("link"); l.rel="stylesheet"; l.href=base+"atom-derive.css"; l.setAttribute("data-derive",""); D.head.appendChild(l); }
        var s=D.createElement("script"); s.src=base+"atom-derive.js"; s.onload=function(){ done(true); }; s.onerror=function(){ s.remove(); done(false); }; D.head.appendChild(s); });
    }
    function deriveView(on){
      var P=pane("math"), h=P.querySelector(".lb-dhost"); DV.on=on;
      [].forEach.call(P.querySelectorAll("[data-mview]"),function(b){ b.setAttribute("aria-pressed",(b.getAttribute("data-mview")==="derive")===on?"true":"false"); });
      P.querySelector(".lb-math").hidden=on; h.hidden=!on; addrSoon();
      if(!on){ if(DV.player) DV.player.stop(); dirty=true; return; }
      if(DV.player&&DV.player.id===DV.id){ DV.player.go(DV.line); return; }
      h.setAttribute("aria-busy","true");
      deriveLoad(function(ok){ h.removeAttribute("aria-busy");
        if(!ok){ h.textContent=TT("The derivation could not be loaded. Check your connection and try again."); return; }
        if(!window.AtomDerive.has(DV.id)) { DV.id=window.AtomDerive.list()[0].id; DV.line=1; }
        if(DV.player) DV.player.stop();
        DV.player=window.AtomDerive.mount(h,DV.id,DV.line,deriveEnv()); DV.line=DV.player.line(); addrSoon(); });
    }
    onShow.push(function(t){ if(t!=="math"&&DV.player) DV.player.stop(); });
    BUILD.math=function(P){
      MA.z=MA.z||Z||1;
      P.innerHTML="<div class=\"lb-subtabs\" role=\"group\" aria-label=\""+TT("The math")+"\">"+"<button type=\"button\" data-mview=\"steps\" aria-pressed=\"true\">"+TT("Ten steps")+"</button>"+"<button type=\"button\" data-mview=\"derive\" aria-pressed=\"false\">"+TT("Derivations")+"</button>"+"</div>"+"<div class=\"lb-dhost\" hidden></div>"+((((elDatalist()))))+"<div class=\"lb-math\">"+"<div class=\"lb-mtop\">"+"<div class=\"lb-mpick\">"+"<span class=\"lb-mtile\" aria-hidden=\"true\"></span>"+"<label class=\"lb-field\">"+((((TT("Element"))+"<input class=\"lb-input\" data-mz list=\""+((dlId))+"\" autocomplete=\"off\" spellcheck=\"false\">")))+"</label>"+"<p class=\"lb-err lb-ferr\" id=\"lbMzErr\" role=\"alert\" hidden>"+"</p>"+"<button type=\"button\" class=\"lb-btn ghost\" data-mfollow hidden title=\""+(((TT("Go back to the element picked in the table"))))+"\">"+(((TT("Follow the table"))))+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-mlink title=\""+(((TT("A link that opens this element at this step"))))+"\">"+(((TT("Copy link"))))+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-msheet title=\""+(((TT("A printable worksheet: the ten questions for this element, with the answer key on its own page"))))+"\">"+(((TT("Worksheet"))))+"</button>"+"</div>"+"<ol class=\"lb-msteps\" aria-label=\""+(((TT("Steps"))))+"\">"+((((MCH.map(function(c,i){ return "<li>"+"<button type=\"button\" data-mch=\""+(((((i)))))+"\" data-kind=\""+(((((c.kind.toLowerCase())))))+"\"><b>"+((((((i+1))))))+"</b> <span>"+(((((esc(c.short))))))+"</span>"+"</button>"+"</li>"; }).join('')))))+"</ol>"+"</div>"+"<div class=\"lb-cols lb-mcols\">"+"<div class=\"lb-mleft\">"+"<div class=\"lb-stagewrap lb-mstage\">"+"<canvas class=\"lb-cv\" data-c=\"math\" role=\"img\" aria-label=\"\">"+"</canvas>"+"</div>"+"<div class=\"lb-mctl\">"+"</div>"+"</div>"+"<div class=\"lb-mright\">"+"<p class=\"lb-mkind\">"+"</p>"+"<p class=\"lb-mion\" hidden>"+"</p>"+"<h3 class=\"lb-mtitle\">"+"</h3>"+"<p class=\"lb-mq\">"+"</p>"+"<p class=\"lb-say lb-midea\">"+"</p>"+"<h4 class=\"lb-h\">"+(((TT("The math, with <span class=\"lb-mzname\"></span>'s numbers"))))+"</h4>"+"<ol class=\"lb-meqs\">"+"</ol>"+"<dl class=\"lb-facts lb-mfacts\">"+"</dl>"+"<section class=\"lb-mcheck\" aria-label=\""+(((TT("Try it"))))+"\">"+"<h4 class=\"lb-h\">"+(((TT("Try it"))))+"</h4>"+"<p class=\"lb-mcq\" id=\"lbMcq\">"+"</p>"+"<form class=\"lb-qform lb-mform\">"+"<input class=\"lb-input\" type=\"number\" step=\"any\" inputmode=\"decimal\" data-mans aria-label=\""+(((TT("Your answer"))))+"\" aria-describedby=\"lbMcq lbMfb\"><span class=\"lb-munit\"></span>"+"<button type=\"submit\" class=\"lb-btn go\">"+(((TT("Check"))))+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-mshow>"+(((TT("Show me"))))+"</button>"+"</form>"+"<p class=\"lb-mfb\" id=\"lbMfb\" aria-live=\"polite\">"+"</p>"+"</section>"+"<p class=\"lb-note lb-mlimit\">"+"</p>"+"<div class=\"lb-row lb-mnav\">"+"<button type=\"button\" class=\"lb-btn\" data-mnav=\"-1\">"+(((TT("Previous step"))))+"</button>"+"<button type=\"button\" class=\"lb-btn go\" data-mnav=\"1\">"+(((TT("Next"))))+"</button>"+"</div>"+"</div>"+"</div>"+"</div>";
      var zi=P.querySelector("[data-mz]");
      var ze=P.querySelector("#lbMzErr");
      function zErr(on){ ze.hidden=!on; ze.textContent=on?noElement(zi.value):""; if(on){ zi.setAttribute("aria-invalid","true"); zi.setAttribute("aria-describedby","lbMzErr"); } else { zi.removeAttribute("aria-invalid"); zi.removeAttribute("aria-describedby"); } }
      function setZ(){ var z=zOf(zi.value); if(!z){ if(zi.value.trim()) zErr(true); return; } zErr(false); MA.follow=false; mathSetZ(z); ev("math:z:"+z); }
      zi.addEventListener("change",setZ);
      zi.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); setZ(); } else if(!ze.hidden&&e.key.length===1) zErr(false); });
      P.addEventListener("input",function(e){ var r=e.target.closest("input[data-mv]"); if(!r) return; var k=r.getAttribute("data-mv"), v=+r.value;
        if(k==="r") MA.r=v; else if(k==="waves") MA.waves=v; else if(k==="zr") MA.zr=v; else if(k==="nn") MA.nn=v; else if(k==="qr") MA.qr=v;
        mathRender(false); });
      P.addEventListener("change",function(e){ var s=e.target.closest("select[data-mv]"); if(!s) return; var k=s.getAttribute("data-mv"), v=s.value;
        if(k==="nu"){ MA.nu=+v; if(MA.nl>=MA.nu) MA.nl=MA.nu-1; } else if(k==="nl") MA.nl=+v;
        else if(k==="on"){ MA.on=+v; if(MA.ol>=MA.on) MA.ol=MA.on-1; if(Math.abs(MA.om)>MA.ol) MA.om=0; MA.cache=null; }
        else if(k==="ol"){ MA.ol=+v; if(Math.abs(MA.om)>MA.ol) MA.om=0; MA.cache=null; } else if(k==="om"){ MA.om=+v; MA.cache=null; }
        else if(k==="nucleon") MA.nucleon=v;
        mathRender(true); var again=pane("math").querySelector('select[data-mv="'+k+'"]'); if(again) again.focus(); });
      P.addEventListener("click",function(e){
        var c=e.target.closest("[data-mch]"), nv=e.target.closest("[data-mnav]"), x=e.target.closest("[data-mx]"), w=e.target.closest("[data-mw]"), o3=e.target.closest("[data-mo3]"), sb=e.target.closest("[data-msub]"), sh=e.target.closest("[data-mshow]"),
          lk=e.target.closest("[data-mlink]"), fo=e.target.closest("[data-mfollow]");
        var mv=e.target.closest("[data-mview]"); if(mv){ deriveView(mv.getAttribute("data-mview")==="derive"); return; }
        if(c){ mathGo(+c.getAttribute("data-mch")); return; }
        if(lk){ var url=labLink({lab:"math",z:mz(),step:MA.ch}); copyText(url,null,function(ok){ toast(ok?TT("Link copied: {url}",{url:url}):TT("Could not copy. The link is {url}",{url:url})); }); ev("math:link"); return; }
        if(e.target.closest("[data-msheet]")){ printHTML(mathSheetHTML()); ev("math:sheet"); return; }
        if(fo){ MA.follow=true; mathSetZ(Z); ev("math:follow"); return; }
        if(nv){ var dn=+nv.getAttribute("data-mnav"); mathGo(dn>0&&MA.ch===MCH.length-1?0:MA.ch+dn); var tgt=pane("math").querySelector(".lb-mright"); if(tgt) try{ tgt.scrollIntoView({block:"nearest",behavior:opt.calm?"auto":"smooth"}); }catch(er){} return; }
        if(w){ MA.waves=+w.getAttribute("data-mw"); var rr=pane("math").querySelector('input[data-mv="waves"]'); if(rr) rr.value=MA.waves; mathRender(false); return; }
        if(o3){ var p=o3.getAttribute("data-mo3").split(","); MA.on=+p[0]; MA.ol=+p[1]; MA.om=+p[2]; MA.cache=null; mathRender(true); return; }
        if(sb){ MA.sub=sb.getAttribute("data-msub"); mathRender(true); var b2=pane("math").querySelector('[data-msub="'+MA.sub+'"]'); if(b2) b2.focus(); return; }
        if(sh){ var ck=MA.check; MA.shown=MA.ch+":"+mz(); pane("math").querySelector(".lb-mfb").innerHTML=TT("<b>Answer: {esc}.</b> {ck}",{esc:esc(ckAns(ck)),ck:esc(ck.why)}); return; }
        if(x){ var k=x.getAttribute("data-mx");
          if(k==="r0") MA.r=0; else if(k==="zr0") MA.zr=0; else if(k==="nn0") MA.nn=-1;
          else if(k==="mix") MA.mix=!MA.mix; else if(k==="play") MA.play=!MA.play;
          mathRender(true); var b3=pane("math").querySelector('[data-mx="'+k+'"]'); if(b3) b3.focus(); }
      });
      P.querySelector(".lb-mform").addEventListener("submit",function(e){ e.preventDefault(); var ck=MA.check, a=P.querySelector("[data-mans]"), v=parseFloat(normNum(a.value)), fb=P.querySelector(".lb-mfb");
        if(!isFinite(v)){ fb.textContent=TT("Type a number first."); a.focus(); return; }
        var ok=ck.tol===0?Math.abs(v-ck.a)<0.5:Math.abs(v-ck.a)<=Math.abs(ck.a)*ck.tol;
        fb.innerHTML=(ok?"<b class=\"lb-ok\">"+TT("Right.")+"</b> ":"<b class=\"lb-err\">"+TT("Not quite.")+"</b> ")+esc(ok?ck.why:mathHint(v,ck));
        /* a step counts once it is answered right without the answer having been shown for these numbers */
        if(ok&&MA.shown!==MA.ch+":"+mz()) celebrate(Progress.mark("math",0,MA.ch));
        ev("math:check:"+MCH[MA.ch].id+":"+(ok?"right":"wrong")); });
      mathRender(true);
      MA.pending=false;
    };
    /* a wrong answer gets a hint about what kind of wrong it is: a unit slip
       (off by 1,000 or a million), a sign, a factor of 2 or 4, a square root
       not taken, or just far off */
    function mathHint(v,ck){
      var a=ck.a, tol=Math.max(ck.tol,0.02);
      function near(x,y){ return y!==0&&Math.abs(x-y)<=Math.abs(y)*tol; }
      if(a!==0&&v!==0&&(v<0)!==(a<0)&&near(-v,a)) return TT("Right size, wrong sign. Which way does this quantity point?");
      if(near(v*1000,a)||near(v/1000,a)) return ck.unit?TT("Off by a factor of 1,000: check the unit the question asks for ({unit}).",{unit:ck.unit}):TT("Off by a factor of 1,000: check the unit the question asks for.");
      if(near(v*1e6,a)||near(v/1e6,a)) return ck.unit?TT("Off by a factor of a million: check the unit the question asks for ({unit}).",{unit:ck.unit}):TT("Off by a factor of a million: check the unit the question asks for.");
      if(near(v*2,a)) return TT("Half the answer. Something in the step is twice what you used.");
      if(near(v/2,a)) return TT("Twice the answer. Something in the step is half what you used.");
      if(near(v*4,a)||near(v/4,a)) return TT("Off by a factor of 4. Is there a square in this step?");
      if(a>0&&v>0&&(near(v*v,a)||near(Math.sqrt(v),a))) return TT("That is the square (or the root) of the answer. Check which one the step wants.");
      if(a!==0&&Math.abs(v-a)<=Math.abs(a)*0.12) return TT("Close: within 12 percent. Carry more digits through, or reread which value the step uses.");
      if(a!==0&&(Math.abs(v)>Math.abs(a)*100||Math.abs(v)<Math.abs(a)/100)) return TT("Far off, by more than a hundred times. Start again from the equation above.");
      return TT("Try again, or press Show me.");
    }
    /* a worksheet: the ten questions for the element on the screen, each with
       the step's key equation and the numbers it needs, an answer line, and
       the answer key with the working on a page of its own, so a teacher can
       print the first pages for the class and keep the last */
    function mathSheetHTML(){
      var o=mathNums(), z=o.z, E=nm(z), rows=[], key=[];
      MCH.forEach(function(ch,i){ var t=mathText(ch.id,o);
        rows.push("<section class=\"lb-sheet-q\">"+"<h2>"+((i+1))+". "+(esc(t.title))+"</h2>"+"<p>"+(esc(t.idea))+"</p>"+"<p class=\"lb-sheet-eq\">"+(t.eqs[0][0])+"</p>"+"<p>"+TT("<i>Given:</i> {t}",{t:t.facts.map(function(f2){ return esc(f2[0])+' = '+esc(f2[1]); }).join(' · ')})+"</p>"+"<p>"+"<b>Q"+((i+1))+".</b> "+(esc(t.check.q))+"</p>"+"<p class=\"lb-sheet-ans\">"+TT("Answer: ______________________ {t}",{t:esc(t.check.unit)})+"</p>"+"</section>");
        key.push('<li><b>Q'+(i+1)+'.</b> '+esc(ckAns(t.check))+'. '+esc(t.check.why)+'</li>'); });
      return "<h1>"+(TT("Atom: the math of {E}",{E:esc(E)}))+"</h1>"+"<p>"+(TT("Name: ______________________ &nbsp; Date: ______________"))+"</p>"+"<p>"+(TT("Ten steps from the outside of the atom in. Each question uses the step's equation and the numbers given; work it on paper, then check it in Atom at {esc}.",{esc:esc(labLink({lab:"math",z:z,step:0}))}))+"</p>"+((rows.join('')))+"<section class=\"lb-sheet-key\">"+"<h1>"+(TT("Answer key: the math of {E}",{E:esc(E)}))+"</h1>"+"<ol>"+((key.join('')))+"</ol>"+"<p>"+TT("Answers within 1 to 3 percent count; the working in Atom shows the exact figures. Constants: CODATA 2022; binding energies: AME2020; ionization energies: NIST.")+"</p>"+"</section>";
    }
    function ckAns(ck){ var a=ck.a; return (ck.tol===0?String(Math.round(a)):(Math.abs(a)>=100?nf(a,0):(Math.abs(a)>=10?nf(a,1):nf(a,Math.abs(a)>=1?2:3))))+(ck.unit?" "+ck.unit:""); }
    REFRESH.math=function(){ var P=pane("math"); if(P){ var s=P.querySelector(".lb-mzname"); if(s) s.textContent=s.getAttribute("data-el")?String(AtomI18N.formed(AtomI18N.el(mz()),s.getAttribute("data-el"))):lc(mz()); } mathRender(false); };

    /* ---- the pictures */
    function arrow(g,x0,y0,x1,y1,c,wd){ var a=Math.atan2(y1-y0,x1-x0), hl=Math.min(12,Math.hypot(x1-x0,y1-y0)*0.4);
      g.strokeStyle=c; g.fillStyle=c; g.lineWidth=wd||2; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke();
      g.beginPath(); g.moveTo(x1,y1); g.lineTo(x1-hl*Math.cos(a-0.4),y1-hl*Math.sin(a-0.4)); g.lineTo(x1-hl*Math.cos(a+0.4),y1-hl*Math.sin(a+0.4)); g.closePath(); g.fill(); }
    function nucleusDot(g,x,y,r,z,T){ var t="+"+z; r=Math.max(r,7+4*t.length); g.fillStyle=col("p"); g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill();
      var fs=Math.max(10,Math.min(15,(2*r-4)/(0.62*t.length))); g.fillStyle=T.plate; g.font="700 "+fs.toFixed(1)+"px Archivo, sans-serif"; g.textAlign="center"; g.fillText(t,x,y+fs*0.36); g.font="500 14px Archivo, sans-serif"; }
    function eDot(g,x,y,r){ g.fillStyle=col("e"); g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill(); }
    function drawMath(now){
      var c=host.querySelector('[data-c="math"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), o=mathNums(), id=MCH[MA.ch].id, z=o.z, cx=w/2, cy=h/2, R=Math.min(w,h)/2-28;
      if(!MA.t0) MA.t0=now; var t=MA.play&&!opt.calm?(now-MA.t0)/1000:0;
      g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif"; g.textAlign="center";
      var anim=MA.play&&!opt.calm, k;
      if(id==="pull"||id==="orbit"||id==="collapse"){
        var rr=Math.max(4,Math.min(1,o.r/400)*R), ang=id==="pull"?-0.6:t*1.4, ex, ey;
        /* inner electrons as a soft shield around the nucleus */
        if(z>1){ var sg=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(10,rr*0.75)); sg.addColorStop(0,"rgba(120,160,220,0.30)"); sg.addColorStop(1,"rgba(120,160,220,0)"); g.fillStyle=sg; g.beginPath(); g.arc(cx,cy,Math.max(10,rr*0.75),0,6.2832); g.fill(); }
        if(id==="collapse"){
          var T0=4.5, ph=(t%(T0+1.2))/T0, fr=Math.min(1,ph), rt=rr*Math.cbrt(Math.max(0,1-fr)), th2=0, steps=240, i;
          g.strokeStyle=T.ink3; g.lineWidth=1; g.globalAlpha=0.6; g.beginPath();
          for(i=0;i<=steps;i++){ var q=i/steps*fr, r2=rr*Math.cbrt(Math.max(0,1-q)); th2=q*28+q*q*40; var px=cx+r2*Math.cos(th2), py=cy+r2*Math.sin(th2); if(i) g.lineTo(px,py); else g.moveTo(px,py); }
          g.stroke(); g.globalAlpha=1; ex=cx+rt*Math.cos(th2); ey=cy+rt*Math.sin(th2);
          if(fr<1){ g.setLineDash([3,4]); g.lineWidth=1; for(k=1;k<=3;k++){ var rw=((t*60+k*30)%90); g.strokeStyle=col("math")||col("e"); g.globalAlpha=Math.max(0,0.45-rw/200); g.beginPath(); g.arc(ex,ey,rw,0,6.2832); g.stroke(); } g.setLineDash([]); g.globalAlpha=1; }
          nucleusDot(g,cx,cy,13,z,T); eDot(g,ex,ey,6);
          g.fillStyle=T.ink2; label(g,fr>=1?TT("Collapsed after {timeWords}",{timeWords:timeWords(o.tc)}):TT("Elapsed: {timeWords}",{timeWords:timeWords(o.tc*fr)}),cx,h-14,T);
          return anim;
        }
        g.strokeStyle=T.ink3; g.setLineDash([4,5]); g.lineWidth=1; g.beginPath(); g.arc(cx,cy,rr,0,6.2832); g.stroke(); g.setLineDash([]);
        ex=cx+rr*Math.cos(ang); ey=cy+rr*Math.sin(ang);
        nucleusDot(g,cx,cy,13,z,T); eDot(g,ex,ey,7);
        var al=Math.max(18,Math.min(rr-20,14*Math.log10(o.F*1e12+1)+8)), ux=(cx-ex)/rr, uy=(cy-ey)/rr;
        arrow(g,ex+ux*10,ey+uy*10,ex+ux*(10+al),ey+uy*(10+al),col("math")||T.ink,2.5);
        if(id==="orbit"){ var tx=-Math.sin(ang), ty=Math.cos(ang); arrow(g,ex+tx*10,ey+ty*10,ex+tx*46,ey+ty*46,col("e"),2); g.fillStyle=T.ink2; label(g,TT("v = {nf} km/s",{nf:nf(o.v/1000,0)}),ex+tx*58,ey+ty*58+5,T); label(g,TT("Slowed about {sciT} times",{sciT:sciT(1/o.T/0.22,1)}),cx,h-14,T); }
        else { g.fillStyle=T.ink2; label(g,"F = "+nf(o.F*1e9,2)+" nN",cx,cy-rr-12>20?cy-rr-12:h-14,T); }
        g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(cx,cy+16); g.lineTo(cx,cy+rr); g.stroke();
        g.fillStyle=T.ink2; label(g,TT("r = {nf} pm",{nf:nf(o.r,0)}),cx,Math.min(h-36,cy+rr+22),T);
        return id==="orbit"&&anim;
      }
      if(id==="bohr"){
        var nmax=Math.max(MA.nu,4), sc=R/(nmax*nmax), pr=1.2, cyc=t%pr, jumping=cyc<0.5;
        for(k=1;k<=nmax;k++){ var rk=k*k*sc; g.strokeStyle=(k===MA.nu||k===MA.nl)?(col("math")||T.ink):T.ink3; g.lineWidth=(k===MA.nu||k===MA.nl)?2:1; g.beginPath(); g.arc(cx,cy,Math.max(3,rk),0,6.2832); g.stroke();
          if(rk>20){ g.fillStyle=T.ink2; label(g,"n = "+k,cx+rk*Math.cos(0.5)+18,cy+rk*Math.sin(0.5)+6,T); } }
        nucleusDot(g,cx,cy,9,z,T);
        var fromR=MA.nu*MA.nu*sc, toR=MA.nl*MA.nl*sc, prog=jumping?Math.min(1,cyc/0.35):1, rNow=fromR+(toR-fromR)*(anim?prog:1), a0=-0.9;
        eDot(g,cx+rNow*Math.cos(a0),cy+rNow*Math.sin(a0),6);
        if(!anim||cyc>0.3){ var pc=o.line.w>=380&&o.line.w<=750?wlRGB(o.line.w):T.ink2, ph0=anim?(cyc-0.3)*220:120, sx=cx+toR*Math.cos(a0), sy=cy+toR*Math.sin(a0);
          g.strokeStyle=pc; g.lineWidth=2.5; g.beginPath();
          for(k=0;k<=60;k++){ var d=ph0*k/60, yy=Math.sin(d/6)*6, px2=sx+d*0.92, py2=sy-d*0.38+yy; if(k) g.lineTo(px2,py2); else g.moveTo(px2,py2); } g.stroke();
          g.fillStyle=T.ink2; label(g,nf(o.line.w,o.line.w<10?3:1)+" nm, "+lightWord(o.line.w),cx,h-14,T); }
        return anim;
      }
      if(id==="waves"){
        var Rw=R*0.62, amp=Math.min(26,R*0.12), kk=MA.waves, i2, N2=360;
        g.strokeStyle=T.ink3; g.setLineDash([4,5]); g.lineWidth=1; g.beginPath(); g.arc(cx,cy,Rw,0,6.2832); g.stroke(); g.setLineDash([]);
        nucleusDot(g,cx,cy,9,z,T);
        var good=Math.abs(kk-Math.round(kk))<0.02;
        g.strokeStyle=good?(col("e")):(col("bad")||T.ink); g.lineWidth=2.5; g.beginPath();
        for(i2=0;i2<=N2;i2++){ var th3=i2/N2*6.2832, rr3=Rw+amp*Math.sin(kk*th3-(good?t*2:0))*(good?Math.cos(t*2.2):1); var px3=cx+rr3*Math.cos(th3-1.5708), py3=cy+rr3*Math.sin(th3-1.5708); if(i2) g.lineTo(px3,py3); else g.moveTo(px3,py3); }
        g.stroke();
        if(!good){ var endR=Rw+amp*Math.sin(kk*6.2832); g.fillStyle=col("bad")||T.ink; g.beginPath(); g.arc(cx,cy-endR,5,0,6.2832); g.fill(); g.beginPath(); g.arc(cx,cy-Rw,5,0,6.2832); g.fill(); }
        g.fillStyle=T.ink2; label(g,good?TT("A whole number of waves: it meets itself in step and survives"):TT("Not whole: the ends don't meet, and it cancels itself out"),cx,h-14,T);
        return anim&&good;
      }
      if(id==="cloud") return mathCloud(g,w,h,T,o,t,anim);
      if(id==="many"){
        var cfg=configOf(z), shells=shellsFrom(cfg), ns2=shells.length, gap=(R-20)/Math.max(ns2,1), sn=o.sn;
        for(k=0;k<ns2;k++){ var rk2=24+gap*(k+0.7), cnt=shells[k], hl=(k+1)===sn;
          g.strokeStyle=hl?(col("math")||T.ink):T.ink3; g.lineWidth=hl?2:1; g.beginPath(); g.arc(cx,cy,rk2,0,6.2832); g.stroke();
          var spin=anim?t*0.5/(k+1):0, sub=configOf(z).filter(function(x){ return x[0]===k+1; }), idx=0;
          sub.forEach(function(x){ for(var j=0;j<x[2];j++){ var a2=spin+idx/cnt*6.2832; idx++; var hit=(x[0]+","+x[1])===o.sub;
            g.globalAlpha=hit?1:0.55; eDot(g,cx+rk2*Math.cos(a2),cy+rk2*Math.sin(a2),hit?5:3.2); } }); g.globalAlpha=1; }
        nucleusDot(g,cx,cy,14,z,T);
        g.fillStyle=T.ink2; label(g,TT("The {sn}{OLET} electrons feel about {nf} of {z} charges",{sn:sn,OLET:OLET[o.sl],nf:nf(o.sl_.Zeff,2),z:z}),cx,h-14,T);
        return anim;
      }
      if(id==="rel"){
        var x0=48, x1=w-20, y0=24, y1=h*0.52, X=function(Zv){ return x0+(x1-x0)*(Zv-1)/139; }, Y=function(v){ return y1-(y1-y0)*v; };
        g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0,y1); g.lineTo(x1,y1); g.stroke();
        g.strokeStyle=col("math")||T.ink; g.lineWidth=2; g.beginPath(); for(k=1;k<=140;k++){ var vv=Math.min(1,k*MK.alpha); if(k===1) g.moveTo(X(k),Y(vv)); else g.lineTo(X(k),Y(vv)); } g.stroke();
        g.setLineDash([4,4]); g.strokeStyle=col("bad")||T.ink2; g.beginPath(); g.moveTo(X(137),y0); g.lineTo(X(137),y1); g.stroke(); g.setLineDash([]);
        g.fillStyle=T.ink2; g.textAlign="left"; label(g,TT("v/c of the innermost electron"),x0+6,y0+12,T,"left"); label(g,"Z = 137",X(137)-56,y1-8,T,"left"); g.textAlign="center";
        [1,79,118].forEach(function(zz){ if(zz<=118){ g.fillStyle=T.ink3; g.beginPath(); g.arc(X(zz),Y(zz*MK.alpha),3,0,6.2832); g.fill(); } });
        g.fillStyle=col("e"); g.beginPath(); g.arc(X(o.zr),Y(Math.min(1,o.za)),6,0,6.2832); g.fill();
        /* the orbit, contracted */
        var oc=cx, oy=h*0.78, Rn=Math.min(h*0.17,(w-40)/5), Rr=o.za<1?Rn/o.gam:Rn*0.2, sp=anim?t*(1+o.za*4):0;
        g.strokeStyle=T.ink3; g.setLineDash([4,5]); g.beginPath(); g.arc(oc,oy,Rn,0,6.2832); g.stroke(); g.setLineDash([]);
        g.strokeStyle=col("e"); g.lineWidth=2; g.beginPath(); g.arc(oc,oy,Rr,0,6.2832); g.stroke();
        nucleusDot(g,oc,oy,8,o.zr,T); eDot(g,oc+Rr*Math.cos(sp),oy+Rr*Math.sin(sp),5);
        g.fillStyle=T.ink2; label(g,o.za<1?TT("Orbit {nf}% smaller than without relativity",{nf:nf((1-1/o.gam)*100,1)}):TT("Zα ≥ 1: no solution for a point nucleus"),oc,h-10,T);
        return anim;
      }
      if(id==="nucleus") return mathNucleus(g,w,h,T,o,t,anim);
      return mathQuarks(g,w,h,T,o,t,anim);
    }
    function mathCloud(g,w,h,T,o,t,anim){
      var z=o.z, n=MA.on, l=MA.ol, m=MA.om, mix=MA.mix, b=mixPartner(n,l,m), S=Math.min(w,h)-40, N=120, key=[z,n,l,m,mix].join("|");
      var ext=Math.max(extentA0(n,l,1),mix?extentA0(b[0],b[1],1):0); /* in a0/Z */
      if(!MA.cache||MA.cache.key!==key){
        var ph0=m<0?Math.PI/(2*Math.abs(m)):0, A1=new Float32Array(N*N), A2=new Float32Array(N*N), mx=0, i, j;
        for(j=0;j<N;j++) for(i=0;i<N;i++){ var x=(i/(N-1)*2-1)*ext, y=(1-j/(N-1)*2)*ext, r=Math.hypot(x,y)||1e-6, th=Math.acos(Math.max(-1,Math.min(1,y/r))), ph=x>=0?ph0:ph0+Math.PI;
          var v1=radial(n,l,1,r)*angular(l,m,th,ph); A1[j*N+i]=v1; if(mix){ var v2=radial(b[0],b[1],1,r)*angular(b[1],b[2],th,ph); A2[j*N+i]=v2; } }
        for(i=0;i<N*N;i++){ var d0=mix?Math.max(A1[i]*A1[i],A2[i]*A2[i])+Math.abs(A1[i]*A2[i]):A1[i]*A1[i]; if(d0>mx) mx=d0; }
        var oc=D.createElement("canvas"); oc.width=N; oc.height=N;
        MA.cache={key:key, A1:A1, A2:A2, mx:mx||1, img:oc.getContext("2d").createImageData(N,N), cv:oc};
      }
      var C=MA.cache, P1=hexRGB(col("e")), P2=hexRGB(col("p")), cs=mix?Math.cos(t*2.4):0, data=C.img.data;
      for(var q=0;q<N*N;q++){ var a=C.A1[q], psi=mix?(a+C.A2[q]*1)/Math.SQRT2:a, dens=mix?(a*a+C.A2[q]*C.A2[q]+2*a*C.A2[q]*cs)/2:a*a;
        var s=Math.pow(Math.max(0,dens/C.mx),0.45), cc=psi>=0?P1:P2; data[q*4]=cc[0]; data[q*4+1]=cc[1]; data[q*4+2]=cc[2]; data[q*4+3]=Math.round(255*Math.min(1,s*1.5)); }
      C.cv.getContext("2d").putImageData(C.img,0,0);
      var ox=(w-S)/2, oy=(h-S)/2-8; g.imageSmoothingEnabled=true; g.drawImage(C.cv,ox,oy,S,S);
      g.strokeStyle=T.ink3; g.lineWidth=1; g.globalAlpha=0.5; g.beginPath(); g.moveTo(w/2,oy); g.lineTo(w/2,oy+S); g.moveTo(ox,oy+S/2); g.lineTo(ox+S,oy+S/2); g.stroke(); g.globalAlpha=1;
      g.fillStyle=T.ink2; label(g,"z",w/2+10,oy+14,T);
      var span=2*ext*MK.a0/z; label(g,TT("Width shown: {span}",{span:(span<1?nf(span*1000,0)+" fm":nf(span,span<10?2:0)+" pm")}),w/2,h-12,T);
      label(g,orbName(n,l,m)+(mix?" + "+orbName(b[0],b[1],b[2]):""),w/2,oy+S-8,T);
      return anim&&mix;
    }
    function hexRGB(s){ s=String(s||"").trim(); var m=/^#([0-9a-f]{6})$/i.exec(s); if(m){ var v=parseInt(m[1],16); return [v>>16&255,v>>8&255,v&255]; }
      m=/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(s); return m?[+m[1],+m[2],+m[3]]:[120,170,255]; }
    function mathNucleus(g,w,h,T,o,t,anim){
      var z=o.z, A=o.A, narrow=w<480, cx=narrow?w*0.5:w*0.27, cy=narrow?h*0.27:h*0.46,
        Rn=(narrow?Math.min(w*0.28,h*0.2):Math.min(w*0.22,h*0.36))*Math.min(1,0.45+Math.cbrt(A)/12), rN=Math.max(2.2,Rn/Math.cbrt(A)*0.92), i;
      var golden=Math.PI*(3-Math.sqrt(5)), pts=[];
      for(i=0;i<A;i++){ var yy=1-(i+0.5)/A*2, rad=Math.sqrt(1-yy*yy), th=golden*i, x=Math.cos(th)*rad, zz=Math.sin(th)*rad; pts.push([x,yy,zz,i]); }
      var rs=rng(z*1000+A), isP={}, ids=pts.map(function(p){ return p[3]; }); for(i=ids.length-1;i>0;i--){ var j=Math.floor(rs()*(i+1)), tmp=ids[i]; ids[i]=ids[j]; ids[j]=tmp; } ids.slice(0,z).forEach(function(k){ isP[k]=1; });
      pts.sort(function(a,b){ return a[2]-b[2]; });
      pts.forEach(function(p){ var jx=anim?Math.sin(t*3+p[3]*1.7)*0.6:0, jy=anim?Math.cos(t*2.6+p[3]*2.3)*0.6:0, s=0.82+0.18*(p[2]+1)/2;
        var px=cx+(p[0]*Rn*0.92)+jx, py=cy+(p[1]*Rn*0.92)+jy;
        g.fillStyle=isP[p[3]]?col("p"):col("n"); g.globalAlpha=0.55+0.45*(p[2]+1)/2; g.beginPath(); g.arc(px,py,rN*s,0,6.2832); g.fill(); });
      g.globalAlpha=1; g.fillStyle=T.ink2; g.font="500 14px Archivo, sans-serif";
      if(!narrow) label(g,TT("{cap}: {nf} fm across the radius",{cap:cap(isoName(z,A)),nf:nf(o.R,2)}),cx,Math.min(h-14,cy+Rn+28),T);
      /* the five terms as bars, sized so the longest label still fits */
      var terms=[[TT("Volume"),o.vol],[TT("Surface"),o.surf],[TT("Coulomb"),o.coul],[TT("Asymmetry"),o.asym],[TT("Pairing"),o.pair]],
        mx=Math.max(1,Math.abs(o.vol),Math.abs(o.surf),Math.abs(o.coul),Math.abs(o.asym));   /* in the lightest nuclei a loss term outgrows the volume term */
      var txt=terms.map(function(tm){ return tm[0]+" "+(tm[1]>=0?"+":"−")+nf(Math.abs(tm[1]),tm[1]&&Math.abs(tm[1])<10?2:0)+" MeV"; });
      g.font="500 13px Archivo, sans-serif"; var tw=Math.max.apply(null,txt.map(function(x){ return g.measureText(x).width; }));
      var bx=narrow?16:w*0.54, by=narrow?h*0.52:34, bh=narrow?11:Math.min(26,(h-120)/6), gap=narrow?7:10, barMax=Math.max(12,Math.min((w-bx)*0.62,w-bx-tw-20));
      g.textAlign="left";
      terms.forEach(function(tm,k){ var y=by+k*(bh+gap), len=Math.max(1,Math.abs(tm[1])/mx*barMax);
        g.fillStyle=tm[1]>=0?(col("ok")||T.ink):(col("bad")||T.ink2); g.fillRect(bx,y,len,bh);
        g.fillStyle=T.ink; g.fillText(txt[k],bx+len+8,y+bh*0.5+4.5); });
      var yB=by+5*(bh+gap)+6; g.fillStyle=T.ink; g.font="700 14px Archivo, sans-serif"; g.fillText(o.Bm!=null&&o.Bsrc!=="none"?TT("Formula: {f} MeV; measured {m}",{f:nf(o.Bf,1),m:nf(o.Bm,1)}):(o.Bsrc==="none"?TT("Formula: {f} MeV; a lone proton: 0",{f:nf(o.Bf,1)}):TT("Formula: {f} MeV",{f:nf(o.Bf,1)})),bx,yB+14);
      g.textAlign="center"; g.font="500 14px Archivo, sans-serif";
      return anim;
    }
    function mathQuarks(g,w,h,T,o,t,anim){
      var cx=w*0.3, cy=h*0.42, Rb=Math.min(w*0.22,h*0.32), qs=MA.nucleon==="p"?["u","u","d"]:["u","d","d"], cols=["#ff5d5d","#4fd36b","#5c8dff"], i, pos=[];
      g.strokeStyle=T.ink3; g.lineWidth=1.5; g.beginPath(); g.arc(cx,cy,Rb,0,6.2832); g.stroke();
      for(i=0;i<3;i++){ var a=i*2.0944+(anim?t*0.7:0), rr=Rb*0.45*(1+0.18*(anim?Math.sin(t*2.3+i*2):0)); pos.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)]); }
      for(i=0;i<3;i++){ var p=pos[i], q=pos[(i+1)%3], len=Math.hypot(q[0]-p[0],q[1]-p[1]), nx=-(q[1]-p[1])/len, ny=(q[0]-p[0])/len;
        g.strokeStyle=col("math")||T.ink2; g.lineWidth=2; g.beginPath();
        for(var k=0;k<=40;k++){ var f=k/40, wv=Math.sin(f*Math.PI*8+(anim?t*8:0))*4; var x=p[0]+(q[0]-p[0])*f+nx*wv, y=p[1]+(q[1]-p[1])*f+ny*wv; if(k) g.lineTo(x,y); else g.moveTo(x,y); } g.stroke(); }
      for(i=0;i<3;i++){ g.fillStyle=cols[i]; g.beginPath(); g.arc(pos[i][0],pos[i][1],14,0,6.2832); g.fill(); g.fillStyle="#141005"; g.font="700 15px Archivo, sans-serif"; g.fillText(qs[i],pos[i][0],pos[i][1]+5); }
      g.font="500 14px Archivo, sans-serif"; g.fillStyle=T.ink2; label(g,(MA.nucleon==="p"?TT("Proton: up, up, down = +1"):TT("Neutron: up, down, down = 0")),cx,cy+Rb+26,T);
      /* forces between two protons */
      var x0=w*0.56, x1=w-18, y0=30, y1=h-46, rmin=0.5, rmax=4, X=function(r){ return x0+(x1-x0)*(r-rmin)/(rmax-rmin); }, lam=o.lamY, Vmax=3.2, Y=function(v){ return (y0+y1)/2-v/Vmax*(y1-y0)/2; };
      g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0,y1); g.moveTo(x0,Y(0)); g.lineTo(x1,Y(0)); g.stroke();
      function curve(fn,c){ g.strokeStyle=c; g.lineWidth=2; g.beginPath(); for(var k2=0;k2<=80;k2++){ var r=rmin+(rmax-rmin)*k2/80, v=Math.max(-Vmax,Math.min(Vmax,fn(r))); if(k2) g.lineTo(X(r),Y(v)); else g.moveTo(X(r),Y(v)); } g.stroke(); }
      curve(function(r){ return MK.ke2/r; },col("p"));
      curve(function(r){ return -3.0*Math.exp(-(r-0.5)/lam)*0.5/r; },col("math")||T.ink);
      g.setLineDash([4,4]); g.strokeStyle=T.ink2; g.beginPath(); g.moveTo(X(MA.qr),y0); g.lineTo(X(MA.qr),y1); g.stroke(); g.setLineDash([]);
      g.textAlign="left"; g.fillStyle=T.ink2; label(g,TT("electric push (MeV)"),x0+6,y0+12,T,"left"); label(g,TT("strong pull (shape only)"),x0+6,y1-6,T,"left"); g.textAlign="center";
      label(g,nf(MA.qr,2)+" fm",X(MA.qr),y1+18,T);
      return anim;
    }

    /* ======================================================== learning helps (1.7)
       Four things for a classroom, all inside the labs:
         Lessons     five 45-minute paths through the labs, each ending in an
                     exit check (a fixed challenge) and a turn-in code
         Listen      a button that reads an explanation aloud in the page's
                     language, with the browser's own voices; only on press
         Term help   the glossary: terms underlined in the text, with a
                     one-line definition on hover or tap, and the English
                     word beside it when the page is in another language
         Simpler     a second telling of the long explanations, in shorter
                     sentences, from the language pack's "s" table
       The settings live in the labs' tab bar and reload the page, because
       the text they change is everywhere. */
    var LESSONS=[
      {id:"empty", title:TT("Atoms are mostly empty"), min:45, std:"HS-PS1-1 (PS1.A) · HS-PS1-8 · AP 1.5",
       blurb:TT("Build an atom, measure how empty it is, and meet the questions people get wrong."),
       steps:[
         {say:TT("Build iron: 26 protons, 30 neutrons, 26 electrons. Watch the shells fill as you add electrons."), act:{lab:"build",z:26,a:56,goal:1}},
         {say:TT("Open The math on iron at step 1 and write down the radius of the atom, in picometers."), act:{lab:"math",z:26,step:0}},
         {say:TT("Go to step 9 and write down the radius of the nucleus, in femtometers. Divide: how many times smaller is it?"), act:{lab:"math",z:26,step:8}},
         {say:TT("Scale it: if the nucleus were a ball 1 meter across, how wide would the atom be? Work it out first, then answer the question this step opens."), act:{lab:"predict",z:26,q:"w:26:0"}},
         {say:TT("Exit check: six questions about iron. Your score goes into your turn-in code."), exit:"A1.empty.6.w.Fe"}]},
      {id:"shells", title:TT("Where the electrons live"), min:45, std:"HS-PS1-1 · AP 1.5, 1.6",
       blurb:TT("Orbital boxes, the photoelectron spectrum, and reading a configuration off the peaks."),
       steps:[
         {say:TT("Fill oxygen's orbital boxes by hand, then check them against the three rules."), act:{lab:"build",z:8,boxes:true}},
         {say:TT("Open Electron energies on sodium. Count the electrons in each peak from the left and write the configuration."), act:{lab:"pes",z:11}},
         {say:TT("Press Mystery element and name three elements from their spectra alone."), act:{lab:"pes",z:11}},
         {say:TT("Open Trends on the energy to remove an electron. Where does the dashed estimate leave the measured line, and why?"), act:{lab:"trends",prop:"ie"}},
         {say:TT("Exit check: configurations and which element they belong to."), exit:"A1.shells.6.cg.O-Na-Mg-Cl"}]},
      {id:"light", title:TT("Light from atoms"), min:40, std:"HS-PS4-3 · HS-ESS1-3 (ESS1.A) · AP 3.11, 3.12",
       blurb:TT("Hear hydrogen's lines, compute one, and find five elements in the Sun's light."),
       steps:[
         {say:TT("Play hydrogen's light. Each tone is one spectral line, 40 octaves below the light itself."), act:{lab:"hear",z:1}},
         {say:TT("Calculate the red line: an electron falling from level 3 to level 2. Note its wavelength and its energy."), act:{lab:"calc",calc:"light",line:"3,2"}},
         {say:TT("Open The math on hydrogen at step 4: Bohr's rule, and the light each jump gives off."), act:{lab:"math",z:1,step:3}},
         {say:TT("Open The Sun and try the elements until you have found all five in its dark lines. Why does helium show none?"), act:{lab:"sun"}},
         {say:TT("Exit check: wavelengths, photon energies, and what the Sun's dark lines show."), exit:"A1.light.6.l.H-He-Na"}]},
      {id:"nucleus", title:TT("The nucleus and the mass that disappears"), min:45, std:"HS-PS1-8",
       blurb:TT("Carbon-14 on the chart of the nuclides, binding energy in iron, radioactive decay, and fusion."),
       steps:[
         {say:TT("Find carbon-14 on the chart of the nuclides. Which way does it decay, and into what?"), act:{lab:"nuclides",z:6,a:14}},
         {say:TT("Open The math on iron-56 at step 9: the five pieces of its binding energy, and the mass that went missing."), act:{lab:"math",z:26,step:8}},
         {say:TT("Run the decay calculator with carbon-14 and find how much is left after 11,400 years (two half-lives)."), act:{lab:"calc",calc:"decay",preset:"6,14"}},
         {say:TT("Fuse deuterium and tritium on the workbench. Note the energy released and the barrier the nuclei had to tunnel through."), act:{lab:"bench"}},
         {say:TT("Exit check: neutrons, stability, and what binding energy does to mass."), exit:"A1.nucleus.6.nsw.C-U-Fe-H"}]},
      {id:"table", title:TT("The table predicts"), min:40, std:"HS-PS1-1 · AP 1.7, 1.8",
       blurb:TT("Size, ions, and reactivity, read off the table before you look them up."),
       steps:[
         {say:TT("Open Trends on atomic radius and run across period 3, then down group 1. State the two rules in your own words."), act:{lab:"trends",prop:"rad"}},
         {say:TT("Compare lithium and cesium. Why do they react alike, and which reacts harder?"), act:{lab:"compare",pair:[3,55]}},
         {say:TT("Build a sodium ion (10 electrons) and a chloride ion (18 electrons). Which noble gas does each now resemble?"), act:{lab:"build",z:11,e:10,goal:1}},
         {say:TT("Predict: a few questions about iron before the exit check."), act:{lab:"predict",z:26}},
         {say:TT("Exit check: size, density, valence electrons, ions, and blocks."), exit:"A1.table.6.rdvib.Na-Cl-K-Ca-Fe-Au"}]}
    ];
    var LS={open:null, at:null};
    function lessonOf(id){ for(var i=0;i<LESSONS.length;i++) if(LESSONS[i].id===id) return LESSONS[i]; return null; }
    /* whatever a saved or imported file holds, the pane gets a record it can draw */
    function lessonState(id){ var st=(Progress.data().lessons||{})[id];
      if(!st||typeof st!=="object"||Array.isArray(st)) st={}; if(!st.done||typeof st.done!=="object") st.done={}; st.complete=st.complete?1:0; return st; }
    function lessonSave(id,st){ Progress.mark("lesson",0,{id:id,state:st}); }
    function lessonSteps(L){ return L.steps.length; }
    function lessonDoneCount(L){ var st=lessonState(L.id), n=0; L.steps.forEach(function(s,i){ if(st.done[i]) n++; }); return n; }
    function exitCode(L){ for(var i=0;i<L.steps.length;i++) if(L.steps[i].exit) return L.steps[i].exit; return null; }
    /* the steps a student does and ticks (every step but the exit check), and how many are ticked */
    function lessonWork(L){ var st=lessonState(L.id), n=0, m=0; L.steps.forEach(function(s,i){ if(s.exit) return; m++; if(st.done[i]) n++; }); return {n:n,m:m}; }
    /* an exit check taken in 2.1 is in the list of challenges; from 2.2 the lesson keeps its own copy, which the turn-in code reads */
    LESSONS.forEach(function(L){ try{ var Pd=Progress.data(), c=Pd.challenges[exitCode(L)], st=Pd.lessons[L.id];
      if(c&&isFinite(c.score)&&(!st||typeof st!=="object"||!st.exit)){ st=lessonState(L.id); st.complete=1; st.exit={score:c.score,n:c.n,tries:c.tries||1}; Pd.lessons[L.id]=st; } }catch(e){} });
    BUILD.lessons=function(P){
      P.innerHTML='<div class="lb-lessons"></div>';
      P.addEventListener("click",function(e){
        var b=e.target.closest("[data-ls]"); if(!b) return; var k=b.getAttribute("data-ls"), id=b.getAttribute("data-lid"), i=+b.getAttribute("data-li");
        /* every action redraws the pane; focus goes back to where the reader was, not to the top of the page */
        var box=P.querySelector(".lb-lessons"), refocus=function(t){ if(t) try{ t.focus({preventScroll:true}); }catch(err){} };
        if(k==="open"){ LS.open=id; renderLessons(); refocus(box.querySelector(".lb-lshead h3")); ev("lesson:open"); }
        else if(k==="back"){ var was=LS.open; LS.open=null; renderLessons(); refocus(box.querySelector('[data-ls="open"][data-lid="'+was+'"]')); }
        else if(k==="go"){ var L=lessonOf(id), s=L&&L.steps[i]; if(!s) return;
          lessonAt({id:id,i:i});
          if(s.exit){ api.open({challenge:s.exit}); }
          else api.act(s.act);
          var st=lessonState(id); if(!st.started) st.started=1; lessonSave(id,st);
          var lb=host.querySelector(".lb-lsbar"); if(lb&&!lb.hidden) try{ lb.focus({preventScroll:true}); }catch(err){} }
        else if(k==="done"){ var st2=lessonState(id); st2.done[i]=st2.done[i]?0:1; lessonSave(id,st2); renderLessons(); refocus(box.querySelector('[data-ls="done"][data-li="'+i+'"]')); }
        else if(k==="code"){ copyText(Progress.code()); toast(TT("Turn-in code copied.")); }
      });
    };
    REFRESH.lessons=function(){ renderLessons(); };
    function renderLessons(){
      var P=pane("lessons"); if(!P||!built.lessons) return; var box=P.querySelector(".lb-lessons"), L=LS.open&&lessonOf(LS.open);
      if(!L){
        box.innerHTML='<p class="lb-note">'+TT("Five lessons of about 45 minutes each. Every step opens the lab it needs; tick it when you are done. The last step is an exit check whose score goes into your turn-in code.")+'</p>'+
          '<div class="lb-lslist">'+LESSONS.map(function(L){ var st=lessonState(L.id), n=lessonDoneCount(L), tot=lessonSteps(L), w=lessonWork(L), full=st.exit&&w.n===w.m;
            return '<div class="lb-lscard'+(full?' done':'')+'"><h3>'+esc(L.title)+'</h3><p class="lb-lsmeta">'+TT("{min} minutes",{min:L.min})+' · '+esc(L.std)+'</p><p>'+esc(L.blurb)+'</p>'+
              '<p class="lb-lsprog">'+(st.exit?TT("Exit check {a} of {n} · {s} of {m} steps done",{a:st.exit.score,n:st.exit.n,s:w.n,m:w.m}):(st.complete?TT("Complete"):TT("{n} of {tot} steps done",{n:n,tot:tot})))+'</p>'+
              '<button type="button" class="lb-btn sm" data-ls="open" data-lid="'+L.id+'">'+(full||(st.complete&&!st.exit)?TT("Open again"):(n?TT("Continue"):TT("Start")))+'</button></div>'; }).join('')+'</div>';
        return;
      }
      var st=lessonState(L.id);
      box.innerHTML='<div class="lb-lshead"><button type="button" class="lb-link" data-ls="back">'+TT("All lessons")+'</button><h3 tabindex="-1">'+esc(L.title)+'</h3><p class="lb-lsmeta">'+TT("{min} minutes",{min:L.min})+' · '+esc(L.std)+'</p></div>'+
        '<ol class="lb-lssteps">'+L.steps.map(function(s,i){ var done=!!st.done[i];
          return "<li class=\""+(((done?'done':'')))+"\"><span class=\"lb-lsn\">"+(((i+1)))+"</span>"+"<p>"+((esc(s.say)))+"</p>"+"<div class=\"lb-lsacts\">"+"<button type=\"button\" class=\"lb-btn sm\" data-ls=\"go\" data-lid=\""+((L.id))+"\" data-li=\""+((i))+"\">"+(((s.exit?TT("Take the exit check"):TT("Open it"))))+"</button>"+(((s.exit?'':"<button type=\"button\" class=\"lb-btn sm ghost\" data-ls=\"done\" data-lid=\""+((L.id))+"\" data-li=\""+((i))+"\" aria-pressed=\""+(((done?'true':'false')))+"\">"+((TT("Done")))+"</button>")))+"</div>"+"</li>"; }).join('')+'</ol>'+
        (st.exit?'<div class="lb-lsdone"><p>'+TT("<b>Exit check: {a} of {n} right.</b> Steps ticked: {s} of {m}. Both are in your turn-in code.",{a:st.exit.score,n:st.exit.n,s:lessonWork(L).n,m:lessonWork(L).m})+'</p><button type="button" class="lb-btn" data-ls="code">'+TT("Copy my turn-in code")+'</button></div>':
         st.complete?'<div class="lb-lsdone"><p><b>'+TT("Lesson complete.")+'</b> '+TT("Your exit check is in your turn-in code.")+'</p><button type="button" class="lb-btn" data-ls="code">'+TT("Copy my turn-in code")+'</button></div>':
          '<p class="lb-note">'+TT("The exit check is a fixed set of questions, the same for everyone in the class. Finish it and your score goes into your turn-in code.")+'</p>');
      decorate(box);
    }
    /* a finished challenge that is a lesson's exit check completes the lesson */
    Progress.on(function(kind,info){
      if(kind!=="challenge"||!info||!info.x) return;
      /* the exit check is scored as taken; the other steps stay as the student ticked them */
      LESSONS.forEach(function(L){ if(exitCode(L)===info.x.code){ var st=lessonState(L.id), c=Progress.data().challenges[info.x.code]||{}; st.complete=1;
        st.exit={score:isFinite(c.score)?c.score:info.x.score, n:info.x.n, last:info.x.score, tries:c.tries||1}; L.steps.forEach(function(s,i){ if(s.exit) st.done[i]=1; });
        lessonSave(L.id,st); if(cur==="lessons") renderLessons(); toast(TT("Exit check done: {a} of {n}. It is in your turn-in code.",{a:info.x.score,n:info.x.n})); } });
    });
    /* ---- the step a lesson sent the reader to do stays in view, above whichever lab is open, with the way back */
    var lsbar=document.createElement("div"); lsbar.className="lb-lsbar"; lsbar.hidden=true; lsbar.tabIndex=-1; lsbar.setAttribute("role","region"); lsbar.setAttribute("aria-label",TT("Lesson step"));
    host.insertBefore(lsbar,host.querySelector(".lb-group"));
    function lessonAt(at){ LS.at=at; try{ if(at) sessionStorage.setItem("atom.lesson",JSON.stringify({id:at.id,i:at.i,t:Date.now()})); else sessionStorage.removeItem("atom.lesson"); }catch(e){} lessonBar(); }
    function lessonBar(){ var at=LS.at, L=at&&lessonOf(at.id), s=L&&L.steps[at.i];
      if(!s||cur==="lessons"){ lsbar.hidden=true; return; }
      var h="<p><b>"+TT("Lesson {n}, step {i} of {m}.",{n:LESSONS.indexOf(L)+1,i:at.i+1,m:L.steps.length})+"</b> "+esc(s.say)+"</p>"+"<div class=\"lb-row\">"+(s.exit?"":"<button type=\"button\" class=\"lb-btn sm go\" data-lsb=\"done\">"+TT("Done")+"</button>")+"<button type=\"button\" class=\"lb-btn sm\" data-lsb=\"back\">"+TT("Back to the lesson")+"</button>"+"</div>";
      if(lsbar.getAttribute("data-h")!==h){ lsbar.setAttribute("data-h",h); lsbar.innerHTML=h; } lsbar.hidden=false; }
    onShow.push(lessonBar);
    lsbar.addEventListener("click",function(e){ var b=e.target.closest("[data-lsb]"), at=LS.at; if(!b||!at) return;
      if(b.getAttribute("data-lsb")==="done"){ var st=lessonState(at.id); st.done[at.i]=1; lessonSave(at.id,st); }
      LS.open=at.id; lessonAt(null); show("lessons");
      var back=pane("lessons").querySelector('[data-ls="go"][data-li="'+at.i+'"]'); if(back) try{ back.focus({preventScroll:true}); }catch(err){} });
    try{ var held=JSON.parse(sessionStorage.getItem("atom.lesson")||"null"); if(held&&lessonOf(held.id)&&held.i>=0&&Date.now()-held.t<3*3600e3) LS.at={id:held.id,i:+held.i}; }catch(e){}

    /* ------------------------------------------------------------ listen, term help */
    var SPEAK_SEL=".lb-say, .lb-note, .lb-qtext, .lb-why, .lb-mq, .lb-mcq, .lb-mlimit, .pd-story p, .lb-lssteps li p, .lb-verdict";
    var TERM_SEL=SPEAK_SEL+", .lb-meqs li, .lb-mfacts dd, .lb-cmpsay, .lb-tsay, .lb-goals li";
    var termOn=AtomI18N.bilingual, SCRIPT=(AtomI18N.meta&&AtomI18N.meta.script)||"latin";
    var OPEN_SCRIPT=SCRIPT==="cjk"||SCRIPT==="japanese";      /* written without spaces between words */
    function speakLabel(on){ return on?TT("Stop"):TT("Listen"); }
    /* what a reader would read: the passage without its own Listen button, an open term card, or anything hidden */
    function passage(el){ var t=""; (function walk(n){ [].forEach.call(n.childNodes,function(c){
        if(c.nodeType===3){ t+=c.nodeValue; return; }
        if(c.nodeType!==1||c.hidden||(c.classList&&(c.classList.contains("lb-speak")||c.classList.contains("lb-termcard")))) return;
        walk(c); }); })(el); return t.replace(/\s+/g," ").trim(); }
    /* a label or a one-liner needs no reader: eight words, or 25 characters where words are not spaced */
    function longEnough(t){ return OPEN_SCRIPT?t.length>=25:t.split(/\s+/).length>=8; }
    var SPK=new WeakMap();      /* passage -> its Listen button */
    function addSpeakers(root){
      /* asked each time: the browser's list of voices can arrive after the page does */
      if(!AtomI18N.canSpeak()) return;
      var els=[].slice.call(root.querySelectorAll(SPEAK_SEL)); if(root.matches&&root.matches(SPEAK_SEL)) els.push(root);
      els.forEach(function(el){
        if(el.closest("button")) return;
        var b=SPK.get(el), need=longEnough(passage(el));
        if(b&&b.isConnected){ if(!need){ if(b.getAttribute("data-on")==="1") AtomI18N.stopSpeaking(); b.remove(); SPK.delete(el); } return; }
        if(!need) return;
        b=document.createElement("button"); b.type="button"; b.className="lb-speak"; b.textContent=speakLabel(false); b.title=TT("Read this aloud"); b._for=el;
        /* a passage that announces itself (a live region) gets its button beside it, not inside:
           a screen reader would otherwise read "Listen" out after every update */
        var live=el.closest("[aria-live],[role=status],[role=alert]");
        if(live){ b.classList.add("after"); live.insertAdjacentElement("afterend",b); } else el.appendChild(b);
        SPK.set(el,b);
      });
    }
    function speakReset(){ [].forEach.call(host.querySelectorAll(".lb-speak[data-on]"),function(x){ x.removeAttribute("data-on"); x.textContent=speakLabel(false); }); }
    host.addEventListener("click",function(e){
      var b=e.target.closest(".lb-speak"); if(!b) return;
      var el=b._for||b.parentNode, on=b.getAttribute("data-on")==="1";
      speakReset();
      if(on){ AtomI18N.stopSpeaking(); return; }
      /* the button says Stop only once the browser has agreed to speak */
      if(AtomI18N.speak(passage(el),function(){ b.removeAttribute("data-on"); b.textContent=speakLabel(false); })){ b.setAttribute("data-on","1"); b.textContent=speakLabel(true); ev("speak"); }
    });
    /* the glossary: the pack's g table, {key:{t:term, f:[other forms], x:[forms spelled one way only], d:definition}} */
    var TERM_RX=null, TERM_MAP=null, TERM_EXACT=null;
    function termTable(){
      if(TERM_RX!==null) return TERM_RX;
      var g=AtomI18N.glossary||{}, forms=[], map={}, exact={};
      Object.keys(g).forEach(function(k){ var e=g[k]; if(!e||!e.t) return;
        [e.t].concat(e.f||[]).forEach(function(f){ if(f&&!map[f.toLowerCase()]){ map[f.toLowerCase()]=k; forms.push(f); } });
        /* a unit's symbol is spelled one way: Pm is promethium and pm a picometer, MeV is not meV */
        (e.x||[]).forEach(function(f){ if(f&&!map[f.toLowerCase()]){ map[f.toLowerCase()]=k; exact[f.toLowerCase()]=f; forms.push(f); } }); });
      if(!forms.length){ TERM_RX=false; return false; }
      forms.sort(function(a,b){ return b.length-a.length; });
      var esc2=function(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); };
      /* word edges by script: none where words are not spaced; in Korean a particle follows the noun, so only the front edge */
      TERM_RX=new RegExp((OPEN_SCRIPT?"()":"(^|[^\\p{L}\\p{N}])")+"("+forms.map(esc2).join("|")+")"+(OPEN_SCRIPT||SCRIPT==="korean"?"":"(?![\\p{L}\\p{N}])"),"iu");
      TERM_MAP=map; TERM_EXACT=exact; return TERM_RX;
    }
    var WRAPPED=new WeakMap();      /* passage -> the text it held when its terms were last marked */
    function wrapTerms(root){
      if(!termOn) return; var rx=termTable(); if(!rx) return;
      var g=AtomI18N.glossary, seen={};
      var els=[].slice.call(root.querySelectorAll(TERM_SEL)); if(root.matches&&root.matches(TERM_SEL)) els.push(root);
      els.forEach(function(el){
        /* the labs write new text into the same element (the next question, the next readout):
           what was marked is remembered, not that something was */
        var sig=passage(el); if(WRAPPED.get(el)===sig) return; WRAPPED.set(el,sig);
        [].forEach.call(el.querySelectorAll("dfn.lb-term"),function(d){ seen[d.getAttribute("data-k")]=1; });
        var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null), nodes=[], n;
        while((n=walker.nextNode())) if(n.parentNode&&!n.parentNode.closest("button, dfn, input, code, kbd, a, .lb-termcard")) nodes.push(n);
        nodes.forEach(function(tn){
          var txt=tn.nodeValue, m, out=document.createDocumentFragment(), pos=0, guard=0;
          while((m=rx.exec(txt.slice(pos)))&&guard++<40){
            var start=pos+m.index+m[1].length, word=m[2], lw=word.toLowerCase(), key=TERM_MAP[lw];
            /* not in the table after all (a case fold the table does not have), a symbol in the wrong case, or a term already marked in this passage: the text is kept as it is */
            if(!key||(TERM_EXACT[lw]&&TERM_EXACT[lw]!==word)||seen[key]){ out.appendChild(document.createTextNode(txt.slice(pos,start+word.length))); pos=start+word.length; continue; }
            seen[key]=1;
            out.appendChild(document.createTextNode(txt.slice(pos,start)));
            var d=document.createElement("dfn"); d.className="lb-term"; d.textContent=word;
            var e=g[key]||{}, en=(e.en||key);
            d.setAttribute("title",e.d||""); d.setAttribute("tabindex","0"); d.setAttribute("role","button"); d.setAttribute("aria-expanded","false");
            d.setAttribute("data-k",key); d.setAttribute("data-en",en); d.setAttribute("data-def",e.d||"");
            out.appendChild(d); pos=start+word.length;
          }
          if(pos){ out.appendChild(document.createTextNode(txt.slice(pos))); tn.parentNode.replaceChild(out,tn); }
        });
        WRAPPED.set(el,passage(el));
      });
    }
    /* every render in the labs goes through innerHTML; an observer decorates what changed, and only
       that. It runs on a fixed beat (not "once things settle"), so a readout that changes many times
       a second still gets its button, and it does not answer its own edits. */
    var decoT=null, DIRTY=[], OBS=null;
    function decorate(root){ root=root||host; try{ addSpeakers(root); wrapTerms(root); }catch(e){} if(OBS) OBS.takeRecords(); }
    function ours(n){ return n.nodeType===1&&n.classList&&(n.classList.contains("lb-speak")||n.classList.contains("lb-term")||n.classList.contains("lb-termcard")); }
    function flush(){ decoT=null; var list=DIRTY; DIRTY=[];
      list.filter(function(el,i){ return el.isConnected&&list.indexOf(el)===i&&!list.some(function(o){ return o!==el&&o.contains(el); }); }).forEach(function(el){ decorate(el.closest(TERM_SEL)||el); }); }
    try{ OBS=new MutationObserver(function(recs){
        recs.forEach(function(r){ var mine=r.addedNodes.length+r.removedNodes.length>0&&[].every.call(r.addedNodes,ours)&&[].every.call(r.removedNodes,ours);
          var t=r.target.nodeType===1?r.target:r.target.parentNode;
          if(!mine&&t&&t.nodeType===1&&!ours(t)&&!t.closest(".lb-termcard")) DIRTY.push(t); });
        if(DIRTY.length&&!decoT) decoT=setTimeout(flush,120); });
      OBS.observe(host,{childList:true,subtree:true,characterData:true}); }catch(e){}
    /* the voices can arrive late: give the passages already drawn their buttons then */
    window.addEventListener("atom:voices",function(){ decorate(host); });
    /* a term's definition: a small card under it, opened by a click, a tap, Enter, or Space; closed by
       the same again, by Escape, or by opening another. It stays until then: reading takes as long as it takes. */
    function termClose(){ var old=host.querySelector(".lb-termcard"); if(old) old.remove();
      [].forEach.call(host.querySelectorAll('dfn.lb-term[aria-expanded="true"]'),function(x){ x.setAttribute("aria-expanded","false"); }); }
    host.addEventListener("click",function(e){
      var d=e.target.closest("dfn.lb-term"), wasOpen=d&&d.getAttribute("aria-expanded")==="true";
      if(!d&&e.target.closest(".lb-termcard")) return;
      termClose(); if(!d||wasOpen) return;
      var card=document.createElement("span"); card.className="lb-termcard"; card.setAttribute("role","status");
      /* the English word is English whatever the page is in, and a screen reader should say it that way */
      card.innerHTML=(AtomI18N.isEnglish?"":"<b lang=\"en\" dir=\"ltr\">"+esc(d.getAttribute("data-en"))+"</b> · ")+esc(d.getAttribute("data-def"));
      d.setAttribute("aria-expanded","true"); d.insertAdjacentElement("afterend",card);
    });
    host.addEventListener("keydown",function(e){
      if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("dfn.lb-term")){ e.preventDefault(); e.target.click(); }
      else if(e.key==="Escape"&&host.querySelector(".lb-termcard")){ var d=host.querySelector('dfn.lb-term[aria-expanded="true"]'); termClose(); if(d) try{ d.focus({preventScroll:true}); }catch(err){} }
    });
    /* the vocabulary of the pane that is open, in both languages, for printing */
    function vocabHTML(){
      var g=AtomI18N.glossary||{}, P=pane(cur); if(!P) return "";
      var keys={}; [].forEach.call(P.querySelectorAll("dfn.lb-term"),function(d){ var k=d.getAttribute("data-k"); if(k&&g[k]) keys[k]=1; });
      var list=Object.keys(keys); if(!list.length) return "";
      return "<h2>"+esc(TT("Vocabulary: {pane}",{pane:PANE_NAME[cur]||(groupOf(cur)||[])[1]||cur}))+"</h2><table class=\"lb-vocab\"><thead><tr><th scope=\"col\">"+esc(TT("Term",{}))+"</th>"+(AtomI18N.isEnglish?"":"<th scope=\"col\">"+esc(TT("In English"))+"</th>")+"<th scope=\"col\">"+esc(TT("Meaning",{}))+"</th></tr></thead><tbody>"+list.map(function(k){ var e=g[k]; return "<tr><td><b>"+esc(e.t)+"</b></td>"+(AtomI18N.isEnglish?"":"<td lang=\"en\" dir=\"ltr\">"+esc(e.en||k)+"</td>")+"<td>"+esc(e.d||"")+"</td></tr>"; }).join("")+"</tbody></table>";
    }

    /* ------------------------------------------------------------ the settings in the tab bar */
    (function(){
      var bar=host.querySelector(".lb-tabs"); if(!bar) return;
      var box=document.createElement("div"); box.className="lb-learnset"; box.setAttribute("role","group"); box.setAttribute("aria-label",TT("Learning settings"));
      var simple=AtomI18N.level==="simple";
      box.innerHTML="<button type=\"button\" class=\"lb-set\" data-set=\"simple\" aria-pressed=\""+(((simple?'true':'false')))+"\" title=\""+(esc(TT("Shorter sentences and plainer words in the explanations")))+"\">"+((TT("Simpler")))+"</button>"+"<button type=\"button\" class=\"lb-set\" data-set=\"terms\" aria-pressed=\""+(((termOn?'true':'false')))+"\" title=\""+(esc((AtomI18N.isEnglish?TT("Underline the science words, with a one-line meaning"):TT("Underline the science words, with the English word and a one-line meaning"))))+"\">"+((TT("Term help")))+"</button>"+(((termOn?'<button type="button" class="lb-set" data-set="vocab" title="'+esc(TT("Print the words on this page in both languages"))+'">'+TT("Vocabulary")+'</button>':'')))+"<span class=\"lb-vh\" id=\"lbSetNote\">"+(TT("Changing this reloads the page and brings you back here."))+"</span>";
      [].forEach.call(box.querySelectorAll('[data-set="simple"],[data-set="terms"]'),function(b){ b.setAttribute("aria-describedby","lbSetNote"); });
      /* beside the tab list, not inside it: a tablist may hold only tabs */
      var row=document.createElement("div"); row.className="lb-tabrow"; bar.parentNode.insertBefore(row,bar); row.appendChild(bar); row.appendChild(box);
      box.addEventListener("click",function(e){ var b=e.target.closest("[data-set]"); if(!b) return; var k=b.getAttribute("data-set");
        if(k==="simple"||k==="terms"){ try{ sessionStorage.setItem("atom.setfocus",k); }catch(er){} }
        if(k==="simple") AtomI18N.setLevel(AtomI18N.level==="simple"?"full":"simple");
        else if(k==="terms") AtomI18N.setBilingual(!AtomI18N.bilingual);
        else if(k==="vocab"){ var h=vocabHTML(); if(h) printHTML(h); else toast(TT("No glossary words on this page yet.")); } });
      /* after that reload: focus goes back to the button that was pressed, and the new state is said */
      try{ var sf=sessionStorage.getItem("atom.setfocus"); if(sf){ sessionStorage.removeItem("atom.setfocus"); var sb=box.querySelector('[data-set="'+(sf==="simple"?"simple":"terms")+'"]');
        if(sb) setTimeout(function(){ try{ sb.focus({preventScroll:true}); }catch(er){} toast(sf==="simple"?(simple?TT("Simpler wording is on."):TT("Simpler wording is off.")):(termOn?TT("Term help is on."):TT("Term help is off."))); },400); } }catch(e){}
    })();

    /* ======================================================== Calculate */
    var C={own:false, err:"", last:"", tab:"light", nu:3, nl:2, cz:1, hl:"6,14", t:5700, tu:"y", n0:100, half:5700*31557600, listen:false, lastFrame:0, mass:1, mu:"g", formula:"C6H12O6"};
    var PRESETS=[];
    for(var pz in NOTABLE) NOTABLE[pz].forEach(function(r){ PRESETS.push({id:pz+","+r[0], label:nm(+pz)+"-"+r[0]+" ("+hlWords(r[1])+")", s:halfLifeSeconds(r[1])}); });
    PRESETS.push({id:"43,99m",label:TT("Technetium-99m (6.01 hours)"),s:6.01*3600},{id:"9,18",label:TT("Fluorine-18 (109.8 minutes)"),s:109.8*60});
    PRESETS=PRESETS.filter(function(p){ return p.s>0; }).sort(function(a,b){ return a.s-b.s; });
    (function(){ var c14=PRESETS.filter(function(p){ return p.id==="6,14"; })[0]; if(c14){ C.half=c14.s; } })();
    var UNITS=[["s",1,TT("seconds",{})],["min",60,TT("minutes",{})],["h",3600,TT("hours",{})],["d",86400,TT("days",{})],["y",31557600,TT("years",{})],["ky",31557600e3,TT("thousand years")],["My",31557600e6,TT("million years")],["Gy",31557600e9,TT("billion years")]];
    function unitS(u){ for(var i=0;i<UNITS.length;i++) if(UNITS[i][0]===u) return UNITS[i][1]; return 1; }
    function bestUnit(s){ var u=UNITS[0]; UNITS.forEach(function(x){ if(s>=x[1]*0.999) u=x; }); return u; }
    function unitOptions(sel){ return UNITS.map(function(u){ return "<option value=\""+(((u[0])))+"\""+((((u[0]===sel?' selected':''))))+">"+(((u[2])))+"</option>"; }).join(''); }
    function lightCalc(){ var L=lineOf(C.cz,C.nu,C.nl), E=L.E, w=L.w;
      /* the series names belong to hydrogen; He+ and Li2+ have their own */
      var series=C.cz===1?([TT("Lyman"),TT("Balmer"),TT("Paschen"),TT("Brackett"),TT("Pfund"),TT("Humphreys")][C.nl-1]||""):"";
      return {E:E,w:w,series:series,region:w<VIS0?"ultraviolet":(w<=VIS1?"visible":"infrared")}; }
    function calcState(){ var t=C.t*unitS(C.tu); return {k:t/C.half}; }
    /* a number that cannot be used is said so, and its field is marked; it is never quietly swapped for another */
    function calcCheck(P){ var bad=[], msg="", q=function(k){ return P.querySelector('[data-cv="'+k+'"]'); }, num=function(i){ return i&&i.value.trim()!==""&&isFinite(+i.value)?+i.value:NaN; };
      [].forEach.call(P.querySelectorAll(".lb-cform [aria-invalid]"),function(i){ i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); });
      if(C.tab==="light"){ var a=q("nu"), b=q("nl"), nu=num(a), nl=num(b), okU=nu===Math.floor(nu)&&nu>=2&&nu<=9, okL=nl===Math.floor(nl)&&nl>=1&&nl<=8;
        if(!okU) bad.push(a); if(!okL) bad.push(b); if(okU&&okL&&nl>=nu) bad.push(C.last==="nu"?a:b);
        if(bad.length) msg=TT("The electron falls from a higher level (2 to 9) to a lower one (1 to 8). Use whole numbers, with the second smaller than the first."); else { C.nu=nu; C.nl=nl; } }
      else if(C.tab==="decay"){
        if(!(num(q("n0"))>0)){ bad.push(q("n0")); msg=TT("The starting amount must be a number greater than 0."); }
        else if(!(num(q("hv"))>0)){ bad.push(q("hv")); msg=TT("The half-life must be a number greater than 0."); }
        else if(!(num(q("t"))>=0)){ bad.push(q("t")); msg=TT("The time passed must be a number, 0 or more."); } }
      else if(C.tab==="emc"){ if(!(num(q("mass"))>=0)){ bad.push(q("mass")); msg=TT("The mass must be a number, 0 or more."); } }
      bad.forEach(function(i){ if(i){ i.setAttribute("aria-invalid","true"); i.setAttribute("aria-describedby","lbCerr"); } });
      C.err=msg; }
    /* the result in one sentence: what the drawing shows (its text alternative) and what a screen reader hears once the typing stops */
    function calcSay(){
      if(C.err) return C.err;
      if(C.tab==="light"){ var c=lightCalc(); return TT("{atom}: an electron falls from level {nu} to level {nl} and gives off light of {w} nm ({E} eV), {kind, select, ultraviolet {in the ultraviolet} visible {which the eye can see} other {in the infrared}}.",{atom:cap(HY[C.cz].n),nu:C.nu,nl:C.nl,w:fmt(c.w,c.w<100?2:1),E:fmt(c.E,3),kind:c.region}); }
      if(C.tab==="decay"){ var k=calcState().k; return TT("Decay curve: after {t}, {pct} percent is left. That is {k} half-lives.",{t:amount(fmt(C.t,C.t<10?2:0),C.tu),pct:fmt(100*Math.pow(0.5,k),2),k:fmt(k,2)}); }
      if(C.tab==="emc") return TT("A mass of {m} is {E} J of energy.",{m:plain(C.mass)+" "+C.mu,E:sci(C.mass*{u:1.66053906892e-27,mg:1e-6,g:1e-3,kg:1,t:1000}[C.mu]*299792458*299792458,3)});
      try{ return TT("{f}: {M} grams per mole.",{f:C.formula,M:fmt(molar(C.formula),2)}); }catch(e){ return e.message; } }
    var csayT=0;
    function calcOut(){
      var P=pane("calc"), o=P.querySelector(".lb-cout"), vis=P.querySelector(".lb-cvis"), c;
      vis.innerHTML="";
      var cv0=P.querySelector('[data-c="calc"]'), say=calcSay(), sl=P.querySelector('[data-cv="slide"]'); if(cv0) cv0.setAttribute("aria-label",say);
      if(sl) sl.setAttribute("aria-valuetext",TT("{t}, {k} half-lives",{t:amount(fmt(C.t,C.t<10?2:0),C.tu),k:fmt(calcState().k,2)}));
      clearTimeout(csayT); csayT=setTimeout(function(){ var st=P.querySelector("[data-csay]"); var say2=AtomI18N.bidi(say); if(st&&st.textContent!==say2) st.textContent=say2; },500);
      if(C.err){ o.innerHTML="<p class=\"lb-say lb-err\" id=\"lbCerr\">"+esc(C.err)+"</p>"; dirty=true; return; }
      if(C.tab==="light"){ c=lightCalc(); ev("calc:line:"+C.cz+":"+C.nu+"-"+C.nl);
        o.innerHTML="<dl class=\"lb-big\">"+"<div>"+"<dt>"+(((TT("Photon energy"))))+"</dt>"+"<dd>"+((((fmt(c.E,3)))))+" eV"+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Wavelength"))))+"</dt>"+"<dd>"+((((fmt(c.w,c.w<100?2:1)))))+" nm"+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Kind of light"))))+"</dt>"+"<dd>"+(((({ultraviolet:TT("ultraviolet",{}),visible:TT("visible",{}),infrared:TT("infrared",{})}[c.region]))))+"</dd>"+"</div>"+"</dl>"+"<p class=\"lb-say\">"+((((c.series?TT("This line belongs to the {series} series, the lines that end on level {nl}.",{series:c.series,nl:C.nl})+" ":"")+
          (c.region==="visible"?TT("Your eye sees it as {c, select, violet {violet} blue {blue} green {green} yellow {yellow} orange {orange} other {red}}.",{c:(c.w<450?"violet":c.w<495?"blue":c.w<570?"green":c.w<590?"yellow":c.w<620?"orange":"red")}):
            (c.region==="ultraviolet"?TT("Your eye can't see it: it is beyond violet."):TT("Your eye can't see it: it is beyond red.")))+" "+
          TT("E = 13.6 eV × Z² × (1/{nl}² − 1/{nu}²), then λ = hc / E.",{nl:C.nl,nu:C.nu}))))+"</p>"; }
      else if(C.tab==="decay"){ var k=calcState().k, rem=C.n0*Math.pow(0.5,k), bu=bestUnit(C.half);
        ev("calc:decay:half:"+Math.floor(k+1e-6));
        o.innerHTML="<dl class=\"lb-big\">"+"<div>"+"<dt>"+(((TT("Left after {t}",{t:amount(fmt(C.t,C.t<10?2:0),C.tu)}))))+"</dt>"+"<dd>"+((((sci(rem,4)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Fraction left"))))+"</dt>"+"<dd>"+(((((rem/C.n0*100<0.01?sci(rem/C.n0*100,3):fmt(rem/C.n0*100,2))))))+"%"+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Half-lives passed"))))+"</dt>"+"<dd>"+((((fmt(k,2)))))+"</dd>"+"</div>"+"</dl>"+"<p class=\"lb-say\">"+TT("Every half-life, half of what is left decays: N = N₀ × ½<sup>t / t½</sup>. With a half-life of {hl}, no single atom knows when it will go; only the crowd is predictable.",{hl:amount(sci(C.half/bu[1],3),bu[0])})+"</p>"; }
      else if(C.tab==="emc"){ var kg=C.mass*{u:1.66053906892e-27,mg:1e-6,g:1e-3,kg:1,t:1000}[C.mu], E=kg*299792458*299792458;
        o.innerHTML="<dl class=\"lb-big\">"+"<div>"+"<dt>"+((TT("Energy")))+"</dt>"+"<dd>"+(((sci(E,3))))+" J"+"</dd>"+"</div>"+"<div>"+"<dt>"+((TT("In electricity")))+"</dt>"+"<dd>"+(((sci(E/3.6e6,3))))+" kWh"+"</dd>"+"</div>"+"<div>"+"<dt>"+(("As TNT"))+"</dt>"+"<dd>"+(((TT("{n} tons",{n:sci(E/4.184e9,3)}))))+"</dd>"+"</div>"+"</dl>"+"<p class=\"lb-say\">"+((TT("That is enough to power a typical U.S. home, which uses roughly 10,500 kWh of electricity a year, for {E} years. But only matter meeting antimatter turns all of its mass into energy.",{E:sci(E/3.6e6/10500,3)})))+"</p>";
        vis.innerHTML="<h3 class=\"lb-h\">"+TT("How much of the fuel's mass each reaction turns into energy")+"</h3>"+"<ul class=\"lb-bars\">"+([[TT("Matter meets antimatter"),1],[TT("Hydrogen fusing to helium in the Sun"),0.0071],[TT("Deuterium and tritium fusing"),0.00375],[TT("Uranium-235 splitting"),0.00091],[TT("Burning gasoline"),5.1e-10]].map(function(x){
            var wv=Math.max(2,100+Math.log10(x[1])*10); return "<li>"+"<span>"+(((((x[0])))))+"</span><i style=\"--w:"+(((((wv.toFixed(1))))))+"%\"></i><b>"+((((((x[1]>=0.001?fmt(x[1]*100,x[1]>=0.01?1:3):sci(x[1]*100,2)))))))+"%</b>"+"</li>"; }).join(''))+"</ul>"+"<p class=\"lb-note\">"+TT("Bars use a logarithmic scale: each step is ten times smaller.")+"</p>"; }
      else if(C.tab==="molar"){
        try{ var counts=parseFormula(C.formula), tot=0, rows=[];
          ev("calc:molar:"+hill(counts));
          for(var s in counts){ var zz=SYM[s], m=el(zz)[3]*counts[s]; tot+=m; rows.push([zz,counts[s],m]); }
          rows.sort(function(a,b){ return b[2]-a[2]; });
          o.innerHTML="<dl class=\"lb-big\">"+"<div>"+"<dt>"+(((TT("Molar mass"))))+"</dt>"+"<dd>"+((((fmt(tot,tot<100?3:2)))))+" g/mol"+"</dd>"+"</div>"+"<div>"+"<dt>"+(((TT("Atoms in one unit"))))+"</dt>"+"<dd>"+((((rows.reduce(function(a,r){ return a+r[1]; },0)))))+"</dd>"+"</div>"+"</dl>"+"<p class=\"lb-say\">"+(((TT("One mole of it, 6.022 × 10²³ units, weighs {tot} grams. Each element's share of the mass is its atomic mass times how many of its atoms there are.",{tot:fmt(tot,2)}))))+"</p>";
          vis.innerHTML="<h3 class=\"lb-h\">"+((TT("Where the mass is")))+"</h3>"+"<div class=\"lb-stack\" role=\"img\" aria-label=\""+(((esc(rows.map(function(r){ return TT("{El} {pct} percent",{El:nm(r[0]),pct:fmt(r[2]/tot*100,1)}); }).join(", ")))))+"\">"+(((rows.map(function(r){ return "<i style=\"flex-basis:"+((((r[2]/tot*100).toFixed(2))))+"%;--cat:"+(((catC(el(r[0])))))+"\"></i>"; }).join(''))))+"</div>"+"<ul class=\"lb-comp\">"+(((rows.map(function(r){ var e=el(r[0]); return "<li>"+TT("<button type=\"button\" data-pick=\"{r}\" style=\"--cat:{catC}\"><b>{e}</b><span>{e2} × {r2}</span><i style=\"--w:{r3}%\"></i><em>{r4}% of the mass</em>",{r:r[0],catC:catC(e),e:e[1],e2:e[2],r2:r[1],r3:(r[2]/tot*100).toFixed(1),r4:fmt(r[2]/tot*100,1)})+"</button>"+"</li>"; }).join(''))))+"</ul>"+"<p class=\"lb-note\">"+((TT("Pick an element to open its card.")))+"</p>";
          var fi=P.querySelector('[data-cv="formula"]'); if(fi){ fi.removeAttribute("aria-invalid"); fi.removeAttribute("aria-describedby"); }
        }catch(err){ o.innerHTML='<p class="lb-say lb-err" id="lbCerr">'+esc(err.message)+'</p>'; var fj=P.querySelector('[data-cv="formula"]'); if(fj){ fj.setAttribute("aria-invalid","true"); fj.setAttribute("aria-describedby","lbCerr"); } }
      }
      dirty=true;
    }
    /* a preset isotope starts the clock at one half-life */
    function setPreset(id){ var p=PRESETS.filter(function(x){ return x.id===id; })[0]; if(!p) return;
      C.hl=id; C.half=p.s; var u=bestUnit(p.s); C.t=+(p.s/u[1]).toPrecision(4); C.tu=u[0]; calcForm(); ev("calc:decay:"+id); }
    function calcForm(){
      var P=pane("calc"), f=P.querySelector(".lb-cform"), hu=bestUnit(C.half); C.err="";
      if(C.tab==="light") f.innerHTML="<label>"+TT("Atom")+"<select data-cv=\"cz\">"+([1,2,3].map(function(z){ return "<option value=\""+(((z)))+"\""+((((C.cz===z?' selected':''))))+">"+(((cap(HY[z].n))))+"</option>"; }).join(''))+"</select>"+"</label>"+"<label>"+TT("Electron falls from level")+"<input type=\"number\" min=\"2\" max=\"9\" data-cv=\"nu\" value=\""+(C.nu)+"\">"+"</label>"+"<label>"+TT("down to level")+"<input type=\"number\" min=\"1\" max=\"8\" data-cv=\"nl\" value=\""+(C.nl)+"\">"+"</label>"+"<div class=\"lb-chips\">"+([[3,2,TT("Hydrogen-alpha (red)")],[4,2,TT("Hydrogen-beta")],[2,1,TT("Lyman-alpha (ultraviolet)")],[4,3,TT("Paschen-alpha (infrared)")]].map(function(x){ return "<button type=\"button\" data-lpre=\""+(((x[0])))+","+(((x[1])))+"\">"+(((x[2])))+"</button>"; }).join(''))+"</div>"+"<button type=\"button\" class=\"lb-btn\" data-tone=\"1\">"+TT("Hear this line")+"</button>";
      else if(C.tab==="decay") f.innerHTML="<label>"+((TT("Isotope")))+"<select data-cv=\"preset\">"+"<option value=\"\">"+((TT("Your own half-life")))+"</option>"+(((PRESETS.map(function(p){ return "<option value=\""+(((p.id)))+"\""+((((C.hl===p.id?' selected':''))))+">"+(((esc(p.label))))+"</option>"; }).join(''))))+"</select>"+"</label>"+"<label>"+((TT("Starting amount")+"<input type=\"number\" min=\"0\" step=\"any\" data-cv=\"n0\" value=\""+(plain(C.n0))+"\">"))+"</label>"+"<label>"+((TT("Half-life")+"<span class=\"lb-pair\">"+"<input type=\"number\" min=\"0\" step=\"any\" data-cv=\"hv\" value=\""+(plain(C.half/hu[1]))+"\">"))+"<select data-cv=\"hu\" aria-label=\""+((TT("Half-life unit")))+"\">"+(((unitOptions(hu[0]))))+"</select>"+"</span>"+"</label>"+"<label>"+((TT("Time passed")+"<span class=\"lb-pair\">"+"<input type=\"number\" min=\"0\" step=\"any\" data-cv=\"t\" value=\""+(plain(C.t))+"\">"))+"<select data-cv=\"tu\" aria-label=\""+((TT("Time unit")))+"\">"+(((unitOptions(C.tu))))+"</select>"+"</span>"+"</label>"+"<label>"+((TT("Or slide through time")+"<input type=\"range\" min=\"0\" max=\"500\" data-cv=\"slide\" value=\""+(Math.round(Math.min(500,C.t*unitS(C.tu)/C.half*100)))+"\">"))+"</label>"+"<button type=\"button\" class=\"lb-btn\" data-listen aria-pressed=\""+(((C.listen)))+"\">"+((((C.listen?TT("Stop the counter"):TT("Listen like a Geiger counter")))))+"</button>";
      else if(C.tab==="emc") f.innerHTML="<label>"+((TT("Mass")+"<span class=\"lb-pair\">"+"<input type=\"number\" min=\"0\" step=\"any\" data-cv=\"mass\" value=\""+(plain(C.mass))+"\">"))+"<select data-cv=\"mu\" aria-label=\""+((TT("Mass unit")))+"\">"+((([["u",TT("atomic mass units")],["mg",TT("milligrams",{})],["g",TT("grams",{})],["kg",TT("kilograms",{})],["t",TT("metric tons",{})]].map(function(u){ return "<option value=\""+(((u[0])))+"\""+((((u[0]===C.mu?' selected':''))))+">"+(((u[1])))+"</option>"; }).join(''))))+"</select>"+"</span>"+"</label>"+"<div class=\"lb-chips\">"+((([[1,"g",TT("A paper clip, about 1 g")],[0.5,"g",TT("A raisin")],[4.3e9,"kg",TT("What the Sun turns to light each second")],[1,"u",TT("One atomic mass unit")]].map(function(x){ return "<button type=\"button\" data-em=\""+(((x[0])))+","+(((x[1])))+"\">"+(((x[2])))+"</button>"; }).join(''))))+"</div>";
      else f.innerHTML="<label>"+(TT("Type a chemical formula"))+"<input class=\"lb-input\" data-cv=\"formula\" value=\""+((esc(C.formula)))+"\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\""+(TT("For example H2O or Ca(OH)2"))+"\">"+"</label>"+"<div class=\"lb-chips\">"+((["H2O","CO2","NaCl","C6H12O6","CaCO3","Fe2O3","C8H10N4O2","CuSO4·5H2O"].map(function(x){ return "<button type=\"button\" data-fm=\""+(((x)))+"\">"+(((x.replace(/([A-Za-z)])(\d+)/g,"$1<sub>$2</sub>"))))+"</button>"; }).join('')))+"</div>";
    }
    function drawCalc(now){
      var c=host.querySelector('[data-c="calc"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(); g.clearRect(0,0,w,h); g.font="500 14px Archivo, sans-serif";
      if(C.tab==="light"){
        var c0=lightCalc(), top=24, bot=h-36, lv=function(n){ var E=-13.6*C.cz*C.cz/(n*n), Emin=-13.6*C.cz*C.cz; return top+(bot-top)*(E/Emin); };
        for(var n=1;n<=7;n++){ var y=lv(n); g.strokeStyle=(n===C.nu||n===C.nl)?T.ink:T.ink3; g.lineWidth=(n===C.nu||n===C.nl)?2:1; g.beginPath(); g.moveTo(80,y); g.lineTo(w*0.62,y); g.stroke();
          if(n<=4||n===C.nu||n===C.nl){ g.fillStyle=T.ink2; label(g,"n = "+n,40,y+5,T); } }
        var x=w*0.38, y1=lv(C.nu), y2=lv(C.nl), lineCol=c0.region==="visible"?wlRGB(c0.w):T.ink2;
        g.strokeStyle=lineCol; g.fillStyle=lineCol; g.lineWidth=3; g.beginPath(); g.moveTo(x,y1); g.lineTo(x,y2-8); g.stroke(); g.beginPath(); g.moveTo(x-7,y2-12); g.lineTo(x+7,y2-12); g.lineTo(x,y2-1); g.fill();
        var sx=w*0.68, sw=w-sx-16, sy=top, sh=bot-top, span=VIS1-VIS0;
        g.fillStyle=T.light?"#fff":"#000"; g.fillRect(sx,sy,sw,sh);
        for(var i=0;i<sh;i++){ var wl=VIS0+span*i/sh; g.globalAlpha=0.18; g.fillStyle=wlRGB(wl); g.fillRect(sx,sy+i,sw,1); } g.globalAlpha=1;
        if(c0.region==="visible"){ var ly=sy+sh*(c0.w-VIS0)/span; g.fillStyle=wlRGB(c0.w); g.fillRect(sx,ly-2,sw,4); }
        g.fillStyle=T.ink2; label(g,VIS0+" nm",sx+sw/2,sy-6,T); label(g,VIS1+" nm",sx+sw/2,sy+sh+18,T);
        if(c0.region!=="visible"){ g.fillStyle=T.ink; label(g,c0.w<VIS0?TT("beyond violet"):TT("beyond red"),sx+sw/2,c0.w<VIS0?sy+16:sy+sh-6,T); }
        return false;
      }
      if(C.tab==="decay"){
        var k=calcState().k, kmax=Math.max(5,Math.ceil(k)), pl=46, pr=14, pt=16, pb=34, W=w-pl-pr, H=(h-pt-pb)*0.48;
        g.strokeStyle=T.ink3; g.lineWidth=1; g.beginPath(); g.moveTo(pl,pt); g.lineTo(pl,pt+H); g.lineTo(pl+W,pt+H); g.stroke();
        g.beginPath(); for(var j=0;j<=200;j++){ var xx=pl+W*j/200, yy=pt+H*(1-Math.pow(0.5,kmax*j/200)); if(j) g.lineTo(xx,yy); else g.moveTo(xx,yy); } g.strokeStyle=col("calc"); g.lineWidth=2.5; g.stroke();
        var mx=pl+W*Math.min(1,k/kmax), my=pt+H*(1-Math.pow(0.5,Math.min(k,kmax)));
        g.setLineDash([4,4]); g.strokeStyle=T.ink2; g.lineWidth=1; g.beginPath(); g.moveTo(mx,pt+H); g.lineTo(mx,my); g.lineTo(pl,my); g.stroke(); g.setLineDash([]);
        g.fillStyle=T.ink; g.beginPath(); g.arc(mx,my,5,0,6.2832); g.fill();
        g.fillStyle=T.ink2; label(g,"100%",pl-22,pt+10,T); label(g,"0",pl-10,pt+H,T);
        for(var hh=1;hh<=kmax;hh++){ if(kmax<=10||hh%2===0) label(g,String(hh),pl+W*hh/kmax,pt+H+18,T); }
        label(g,"half-lives",pl+W-34,pt+H+32,T);
        /* 400 atoms, each with its own random moment to decay */
        var cols=40, rows=10, cs=Math.min(W/cols,(h-pt-H-pb-30)/rows), ox=pl, oy=pt+H+44, rr=rng(7), live=0;
        for(var a=0;a<cols*rows;a++){ var td=-Math.log(1-rr())/Math.LN2, gone=td<k; if(!gone) live++;
          g.fillStyle=gone?T.ink3:col("calc"); g.globalAlpha=gone?0.35:1; g.beginPath(); g.arc(ox+(a%cols+0.5)*cs,oy+(Math.floor(a/cols)+0.5)*cs,cs*0.32,0,6.2832); g.fill(); }
        g.globalAlpha=1;
        /* the counter clicks at a rate set by how many atoms are left, measured
           in real time so a faster screen doesn't click faster */
        if(C.listen){ var dt=C.lastFrame?Math.min(100,now-C.lastFrame):16; C.lastFrame=now; var rate=Math.min(30,0.5+22*live/400); if(Math.random()<rate*dt/1000) Sound.click(); return true; }
        C.lastFrame=0; return false;
      }
      return false;
    }
    BUILD.calc=function(P){
      P.innerHTML="<div class=\"lb-subtabs\" role=\"group\" aria-label=\""+(TT("Calculator"))+"\">"+((CALCS.map(function(c){ return "<button type=\"button\" data-ct=\""+(((((c[0])))))+"\" aria-pressed=\""+((((((C.tab===c[0]))))))+"\">"+(((((c[1])))))+"</button>"; }).join('')))+"</div>"+"<div class=\"lb-cols calc\">"+"<div class=\"lb-cside\">"+"<form class=\"lb-cform\">"+"</form>"+"<div class=\"lb-cout\">"+"</div>"+"<p class=\"lb-vh\" role=\"status\" data-csay>"+"</p>"+"</div>"+"<div class=\"lb-cright\">"+"<div class=\"lb-stagewrap\">"+"<canvas class=\"lb-cv\" data-c=\"calc\" role=\"img\" aria-label=\""+(TT("A drawing of the calculation"))+"\">"+"</canvas>"+"</div>"+"<div class=\"lb-cvis\">"+"</div>"+"</div>"+"</div>";
      P.querySelector(".lb-cform").addEventListener("submit",function(e){ e.preventDefault(); });
      function setTab(t){ C.tab=t; [].forEach.call(P.querySelectorAll("[data-ct]"),function(b){ b.setAttribute("aria-pressed",b.getAttribute("data-ct")===t?"true":"false"); });
        P.setAttribute("data-calc",t); calcForm(); calcOut(); ev("calc:"+t); if(t==="decay"&&C.hl) ev("calc:decay:"+C.hl); }
      /* a calculator counts as used once the reader has put a number of their own into it */
      function used(){ C.own=true; if(!Progress.data().calc[C.tab]) celebrate(Progress.mark("calc",0,C.tab)); }
      P.addEventListener("click",function(e){ var t=e.target.closest("[data-ct]"), lp=e.target.closest("[data-lpre]"), em=e.target.closest("[data-em]"), fm=e.target.closest("[data-fm]"), pk=e.target.closest("[data-pick]");
        if(t) setTab(t.getAttribute("data-ct"));
        if(lp){ var v=lp.getAttribute("data-lpre").split(","); C.nu=+v[0]; C.nl=+v[1]; C.cz=1; used(); calcForm(); calcOut(); }
        if(em){ var m=em.getAttribute("data-em").split(","); C.mass=+m[0]; C.mu=m[1]; used(); calcForm(); calcOut(); }
        if(fm){ C.formula=fm.getAttribute("data-fm"); used(); calcForm(); calcOut(); }
        if(pk){ Z=+pk.getAttribute("data-pick"); if(opt.card) opt.card(Z); else if(opt.select) opt.select(Z); }
        if(e.target.closest("[data-tone]")){ var c0=lightCalc(); if(c0.w>=250&&c0.w<=1500){ Sound.tone(lightHz(c0.w),Sound.now()+0.02,1.2,0.3); toast(TT("A tone 40 octaves below this light: {fmt} Hz.",{fmt:fmt(lightHz(c0.w),0)})); } else toast(TT("This line is far outside visible light, so its tone would be out of hearing range.")); }
        if(e.target.closest("[data-listen]")){ C.listen=!C.listen; if(C.listen) Sound.now(); calcForm(); dirty=true; var lb=P.querySelector("[data-listen]"); if(lb) lb.focus(); ev("calc:listen"); }
      });
      P.addEventListener("input",function(e){ var i=e.target.closest("[data-cv]"); if(!i) return; var k=i.getAttribute("data-cv"), v=i.value;
        C.last=k; used();
        if(k==="cz") C.cz=+v;
        if(k==="preset"&&v) setPreset(v);
        if(k==="n0") C.n0=Math.max(0,+v||0);
        if(k==="hv"){ C.half=Math.max(1e-6,(+v||1)*unitS(P.querySelector('[data-cv="hu"]').value)); C.hl=""; }
        if(k==="hu"){ C.half=Math.max(1e-6,(+P.querySelector('[data-cv="hv"]').value||1)*unitS(v)); C.hl=""; }
        if(k==="t") C.t=Math.max(0,+v||0); if(k==="tu") C.tu=v;
        if(k==="slide"){ var secs=+v/100*C.half, u2=bestUnit(C.half); C.tu=u2[0]; C.t=+(secs/u2[1]).toPrecision(4); var ti=P.querySelector('[data-cv="t"]'), tu=P.querySelector('[data-cv="tu"]'); if(ti) ti.value=plain(C.t); if(tu) tu.value=C.tu; }
        if(k==="mass") C.mass=Math.max(0,+v||0); if(k==="mu") C.mu=v; if(k==="formula") C.formula=v;
        calcCheck(P); calcOut(); });
      setTab(C.tab);
    };

    /* ======================================================== Workbench */
    var sims=null;
    BUILD.bench=function(P){
      if(typeof AtomSims==="undefined"){ P.innerHTML="<p class=\"lb-say\">"+TT("The workbench is not available here.")+"</p>"; return; }
      P.innerHTML="<p class=\"lb-note\">"+TT("Three experiments with the physics running live: fuse two nuclei, bond two protons with one electron, or build a battery from its electrodes.")+"</p>"+"<div class=\"lb-sims\">"+"</div>";
      sims=AtomSims.mount(P.querySelector(".lb-sims"),{calm:opt.calm, theme:opt.simTheme||opt.theme, onEvent:opt.onEvent, pick:function(z){ if(opt.card) opt.card(z); }});
    };

    /* ======================================================== Hear */
    var H={z:0, chosen:false, playing:[], until:0, guess:null, right:0, tries:0};
    function lineEls(){ var out=[1]; for(var k in LINES) if(out.indexOf(+k)<0) out.push(+k); return out.sort(function(a,b){ return a-b; }); }
    function chord(z){
      var lines=visLines(z); if(!lines.length) return 0;
      var mx=Math.max.apply(null,lines.map(function(p){ return p[1]; })), t0=Sound.now()+0.05, nowMs=performance.now();
      H.playing=[];
      lines.forEach(function(p,i){ var gain=0.08+0.22*Math.sqrt(p[1]/mx), at=t0+i*0.22; Sound.tone(lightHz(p[0]),at,0.6,gain); H.playing.push({w:p[0],t:nowMs+i*220,d:600}); });
      var tc=t0+lines.length*0.22+0.2; lines.forEach(function(p){ Sound.tone(lightHz(p[0]),tc,2.2,0.05+0.12*Math.sqrt(p[1]/mx)); H.playing.push({w:p[0],t:nowMs+(tc-t0)*1000,d:2200}); });
      H.until=nowMs+(tc-t0)*1000+2300; dirty=true; return lines.length;
    }
    /* what the spectrum canvas shows, in words: the element and its strongest visible lines, or that it is hidden */
    function hearLabel(){ var cv=host.querySelector('[data-c="hear"]'); if(!cv) return; var G=H.guess, z=G?G.z:(H.z||Z), L=visLines(z), t;
      if(G&&!G.done) t=TT("The spectrum of a mystery element, hidden until you guess.");
      else if(!L.length) t=TT("{El} has no lines in visible light that Atom can draw.",{El:cap(lc(z)),z:z});
      else t=TT("{El}'s visible spectrum: {n, plural, one {# line} other {# lines}}. The strongest: {list}.",{El:cap(lc(z)),z:z,n:L.length,list:AtomI18N.list(L.slice().sort(function(a,b){ return b[1]-a[1]; }).slice(0,6).sort(function(a,b){ return b[0]-a[0]; }).map(function(p){ var w=p[0];
        return TT("{w} nm ({c, select, violet {violet} blue {blue} green {green} yellow {yellow} orange {orange} other {red}})",{w:fmt(w,1),c:(w<450?"violet":w<495?"blue":w<570?"green":w<590?"yellow":w<620?"orange":"red")}); }))});
      if(cv.getAttribute("aria-label")!==t) cv.setAttribute("aria-label",t); }
    function playLight(z){
      if(!PTable.lineList(z)){ toast(TT("Atom has no measured spectrum for {el} yet.",{el:lc(z),z:z})); return; }
      H.z=z; var n=chord(z); if(!n){ toast(TT("{El}'s strongest lines are outside visible light.",{El:cap(lc(z)),z:z})); return; }
      if(!SHOWN){ var got=Progress.mark("heard",z); celebrate(got); } ev("hear:"+z); hearLabel();
      var say=pane("hear").querySelector(".lb-hsay"); if(say) say.textContent=TT("{El}: {n} visible {n, plural, one {line} other {lines}}, played from red to violet, then all together.",{El:cap(lc(z)),n:n,z:z});
    }
    function playShells(z){
      var c=fillOrder(configOf(z)), t=Sound.now()+0.05, scale=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36,38,40,43], nowMs=performance.now();
      H.z=z; H.playing=[];
      c.forEach(function(sub,si){ for(var k=0;k<sub[2];k++){ Sound.tone(196*Math.pow(2,scale[Math.min(si,scale.length-1)]/12),t,0.18,0.18,"triangle"); t+=0.09; } t+=0.18; });
      H.until=nowMs+(t-Sound.now())*1000; dirty=true;
      var say=pane("hear").querySelector(".lb-hsay"); if(say) say.textContent=TT("{El}'s {n, plural, one {# electron} other {# electrons}}, one note each, in the order they fill: {cfg}. Each new subshell plays a step higher; the pauses are where one subshell ends.",{z:z,n:z,cfg:c.map(function(x){ return x[0]+"spdf"[x[1]]+x[2]; }).join(" ")});
      ev("hear:shells:"+z);
    }
    /* name it by ear: a mystery element's chord, four names to choose from */
    function guessNew(){
      var pool=lineEls().filter(function(z){ return visLines(z).length>=2; }), z=pool[Math.floor(Math.random()*pool.length)], opts=[z];
      while(opts.length<4){ var o=pool[Math.floor(Math.random()*pool.length)]; if(opts.indexOf(o)<0) opts.push(o); }
      opts.sort(function(a,b){ return a-b; }); H.guess={z:z, opts:opts, done:false}; H.z=0;
      renderGuess(); chord(z); ev("hear:guess");
    }
    function renderGuess(){
      var P=pane("hear"), g=P.querySelector(".lb-guess"), G=H.guess;
      if(!G){ g.innerHTML=''; hearLabel(); return; }
      hearLabel();
      g.innerHTML="<p class=\"lb-qtext\">"+TT("Which element made that light?")+"</p>"+"<div class=\"lb-choices\">"+(G.opts.map(function(z){ return "<button type=\"button\" class=\"lb-choice\" data-gz=\""+(((z)))+"\""+((((G.done?' disabled':''))))+">"+(((esc(nm(z)))))+"</button>"; }).join(''))+"</div>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn\" data-hp=\"replay\""+((G.done?' hidden':''))+">"+TT("Play it again")+"</button>"+(G.done?"<button type=\"button\" class=\"lb-btn go\" data-hp=\"guess\">"+TT("Another one")+"</button>":'')+TT("<span class=\"lb-score\">{right} of {tries} by ear</span>",{right:H.right,tries:H.tries})+"</div>";
    }
    function drawHear(now){
      var c=host.querySelector('[data-c="hear"]'); if(!c||!c.offsetParent) return false;
      var f=fit(c), g=f.g, w=f.w, h=f.h, T=th(), G=H.guess, hidden=G&&!G.done, z=G?G.z:(H.z||Z), L=PTable.lineList(z); g.clearRect(0,0,w,h);
      var x0=16, x1=w-16, y0=26, y1=h-36, span=VIS1-VIS0;
      g.fillStyle=T.light?"#fff":"#000"; g.fillRect(x0,y0,x1-x0,y1-y0);
      if(L&&!hidden) L.lines.forEach(function(p){ if(p[0]<VIS0||p[0]>VIS1) return; var x=x0+(x1-x0)*(p[0]-VIS0)/span, hot=0;
        H.playing.forEach(function(q){ if(Math.abs(q.w-p[0])<0.01&&now>=q.t&&now<=q.t+q.d) hot=1-(now-q.t)/q.d; });
        g.globalAlpha=Math.min(1,0.45+0.55*Math.min(1,p[1])+hot*0.4); g.fillStyle=T.light?"#111":wlRGB(p[0]); g.fillRect(x-1.5-hot*3,y0,3+hot*6,y1-y0); g.globalAlpha=1; });
      g.fillStyle=T.ink2; g.font="500 14px Archivo, sans-serif"; label(g,TT("{VIS0} nm violet",{VIS0:VIS0}),x0+48,y1+22,T); label(g,TT("red {VIS1} nm",{VIS1:VIS1}),x1-44,y1+22,T);
      g.fillStyle=T.ink; label(g,hidden?TT("A mystery element: listen, then guess"):(L?(L.computed?TT("{El} (computed)",{z:z,El:nm(z)}):TT("{El} (measured)",{z:z,El:nm(z)})):TT("No spectrum for {Name}",{Name:nm(z),z:z})),(x0+x1)/2,y0-8,T);
      return now<H.until;
    }
    BUILD.hear=function(P){
      P.innerHTML="<p class=\"lb-note\">"+TT("Sound plays only when you press a button. Each line in an element's light becomes a tone exactly 40 octaves below the light itself, so redder light plays lower, violet light higher, and every element has its own chord with the light's real proportions.")+"</p>"+"<div class=\"lb-stagewrap hear\">"+"<canvas class=\"lb-cv\" data-c=\"hear\" role=\"img\" aria-label=\""+esc(TT("The element's visible spectrum"))+"\">"+"</canvas>"+"</div>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn go\" data-hp=\"light\">"+TT("<span>Play <span class=\"lb-hname\"></span>’s light</span>")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-hp=\"shells\">"+TT("Play its electrons filling in")+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-hp=\"guess\">"+TT("Guess by ear")+"</button>"+"<button type=\"button\" class=\"lb-btn ghost\" data-hp=\"stop\">"+TT("Stop")+"</button>"+"<label class=\"lb-vol\">"+TT("Volume [[sound]]")+"<input type=\"range\" min=\"0\" max=\"100\" value=\"50\" data-vol>"+"</label>"+"</div>"+"<div class=\"lb-guess\" aria-live=\"polite\">"+"</div>"+"<p class=\"lb-say lb-hsay\" aria-live=\"polite\">"+"</p>"+"<h3 class=\"lb-h\">"+TT("Elements with measured light")+"</h3>"+"<div class=\"lb-chips lb-hchips\">"+(lineEls().map(function(z){ return "<button type=\"button\" data-hz=\""+(((z)))+"\">"+(((el(z)[1])))+" <span>"+(((nm(z))))+"</span>"+"</button>"; }).join(''))+"</div>"+((Sound.ok()?'':"<p class=\"lb-say lb-err\">"+TT("This browser can't play sound.")+"</p>"));
      P.addEventListener("click",function(e){ var p=e.target.closest("[data-hp]"), hz=e.target.closest("[data-hz]"), gz=e.target.closest("[data-gz]");
        if(hz){ H.guess=null; renderGuess(); H.z=+hz.getAttribute("data-hz"); H.chosen=true; REFRESH.hear(); playLight(H.z); }
        if(gz&&H.guess&&!H.guess.done){ var G=H.guess, pick=+gz.getAttribute("data-gz"), ok=pick===G.z; G.done=true; H.tries++; if(ok) H.right++;
          renderGuess(); [].forEach.call(P.querySelectorAll("[data-gz]"),function(b){ var v=+b.getAttribute("data-gz"); if(v===G.z) b.classList.add("ok"); else if(v===pick) b.classList.add("bad"); });
          var say=P.querySelector(".lb-hsay"); var strong=AtomI18N.list(visLines(G.z).slice().sort(function(a,b){ return b[1]-a[1]; }).slice(0,3).map(function(x){ return fmt(x[0],0)+" nm"; }));
          say.textContent=ok?TT("Right: {el}. Its strongest visible lines are {lines}.",{z:G.z,lines:strong}):
            TT("It was {el}, not {other}. Its strongest visible lines are {lines}.",{z:G.z,other:AtomI18N.theEl(pick),lines:strong});
          if(ok){ var got=Progress.mark("ear",G.z); celebrate(got); } Progress.mark("heard",G.z); ev("hear:guess:"+(ok?"right":"wrong")); dirty=true;
          var nx=P.querySelector('[data-hp="guess"].go'); if(nx) nx.focus(); }
        if(p){ var k=p.getAttribute("data-hp"), z=H.z||Z;
          if(k==="light"){ H.guess=null; renderGuess(); playLight(z); }
          if(k==="shells"){ H.guess=null; renderGuess(); playShells(z); }
          if(k==="guess") guessNew();
          if(k==="replay"&&H.guess) chord(H.guess.z);
          if(k==="stop"){ Sound.stop(); H.until=0; H.playing=[]; } } });
      P.addEventListener("input",function(e){ if(e.target.matches("[data-vol]")) Sound.setVol(+e.target.value/100); });
    };
    REFRESH.hear=function(){ var P=pane("hear"), z=H.z||Z, n=P.querySelector(".lb-hname"); if(n) n.textContent=n.getAttribute("data-el")?String(AtomI18N.formed(AtomI18N.el(z),n.getAttribute("data-el"))):nm(z); hearLabel(); dirty=true; };

    /* ======================================================== You */
    var askReset=false;
    function progressHTML(){
      var s=Progress.stats(), Pd=Progress.data(), names=function(o){ return Object.keys(o).map(Number).sort(function(a,b){ return a-b; }).map(function(z){ return nm(z); }).join(", ")||TT("none yet"); };
      var ch=Object.keys(Pd.challenges).map(function(k){ var c=Pd.challenges[k]; return "<li>"+TT("{k}: best {score} of {n}",{k:esc(k),score:c.score,n:c.n})+"</li>"; }).join('');
      return "<h1>"+TT("Atom: my progress")+"</h1>"+"<p>"+(esc(AtomI18N.date()))+"</p>"+"<ul>"+"<li>"+TT("Elements explored: {seen} of 118",{seen:s.seen})+"</li>"+"<li>"+TT("Elements built: {built}",{built:s.built})+"</li>"+"<li>"+TT("Elements mastered: {mastered}",{mastered:s.mastered})+"</li>"+"<li>"+TT("Orbital boxes filled: {orbitals}",{orbitals:s.orbitals})+"</li>"+"<li>"+TT("Right answers: {right} (best streak {best})",{right:s.right,best:s.best})+"</li>"+"<li>"+TT("Days explored: {days} (current streak {streak})",{days:s.days,streak:s.streak})+"</li>"+"<li>"+TT("Steps of The math answered right: {n} of 10",{n:s.math})+"</li>"+"</ul>"+(lessonLines().length?"<h2>"+TT("Lessons")+"</h2>"+"<ul>"+lessonLines().map(function(t){ return "<li>"+esc(t)+"</li>"; }).join('')+"</ul>":'')+"<h2>"+TT("Mastered")+"</h2>"+"<p>"+(esc(names(Pd.mastered)))+"</p>"+"<h2>"+TT("Built")+"</h2>"+"<p>"+(esc(names(Pd.built)))+"</p>"+"<h2>"+TT("Badges")+"</h2>"+"<ul>"+(Progress.badges.filter(function(b){ return Progress.has(b.id); }).map(function(b){ return '<li>'+esc(b.name)+': '+esc(b.desc)+'</li>'; }).join(''))+"</ul>"+((ch?"<h2>"+TT("Challenges")+"</h2>"+"<ul>"+(ch)+"</ul>":''))+"<p>"+TT("Kept on this device by Atom (normansrule.github.io/atom). Nothing was sent anywhere.")+"</p>";
    }
    /* one line per lesson that has been started: its exit check and its steps, as the lesson pane, the printout, and a turn-in code tell it */
    function lessonLine(i,exit,n,steps,m,old){ return old?TT("Lesson {i}: finished (this older code has no score)",{i:i}):(exit==null?TT("Lesson {i}: no exit check yet, {s} of {m} steps",{i:i,s:steps,m:m}):TT("Lesson {i}: exit check {a} of {n}, {s} of {m} steps",{i:i,a:exit,n:n,s:steps,m:m})); }
    function lessonLines(){ var out=[]; LESSONS.forEach(function(L,i){ var st=lessonState(L.id), ex=st.exit, n=lessonDoneCount(L); if(ex||n) out.push(lessonLine(i+1,ex?ex.score:null,ex?ex.n:0,n,lessonSteps(L)-1)); }); return out; }
    /* turn-in codes, one per line; whatever stands before a code on its line (a name, a seat number) labels its row */
    function codeRows(text){ return String(text||"").split(/[\r\n]+/).map(function(line){ line=line.trim(); if(!line) return null;
        var m=/A[234]\.\S+/.exec(line), s=m?Progress.readCode(m[0]):null, who=(m?line.slice(0,m.index):line).replace(/[\s:;,=|\-]+$/,"").trim();
        if(!s) return {bad:line.slice(0,40)};
        var ls=s.detail?s.detail.map(function(d,i){ var L=lessonOf(d.id), ch=L&&challengeParse(exitCode(L)); return d.exit==null&&!d.steps?"":lessonLine(i+1,d.exit,ch?ch.n:6,d.steps,L?lessonSteps(L)-1:4); }).filter(Boolean)
          :(s.lessons||[]).map(function(id){ return lessonLine(Progress.lessonIds.indexOf(id)+1,null,0,0,0,true); });
        return {cells:[who||"—",s.date,s.seen,s.built,s.mastered,s.right,s.streak,s.mastList.map(function(z){ return el(z)[1]; }).join(" ")||TT("none",{}),ls.join("; ")||"—",s.math==null?"—":TT("{n} of 10",{n:s.math})]}; }).filter(Boolean); }
    var CODE_HEAD=[TT("Name",{}),TT("Date",{}),TT("Explored"),TT("Built"),TT("Mastered"),TT("Right"),TT("Streak"),TT("Mastered elements"),TT("Lessons"),TT("The math")];
    BUILD.you=function(P){
      P.innerHTML='<div class="lb-you"></div>';
      P.addEventListener("click",function(e){ var b=e.target.closest("[data-yz]"), a=e.target.closest("[data-ya]");
        if(b&&opt.card) opt.card(+b.getAttribute("data-yz"));
        if(a){ var k=a.getAttribute("data-ya"), dz=Progress.daily().z;
          if(k==="card"&&opt.card) opt.card(dz);
          if(k==="build") buildGoal(dz,commonA(dz)-dz,dz);
          if(k==="quiz"){ Z=dz; if(opt.select) opt.select(dz); Qs.mode="this"; show("predict"); nextQuestion(true); }
          if(k==="review"){ Qs.mode="review"; show("predict"); nextQuestion(true); }
          if(k==="print") printHTML(progressHTML());
          if(k==="reset"){ askReset=true; REFRESH.you(); var y=P.querySelector('[data-ya="reset-yes"]'); if(y) y.focus(); }
          if(k==="reset-no"){ askReset=false; REFRESH.you(); var r=P.querySelector('[data-ya="reset"]'); if(r) r.focus(); }
          if(k==="reset-yes"){ askReset=false; Progress.reset(); warnUnread(); toast(TT("Your progress on this device is erased.")); }
          if(k==="export"){ var ta=P.querySelector("[data-yexport]"); ta.hidden=false; ta.value=Progress.exportJSON(); ta.focus(); ta.select();
            try{ var blob=new Blob([ta.value],{type:"application/json"}), a2=D.createElement("a"); a2.href=URL.createObjectURL(blob); a2.download="atom-progress-"+new Date().toISOString().slice(0,10)+".json"; D.body.appendChild(a2); a2.click(); setTimeout(function(){ URL.revokeObjectURL(a2.href); a2.remove(); },2000); }catch(e){}   /* i18n:skip */
            copyText(ta.value,ta,function(ok){ toast(ok?TT("Your progress is copied, and a file was offered. Paste or open it in Atom on another device."):TT("Select the text and copy it, or use the file.")); }); }
          if(k==="import"){ YIMP=true; var ti=P.querySelector("[data-yimport]"); ti.hidden=false; ti.focus(); }
          if(k==="import-go"){ var tv=P.querySelector("[data-yimport]").value, err=tv.trim()?Progress.importJSON(tv,true):TT("Paste a saved progress file first, or choose the file."); toast(err||merged()); if(!err){ YIMP=false; REFRESH.you(); } }
          if(k==="code"){ var cd=Progress.code(); copyText(cd,null,function(ok){ toast(ok?TT("Turn-in code copied: {cd}",{cd:cd}):TT("Your code is {cd}",{cd:cd})); }); }
          if(k==="read"||k==="readcopy"){ var rows=codeRows(P.querySelector("[data-yread]").value);
            if(k==="readcopy"){ var good=rows.filter(function(r){ return r.cells; }); if(!good.length){ toast(TT("Read some codes first.")); return; }
              copyText([CODE_HEAD.join("\t")].concat(good.map(function(r){ return r.cells.join("\t"); })).join("\n"),null,function(ok){ toast(ok?TT("Table copied. Paste it into a spreadsheet."):TT("Could not copy the table. Select it and copy it by hand.")); }); return; }
            P.querySelector(".lb-ytable").innerHTML=rows.length?"<div class=\"lb-tscroll\" tabindex=\"0\" role=\"group\" aria-label=\""+esc(TT("Turn-in codes, read"))+"\">"+"<table class=\"lb-table\">"+"<thead>"+"<tr>"+CODE_HEAD.map(function(h){ return "<th scope=\"col\">"+esc(h)+"</th>"; }).join('')+"</tr>"+"</thead>"+"<tbody>"+(rows.map(function(r){ return r.cells?"<tr>"+r.cells.map(function(c,i){ return (i?"<td>":"<th scope=\"row\">")+esc(c)+(i?"</td>":"</th>"); }).join('')+"</tr>":"<tr>"+"<td colspan=\"10\">"+TT("Not a valid code: {esc}",{esc:esc(r.bad)})+"</td>"+"</tr>"; }).join(''))+"</tbody>"+"</table>"+"</div>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn sm\" data-ya=\"readcopy\">"+TT("Copy as a table")+"</button>"+"</div>":"<p class=\"lb-note\" role=\"status\">"+TT("Paste at least one code first.")+"</p>"; } } });
      P.addEventListener("change",function(e){ var fi=e.target.closest("[data-yfile]"); if(!fi||!fi.files||!fi.files[0]) return;
        var rd=new FileReader(); rd.onload=function(){ var err=Progress.importJSON(rd.result,true); toast(err||merged()); if(!err){ YIMP=false; REFRESH.you(); } }; rd.readAsText(fi.files[0]); });
      /* your table is one stop for the Tab key; the arrow keys move inside it */
      P.addEventListener("keydown",function(e){ var t=e.target.closest&&e.target.closest("[data-yz]"); if(!t) return;
        var d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key]; if(!d) return; e.preventDefault();
        var z0=+t.getAttribute("data-yz"), p0=PTable.pos(z0), best=0, bd=1e9;
        for(var z=1;z<=118;z++){ var p=PTable.pos(z), dr=p.r-p0.r, dc=p.c-p0.c; if(d[0]&&Math.sign(dr)!==d[0]) continue; if(d[1]&&Math.sign(dc)!==d[1]) continue;
          var cost=d[0]?Math.abs(dr)*4+Math.abs(dc)*1.5:Math.abs(dc)*4+Math.abs(dr)*9; if(cost<bd){ bd=cost; best=z; } }
        if(best){ var nb=P.querySelector('[data-yz="'+best+'"]'); t.tabIndex=-1; nb.tabIndex=0; nb.focus(); } });
    };
    var YIMP=false;      /* "Bring progress back" was pressed: its box stays open through a redraw */
    function merged(){ return Progress.dropped()?TT("Progress merged in. Part of the file could not be read and was left out."):TT("Progress merged in. Nothing you had here was lost."); }
    REFRESH.you=function(){
      var P=pane("you").querySelector(".lb-you"), s=Progress.stats(), d=Progress.daily(), e=el(d.z), Pd=Progress.data(), focusZ=Z||1;
      var mini="<div class=\"lb-mini\" role=\"group\" aria-label=\""+(TT("Your table. Use the arrow keys to move between elements."))+"\">"+((ELEMENTS.map(function(f){ var lv=Progress.level(f[0]), pos=PTable.pos(f[0]);
        return "<button type=\"button\" class=\"l"+(((((lv)))))+"\" data-yz=\""+(((((f[0])))))+"\" tabindex=\""+((((((f[0]===focusZ?0:-1))))))+"\" style=\"--cat:"+(((((catC(f))))))+";grid-row:"+(((((pos.r)))))+";grid-column:"+(((((pos.c)))))+"\" title=\""+(((((esc(f[2]))))))+"\" aria-label=\""+(((((f[1])))))+", "+(((((esc(f[2]))))))+": "+((((([TT("not yet explored"),"explored","built","mastered"][lv])))))+"\">"+(((((f[1])))))+"</button>"; }).join('')))+"</div>";
      var chs=Object.keys(Pd.challenges).sort(function(a,b){ return Pd.challenges[b].when-Pd.challenges[a].when; }).slice(0,4);
      P.innerHTML=
        "<section class=\"lb-today\">"+"<h3>"+((((TT("Today's element")))))+"</h3>"+"<div class=\"lb-trow\">"+(((((tile(d.z,true))))))+"<div>"+"<p class=\"lb-tname\">"+(((((esc(e[2]))))))+"</p>"+"<p>"+(((((esc(cap(USES[d.z-1][1])))))))+((((((USES[d.z-1][2]?' · '+esc(USES[d.z-1][2]):''))))))+"</p>"+"</div>"+"</div>"+"<ol class=\"lb-tasks\">"+((((([["card",TT("Open its card"),d.card,TT("Open card")],["build",(synthetic(d.z)?TT("Build its longest-lived isotope, {el}-{A}",{z:d.z,A:commonA(d.z)}):TT("Build its most common isotope, {el}-{A}",{z:d.z,A:commonA(d.z)})),d.build,TT("Build it")],["quiz",TT("Get a question about it right"),d.quiz,TT("Ask me")]].map(function(t){
            return "<li class=\""+((((((t[2]?"done":""))))))+"\"><span class=\"lb-mark\" role=\"img\" aria-label=\""+((((((t[2]?TT("done",{}):TT("not yet")))))))+"\">"+((((((t[2]?"✓":"○"))))))+"</span> "+(((((esc(t[1]))))))+((((((t[2]?'':" <button type=\"button\" class=\"lb-btn sm\" data-ya=\""+(((t[0])))+"\">"+(((t[3])))+"</button>"))))))+"</li>"; }).join(''))))))+"</ol>"+((((((d.done?"<p class=\"lb-say\">"+TT("All three done. A new element arrives tomorrow.")+"</p>":''))))))+((((((chs.length?"<h3 class=\"lb-h lb-chh\">"+TT("Challenges")+"</h3>"+"<ul class=\"lb-chl\">"+(chs.map(function(k){ var c=Pd.challenges[k]; return "<li>"+"<b>"+TT("{a} of {b}",{a:c.score,b:c.n})+"</b> <span>"+((esc(k)))+"</span>"+"</li>"; }).join(''))+"</ul>":''))))))+"</section>"+"<section class=\"lb-stats\">"+"<dl class=\"lb-big\">"+"<div>"+"<dt>"+((((TT("Explored")))))+"</dt>"+"<dd>"+(TT("{n} <small>of 118</small>",{n:s.seen}))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("Built")))))+"</dt>"+"<dd>"+(((((s.built)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("Mastered")))))+"</dt>"+"<dd>"+(((((s.mastered)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("Boxes filled")))))+"</dt>"+"<dd>"+(((((s.orbitals)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("Days in a row")))))+"</dt>"+"<dd>"+(((((s.streak)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("Right answers")))))+"</dt>"+"<dd>"+(((((s.right)))))+"</dd>"+"</div>"+"<div>"+"<dt>"+((((TT("The math")))))+"</dt>"+"<dd>"+(TT("{n} <small>of 10 steps</small>",{n:s.math}))+"</dd>"+"</div>"+"</dl>"+((((((s.due?"<p class=\"lb-say\">"+TT("{n, plural, one {# question is ready to review.} other {# questions are ready to review.}}",{n:s.due})+" <button type=\"button\" class=\"lb-btn sm go\" data-ya=\"review\">"+TT("Review now")+"</button>"+"</p>":''))))))+"<h3 class=\"lb-h\">"+((((TT("Your table")))))+"</h3>"+"<p class=\"lb-legend\">"+((((TT("<span class=\"l1\">Explored</span><span class=\"l2\">Built</span><span class=\"l3\">Mastered</span>")))))+"</p>"+(((((mini)))))+"</section>"+"<section class=\"lb-badges\">"+"<h3 class=\"lb-h\">"+((((TT("Badges, {badges} of {Progress}",{badges:s.badges,Progress:Progress.badges.length})))))+"</h3>"+"<ul>"+(((((Progress.badges.map(function(b){ var has=Progress.has(b.id);
          return "<li class=\""+((((has?"has":""))))+"\"><b>"+((((has?'<span role="img" aria-label="'+esc(TT("earned",{}))+'">★</span> ':''))))+(((esc(b.name))))+"</b><span>"+(((esc(b.desc))))+"</span>"+"</li>"; }).join(''))))))+"</ul>"+"<div class=\"lb-row lb-youfoot\">"+"<button type=\"button\" class=\"lb-btn\" data-ya=\"print\">"+((((TT("Print my progress")))))+"</button>"+((((((askReset?"<span class=\"lb-confirm\" role=\"group\" aria-label=\""+esc(TT("Erase your progress?"))+"\"><b>"+TT("Erase everything on this device? This can't be undone.")+"</b> "+"<button type=\"button\" class=\"lb-btn sm\" data-ya=\"reset-yes\">"+TT("Yes, erase it")+"</button>"+"<button type=\"button\" class=\"lb-btn sm go\" data-ya=\"reset-no\">"+TT("Keep it")+"</button>"+"</span>":
            "<button type=\"button\" class=\"lb-btn ghost\" data-ya=\"reset\">"+TT("Erase my progress")+"</button>"))))))+"</div>"+"<p class=\"lb-note\">"+((((TT("Your progress stays on this device. Nothing is sent anywhere.")))))+"</p>"+"</section>"+"<section class=\"lb-carry\">"+"<h3 class=\"lb-h\">"+((((TT("Take it with you")))))+"</h3>"+"<p class=\"lb-note\">"+((((TT("On a shared computer, save your progress before you leave and bring it back next time. A turn-in code is a one-line summary, with no name, that a teacher can read in this same tab.")))))+"</p>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn\" data-ya=\"export\">"+((((TT("Save my progress")))))+"</button>"+"<button type=\"button\" class=\"lb-btn\" data-ya=\"import\">"+((((TT("Bring progress back")))))+"</button>"+"<button type=\"button\" class=\"lb-btn go\" data-ya=\"code\">"+((((TT("Copy my turn-in code")))))+"</button>"+"</div>"+"<textarea class=\"lb-input lb-yta\" data-yexport hidden readonly aria-label=\""+((((TT("Your progress as text, to copy or save")))))+"\" rows=\"3\">"+"</textarea>"+"<div data-yimport-wrap>"+"<textarea class=\"lb-input lb-yta\" data-yimport"+((YIMP?"":" hidden"))+" aria-label=\""+((((TT("Paste a saved progress file here")))))+"\" rows=\"3\" placeholder=\""+((((TT("Paste a saved progress file here, or choose the file")))))+"\">"+"</textarea>"+"<div class=\"lb-row lb-yimp\">"+"<button type=\"button\" class=\"lb-btn sm go\" data-ya=\"import-go\">"+((((TT("Merge it in")))))+"</button>"+"<label class=\"lb-btn sm\">"+((((TT("Choose a file")))))+"<input type=\"file\" accept=\".json,application/json\" data-yfile hidden>"+"</label>"+"</div>"+"</div>"+"</section>"+"<section class=\"lb-teach\">"+"<h3 class=\"lb-h\">"+((((TT("For teachers: read turn-in codes")))))+"</h3>"+"<textarea class=\"lb-input lb-yta\" data-yread aria-label=\""+((((TT("Paste turn-in codes, one per line")))))+"\" rows=\"3\" placeholder=\""+((((TT("Paste codes here, one per line. A name or seat number before a code labels its row.")))))+"\">"+"</textarea>"+"<div class=\"lb-row\">"+"<button type=\"button\" class=\"lb-btn sm\" data-ya=\"read\">"+((((TT("Read the codes")))))+"</button>"+"</div>"+"<div class=\"lb-ytable\">"+"</div>"+"</section>";
      refreshDue();
    };

    /* ======================================================== frame and API */
    var anim=false;
    api.frame=function(now){
      if(cur==="bench"&&sims) sims.frame(now);
      if(!dirty&&!anim) return;
      dirty=false;
      anim=cur==="build"?(bmode==="atom"?drawBuild(now):(bmode==="molecule"?molFrame(now):false)):(cur==="calc"?drawCalc(now):(cur==="hear"?drawHear(now):
        (cur==="trends"?drawTrend(now):(cur==="nuclides"?drawNuc(now):(cur==="math"?drawMath(now):(cur==="pes"?drawPes(now):(cur==="sun"?drawSun(now):(cur==="particles"?(SM.view==="chart"?drawSM(now):drawSM2(now)):false))))))));
    };
    /* the page sent the reader into the labs (a card's button, a mission): from here on the address follows them */
    function nav(){ if(!ADDR.quiet){ ADDR.on=true; addrSoon(true); } }
    api.show=function(t,z){ if(z) api.setElement(z); if(t==="compare"&&z){ CMP.a=z; if(!CMP.b||CMP.b===z) CMP.b=partner(z); CMP.follow=true; } show(t||cur); nav(); };
    /* the table picked an element: the labs follow it, except where you chose
       something yourself (a built atom, a played element) */
    api.setElement=function(z){ if(!z||z===Z) return; Z=z;
      if(built.predict){ if(Qs.mode==="this"&&!Qs.answered) nextQuestion(false); else renderModes(); }
      if(built.hear&&!H.guess){ H.z=z; REFRESH.hear(); }
      if(CMP.follow&&CMP.a){ CMP.a=z; if(CMP.b===z) CMP.b=partner(z); if(built.compare) renderCompare(); }
      if(built.trends) renderTrends();
      if(NU.follow&&NU.map){ NU.z=z; NU.n=commonA(z)-z; if(built.nuclides) renderNuc(); }
      if(MA.follow){ if(built.math) mathSetZ(z); else MA.z=z; }
      if(PE.follow&&!PE.guess){ PE.z=z; if(built.pes) REFRESH.pes(); }
      dirty=true; addrSoon(); };
    /* "Build iron" on a card: an empty stage and iron as the goal, so the atom that counts is the one the reader makes */
    api.build=function(z){ buildGoal(z,commonA(z)-z,z); nav(); };
    api.quiz=function(z){ if(z) Z=z; Qs.mode="this"; show("predict"); nextQuestion(true); nav(); };
    api.hear=function(z){ H.z=z; H.guess=null; show("hear"); renderGuess(); REFRESH.hear(); nav(); };
    /* a shared link: #build=6-8-6 or #challenge=A1... */
    var opened=0;
    api.open=function(spec){ if(!spec) return false;
      /* "from a shared link" is said to someone who arrived by one: not after a reload, and not when Back returns to an
         entry the labs wrote themselves */
      var fresh=true, ok=false, href=location.href, now=Date.now();
      if(ADDR.last===href&&now-ADDR.lastT<600) return true;      /* the same change of address, told twice (by popstate and by hashchange) */
      ADDR.last=href; ADDR.lastT=now;
      try{ var ne=performance.getEntriesByType("navigation")[0]; fresh=!(history.state&&history.state.atomLab)&&mineList().indexOf(location.hash)<0&&!(!opened&&ne&&ne.type==="reload"); }catch(e){}
      opened++; ADDR.quiet++;
      try{
        if(spec.build){ deliver(spec.build[0],spec.build[1],spec.build[2]); show("build"); setBMode("atom"); changed(false); if(fresh) toast(TT("Here is the atom you were sent.")); ok=true; }
        else if(spec.challenge){ show("predict"); ok=true;
          /* the link that started a challenge is still in the address after a reload: do not start over what was just resumed */
          var same=challengeParse(spec.challenge); if(CH&&CH.resumed&&same&&same.code===CH.ch.code) CH.resumed=false;
          else if(CH&&same&&same.code===CH.ch.code&&Qs.mode==="challenge"){ /* Back or forward to the challenge that is already open */ }
          else if(challengeStart(spec.challenge)) toast(TT("Challenge loaded: {CH} questions.",{CH:CH.keys.length})); else ok=false; }
        else if(spec.act){ api.act(spec.act); if(fresh) toast(TT("Opened from a shared link.")); ok=true; }
      }finally{ ADDR.quiet--; }
      if(ok){ ADDR.on=true; ADDR.lab=cur; ADDR.want=true; addrNow(); }
      return ok; };
    /* what a mission's "Show me" asks of the labs */
    api.act=function(a){ SHOWN++; try{ act(a); }finally{ SHOWN--; } nav(); };
    function act(a){
      var t=a.lab||cur;
      if(t==="build"){ show("build");
        if(a.boxes){ setBMode("boxes"); if(a.z>=1&&a.z<=54&&(OB.z!==a.z||!OB.any())) boxTarget(a.z); return; }
        setBMode("atom");
        /* the same atom or the same goal again (Back, Forward, a second press) leaves what the reader has done with it alone */
        if(a.z){ var bn=(a.a||commonA(a.z))-a.z, be=a.e!=null?a.e:a.z, G=B.goal;
          if(a.goal){ if(!(G&&G.p===a.z&&G.n===bn&&G.e===be)){ setGoal(a.z,bn,be); changed(false); } }
          else if(G||B.p!==a.z||B.n!==bn||B.e!==be){ deliver(a.z,bn,be); changed(false); } }
        return; }
      if(t==="calc"){ show("calc"); C.own=false;
        if(a.calc&&a.calc!==C.tab){ var cb=pane("calc").querySelector('[data-ct="'+a.calc+'"]'); if(cb) cb.click(); }
        if(a.line){ var lv=a.line.split(","); C.cz=1; C.nu=+lv[0]; C.nl=+lv[1]; calcForm(); }
        if(a.preset) setPreset(a.preset);
        if(a.formula){ C.formula=a.formula; calcForm(); }
        if(a.half){ var hu=bestUnit(C.half); C.tu=hu[0]; C.t=+(a.half*C.half/hu[1]).toPrecision(4); calcForm(); }
        if(a.listen&&!C.listen){ C.listen=true; Sound.now(); calcForm(); ev("calc:listen"); dirty=true; }
        calcOut(); return; }
      if(t==="hear"){ if(a.z){ H.z=a.z; H.guess=null; } show("hear"); renderGuess(); REFRESH.hear(); if(a.play) playLight(H.z||Z); return; }
      if(t==="predict"){
        /* one named question (a lesson step asks for it), then practice goes on as usual */
        if(a.q&&makeQ(a.q)){ if(a.z) Z=a.z; if(Qs.mode==="challenge") Qs.mode="mix"; show("predict"); Qs.pin=a.q; Qs.q=makeQ(a.q); Qs.answered=false; Qs.recent.push(a.q); renderQ(true); return; }
        if(a.z){ Z=a.z; Qs.mode="this"; show("predict"); nextQuestion(true); } else show("predict"); return; }
      if(t==="particles"){ show("particles"); smView(a.view||"chart"); return; }
      if(t==="next"){ if(a.view) NXG=a.view; show("next"); if(NXA) NXG=NXA.group(a.view||"all"); return; }
      if(t==="lessons"){ show("lessons"); if(a.id&&lessonOf(a.id)){ LS.open=a.id; renderLessons(); } return; }
      if(t==="compare"&&a.pair){ CMP.a=a.pair[0]; CMP.b=a.pair[1]; CMP.follow=false; show("compare"); renderCompare(); return; }
      if(t==="trends"&&(a.prop||a.line)){ if(TPROPS[a.prop]) TR.p=a.prop; if(a.line==="period"||a.line==="group") TR.line=a.line; show("trends"); var sel=pane("trends").querySelector("[data-tp]"); if(sel) sel.value=TR.p; renderTrends(); return; }
      if(t==="nuclides"&&a.chain){ if(!(NU.chain&&NU.chain.i===a.chain-1)) api.chain(a.chain-1); else show("nuclides"); return; }
      if(t==="nuclides"&&a.z!=null){ show("nuclides"); nuSet(a.z,(a.a||(a.z?commonA(a.z):1))-a.z); return; }
      if(t==="math"&&a.derive){ DV.id=a.derive; DV.line=+a.line||1; DV.on=true; show("math"); deriveView(true); return; }
      if(t==="math"){ DV.on=false; if(built.math) deriveView(false); if(a.z){ MA.follow=false; MA.z=a.z; } show("math"); if(a.step!=null){ MA.ch=a.step; } if(built.math) mathRender(true); else MA.pending=true; return; }
      if(t==="pes"){ if(a.z){ PE.follow=false; PE.z=a.z; PE.guess=null; } show("pes"); if(built.pes) REFRESH.pes(); return; }
      if(t==="molecule"){ show("build"); setBMode("molecule"); if(a.mol){ var mb=pane("build").querySelector('[data-mp="'+a.mol+'"]'); if(mb) mb.click(); } molView(a.view==="e"); return; }
      show(t);
    };
    /* a mission just started: tell it what the labs already show, so a step
       that is already done counts */
    api.resync=function(){
      if(built.calc&&C.own){ if(C.tab==="light") ev("calc:line:"+C.cz+":"+C.nu+"-"+C.nl);
        if(C.tab==="decay"){ if(C.hl) ev("calc:decay:"+C.hl); ev("calc:decay:half:"+Math.floor(calcState().k+1e-6)); }
        if(C.tab==="molar"){ try{ ev("calc:molar:"+hill(parseFormula(C.formula))); }catch(e){} } }
      if(built.build&&B.own){ var s=buildState(); ev("build:"+s.p+":"+s.a+":"+s.q); GOALS.forEach(function(g){ if(g.test(s.p,s.n,s.e)) ev("goal:"+g.id); }); }
    };
    api.current=function(){ return cur; };
    api.redraw=function(){ COL={}; dirty=true; if(sims) sims.redraw(); if(built.you&&cur==="you") REFRESH.you(); if(built.build&&bmode==="atom") readBuild(); };
    api.toast=toast;
    api.sims=function(){ if(!built.bench){ built.bench=true; BUILD.bench(pane("bench")); } return sims; };
    api.pause=function(){ if(C.listen){ C.listen=false; if(built.calc) calcForm(); } Sound.stop(); };
    /* a saved record that could not be read: said once, above the labs, with the way to clear it */
    function warnUnread(){ var w=host.querySelector(".lb-warn"); if(!Progress.unread()){ if(w) w.remove(); return; } if(w) return;
      w=D.createElement("p"); w.className="lb-warn"; w.setAttribute("role","alert");
      w.innerHTML=esc(TT("Atom could not read the progress saved on this device, so it has started a new record. The old data is kept aside, untouched, until you erase it."))+" <button type=\"button\" class=\"lb-btn sm\" data-unread=\"erase\">"+TT("Erase my progress")+"</button>"+" <button type=\"button\" class=\"lb-btn sm ghost\" data-unread=\"later\">"+TT("Not now")+"</button>";
      host.insertBefore(w,host.firstChild);
      w.addEventListener("click",function(e){ var b=e.target.closest("[data-unread]"); if(!b) return; if(b.getAttribute("data-unread")==="erase"){ Progress.reset(); toast(TT("Your progress on this device is erased.")); } w.remove(); }); }
    show("build");
    refreshDue(); warnUnread();
    if(challengeResume()) toast(TT("Your challenge is where you left it."));
    return api;
  }

  /* ------------------------------------------------------------ search */
  function search(input,onPick){
    var id="lbList"+Math.floor(Math.random()*1e6), dl=D.createElement("datalist"); dl.id=id;
    dl.innerHTML=ELEMENTS.map(function(e){ return "<option value=\""+(((esc(e[2]))))+"\">"+(((e[1])))+" · "+(((e[0])))+"</option>"; }).join('');
    input.setAttribute("list",id); input.parentNode.appendChild(dl);
    /* a name Atom does not know is answered in words, beside the box, and read out; the box keeps what was typed */
    var err=D.createElement("p"); err.className="lb-ferr float"; err.id=id+"e"; err.setAttribute("role","alert"); err.hidden=true; input.parentNode.appendChild(err);
    try{ if(getComputedStyle(input.parentNode).position==="static") input.parentNode.style.position="relative"; }catch(e){}
    function bad(on){ err.hidden=!on; err.textContent=on?noElement(input.value):""; if(on){ input.setAttribute("aria-invalid","true"); input.setAttribute("aria-describedby",err.id); } else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); } }
    /* a pick opens the element's card: focus goes into the card (its first button), not back to the page's start */
    function go(){ var z=zOf(input.value); if(z){ bad(false); onPick(z); input.value="";
        setTimeout(function(){ var f=D.getElementById("fallIn"); if(D.activeElement===input||D.activeElement===D.body||!D.activeElement){ if(f&&f.offsetParent) f.focus(); else input.blur(); } },80); }
      else if(input.value.trim()) bad(true); }
    input.addEventListener("change",go);
    input.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); go(); } else if(!err.hidden&&(e.key.length===1||e.key==="Backspace"||e.key==="Escape")) bad(false); });
  }

  /* ------------------------------------------------------------ the card's "try it" row */
  function cardActions(z){
    var P=Progress.data(), nb=P.built[z]?Object.keys(P.built[z]).length:0, ok=0, k;
    for(k in P.learn) if(k.split(":")[1]===String(z)&&P.learn[k].ok>0) ok++;
    var vis=(PTable.lineList(z)||{lines:[]}).lines.some(function(p){ return p[0]>=VIS0&&p[0]<=VIS1; });
    return "<section class=\"pd-acts\" aria-label=\""+((TT("Try it yourself")))+"\">"+"<div>"+"<button type=\"button\" data-la=\"build\">"+((TT("Build {esc}",{esc:esc(lc(z))})))+"</button>"+"<button type=\"button\" data-la=\"quiz\">"+((TT("Quiz me on it")))+"</button>"+((((vis?"<button type=\"button\" data-la=\"hear\">"+TT("Hear its light")+"</button>":''))))+"<button type=\"button\" data-la=\"compare\">"+((TT("Compare it")))+"</button>"+"<a href=\"#lab=math&amp;derive="+(z<2?"hydrogen":EXCEPT[z]?"filling":z===26||z===28?"nucleus":z<3||z>5&&z<9?"cosmos":"slater")+"\">"+TT("See the math")+"</a>"+"</div>"+"<p class=\"pd-mine\">"+(("<span class=\"on\">"+TT("Explored")+"</span><span"+(nb?" class=\"on\"":'')+">"+(nb?TT("{n, plural, one {Built # isotope} other {Built # isotopes}}",{n:nb}):TT("Not built yet"))+"</span><span"+(P.mastered[z]?" class=\"on\"":'')+">"+(P.mastered[z]?TT("Mastered"):TT("{v} of 3 right answers toward mastery",{v:Math.min(ok,3)}))+"</span>"))+"</p>"+"</section>";
  }

  /* ------------------------------------------------------------ the labs' own checks, run with the app's self-test */
  function molar(f){ var c=parseFormula(f), m=0; for(var k in c) m+=el(SYM[k])[3]*c[k]; return m; }
  /* i18n:off */   /* the self-test speaks to the console, not to a reader */
  /* i18n:off */
function selfTest(){
    var out=[], throws=function(f){ try{ parseFormula(f); return false; }catch(e){ return true; } };
    function t(name, pass, why){ out.push([name, !!pass, pass?"":why]); }
    var mw=molar("H2O"), mg=molar("C6H12O6"), mc=molar("CuSO4·5H2O"), mb=molar("Ca(OH)2"), am=parseFormula("CuSO4·5H2O·2NH3");
    t("labs: molar masses of water, glucose, Ca(OH)2 and hydrates", Math.abs(mw-18.015)<0.01&&Math.abs(mg-180.156)<0.02&&Math.abs(mb-74.09)<0.02&&Math.abs(mc-249.68)<0.05&&am.H===16&&am.N===2&&am.O===9,
      [mw,mg,mb,mc].map(function(x){ return x.toFixed(3); }).join(" ")+" "+JSON.stringify(am));
    t("labs: a made-up symbol, an open bracket, or a zero count is refused", throws("Xx2")&&throws("Ca(OH2")&&throws("H0")&&throws("h2o")&&!throws("NaCl"), "parser accepted bad input");
    t("labs: Hill order (C, H, then A-Z)", hill(parseFormula("HOH"))==="H2O"&&hill(parseFormula("OCH4"))==="CH4O"&&hill(parseFormula("NaCl"))==="ClNa", hill(parseFormula("OCH4")));
    var ha=lineOf(1,3,2).w, ly=lineOf(1,2,1).w;
    t("labs: hydrogen-alpha 656.47 nm and Lyman-alpha 121.57 nm (vacuum)", Math.abs(ha-656.47)<0.05&&Math.abs(ly-121.57)<0.02, ha.toFixed(3)+" "+ly.toFixed(3));
    var k=[[6,12,"stable"],[6,14,"radioactive"],[8,24,"radioactive"],[8,25,"unbound"],[4,8,"unbound"],[2,5,"unbound"],[5,9,"unbound"],[26,56,"stable"],[0,2,"unbound"],[52,130,"radioactive"],[11,11,"unbound"]], bad=[];
    k.forEach(function(x){ if(nuclide(x[0],x[1]).kind!==x[2]) bad.push(x[0]+"-"+x[1]); });
    if(nuclide(26,60).text.indexOf(isoName(27,60))<0) bad.push("Fe-60 decays to Co-60");
    if(nuclide(4,10).text.indexOf(isoName(5,10))<0) bad.push("Be-10 decays to B-10");
    if(nuclide(52,130).text.indexOf(isoName(54,130))<0) bad.push("Te-130 double beta decays to Xe-130");
    if(nuclide(26,30).kind!=="unbound"||nuclide(26,30).text===nuclide(26,90).text) bad.push("Fe with 4 neutrons has too few");
    t("labs: what a built nucleus does (stable, radioactive, falls apart, which way it decays)", bad.length===0, bad.join(", "));
    var fe=occOf("[Ar] 3d6 4s2"), un=occOf("1s22s22p4"), sup=occOf("1s²2s²2p⁶3s²3p⁶4s²3d¹⁰"), ok=!!fe&&fe["3,2"]===6&&fe["4,0"]===2&&fe["1,0"]===2&&fe["3,1"]===6&&un&&un["2,1"]===4&&un["1,0"]===2&&sup&&sup["3,2"]===10&&sup["4,0"]===2;
    t("labs: typed configurations, with a core, run together, or in superscripts", ok, JSON.stringify([fe,un,sup]));
    var fe2=cfgText(ionConfig(26,24),false), cu1=cfgText(ionConfig(29,28),false);
    t("labs: an ion loses its outermost electrons first (Fe²⁺ is [Ar] 3d⁶, Cu⁺ is [Ar] 3d¹⁰)", fe2==="[Ar] 3d⁶"&&cu1==="[Ar] 3d¹⁰", fe2+" / "+cu1);
    var ch=challengeParse(challengeMake([1,6,8,26],10,["n","q","c","b"],12345)), k1=challengeKeys(ch).join("|"), k2=challengeKeys(challengeParse(ch.code)).join("|");
    t("labs: a challenge code rebuilds the same questions", !!ch&&k1===k2&&challengeKeys(ch).length===10&&challengeKeys(ch).every(function(x){ return !!makeQ(x); }), k1);
    (function(){ var q=function(id){ return SMP.filter(function(p){ return p.id===id; })[0].q3; }, n=function(f){ return SMP.filter(function(p){ return p.fam===f; }).length; };
    t("particles: seventeen in all (6 quarks, 6 leptons, 4 force carriers, the Higgs); two ups and a down add up to +1, an up and two downs to 0, and beta decay keeps the charge (d = u + W⁻)",
      SMP.length===17&&n("q")===6&&n("l")===6&&n("b")===4&&n("h")===1&&2*q("u")+q("d")===3&&q("u")+2*q("d")===0&&q("d")===q("u")-q("W")&&
      SMP.every(function(p){ return p.mev===null||p.mev>=0; })&&smCharge({q3:2})==="+2/3"&&smCharge({q3:-1})==="−1/3"&&smCharge({q3:-3})==="−1"); })();
  t("labs: half-lives in the presets parse (5700 y, 1.248 Gy, 24 110 y)", Math.abs(halfLifeSeconds("5700 y")/31557600-5700)<1e-6&&Math.abs(halfLifeSeconds("1.248 Gy")/31557600e9-1.248)<1e-9&&Math.abs(halfLifeSeconds("24 110 y")/31557600-24110)<1e-6, "half-life text misread");
    /* Explore and the molecule builder */
    var mis=[];
    for(var z=1;z<=118;z++) for(var a=z;a<=z+200;a++){ var nk=nclass(z,a).k, kind=nuclide(z,a).kind; if((nk===0)!==(kind==="unbound")||(nk===1)!==(kind==="stable")) mis.push(z+"-"+a); }
    t("labs: the chart of nuclides agrees with what a built nucleus does, nucleus by nucleus", mis.length===0, mis.slice(0,6).join(", "));
    var nb=nclass(6,14).k===2&&nclass(92,238).k===4&&nclass(19,40).k===2&&nclass(11,22).k===3&&nclass(26,56).k===1&&nclass(0,1).k===2&&nclass(82,208).k===1;
    (function(){ var odd=[]; for(var z in NOTABLE) NOTABLE[z].forEach(function(r){ if(!/^(beta-|beta\+|alpha|EC|SF|IT)(, (beta-|beta\+|alpha|EC|SF|IT))*$/.test(r[2])) odd.push(z+"-"+r[0]+" "+r[2]); });
      t("labs: every decay mode in the list of measured isotopes is a code the chart can read, in this language too", !odd.length, odd.slice(0,4).join("; ")); })();
    t("labs: decay directions on the chart (C-14 beta-minus, U-238 alpha, Na-22 beta-plus, Fe-56 stable)", nb, [nclass(6,14).k,nclass(92,238).k,nclass(19,40).k,nclass(11,22).k].join(","));
    var ang=MOLS.filter(function(m){ return m.angle; }).map(function(m){ var g=molAngle(m); return [m.id,g==null?m.angle:g,m.angle]; }), angBad=ang.filter(function(x){ return Math.abs(x[1]-x[2])>0.6; });
    t("labs: each molecule's drawing makes the angle it states (water 104.5°, methane 109.5°, ammonia 106.7°)", angBad.length===0&&ang.length>=5, JSON.stringify(angBad));
    var fm=MOLS.every(function(m){ var c={}; m.atoms.forEach(function(x){ c[x[0]]=(c[x[0]]||0)+1; }); return m.ionic?(c.Na>0&&c.Na+c.Cl===27):hill(c)===hill(parseFormula(m.f)); });
    var mm=[["H2O",18.015,0.01],["CO2",44.009,0.01],["CH4",16.043,0.01],["NaCl",58.44,0.01]].every(function(x){ return Math.abs(molar(x[0])-x[1])<x[2]; });
    t("labs: molecules have the atoms their formulas say, and the right molar masses", fm&&mm, [molar("H2O"),molar("CO2"),molar("CH4"),molar("NaCl")].map(function(x){ return x.toFixed(3); }).join(" "));
    var tr=EN[8]===3.98&&EN[54]===0.79&&IE1[1]>24&&IE1[54]<4&&EN.length===118&&IE1.length===118&&EN[5]>EN[4]&&IE1[9]>IE1[10];
    t("labs: trend data (F most electronegative, He hardest to ionize, Cs easiest)", tr, [EN[8],EN[54],IE1[1],IE1[54]].join(" "));
    /* The math tab: its physics, checked against the rest of Atom */
    var sbad=[];
    for(var zz=1;zz<=118;zz++){ var seen2={}; configOf(zz).forEach(function(x){ var k2=x[0]+","+x[1]; if(seen2[k2]) return; seen2[k2]=1;
      var sp=slaterParts(zz,x[0],x[1]).Zeff, ze=zEff(zz,x[0],x[1]); if(Math.abs(sp-ze)>1e-9) sbad.push(zz+":"+x[0]+OLET[x[1]]+" "+sp.toFixed(3)+"/"+ze.toFixed(3)); }); }
    t("math: Slater's shielding, term by term, adds up to the Zeff Atom uses everywhere (every element, every subshell)", sbad.length===0, sbad.slice(0,4).join(", "));
    var bh=bohrLine(1,3,2).w, bl=bohrLine(1,2,1).w;
    t("math: Bohr's levels give the same hydrogen lines as the Calculate lab (656.47 and 121.57 nm)", Math.abs(bh-lineOf(1,3,2).w)<0.02&&Math.abs(bl-lineOf(1,2,1).w)<0.01, bh.toFixed(3)+" "+bl.toFixed(3));
    var normBad=[], nodeBad=[];
    [[1,0],[2,0],[2,1],[3,2],[4,3],[5,1]].forEach(function(q){ var s2=0, dr=0.002*q[0]*q[0], R; for(var r=dr/2;r<q[0]*q[0]*12+20;r+=dr){ R=radial(q[0],q[1],1,r); s2+=r*r*R*R*dr; } if(Math.abs(s2-1)>2e-3) normBad.push(q.join("")+":"+s2.toFixed(4)); });
    t("math: every hydrogen-like orbital is normalized (the electron is somewhere, with certainty)", normBad.length===0, normBad.join(" "));
    [[3,0],[4,1],[5,2],[2,1]].forEach(function(q){ var c=0, prev=radial(q[0],q[1],1,0.01); for(var r=0.02;r<80;r+=0.01){ var v=radial(q[0],q[1],1,r); if(v*prev<0) c++; if(v!==0) prev=v; } if(c!==q[0]-q[1]-1) nodeBad.push(q.join("")+":"+c); });
    t("math: the orbitals have n − l − 1 spherical nodes", nodeBad.length===0, nodeBad.join(" "));
    var tcH=Math.pow(MK.a0*1e-12,3)/(4*MK.re*MK.re*MK.c);
    t("math: a classical hydrogen atom would collapse in about 16 picoseconds (Larmor)", Math.abs(tcH-1.56e-11)<0.02e-11, tcH.toExponential(3));
    var semfOk=[[26,56],[8,16],[92,238],[50,120],[79,197]].every(function(q){ var z0=q[0], A0=q[1], N0=A0-z0, d=(z0%2===0&&N0%2===0)?SEMF.aP/Math.sqrt(A0):((z0%2===1&&N0%2===1)?-SEMF.aP/Math.sqrt(A0):0);
      var sum=SEMF.aV*A0-SEMF.aS*Math.pow(A0,2/3)-SEMF.aC*z0*(z0-1)/Math.pow(A0,1/3)-SEMF.aA*(A0-2*z0)*(A0-2*z0)/A0+d; return Math.abs(sum-bindingSEMF(z0,A0))<1e-9; });
    t("math: the five liquid-drop terms it shows add up to Atom's binding energy", semfOk, "");
    var lamY=MK.hbarc/MK.mpi, au=79*MK.alpha;
    t("math: Yukawa's range is 1.41 fm, and gold's innermost electron moves at 58% of light speed", Math.abs(lamY-1.414)<0.002&&Math.abs(au-0.5765)<0.001, lamY.toFixed(4)+" "+au.toFixed(4));
    /* the outermost electron is the highest shell's highest subshell: 4d for
       palladium, which has no 5s; s or p everywhere else */
    var pd=outerSub(46), spBad=[]; for(var zo=1;zo<=118;zo++){ if(zo===46) continue; var ob=outerSub(zo); if(ob[1]>1) spBad.push(zo); }
    t("math: the outer electron is palladium's 4d, and an s or p electron for the other 117", pd[0]===4&&pd[1]===2&&spBad.length===0, pd.slice(0,2).join(",")+" "+spBad.join(" "));
    /* the liquid-drop formula is wrong for the lightest nuclei: Atom shows the
       measured value where it has one, and a lone proton binds nothing */
    t("math: the liquid-drop formula fails for hydrogen and deuterium, and the measured values it shows instead are right (2.22 MeV for deuterium)",
      bindingSEMF(1,1)<0&&bindingSEMF(1,2)<0&&Math.abs(BA_MEAS["1-2"]*2-2.2246)<0.001, bindingSEMF(1,1).toFixed(2)+" "+(BA_MEAS["1-2"]*2).toFixed(4));
    t("math: names that are not elements, like \"constructor\", are not elements", zOf("constructor")===0&&zOf("toString")===0&&zOf("Pd")===46, "");
    /* links into the labs: read back exactly, and nothing unexpected gets through */
    var l1=fromHash("#lab=math&z=79&step=8"), l2=fromHash("#lab=compare&pair=79-47"), l3=fromHash("#lab=math&z=999&step=0&prop=<b>"), l4=fromHash("#lab=nothing&z=1");
    t("links: #lab=math&z=79&step=8 opens gold at step 8, a bad z, step, or lab is dropped",
      l1&&l1.act.lab==="math"&&l1.act.z===79&&l1.act.step===7&&l2&&l2.act.pair.join("-")==="79-47"&&l3&&l3.act.z==null&&l3.act.step==null&&l3.act.prop==null&&l4===null,
      JSON.stringify([l1,l2,l3,l4]));
    /* against outside data, not the code against itself: NIST's measured
       first ionization energies (eV), typed here from the NIST Atomic Spectra
       Database, and the AME2020 binding energies the app carries */
    var NIST={1:13.598434,2:24.587389,3:5.391715,10:21.564540,11:5.139077,26:7.902468,55:3.893906,79:9.225554};
    var nistBad=Object.keys(NIST).filter(function(z){ return Math.abs(IE1[z-1]-NIST[z])>0.0006; });
    t("data: the stored first ionization energies match NIST for H, He, Li, Ne, Na, Fe, Cs, and Au to 0.0005 eV", nistBad.length===0, nistBad.join(" "));
    /* the liquid-drop formula against every measured binding energy Atom has:
       within 3 percent from oxygen-16 up, and useless below lithium-6 */
    var semfMax=0, semfLight=1e9;
    Object.keys(BA_MEAS).forEach(function(k){ var p=k.split("-"), z0=+p[0], A0=+p[1], e=Math.abs(bindingSEMF(z0,A0)/A0-BA_MEAS[k])/BA_MEAS[k];
      if(A0>=16) semfMax=Math.max(semfMax,e); if(A0<=6) semfLight=Math.min(semfLight,e); });
    t("data: the liquid-drop formula is within 3 percent of AME2020 for every nucleus from oxygen-16 up, and off by 9 percent or more for every one up to lithium-6", semfMax<0.03&&semfLight>0.09, (semfMax*100).toFixed(2)+"% "+(semfLight*100).toFixed(1)+"%");
    /* Slater's estimate of the energy to remove the outer electron against
       NIST: about half the s-electron estimates within 20 percent and none much over
       twice the measured value, every p-electron estimate three to five times it,
       which is what step 7 and the Electron energies note say */
    var sRatio=[], pBad=[];
    for(var zs=1;zs<=118;zs++){ var ie0=IE1[zs-1]; if(!ie0) continue; var ob=outerSub(zs), sp=slaterParts(zs,ob[0],ob[1]), est=MK.Ry*Math.pow(sp.Zeff/(NSTAR[ob[0]]||ob[0]),2), ratio=est/ie0;
      if(ob[1]===0) sRatio.push(ratio); else if(ob[1]===1&&zs<=86&&!(ratio>=2.5&&ratio<=5.5)) pBad.push(zs); }   /* lawrencium's lone 7p is the one exception, and its value is a single 2015 measurement */
    var sClose=sRatio.filter(function(r){ return Math.abs(r-1)<=0.20; }).length/sRatio.length, sMax=Math.max.apply(null,sRatio);
    t("data: Slater's estimate is within 20 percent for about half of the outer s electrons, never much more than twice too high for one, and three to five times too high for every outer p electron up to radon, as step 7 says",
      sClose>=0.4&&sClose<=0.65&&sMax<=2.25&&pBad.length===0, (sClose*100).toFixed(0)+"% within 20%, worst s "+sMax.toFixed(2)+"x "+pBad.join(" "));
    /* the common-mistake questions: for every element each claims, it builds,
       and exactly one of its choices is right */
    var misBad=[]; for(var zq=1;zq<=118&&misBad.length<5;zq++) for(var qi=0;qi<6;qi++){ var qq=makeQ("w:"+zq+":"+qi); if(!qq){ if(QTYPES.w.ok(zq)&&MIS[qi].ok(zq)) misBad.push("w:"+zq+":"+qi+" did not build"); continue; }
      var okN=qq.choices.filter(function(c){ return qq.check(c.v).ok; }).length; if(okN!==1) misBad.push("w:"+zq+":"+qi+" has "+okN+" right choices"); }
    t("predict: every common-mistake question builds for every element it claims, with exactly one right choice", misBad.length===0, misBad.join("; "));
    /* 2.2: Lewis structures and bond electrons, from the molecules' own data */
    var lwBad=[], dipBad=[];
    MOLS.forEach(function(m){ var L=lewis(m), lone=0, sh=0, F2=lewisFlat(m,L);
      L.atoms.forEach(function(a,i){ lone+=a.lone; if(a.lone%2||F2.lp[i].length!==a.lone/2) lwBad.push(m.id+": lone pairs of "+a.s); if(!m.ionic&&a.s==="H"&&a.around!==2) lwBad.push(m.id+": H has "+a.around); });
      L.bonds.forEach(function(b){ sh+=2*b[2]; });
      if(lone+sh!==L.total) lwBad.push(m.id+": "+(lone+sh)+" drawn, "+L.total+" valence");
      if(!m.ionic&&m.center>=0&&L.atoms[m.center].lone/2!==m.lp) lwBad.push(m.id+": center lone pairs "+L.atoms[m.center].lone/2+" against "+m.lp+" in the data");
      if(m.ionic&&L.atoms.reduce(function(s,a){ return s+a.q; },0)!==0) lwBad.push(m.id+": charges do not cancel");
      var short=L.atoms.filter(function(a){ return !m.ionic&&a.around!==a.want; }).map(function(a){ return a.s+a.around; }).join(); if(short!==(m.id==="bf3"?"B6":"")) lwBad.push(m.id+": octet exceptions "+short);
      if(!m.ionic){ var d=dipole(m), mag=Math.hypot(d[0],d[1],d[2]); if((mag>0.05)!==!!m.polar) dipBad.push(m.id+" "+mag.toFixed(3)); } });
    t("molecule: every Lewis structure accounts for every valence electron (dots plus two per line), matches the lone pairs in the data, and the only atom short of an octet is boron in BF₃", lwBad.length===0&&MOLS.length>=10, lwBad.join("; "));
    var byId=function(id){ return MOLS.filter(function(m){ return m.id===id; })[0]; }, dC=dipole(byId("co2")), dW=dipole(byId("h2o"));
    t("molecule: the bond pulls cancel in CO₂ and do not in H₂O (where the sum points from the hydrogens toward oxygen), and for every molecule the sum agrees with \"polar\" in the data",
      Math.hypot(dC[0],dC[1],dC[2])<1e-9&&Math.hypot(dW[0],dW[1],dW[2])>1&&dW[1]>1&&Math.abs(dW[0])<1e-9&&dipBad.length===0, dipBad.join("; ")+" co2 "+dC.join(",")+" h2o "+dW.join(","));
    var iz=ionSizes();
    t("molecule: in the hand-over Na⁺ (102 pm) is smaller than the sodium atom and Cl⁻ (180 pm) larger than the chlorine atom, and the two ions span the 282 pm between neighbors in salt", iz.nai===102&&iz.cli===180&&iz.nai<iz.na&&iz.cli>iz.cl&&iz.nai+iz.cli===282, JSON.stringify(iz));
    /* 2.2: progress that cannot be read never throws, and the turn-in code carries the exit checks */
    (function(){ var keep=null, had=false, K="atom.progress", bad=[], P0;
      try{ keep=localStorage.getItem(K); had=keep!==null; }catch(e){ return; }
      try{ var okImp=Progress.importJSON(JSON.stringify({atom:"progress",v:1,when:"2026-11-01",data:{seen:{"6":1,"999":1},learn:{"n:26":null,"q:6:5":{b:9,due:1}},daily:{"2026-11-01":null},challenges:{"A1":null},built:{"6":5},lessons:{empty:7},math:[]}}),true);
        P0=Progress.data(); if(okImp!=="") bad.push("import refused"); if(P0.learn["n:26"]||P0.daily["2026-11-01"]===null||P0.challenges.A1===null||P0.seen["999"]||P0.built["6"]===5) bad.push("a bad entry got in");
        if(!P0.learn["q:6:5"]||P0.learn["q:6:5"].b>4) bad.push("a good entry was lost or not clamped"); if(Progress.dropped()<5) bad.push("dropped "+Progress.dropped());
        Progress.due(); Progress.stats(); Progress.daily(); Progress.badges.forEach(function(b){ b.test(); });
        var c4=Progress.code(), r4=Progress.readCode(c4); if(!/^A4\./.test(c4)||!r4||r4.v!==4||!r4.detail||r4.detail.length!==5||r4.math==null) bad.push("A4 code "+c4);
        var a3="2026-11-19.0.0.0.1.1.0.1."+new Array(21).join("A")+"."+new Array(21).join("A")+"."+new Array(21).join("A")+".B";
        if(Progress.readCode("A3."+a3+".zzzz")) bad.push("a bad check digit was read");
      }catch(e){ bad.push("threw: "+e.message); }
      try{ if(had) localStorage.setItem(K,keep); else localStorage.removeItem(K); window.dispatchEvent(new StorageEvent("storage",{key:K})); }catch(e){}
      t("progress: a file with bad entries is merged without them and nothing throws; the turn-in code is A4 and reads back with five lessons and The math", bad.length===0, bad.join("; ")); })();
    var lq=fromHash("#lab=predict&z=26&q=w:26:0"), lg=fromHash("#lab=build&z=26&a=56&goal=1"), lz=fromHash("#lab=math&z=%E0%A4%A"), lp=fromHash("#lab=calc&calc=decay&preset=6-14");
    var l5=fromHash("#lab=math&derive=balmer&line=3"), l6=fromHash("#lab=trends&line=3&derive=balmer"), l7=labLink({lab:"math",derive:"balmer",line:3});
    t("links: a derivation opens at its line, and a line number alone means nothing elsewhere", l5.act.derive==="balmer"&&l5.act.line==="3"&&l6.act.line==null&&l6.act.derive==null&&/#lab=math&derive=balmer&line=3$/.test(l7), l7);
    t("links: a question, a goal, and a preset read back; a broken escape is dropped without an error", lq&&lq.act.q==="w:26:0"&&!!makeQ(lq.act.q)&&lg&&lg.act.goal===1&&lg.act.a===56&&lz&&lz.act.lab==="math"&&lz.act.z==null&&lp&&lp.act.preset==="6,14"&&/preset=6-14/.test(labLink(lp.act)), JSON.stringify([lq,lg,lz,lp]));
    t("links: the link The math copies reads back as the same element and step", (function(){ var u=labLink({lab:"math",z:26,step:3}), h=u.slice(u.indexOf("#")), r=fromHash(h); return r&&r.act.z===26&&r.act.step===3; })(), labLink({lab:"math",z:26,step:3}));
    /* 2.2 */
    (function(){ var bad=[], cnt=[], end=[], mod=[], all=[], est=nuclide(86,230).text.split("(").pop(), Y=365.25*86400, u=CHAINS[0], th=CHAINS[1], np=CHAINS[3];
      CHAINS.forEach(function(S,i){ var na=0, nb=0;
        S.forEach(function(s,k){ var n=S[k+1], a=s[4]==="a", c, w; if(!n){ if(s[4]) bad.push(i+" end"); return; }
          if(a) na++; else nb++;
          if((!a&&s[4]!=="b")||n[0]-s[0]!==(a?-2:1)||n[1]-s[1]!==(a?-4:0)||!(chainSec(s)>0)) bad.push(i+":"+k);
          c=nclass(s[0],s[1]); w=nuclide(s[0],s[1]); if(c.est||(c.k!==1&&c.k!==(a?4:2))||w.kind==="unbound"||w.text.indexOf(est)>=0) bad.push("est "+s[0]+"-"+s[1]);
          all.push(chainSec(s)); });
        cnt.push(na+"a"+nb+"b"); end.push(S[S.length-1].slice(0,2).join("-")); mod.push(S[0][1]%4); });
      all.sort(function(a,b){ return a-b; });
      t("chains: alpha is two protons and two neutrons down, beta one proton up and one neutron down, each step has a half-life, and no member is called an estimate (radium-228 beta-decays to actinium-228)", !bad.length&&nclass(88,228).k===2&&nuclide(88,228).text.indexOf(isoName(89,228))>0, bad.slice(0,5).join());
      t("chains: 8 alpha and 6 beta from uranium-238, 6 and 4 from thorium-232, 7 and 4 from uranium-235, 8 and 4 from neptunium-237, ending at lead-206, -208, -207, and thallium-205", cnt.join()==="8a6b,6a4b,7a4b,8a4b"&&end.join()==="82-206,82-208,82-207,81-205"&&mod.slice().sort().join()==="0,1,2,3", cnt+" "+end);
      t("chains: half-lives in seconds, and all but bismuth-209's fit the bars' axis",
        Math.abs(chainSec(u[0])/(4.468e9*Y)-1)<1e-9&&Math.abs(chainSec(u[10])-163.5e-6)<1e-12&&Math.abs(chainSec(th[6])-0.145)<1e-12&&Math.abs(chainSec(np[11])/(2.01e19*Y)-1)<1e-9&&all[0]>=1e-7&&all[all.length-2]<=1e18&&all[all.length-1]>1e18, all[0]);
      var a=fromHash("#lab=nuclides&chain=2"), b=fromHash("#lab=trends&prop=rad&line=group"), c=fromHash("#lab=nuclides&chain=9");
      t("links: a decay chain and a group line read back, and a chain that does not exist is dropped", a.act.chain===2&&b.act.line==="group"&&b.act.prop==="rad"&&c.act.chain===undefined, ""); })();
    (function(){ var bad=[], flat=[], z, q=function(z){ var b=outerSub(z); return zEff(z,b[0],b[1]); };
      for(z=1;z<=118;z++) if(shellsFrom(configOf(z)).length!==el(z)[7]&&z!==46) bad.push(z);
      [1,2,3,4,5,6,7].forEach(function(p){ var zs=[]; for(z=1;z<=118;z++) if(el(z)[7]===p) zs.push(z); if(!(q(zs[zs.length-1])>q(zs[0]))) flat.push(p); });
      t("trends: as many occupied shells as the period (palladium has four), and Slater's charge on the outermost electron rises across every period", !bad.length&&shellsFrom(configOf(46)).length===4&&!flat.length, bad+"/"+flat); })();
    var hq=function(s){ return hadron(s.split(""),[0,1,2]); }, hbad=[];
    [["uud",3,"p"],["udd",0,"n"],["uuu",6,"Δ⁺⁺"],["uds",0,"Λ"],["sss",-3,"Ω⁻"]].forEach(function(x){ var h=hq(x[0]); if(h.q3!==x[1]||h.sym!==x[2]||!h.white) hbad.push(x[0]); });
    Object.keys(HADRON).forEach(function(k){ var s=HADRON[k], w=/⁺⁺$/.test(s)?2:(/⁺$/.test(s)||s==="p"?1:(/⁻$/.test(s)?-1:0)); if(hq(k).q3!==3*w) hbad.push(s); });
    if(Object.keys(HADRON).length!==10||hadron(["u","u","d"],[0,0,2]).white||hadron(["d","u","u"],[2,1,0]).sym!=="p") hbad.push("colors or order");
    t("particles: three quarks add to +1 (uud, a proton), 0 (udd, a neutron), +2 (uuu, the Δ⁺⁺); ten baryons named; the colors must all differ", !hbad.length, hbad.join());
    var lit=function(k,v){ return SMP.filter(function(p){ return smLit(k,p)===v; }).map(function(p){ return p.id; }).join(" "); };
    t("particles: the force buttons light what the cards say (strong 7; electromagnetism 10 and the photon; weak 15; Higgs 12, neutrinos unknown)",
      lit("s",1)==="u c t d s b g"&&lit("e",1)==="u c t d s b e mu tau W"&&lit("e",2)==="ph"&&lit("w",1)==="u c t d s b e mu tau ne nm nt Z W H"&&lit("h",1)==="u c t d s b e mu tau Z W H"&&lit("h",3)==="ne nm nt"&&
      SMP.every(function(p){ return ["s","e","w"].every(function(k){ return (smLit(k,p)===1)===(p.f.indexOf(k)>=0); })&&(smLit("e",p)===1)===(p.q3!==0)&&(smLit("h",p)===1)===(p.mev>0); }), lit("e",1));
    /* 2.4: the four new parts of Particles and Up and coming. Each line says what it holds, so a broken one says what broke. */
    var K24=smKinds();
    t("particles 2.4: the spin field sorts the seventeen into 12 fermions (the six quarks and six leptons) and 5 bosons (the four force carriers and the Higgs)",
      K24.f.length===12&&K24.b.length===5&&K24.f.every(function(id){ var f=smP(id).fam; return f==="q"||f==="l"; })&&K24.b.join(" ")==="g ph Z W H", K24.f.join(" ")+" | "+K24.b.join(" "));
    t("particles 2.4: three colors make 3 × 3 − 1 = 8 gluons; on the ladder fermions go two to a level and bosons all share the first",
      gluonCount()===8&&fillLevels(3,true).join("")==="21000"&&fillLevels(10,true).join("")==="22222"&&fillLevels(7,false).join("")==="70000"&&fillLevels(0,true).join("")==="00000", gluonCount()+" "+fillLevels(3,true).join(""));
    var hs24=higgsShare();
    t("particles 2.4: the Higgs gives the proton's three quarks about 1 percent of its mass ((2 × 2.16 + 4.70) / 938.272 = 0.96 percent), and the lattice's four parts add up to 100",
      hs24>0.0095&&hs24<0.0097&&PMASS.reduce(function(a,x){ return a+x.p; },0)===100, (hs24*100).toFixed(3));
    var rxBad=RX.filter(function(c){ return rxCheck(c).verdict!==c.v; }).map(function(c){ return c.id; }), pd=rxCheck(RX.filter(function(c){ return c.id==="pdec"; })[0]), nb=rxCheck(RX.filter(function(c){ return c.id==="nbad"; })[0]);
    t("particles 2.4: every reaction's books give nature's verdict (8 cases); p → e⁺ γ breaks baryon and electron number, n → p e⁻ breaks electron number and spin; an annihilation photon carries 511 keV",
      !rxBad.length&&!pd.ok.B&&!pd.ok.L[0]&&pd.ok.q&&pd.ok.m&&!nb.ok.L[0]&&!nb.ok.f&&nb.ok.B&&Math.round(annihilationKeV())===511, rxBad.join()+" "+annihilationKeV());
    var hsum=HDEC.reduce(function(a,x){ return a+x.br; },0);
    t("particles 2.4: the Higgs decay shares run largest first, add up to just under 1, and every observed or evidence channel has a year",
      HDEC.every(function(x,i){ return !i||HDEC[i-1].br>=x.br; })&&hsum>0.99&&hsum<1&&HDEC.every(function(x){ return x.st==="no"||x.y>=2012; }), hsum.toFixed(5));
    var mz=[["u","d",3,"π⁺"],["d","u",-3,"π⁻"],["u","u",0,"π⁰"],["d","d",0,"π⁰"],["u","s",3,"K⁺"],["s","u",-3,"K⁻"],["d","s",0,"K⁰"]].filter(function(x){ var m=meson(x[0],x[1]); return m.q3!==x[2]||m.sym!==x[3]; });
    t("particles 2.4: a quark and an antiquark: u + anti-d is +1 (π⁺), d + anti-u −1 (π⁻), u + anti-u 0 (π⁰), u + anti-s +1 (K⁺)", !mz.length, mz.map(function(x){ return x[3]; }).join());
    var nxBad=[], ids={};
    NEXT.forEach(function(x){ if(ids[x.id]) nxBad.push("twice "+x.id); ids[x.id]=1; if(!NEXT_ST[x.st]) nxBad.push("status "+x.id); if(!NEXT_G.some(function(g){ return g[0]===x.g; })) nxBad.push("group "+x.id);
      if(!x.t||!x.x||!/^\d{4}(-\d{2})?$/.test(x.d)) nxBad.push("words or date "+x.id); if(!x.s.length||x.s.some(function(s){ return !/^https:\/\//.test(s[0]); })) nxBad.push("sources "+x.id);
      x.n.forEach(function(n){ if(/[{}]/.test(nextVal(n[0]))) nxBad.push("value "+x.id); }); });
    NEXT_G.forEach(function(g){ if(!NEXT.some(function(x){ return x.g===g[0]; })) nxBad.push("empty "+g[0]); });
    t("up and coming: 27 results in six groups, each with a status, a date, words, values that read, and sources over https", NEXT.length===27&&!nxBad.length, NEXT.length+" "+nxBad.join(", "));
    var pbad=[], zz, L;
    for(zz=1;zz<=118;zz++){ L=pesLevels(zz); if(L.reduce(function(s,p){ return s+p.count; },0)!==zz) pbad.push("count "+zz);
      L.forEach(function(p,i){ var old=MK.Ry*Math.pow(slaterParts(zz,p.n,p.l).Zeff/(NSTAR[p.n]||p.n),2), ke=PES_HV-p.eV; if(Math.abs(old-p.eV)>1e-6||(i&&L[i-1].eV<p.eV)||Math.abs(p.eV+ke-PES_HV)>1e-9) pbad.push(zz+":"+p.n+"-"+p.l); });
      if((zz<=26)!==(L[0].eV<PES_HV)) pbad.push("reach "+zz); }
    var mbad=[], mNe=pesMeas(10,1,0,false), mFe=pesMeas(26,1,0,false), mNa=pesMeas(11,3,0,true), mH=pesMeas(1,1,0,true);
    if(!mNe||Math.abs(mNe.eV-870.2)>0.05) mbad.push("neon 1s"); if(!mFe||mFe.eV!==7112) mbad.push("iron 1s"); if(!mNa||mNa.src!=="ie"||Math.abs(mNa.eV-5.1391)>1e-4) mbad.push("sodium 3s");
    if(!mH||mH.src!=="ie") mbad.push("hydrogen"); if(pesMeas(11,3,0,false)||pesMeas(6,2,1,false)) mbad.push("a loosely held electron of a solid has a value");
    for(zz=3;zz<=98;zz++){ L=pesLevels(zz); var prev=1e9; L.forEach(function(p){ var m=pesMeas(zz,p.n,p.l,false); if(m){ if(m.eV<40||m.eV>140000) mbad.push("range "+zz); } }); var k1=pesMeas(zz,1,0,false); if(!k1||(zz>3&&k1.eV<=pesMeas(zz-1,1,0,false).eV)) mbad.push("1s order "+zz); }
    t("measured photoelectron energies: neon's 1s edge is 870.2 eV and iron's 7,112 eV, the 1s edge rises with every element from lithium to californium, nothing under 40 eV is kept, and the outermost electron's is the first ionization energy", !mbad.length, mbad.slice(0,6).join());
    t("photoelectron peaks: electrons add to Z, binding plus kinetic is the 9,250 eV photon, which frees every electron up to iron and not cobalt's 1s", !pbad.length&&PES_HV===9250, pbad.slice(0,6).join());
    (function(){ var z, k, n=0, c={family:{},block:{},state:{}}, bad=[], iso=[], worst=0, at=0, names=[], og=true, cl=isotopesOf(17), G=PTable.groupOf;
      for(z=1;z<=118;z++){ var e=ELEMENTS[z-1], I=isotopesOf(z), mass=e[3], sum=0, avg=0, o=ORIGIN[z-1], sh=0;
        ["family","block","state"].forEach(function(m){ k=G(m,z); c[m][k]=(c[m][k]||0)+1; });
        if(G("family",z)!==e[5]||G("block",z)!==blockOf(z)||(G("state",z)==="unknown")!==(z===85||z===87||z>=100)||(G("state",z)!=="unknown"&&G("state",z)!==e[8])) bad.push(z);
        if((mass===Math.round(mass))!==!I.length||(!I.length&&STABLE[z]&&STABLE[z].length)) iso.push(z);
        I.forEach(function(x,i){ sum+=x[2]; avg+=x[1]*x[2]/100; if(Math.abs(x[1]-x[0])>0.11||(i&&x[0]<=I[i-1][0])) iso.push(z+"-"+x[0]); });
        if(I.length){ n++; if(Math.abs(sum-100)>1e-6) iso.push(z+" adds to "+sum); if(Math.abs(avg-mass)/mass>worst){ worst=Math.abs(avg-mass)/mass; at=z; } }
        for(k in o){ sh+=o[k]; if(!ORIGIN_KINDS[k]) og=false; } if(Math.abs(sh-1)>1e-9) og=false; }
      ["family","block","state"].forEach(function(m){ var g=PTable.GROUPS[m], s=0; g.keys.forEach(function(k){ s+=c[m][k]||0; if(!CAT[g.cat(k)]||!g.name(k)) bad.push(m+" "+k); }); if(s!==118) bad.push(m+" covers "+s); });
      for(k in ORIGIN_KINDS){ z=ORIGIN_KINDS[k].name; if(!z||names.indexOf(z)>=0||ORIGIN_KINDS[k].short) og=false; names.push(z); }
      t("table: each of the 118 elements has one family, one block (14 s, 36 p, 38 d, 30 f), and one state (2 liquids, bromine and mercury; 11 gases; 84 solids; 21 not known)",
        !bad.length&&c.block.s===14&&c.block.p===36&&c.block.d===38&&c.block.f===30&&G("block",2)==="s"&&c.state.liquid===2&&G("state",35)==="liquid"&&G("state",80)==="liquid"&&c.state.gas===11&&c.state.unknown===21&&c.state.solid===84&&G("state",99)==="solid", bad.slice(0,6)+JSON.stringify(c));
      t("table: isotope shares add up to 100 for the 84 elements with a natural mix, and their weighted average is the atomic mass within 2 parts in 10,000", n===84&&!iso.length&&worst<2e-4, n+" "+iso.slice(0,6)+" "+worst+" "+at);
      t("table: chlorine is 75.76% chlorine-35 and 24.24% chlorine-37, fluorine is one isotope, technetium has none", cl.length===2&&cl[0][0]===35&&cl[0][2]===75.76&&cl[1][2]===24.24&&isotopesOf(9).length===1&&isotopesOf(9)[0][2]===100&&!isotopesOf(43).length&&!isotopesOf(61).length&&isotopesOf(1)[1][2]===0.0115, "");
      t("table: seven origins, each with one name, and every element's shares are among them and add up to 1", names.length===7&&og, names.join()); })();
    return out;
  }
  /* i18n:on */

  return {mount:mount, progress:Progress, search:search, nuclide:nuclide, parseFormula:parseFormula, zOf:zOf, sound:Sound, cardActions:cardActions, selfTest:selfTest, upnext:upNext,
    hydrogenLine:function(nu,nl){ return bohrLine(1,nu,nl).w; }, ieOf:ieOf, fromHash:fromHash, challengeParse:challengeParse, challengeKeys:challengeKeys, makeQ:makeQ,
    /* Slater's estimate of the energy to remove the outer electron beside the measured one, for checks and for anyone curious */
    slaterIE:function(z){ var ie0=IE1[z-1], ob=outerSub(z), sp=slaterParts(z,ob[0],ob[1]); return {l:ob[1], est:MK.Ry*Math.pow(sp.Zeff/(NSTAR[ob[0]]||ob[0]),2), measured:ie0||null}; }, qtypes:QTYPES, newKey:newKey};
})();

/* ATOM-LABS END */
