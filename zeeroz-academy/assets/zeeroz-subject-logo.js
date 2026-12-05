/* ZEEROZ Living Logo Engine — the six ZEEROZ letters form each subject silhouette */
(function(){
 "use strict";
 const letters="ZEEROZ";
 const layouts={
  biology:{key:"biology",title:"Biology",note:"The ZEEROZ letters weave into a DNA-inspired double-helix path.",points:[[-23,-39,0],[22,-24,0],[-23,-9,0],[22,8,0],[-23,25,0],[22,41,0]]},
  physics:{key:"physics",title:"Physics",note:"The same six letters orbit as an atomic-style field.",points:[[0,-43,0],[37,-22,0],[37,22,0],[0,43,0],[-37,22,0],[-37,-22,0]]},
  chemistry:{key:"chemistry",title:"Chemistry",note:"ZEEROZ becomes a compact molecular arrangement.",points:[[-31,-23,0],[0,-42,0],[31,-23,0],[-31,23,0],[0,42,0],[31,23,0]]},
  mathematics:{key:"mathematics",title:"Mathematics",note:"Letterforms are placed as a rotating geometric construction.",points:[[0,-43,0],[38,-13,0],[24,35,0],[-24,35,0],[-38,-13,0],[0,0,0]]},
  "computer-science":{key:"computer-science",title:"Computer Science",note:"The letters trace a circuit-like right-angle pathway.",points:[[-36,-30,0],[0,-30,0],[36,-30,0],[36,30,0],[0,30,0],[-36,30,0]]}
 };
 function identify(value){
  const s=String(value||"").toLowerCase();
  if(/biology|biological/.test(s))return layouts.biology;
  if(/physics|physical science/.test(s))return layouts.physics;
  if(/chemistry|chemical/.test(s))return layouts.chemistry;
  if(/math|mathematics/.test(s))return layouts.mathematics;
  if(/computer|computing|informatics|ict/.test(s))return layouts["computer-science"];
  return null;
 }
 function mount(target,subject,grade){
  const layout=identify(subject);if(!target||!layout)return null;
  target.querySelectorAll(".zeeroz-subject-mark").forEach(el=>el.remove());
  const card=document.createElement("aside");card.className="zeeroz-subject-mark";card.dataset.subject=layout.key;card.setAttribute("aria-label","ZEEROZ letter-built "+layout.title+" animated subject logo");
  const stage=document.createElement("div");stage.className="zeeroz-subject-mark__stage";stage.setAttribute("aria-hidden","true");
  const orbit=document.createElement("div");orbit.className="zeeroz-subject-mark__letters";
  layout.points.forEach((point,index)=>{const glyph=document.createElement("span");glyph.className="zeeroz-subject-mark__letter";glyph.textContent=letters[index];glyph.style.setProperty("--x",point[0]+"px");glyph.style.setProperty("--y",point[1]+"px");glyph.style.setProperty("--r",point[2]+"deg");orbit.append(glyph)});
  stage.append(orbit);
  const copy=document.createElement("div");copy.className="zeeroz-subject-mark__copy";
  const eyebrow=document.createElement("span");eyebrow.className="zeeroz-subject-mark__eyebrow";eyebrow.textContent="ZEEROZ LIVING LOGO";
  const title=document.createElement("strong");title.className="zeeroz-subject-mark__title";title.textContent=(grade?"Class "+grade+" · ":"")+layout.title;
  const word=document.createElement("span");word.className="zeeroz-subject-mark__word";word.textContent="Z E E R O Z";
  const note=document.createElement("small");note.className="zeeroz-subject-mark__note";note.textContent=layout.note;
  copy.append(eyebrow,title,word,note);card.append(stage,copy);target.prepend(card);return card;
 }
 window.ZeerozSubjectLogo={mount,identify};
})();
