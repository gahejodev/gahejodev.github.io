/* ZEEROZ ACADEMY — lightweight hero showcase and public MCQ preview */
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const copy = {
    en: {physics:"Physics",biology:"Biology",angleLabel:"Launch angle",nucleus:"Nucleus",mitochondrion:"Mitochondrion",membrane:"Cell membrane",
      nucleusText:"The nucleus stores DNA and helps coordinate the cell’s activities.",
      mitochondrionText:"Mitochondria release usable energy for the cell through cellular respiration.",
      membraneText:"The cell membrane controls which substances enter and leave the cell.",
      mcqQuestion:"Biology is best defined as the scientific study of:",options:{A:"Rocks and minerals",B:"Life and living organisms",C:"Weather and climate only",D:"Stars and planets"},
      checkAnswer:"Check answer",choose:"Choose an option first.",correct:"Correct! Biology is the scientific study of life and living organisms.",
      incorrect:"Not quite. The correct answer is B: Life and living organisms. Biology investigates organisms and life processes.",
      signin:"Sign in to continue →",at:"At",join:"and",height:"maximum height",range:"horizontal range"},
    ur: {physics:"طبیعیات",biology:"حیاتیات",angleLabel:"زاویۂ پرواز",nucleus:"مرکزہ",mitochondrion:"مائٹوکانڈریا",membrane:"خلوی جھلی",
      nucleusText:"مرکزہ DNA محفوظ رکھتا ہے اور خلیے کی سرگرمیوں کو منظم کرنے میں مدد دیتا ہے۔",
      mitochondrionText:"مائٹوکانڈریا خلوی تنفس کے ذریعے خلیے کے لیے قابلِ استعمال توانائی پیدا کرتا ہے۔",
      membraneText:"خلوی جھلی یہ کنٹرول کرتی ہے کہ کون سے مادے خلیے میں داخل ہوں اور باہر نکلیں۔",
      mcqQuestion:"حیاتیات کی بہترین تعریف کیا ہے؟",options:{A:"چٹانوں اور معدنیات کا مطالعہ",B:"زندگی اور جانداروں کا سائنسی مطالعہ",C:"صرف موسم اور آب و ہوا کا مطالعہ",D:"ستاروں اور سیاروں کا مطالعہ"},
      checkAnswer:"جواب چیک کریں",choose:"پہلے ایک جواب منتخب کریں۔",correct:"درست! حیاتیات زندگی اور جانداروں کا سائنسی مطالعہ ہے۔",
      incorrect:"درست جواب B ہے: زندگی اور جانداروں کا سائنسی مطالعہ۔ حیاتیات جانداروں اور زندگی کے عمل کا مطالعہ کرتی ہے۔",
      signin:"مزید پڑھنے کے لیے سائن اِن کریں ←",at:"زاویہ",join:"اور",height:"زیادہ سے زیادہ بلندی",range:"افقی فاصلہ"},
    sd: {physics:"طبعيات",biology:"حياتيات",angleLabel:"پرواز جو زاويه",nucleus:"مرڪز",mitochondrion:"مائيٽوڪانڊريا",membrane:"خلوي جھلي",
      nucleusText:"مرڪز DNA محفوظ رکي ٿو ۽ خليي جي سرگرمين کي منظم ڪرڻ ۾ مدد ڪري ٿو.",
      mitochondrionText:"مائيٽوڪانڊريا خلوي تنفس وسيلي خليي لاءِ استعمال لائق توانائي پيدا ڪري ٿو.",
      membraneText:"خلوي جھلي ڪنٽرول ڪري ٿي ته ڪهڙا مادا خليي ۾ داخل ٿين ۽ ٻاهر نڪرن.",
      mcqQuestion:"حياتيات جي بهترين وصف ڪهڙي آهي؟",options:{A:"پٿرن ۽ معدنيات جو مطالعو",B:"زندگي ۽ جاندارن جو سائنسي مطالعو",C:"رڳو موسم ۽ آبهوا جو مطالعو",D:"ستارن ۽ سيارن جو مطالعو"},
      checkAnswer:"جواب چيڪ ڪريو",choose:"پهريان هڪ جواب چونڊيو.",correct:"صحيح! حياتيات زندگي ۽ جاندارن جو سائنسي مطالعو آهي.",
      incorrect:"صحيح جواب B آهي: زندگي ۽ جاندارن جو سائنسي مطالعو. حياتيات جاندارن ۽ زندگيءَ جي عملن جو مطالعو ڪري ٿي.",
      signin:"وڌيڪ سکڻ لاءِ سائن اِن ڪريو ←",at:"زاويه",join:"۽",height:"وڌ ۾ وڌ اوچائي",range:"افقي فاصلو"}
  };
  const language=()=>{try{const value=$("#homeLanguage")?.value||localStorage.getItem("zeerozCourseLanguage")||"en";return copy[value]?value:"en"}catch(_){return "en"}};
  let selectedOrganelle="nucleus";
  function updatePhysics(){
    const slider=$("#heroLaunchAngle"),path=$("#heroProjectilePath"),apex=$("#heroProjectileApex");if(!slider||!path||!apex)return;
    const angle=Number(slider.value),radians=angle*Math.PI/180,speed=20,g=9.81;
    const flight=2*speed*Math.sin(radians)/g,maxHeight=Math.pow(speed*Math.sin(radians),2)/(2*g),horizontalRange=speed*Math.cos(radians)*flight;
    const scale=82/(speed*speed/(2*g)),points=[];
    for(let i=0;i<=32;i++){const u=i/32,x=16+284*u,y=116-(4*maxHeight*u*(1-u)*scale);points.push((i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1))}
    path.setAttribute("d",points.join(" "));apex.setAttribute("cx","158");apex.setAttribute("cy",String(116-maxHeight*scale));
    const c=copy[language()],readout=$("#heroPhysicsReadout");
    if(readout)readout.textContent=language()==="en"?"At "+angle+"°, "+c.height+" is "+maxHeight.toFixed(1)+" m and "+c.range+" is "+horizontalRange.toFixed(1)+" m.":c.at+" "+angle+"°، "+c.height+" "+maxHeight.toFixed(1)+" m "+c.join+" "+c.range+" "+horizontalRange.toFixed(1)+" m.";
    const output=$("#heroAngleValue");if(output)output.textContent=angle+"°";
  }
  function updateBiology(){
    const c=copy[language()],readout=$("#heroBiologyReadout"),descriptions={nucleus:c.nucleusText,mitochondrion:c.mitochondrionText,membrane:c.membraneText};
    if(readout)readout.textContent=descriptions[selectedOrganelle];
    document.querySelectorAll("[data-organelle]").forEach(button=>{const active=button.dataset.organelle===selectedOrganelle;button.setAttribute("aria-pressed",String(active));const label=$("[data-organelle-label]",button);if(label)label.textContent=c[button.dataset.organelle]});
    document.querySelectorAll("[data-organelle-shape]").forEach(shape=>{const active=shape.dataset.organelleShape===selectedOrganelle;shape.setAttribute("stroke-width",active?"4":(selectedOrganelle==="membrane"?"2.5":"2"));shape.setAttribute("filter",active?"drop-shadow(0 0 3px #d8a73d)":"none")});
  }
  function updatePractice(){
    const c=copy[language()],question=$("#publicMcqQuestion"),check=$("#checkPublicMcq"),feedback=$("#publicMcqFeedback");
    if(question)question.textContent=c.mcqQuestion;if(check)check.textContent=c.checkAnswer;
    const signIn=$('[data-i18n="signin"]');if(signIn)signIn.textContent=c.signin;
    document.querySelectorAll("[data-option-label]").forEach(span=>{const key=span.dataset.optionLabel;span.textContent=key+". "+c.options[key]});
    if(feedback){feedback.textContent=c.choose;feedback.classList.remove("is-correct","is-incorrect")}
  }
  function applyLanguage(){
    const c=copy[language()];document.querySelectorAll("[data-showcase-tab]").forEach(button=>button.textContent=c[button.dataset.showcaseTab]);
    const label=$('[data-i18n="angleLabel"]');if(label)label.textContent=c.angleLabel;
    updatePhysics();updateBiology();updatePractice();
  }
  document.querySelectorAll("[data-showcase-tab]").forEach(button=>button.addEventListener("click",()=>{
    const model=button.dataset.showcaseTab;document.querySelectorAll("[data-showcase-tab]").forEach(tab=>tab.setAttribute("aria-pressed",String(tab===button)));
    document.querySelectorAll("[data-showcase-panel]").forEach(panel=>{panel.hidden=panel.dataset.showcasePanel!==model});
  }));
  $("#heroLaunchAngle")?.addEventListener("input",updatePhysics);
  document.querySelectorAll("[data-organelle]").forEach(button=>button.addEventListener("click",()=>{selectedOrganelle=button.dataset.organelle;updateBiology()}));
  $("#checkPublicMcq")?.addEventListener("click",()=>{
    const answer=$('input[name="publicBiologyQuestion"]:checked'),feedback=$("#publicMcqFeedback");if(!feedback)return;
    const c=copy[language()];feedback.textContent=answer?(answer.value==="B"?c.correct:c.incorrect):c.choose;
    feedback.classList.toggle("is-correct",!!answer&&answer.value==="B");feedback.classList.toggle("is-incorrect",!!answer&&answer.value!=="B");
  });
  $("#homeLanguage")?.addEventListener("change",applyLanguage);
  applyLanguage();
})();