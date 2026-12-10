/* Vocabulary Doctor — curated bilingual academic word bank, no API key or login */
(() => {
 "use strict";
 const $=s=>document.querySelector(s);
 const words=[
  {id:"evidence",word:"Evidence",category:"english",definition:"Information or facts that help show whether an idea or claim is true.",ur:"ثبوت، دلیل",sd:"ثبوت، دليل",example:"The scientist recorded evidence before writing a conclusion."},
  {id:"inference",word:"Inference",category:"english",definition:"A reasonable conclusion made from clues and information.",ur:"استنباط، قرائن سے نتیجہ اخذ کرنا",sd:"اشارن ۽ ڄاڻ مان نتيجو ڪڍڻ",example:"From the dark clouds, we made an inference that rain was likely."},
  {id:"context",word:"Context",category:"english",definition:"The words, situation or background that help explain meaning.",ur:"سیاق و سباق، پس منظر",sd:"حوالو، پس منظر",example:"Use the context of the sentence to understand the new word."},
  {id:"clarity",word:"Clarity",category:"english",definition:"The quality of being clear, easy to understand and precise.",ur:"وضاحت، صاف گوئی",sd:"چٽائي، وضاحت",example:"A good answer explains the idea with clarity."},
  {id:"cohesion",word:"Cohesion",category:"english",definition:"The way ideas and sentences connect smoothly in a text.",ur:"ربط، باہمی تعلق",sd:"ڳانڍاپو، لاڳاپو",example:"Transition words improve cohesion between paragraphs."},
  {id:"central-idea",word:"Central idea",category:"english",definition:"The main point or message that a passage is mostly about.",ur:"مرکزی خیال",sd:"مرڪزي خيال",example:"The central idea of the passage is the importance of clean water."},
  {id:"supporting-detail",word:"Supporting detail",category:"english",definition:"A fact, example or explanation that supports the main idea.",ur:"معاون تفصیل، تائیدی نکتہ",sd:"مددگار تفصيل، حمايتي نڪتو",example:"A statistic can be a supporting detail for an argument."},
  {id:"transition",word:"Transition",category:"english",definition:"A word or phrase that connects ideas and shows their relationship.",ur:"ربطی لفظ یا فقرہ",sd:"ڳنڍيندڙ لفظ يا فقرو",example:"Therefore is a transition that can introduce a result."},
  {id:"organism",word:"Organism",category:"biology",definition:"An individual living thing, such as a bacterium, plant or animal.",ur:"جاندار",sd:"جاندار",example:"A single-celled bacterium is an organism."},
  {id:"biodiversity",word:"Biodiversity",category:"biology",definition:"The variety of living organisms in an area or across Earth.",ur:"حیاتیاتی تنوع",sd:"حياتياتي گوناگونيت",example:"A healthy forest often contains high biodiversity."},
  {id:"environment",word:"Environment",category:"biology",definition:"The living and non-living surroundings that affect an organism.",ur:"ماحول",sd:"ماحول",example:"Water, soil, air and other organisms are part of an environment."},
  {id:"hypothesis",word:"Hypothesis",category:"biology",definition:"A testable proposed explanation for an observation or question.",ur:"مفروضہ",sd:"مفروضو",example:"The student formed a hypothesis before starting the experiment."},
  {id:"variable",word:"Variable",category:"biology",definition:"A factor that can change in an investigation or experiment.",ur:"متغیر",sd:"تبديليءَ وارو عنصر",example:"Temperature was the variable changed in the experiment."},
  {id:"observation",word:"Observation",category:"biology",definition:"Information collected by carefully noticing or measuring something.",ur:"مشاہدہ",sd:"مشاهدو",example:"The colour change was an observation recorded in the notebook."},
  {id:"metabolism",word:"Metabolism",category:"biology",definition:"The sum of chemical reactions that take place in a living organism.",ur:"میٹابولزم، استحالہ",sd:"ميٽابولزم، جسم جا ڪيميائي عمل",example:"Metabolism includes reactions that release and use energy."},
  {id:"enzyme",word:"Enzyme",category:"biology",definition:"A biological catalyst that speeds up a chemical reaction.",ur:"خامرہ، انزائم",sd:"اينزائم، حياتياتي عمل کي تيز ڪندڙ مادو",example:"An enzyme helps break down food during digestion."},
  {id:"diffusion",word:"Diffusion",category:"biology",definition:"The net movement of particles from a region of higher concentration to lower concentration.",ur:"انتشار",sd:"انتشار، ذرڙن جي پکڙجڻ",example:"Oxygen enters many cells by diffusion."},
  {id:"osmosis",word:"Osmosis",category:"biology",definition:"The movement of water through a selectively permeable membrane from higher water potential to lower water potential.",ur:"اسموسس، پانی کا نیم نفوذ پذیر جھلی سے گزرنا",sd:"اوسموسس، پاڻيءَ جو چونڊيندڙ جھليءَ مان گذرڻ",example:"Water enters a plant root cell by osmosis."},
  {id:"adaptation",word:"Adaptation",category:"biology",definition:"An inherited feature that helps an organism survive and reproduce in its environment.",ur:"موافقت، موافق خصوصیت",sd:"موافقت، ماحول سان ٺهڪندڙ خاصيت",example:"Thick fur is an adaptation that helps some mammals in cold places."},
  {id:"ecosystem",word:"Ecosystem",category:"biology",definition:"A community of organisms interacting with one another and with their physical environment.",ur:"ماحولیاتی نظام",sd:"ماحولياتي نظام",example:"A pond is an ecosystem containing organisms, water and minerals."},
  {id:"inheritance",word:"Inheritance",category:"biology",definition:"The passing of genetic information and traits from parents to offspring.",ur:"وراثت",sd:"وراثت",example:"Inheritance explains why offspring share traits with their parents."},
  {id:"photosynthesis",word:"Photosynthesis",category:"biology",definition:"The process by which plants use light energy to make sugars from carbon dioxide and water.",ur:"ضیائی تالیف، ضیائی ترکیب",sd:"ضیائي ترڪيب",example:"Green plants use photosynthesis to make glucose."},
  {id:"respiration",word:"Respiration",category:"biology",definition:"Cellular chemical reactions that release usable energy from nutrients.",ur:"تنفس، خلیاتی تنفس",sd:"تنفس، خلوي تنفس",example:"Cellular respiration releases energy that cells can use."},
  {id:"nucleus",word:"Nucleus",category:"biology",definition:"A membrane-bound cell organelle that contains most of the cell's genetic material.",ur:"مرکزہ",sd:"مرڪز",example:"The nucleus contains DNA in most plant and animal cells."},
  {id:"mitochondrion",word:"Mitochondrion",category:"biology",definition:"A cell organelle where much of aerobic cellular respiration takes place.",ur:"مائٹوکانڈریا",sd:"مائيٽوڪانڊريا",example:"A mitochondrion helps supply energy for cell activities."},
  {id:"cell-membrane",word:"Cell membrane",category:"biology",definition:"The selectively permeable boundary that controls movement of substances into and out of a cell.",ur:"خلوی جھلی",sd:"خلوي جھلي",example:"The cell membrane helps regulate what enters and leaves a cell."}
 ];
 const ui={
  en:{studentPortal:"Student Portal",language:"Language",intro:"Build stronger academic vocabulary. Search a word, understand it in three languages, see it in context and practise remembering it.",offline:"Works without an account",practice:"Quick practice",wordBank:"Word bank",search:"Search an English word or meaning",allWords:"All words",englishSkills:"English skills",biology:"Biology",example:"EXAMPLE IN CONTEXT",testWord:"Test this word",nextWord:"Explore another word",challenge:"Quick challenge",checkAnswer:"Check answer",nextChallenge:"Next challenge",availableWords:"AVAILABLE WORDS",savedWords:"SAVED WORDS",practicePoints:"PRACTICE POINTS",revisionList:"My revision list",noSaved:"No saved words yet.",continueTitle:"Ready for your complete learning journey?",continueText:"Sign in to access the full student learning workspace and continue your studies.",signin:"Sign In to Continue →",localNote:"Your revision list and practice score are saved on this device only.",saved:"Saved to your revision list",removed:"Removed from your revision list",correct:"Correct! You earned one practice point.",incorrect:"Not quite. Review the meaning and try another word.",choose:"Choose an answer first.",empty:"No matching words. Try another search.",english:"English skills",biologyTag:"Biology",add:"＋ Add to revision list",remove:"✓ Saved for revision",words:"words",wordLabel:"WORD"},
  ur:{studentPortal:"طالب علم پورٹل",language:"زبان",intro:"اپنا تعلیمی ذخیرۂ الفاظ بہتر بنائیں۔ لفظ تلاش کریں، تین زبانوں میں معنی سمجھیں، مثال دیکھیں اور مختصر مشق کریں۔",offline:"اکاؤنٹ کے بغیر دستیاب",practice:"مختصر مشق",wordBank:"الفاظ کا ذخیرہ",search:"انگریزی لفظ یا معنی تلاش کریں",allWords:"تمام الفاظ",englishSkills:"انگریزی مہارتیں",biology:"حیاتیات",example:"مثال",testWord:"اس لفظ کی مشق کریں",nextWord:"اگلا لفظ دیکھیں",challenge:"مختصر سوال",checkAnswer:"جواب چیک کریں",nextChallenge:"اگلا سوال",availableWords:"دستیاب الفاظ",savedWords:"محفوظ الفاظ",practicePoints:"مشق کے پوائنٹس",revisionList:"میری دہرائی کی فہرست",noSaved:"ابھی کوئی لفظ محفوظ نہیں۔",continueTitle:"اپنی مکمل تعلیمی سرگرمی جاری رکھیں؟",continueText:"مکمل طالب علم پورٹل اور مزید تعلیم کے لیے سائن اِن کریں۔",signin:"جاری رکھنے کے لیے سائن اِن کریں ←",localNote:"آپ کی دہرائی کی فہرست اور مشق کے پوائنٹس اسی آلے پر محفوظ ہوتے ہیں۔",saved:"لفظ دہرائی کی فہرست میں محفوظ ہوگیا۔",removed:"لفظ دہرائی کی فہرست سے ہٹا دیا گیا۔",correct:"درست! آپ کو ایک مشقی پوائنٹ ملا۔",incorrect:"درست نہیں۔ معنی دوبارہ پڑھیں اور اگلا لفظ آزمائیں۔",choose:"پہلے ایک جواب منتخب کریں۔",empty:"کوئی لفظ نہیں ملا۔ دوسری تلاش کریں۔",english:"انگریزی مہارتیں",biologyTag:"حیاتیات",add:"＋ دہرائی کے لیے محفوظ کریں",remove:"✓ دہرائی کے لیے محفوظ",words:"الفاظ",wordLabel:"لفظ"},
  sd:{studentPortal:"شاگرد پورٽل",language:"ٻولي",intro:"پنهنجا تعليمي لفظ بهتر ڪريو. لفظ ڳوليو، ٽن ٻولين ۾ معنيٰ سمجهو، مثال ڏسو ۽ مختصر مشق ڪريو.",offline:"اڪائونٽ کان سواءِ موجود",practice:"مختصر مشق",wordBank:"لفظن جو ذخيرو",search:"انگريزي لفظ يا معنيٰ ڳوليو",allWords:"سڀ لفظ",englishSkills:"انگريزي مهارتون",biology:"حياتيات",example:"مثال",testWord:"هن لفظ جي مشق ڪريو",nextWord:"ٻيو لفظ ڏسو",challenge:"مختصر سوال",checkAnswer:"جواب چيڪ ڪريو",nextChallenge:"اڳيون سوال",availableWords:"موجود لفظ",savedWords:"محفوظ لفظ",practicePoints:"مشق جا پوائنٽ",revisionList:"منهنجي ورجاءَ جي فهرست",noSaved:"اڃا ڪو لفظ محفوظ ناهي.",continueTitle:"پنهنجو مڪمل تعليمي سفر جاري رکو؟",continueText:"مڪمل شاگرد پورٽل ۽ وڌيڪ سکيا لاءِ سائن اِن ڪريو.",signin:"جاري رکڻ لاءِ سائن اِن ڪريو ←",localNote:"توهان جي ورجاءَ جي فهرست ۽ مشق جا پوائنٽ هن ئي ڊوائيس تي محفوظ ٿين ٿا.",saved:"لفظ ورجاءَ جي فهرست ۾ محفوظ ٿيو.",removed:"لفظ ورجاءَ جي فهرست مان هٽايو ويو.",correct:"صحيح! توهان کي هڪ مشقي پوائنٽ مليو.",incorrect:"صحيح ناهي. معنيٰ ٻيهر پڙهو ۽ ٻيو لفظ آزمايو.",choose:"پهريان هڪ جواب چونڊيو.",empty:"ڪو لفظ نه مليو. ٻي ڳولا ڪريو.",english:"انگريزي مهارتون",biologyTag:"حياتيات",add:"＋ ورجاءَ لاءِ محفوظ ڪريو",remove:"✓ ورجاءَ لاءِ محفوظ",words:"لفظ",wordLabel:"لفظ"}
 };
 let lang="en",category="all",selected=words[0],saved=new Set(),score=0,choice=null,options=[],answered=false;
 try{lang=localStorage.getItem("zeerozCourseLanguage")||"en";if(!ui[lang])lang="en";saved=new Set(JSON.parse(localStorage.getItem("zeeroz-vocabulary-saved-v1")||"[]"));score=Number(localStorage.getItem("zeeroz-vocabulary-score-v1")||0)||0}catch(_){}
 const meaning=w=>lang==="ur"?w.ur:lang==="sd"?w.sd:w.definition;
 const persist=()=>{try{localStorage.setItem("zeeroz-vocabulary-saved-v1",JSON.stringify([...saved]));localStorage.setItem("zeeroz-vocabulary-score-v1",String(score))}catch(_){}};
 function applyUi(){
  const t=ui[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==="en"?"ltr":"rtl";
  document.querySelectorAll("[data-vocab-i18n]").forEach(el=>{const key=el.dataset.vocabI18n;if(t[key])el.textContent=t[key]});
  $("#wordSearch").placeholder=t.search;$("#vocabLanguage").value=lang;
  $("#wordCategoryTag").textContent=selected.category==="english"?t.english.toUpperCase():t.biologyTag.toUpperCase();
  $("#saveWord").textContent=saved.has(selected.id)?t.remove:t.add;
  $("#visibleCount").textContent=filterWords().length+" "+t.words;
  $("#totalWords").textContent=words.length;$("#savedCount").textContent=saved.size;$("#practiceScore").textContent=score;
  $("#bankCount").textContent=words.length+" "+t.words+" · "+t.offline;
 }
 function filterWords(){
  const q=$("#wordSearch").value.trim().toLowerCase();
  return words.filter(w=>(category==="all"||w.category===category)&&(!q||[w.word,w.definition,w.ur,w.sd].join(" ").toLowerCase().includes(q)));
 }
 function renderList(){
  const list=$("#wordList"),matches=filterWords();list.replaceChildren();
  $("#visibleCount").textContent=matches.length+" "+ui[lang].words;
  if(!matches.length){const p=document.createElement("p");p.className="vocab-word-empty";p.textContent=ui[lang].empty;list.append(p);return}
  matches.forEach(w=>{const b=document.createElement("button");b.type="button";b.className="vocab-word-item";b.setAttribute("aria-current",String(w.id===selected.id));const name=document.createElement("strong");name.textContent=w.word;const tag=document.createElement("small");tag.textContent=w.category==="english"?ui[lang].english:ui[lang].biologyTag;b.append(name,tag);b.addEventListener("click",()=>selectWord(w));list.append(b)});
 }
 function renderSaved(){
  const host=$("#savedWords");host.replaceChildren();
  if(!saved.size){const span=document.createElement("span");span.className="vocab-count";span.textContent=ui[lang].noSaved;host.append(span)}
  else words.filter(w=>saved.has(w.id)).forEach(w=>{const b=document.createElement("button");b.type="button";b.textContent=w.word;b.addEventListener("click",()=>selectWord(w));host.append(b)});
  $("#savedCount").textContent=saved.size;
 }
 function selectWord(w){
  selected=w;choice=null;$("#selectedWord").textContent=w.word;$("#wordDefinition").textContent=w.definition;$("#wordUrdu").textContent=w.ur;$("#wordSindhi").textContent=w.sd;$("#wordExample").textContent=w.example;
  $("#wordCategoryTag").textContent=w.category==="english"?ui[lang].english.toUpperCase():ui[lang].biologyTag.toUpperCase();
  $("#saveWord").textContent=saved.has(w.id)?ui[lang].remove:ui[lang].add;
  $("#vocabPractice").hidden=true;renderList();applyUi();
 }
 function startPractice(){
  answered=false;const index=words.findIndex(w=>w.id===selected.id),pool=[selected,words[(index+5)%words.length],words[(index+11)%words.length],words[(index+17)%words.length]];
  const shift=index%4;options=pool.slice(shift).concat(pool.slice(0,shift));choice=null;
  $("#practiceQuestion").textContent=(lang==="en"?"Which meaning matches “"+selected.word+"”?":lang==="ur"?"“"+selected.word+"” کا درست مطلب منتخب کریں۔":"“"+selected.word+"” جي صحيح معنيٰ چونڊيو.");
  const host=$("#practiceOptions");host.replaceChildren();
  options.forEach(w=>{const b=document.createElement("button");b.type="button";b.className="vocab-option";b.textContent=meaning(w);b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{choice=w.id;host.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)))});host.append(b)});
  $("#practiceFeedback").textContent="";$("#practiceFeedback").className="vocab-feedback";$("#vocabPractice").hidden=false;
 }
 function checkPractice(){
  const feedback=$("#practiceFeedback"),t=ui[lang];if(answered)return;if(!choice){feedback.textContent=t.choose;return}answered=true;
  const correct=choice===selected.id;
  if(correct){score+=1;persist();feedback.textContent=t.correct;feedback.className="vocab-feedback success"}
  else{feedback.textContent=t.incorrect;feedback.className="vocab-feedback error"}
  $("#practiceScore").textContent=score;$("#practiceOptions").querySelectorAll("button").forEach(b=>b.disabled=true);
 }
 $("#wordSearch").addEventListener("input",renderList);
 document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderList()}));
 $("#saveWord").addEventListener("click",()=>{if(saved.has(selected.id))saved.delete(selected.id);else saved.add(selected.id);persist();$("#saveWord").textContent=saved.has(selected.id)?ui[lang].remove:ui[lang].add;renderSaved();applyUi()});
 $("#startPractice").addEventListener("click",startPractice);$("#checkPractice").addEventListener("click",checkPractice);
 $("#nextChallenge").addEventListener("click",()=>{const i=words.findIndex(w=>w.id===selected.id);selectWord(words[(i+1)%words.length]);startPractice()});
 $("#nextWord").addEventListener("click",()=>{const i=words.findIndex(w=>w.id===selected.id);selectWord(words[(i+1)%words.length])});
 $("#vocabLanguage").addEventListener("change",e=>{lang=e.target.value;try{localStorage.setItem("zeerozCourseLanguage",lang)}catch(_){};applyUi();renderList();renderSaved();selectWord(selected)});
 applyUi();renderList();renderSaved();selectWord(selected);
})();