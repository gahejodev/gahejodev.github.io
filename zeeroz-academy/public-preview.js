/* Public Biology lesson preview — no Firebase or sign-in gate */
(() => {
 "use strict";
 const $=s=>document.querySelector(s);
 const copy={
  en:{studentPortal:"Student Portal",language:"Language",title:"Biology IX · Chapter 1",intro:"Read a real lesson, review key ideas and test your understanding. No sign-in is needed for this preview.",threeLanguages:"English · اردو · سنڌي",freePreview:"Free lesson preview",loading:"Loading the public lesson.",checkTitle:"Check your understanding",questionIntro:"Try this question from the same Biology IX chapter.",checkAnswer:"Check answer",continueTitle:"Want to continue learning?",continueText:"Sign in to open your complete student learning workspace, access more lessons and save progress.",signin:"Sign In to Continue →",sourceNote:"This is a selected public lesson preview from the Zeeroz Academy Biology IX course package.",choose:"Choose an answer first.",correct:"Correct! Biology is the scientific study of life and living organisms.",incorrect:"Not quite. Review the lesson and try again.",loadError:"The public lesson could not load. Check your internet connection and refresh."},
  ur:{studentPortal:"طالب علم پورٹل",language:"زبان",title:"حیاتیات نہم · باب 1",intro:"حقیقی سبق پڑھیں، اہم نکات دہرائیں اور اپنی سمجھ جانچیں۔ اس نمونے کے لیے سائن اِن ضروری نہیں۔",threeLanguages:"English · اردو · سنڌي",freePreview:"مفت سبق کا نمونہ",loading:"عوامی سبق لوڈ ہو رہا ہے۔",checkTitle:"اپنی سمجھ جانچیں",questionIntro:"حیاتیات نہم کے اسی باب سے یہ سوال حل کریں۔",checkAnswer:"جواب چیک کریں",continueTitle:"کیا آپ مزید پڑھنا چاہتے ہیں؟",continueText:"مکمل طالب علم پورٹل، مزید اسباق اور محفوظ پیش رفت کے لیے سائن اِن کریں۔",signin:"جاری رکھنے کے لیے سائن اِن کریں ←",sourceNote:"یہ Zeeroz Academy کے حیاتیات نہم کے کورس سے منتخب عوامی سبق ہے۔",choose:"پہلے ایک جواب منتخب کریں۔",correct:"درست! حیاتیات زندگی اور جانداروں کا سائنسی مطالعہ ہے۔",incorrect:"درست نہیں۔ سبق دوبارہ پڑھیں اور کوشش کریں۔",loadError:"عوامی سبق لوڈ نہیں ہو سکا۔ انٹرنیٹ چیک کرکے دوبارہ کھولیں۔"},
  sd:{studentPortal:"شاگرد پورٽل",language:"ٻولي",title:"حياتيات نائون · باب 1",intro:"حقيقي سبق پڙهو، اهم ڳالهيون ورجايو ۽ پنهنجي سمجهه پرکيو. هن نموني لاءِ سائن اِن ضروري ناهي.",threeLanguages:"English · اردو · سنڌي",freePreview:"مفت سبق جو نمونو",loading:"عوامي سبق لوڊ ٿي رهيو آهي.",checkTitle:"پنهنجي سمجهه پرکيو",questionIntro:"حياتيات نائين جي ساڳئي باب مان هي سوال حل ڪريو.",checkAnswer:"جواب چيڪ ڪريو",continueTitle:"ڇا اوهان وڌيڪ سکڻ چاهيو ٿا؟",continueText:"مڪمل شاگرد پورٽل، وڌيڪ سبق ۽ محفوظ پيش رفت لاءِ سائن اِن ڪريو.",signin:"جاري رکڻ لاءِ سائن اِن ڪريو ←",sourceNote:"هي Zeeroz Academy جي حياتيات نائين واري ڪورس مان چونڊيل عوامي سبق آهي.",choose:"پهريان هڪ جواب چونڊيو.",correct:"صحيح! حياتيات زندگي ۽ جاندارن جو سائنسي مطالعو آهي.",incorrect:"صحيح ناهي. سبق ٻيهر پڙهو ۽ ڪوشش ڪريو.",loadError:"عوامي سبق لوڊ نه ٿي سگهيو. انٽرنيٽ چيڪ ڪري ٻيهر کوليو."}
 };
 let lang="en",packageData=null,selectedAnswer=null;
 try{lang=localStorage.getItem("zeerozCourseLanguage")||"en";if(!copy[lang])lang="en"}catch(_){}
 function textNode(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
 function inline(parent,source){
  const re=/\*\*([^*]+)\*\*/g;let last=0,m;
  while((m=re.exec(source))){if(m.index>last)parent.append(document.createTextNode(source.slice(last,m.index)));const strong=textNode("strong",m[1]);parent.append(strong);last=re.lastIndex}
  if(last<source.length)parent.append(document.createTextNode(source.slice(last)));
 }
 function renderMarkdown(host,source){
  host.replaceChildren();const lines=String(source||"").replace(/\r/g,"").split("\n");let i=0;
  while(i<lines.length){
   const line=lines[i].trim();if(!line){i++;continue}
   const image=line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
   if(image){const figure=document.createElement("figure");if(image[2].startsWith("assets/images/")){const img=document.createElement("img");img.src=image[2];img.alt=image[1]||"Biology lesson diagram";img.loading="lazy";img.decoding="async";figure.append(img)}else{figure.append(textNode("p",image[1]||"Lesson diagram"))}if(image[1])figure.append(textNode("figcaption",image[1]));host.append(figure);i++;continue}
   const heading=line.match(/^(#{1,3})\s+(.+)$/);
   if(heading){const h=textNode(heading[1].length===1?"h2":heading[1].length===2?"h3":"h4","");inline(h,heading[2]);host.append(h);i++;continue}
   if(/^[-*]\s+/.test(line)){const ul=document.createElement("ul");while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i])){const li=document.createElement("li");inline(li,lines[i].replace(/^\s*[-*]\s+/,""));ul.append(li);i++}host.append(ul);continue}
   const p=document.createElement("p");inline(p,line);host.append(p);i++;
  }
 }
 function applyLanguage(){
  const t=copy[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==="en"?"ltr":"rtl";
  document.querySelectorAll("[data-preview-i18n]").forEach(el=>{const key=el.dataset.previewI18n;if(t[key])el.textContent=t[key]});
  $("#previewLanguage").value=lang;
  if(packageData)renderPackage();
 }
 function renderPackage(){
  const t=copy[lang],chapter=packageData.chapters?.[0],lesson=chapter?.lessons?.[0];
  if(!lesson){$("#previewLessonDescription").textContent=t.loadError;return}
  $("#previewLessonTitle").textContent=lesson.title;
  $("#previewLessonDescription").textContent=chapter.description||"";
  const source=lang==="en"?lesson.content:(lesson.explanations?.[lang]||lesson.content);
  renderMarkdown($("#previewLessonContent"),source);
  const question=chapter.questions?.[0];
  if(!question){$("#previewQuestion").textContent=t.loadError;return}
  const quizSchema=document.getElementById("public-preview-quiz-schema")||document.createElement("script");
  quizSchema.id="public-preview-quiz-schema";
  quizSchema.type="application/ld+json";
  const options=Object.entries(question.options||{}).map(([key,value])=>({"@type":"Answer","text":key+". "+value}));
  const correctText=String(question.correctOption||"");
  const answerText=question.options?.[correctText]||"";
  quizSchema.textContent=JSON.stringify({
   "@context":"https://schema.org",
   "@type":"Quiz",
   "name":"Biology IX Chapter 1 — Public Practice Question",
   "about":"Introduction to Biology",
   "educationalLevel":"Class IX",
   "inLanguage":["en","ur","sd"],
   "hasPart":{
    "@type":"Question",
    "name":String(question.question||""),
    "acceptedAnswer":{"@type":"Answer","text":correctText+(answerText?". "+answerText:"")},
    "suggestedAnswer":options
   }
  });
  if(!quizSchema.isConnected)document.head.appendChild(quizSchema);
  const translated=question.translations?.[lang]||question;
  $("#previewQuestion").textContent=translated.question;
  const host=$("#previewOptions");host.replaceChildren();selectedAnswer=null;
  Object.entries(translated.options||question.options||{}).forEach(([key,value])=>{
   const label=document.createElement("label");label.className="preview-option";
   const input=document.createElement("input");input.type="radio";input.name="publicPreviewAnswer";input.value=key;
   const span=textNode("span",key+". "+value);label.append(input,span);host.append(label);
  });
  $("#previewFeedback").textContent="";
  $("#checkPreviewAnswer").onclick=()=>{
   const answer=$('input[name="publicPreviewAnswer"]:checked'),feedback=$("#previewFeedback");
   if(!answer){feedback.textContent=t.choose;feedback.className="preview-feedback";return}
   const correct=answer.value===question.correctOption,explanation=lang==="en"?question.explanation:(question.translations?.[lang]?.explanation||question.explanation);
   feedback.textContent=(correct?t.correct:t.incorrect)+" "+explanation;
   feedback.className="preview-feedback "+(correct?"correct":"incorrect");
  };
 }
 async function load(){
  try{
   const response=await fetch("./content/courses/biology-ix-chapter-1-introduction.json",{cache:"no-store"});
   if(!response.ok)throw new Error("Course package unavailable");
   packageData=await response.json();renderPackage();
  }catch(error){$("#previewLessonDescription").textContent=copy[lang].loadError;console.warn("Public lesson preview unavailable:",error)}
 }
 $("#previewLanguage").addEventListener("change",event=>{lang=event.target.value;try{localStorage.setItem("zeerozCourseLanguage",lang)}catch(_){}applyLanguage()});
 applyLanguage();load();
})();