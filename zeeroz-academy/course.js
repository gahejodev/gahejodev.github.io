import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {sortSequence} from "./course-order.mjs";
import { mountProjectileModel, mountVseprModel, mountGasParticleModel, mountLiquidModel, mountSolidStructureModel, mountChemicalEquilibriumModel, mountBufferModel, mountCirculationModel, mountNephronModel, mountIsotopeAbundanceModel, mountCellStructureModel } from "./visual-learning.js?v=cell-structure-2026-12-02";

const $=id=>document.getElementById(id),db=()=>window.ZeerozFirebase.db;
const selectedLanguage=localStorage.getItem("zeerozCourseLanguage")||"en";
document.documentElement.lang=selectedLanguage;document.documentElement.dir=selectedLanguage==="ur"?"rtl":"ltr";
const languageNames={en:"English",ur:"اردو",sd:"سنڌي"};
function localizedText(record,field,lang){const translated=record?.translations?.[lang]?.[field];return typeof translated==="string"&&translated.trim()?translated:record?.[field]||"";}
function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
const ACADEMY_VIDEO_DB="zeeroz-social-media";
let publishedAcademyVideosPromise=null;
function getPublishedAcademyVideos(){if(!publishedAcademyVideosPromise)publishedAcademyVideosPromise=fetch("./video-library.json",{cache:"no-store"}).then(r=>r.ok?r.json():{videos:[]}).then(d=>Array.isArray(d.videos)?d.videos:[]).catch(()=>[]);return publishedAcademyVideosPromise;}
function openAcademyVideoDb(){return new Promise((resolve,reject)=>{if(!("indexedDB" in window)){reject(new Error("Local video storage unavailable"));return}const req=indexedDB.open(ACADEMY_VIDEO_DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("videos"))req.result.createObjectStore("videos",{keyPath:"key"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error("Could not open local video library"));});}
function lessonVideoCard(record,local=false){const wrap=node("section","academy-lesson-video"),heading=node("h4","",local?"Video made on this device":"Published video lesson"),video=node("video","");video.controls=true;video.playsInline=true;video.preload="metadata";video.setAttribute("aria-label",record.title||record.lessonTitle||"Lesson video");if(local&&record.blob){video.src=URL.createObjectURL(record.blob);}else{const raw=String(record.url||"");if(!raw)return null;const url=new URL(raw,location.href);if(!["https:","http:"].includes(url.protocol))return null;video.src=url.href;}wrap.append(heading,video);if(record.title||record.lessonTitle)wrap.append(node("p","academy-video-caption",record.title||record.lessonTitle));return wrap;}
async function mountLessonVideos(host,courseId,chapterOrder,lessonOrder){try{const db=await openAcademyVideoDb();const local=await new Promise((resolve,reject)=>{const tx=db.transaction("videos","readonly"),req=tx.objectStore("videos").get("academy-video:"+courseId+":"+chapterOrder+":"+lessonOrder);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});db.close();if(local?.academyVideo){const card=lessonVideoCard(local,true);if(card)host.append(card)}}catch(error){console.info("Local Academy video library is not available in this browser.",error)}try{const videos=await getPublishedAcademyVideos();videos.filter(v=>v.courseId===courseId&&Number(v.chapterOrder)===Number(chapterOrder)&&Number(v.lessonOrder)===Number(lessonOrder)).forEach(record=>{const card=lessonVideoCard(record,false);if(card)host.append(card)})}catch(error){console.info("Published video list is not available yet.",error)}}


function inlineFormat(parent,text){
 const pattern=/(!\[([^\]]*)\]\(((?:https:\/\/|\.\.\/|\.\/|\/)?[^\s)]+)\))|(\*\*([^*]+)\*\*)|(`([^`]+)`)|(\*([^*]+)\*)/g;
 let last=0,match;
 while((match=pattern.exec(text))){
  if(match.index>last)parent.append(document.createTextNode(text.slice(last,match.index)));
  if(match[1]){
   const figure=node("figure","lesson-figure"),img=node("img","lesson-image");
   img.src=match[3];img.alt=match[2]||"Educational illustration";img.loading="lazy";img.decoding="async";
   img.addEventListener("error",()=>{figure.remove();});
   figure.append(img);if(match[2])figure.append(node("figcaption","",match[2]));parent.append(figure);
  }else if(match[4]){const strong=node("strong","");strong.textContent=match[5];parent.append(strong);}
  else if(match[6]){const code=node("code","inline-code",match[7]);parent.append(code);}
  else if(match[8]){const em=node("em","");em.textContent=match[9];parent.append(em);}
  last=pattern.lastIndex;
 }
 if(last<text.length)parent.append(document.createTextNode(text.slice(last)));
}

function renderMarkdown(container,source){
 container.replaceChildren();
 const lines=String(source||"").replace(/\r/g,"").split("\n");
 let i=0;
 while(i<lines.length){
  const line=lines[i].trim();
  if(!line){i++;continue;}
  if(/^\|.*\|$/.test(line)){
   const rows=[];while(i<lines.length&&/^\|.*\|$/.test(lines[i].trim())){rows.push(lines[i].trim().slice(1,-1).split("|").map(x=>x.trim()));i++;}
   const useful=rows.filter(r=>!r.every(c=>/^:?-{3,}:?$/.test(c)));
   if(useful.length){const table=node("table","lesson-table"),thead=node("thead",""),tbody=node("tbody","");useful.forEach((r,ri)=>{const tr=node("tr","");r.forEach(cell=>{const el=node(ri===0?"th":"td","");inlineFormat(el,cell);tr.append(el)});(ri===0?thead:tbody).append(tr)});table.append(thead,tbody);container.append(table)}
   continue;
  }
  const heading=line.match(/^(#{1,3})\s+(.+)$/);
  if(heading){const level=Math.min(4,Number(heading[1].length)+1),h=node("h"+level,"lesson-heading");inlineFormat(h,heading[2]);container.append(h);i++;continue;}
  if(/^---+$/.test(line)){container.append(node("hr","lesson-rule"));i++;continue;}
  if(/^>\s?/.test(line)){const quote=node("aside","lesson-callout");inlineFormat(quote,line.replace(/^>\s?/,""));container.append(quote);i++;continue;}
  if(/^[-*]\s+/.test(line)){
   const list=node("ul","lesson-list");
   while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i])){const li=node("li","");inlineFormat(li,lines[i].replace(/^\s*[-*]\s+/,""));list.append(li);i++;}
   container.append(list);continue;
  }
  if(/^\d+[.)]\s+/.test(line)){
   const list=node("ol","lesson-list");
   while(i<lines.length&&/^\s*\d+[.)]\s+/.test(lines[i])){const li=node("li","");inlineFormat(li,lines[i].replace(/^\s*\d+[.)]\s+/,""));list.append(li);i++;}
   container.append(list);continue;
  }
  const p=node("p","lesson-paragraph");inlineFormat(p,line);container.append(p);i++;
 }
}

onAuthStateChanged(window.ZeerozFirebase.auth,async user=>{
 const languageSelect=$("courseLanguage");if(languageSelect){languageSelect.value=selectedLanguage;languageSelect.addEventListener("change",()=>{localStorage.setItem("zeerozCourseLanguage",languageSelect.value);location.reload()});}
 if(!user){location.href="./student-login.html";return;}
 const params=new URLSearchParams(location.search),id=params.get("id"),selectedChapter=params.get("chapter"),host=$("learningContent");
 if(!id){$("courseTitle").textContent="Course not found";$("courseDescription").textContent="No course was selected. Return to the Student Dashboard.";host.textContent="Please open a course from your dashboard.";return;}
 try{
  const snap=await getDoc(doc(db(),"courses",id));
  if(!snap.exists()||snap.data().published!==true){$("courseTitle").textContent="Course not available";$("courseDescription").textContent="This course may have been unpublished or removed.";host.textContent="Please return to the Student Dashboard.";return;}
  const data=snap.data();$("courseTitle").textContent=data.title||"Untitled course";$("courseDescription").textContent=data.description||"No course description has been added yet.";if(window.ZeerozSubjectLogo)window.ZeerozSubjectLogo.mount(document.querySelector(".learning-toolbar"),data.title||"","");
  const chaptersSnap=await getDocs(query(collection(db(),"courses",id,"chapters"),where("published","==",true)));
  let chapters=sortSequence(chaptersSnap.docs.map(d=>({id:d.id,...d.data()})));
  if(selectedChapter)chapters=chapters.filter(ch=>ch.id===selectedChapter);
  host.replaceChildren();if(!chapters.length){host.className="empty";host.textContent=selectedChapter?"This chapter is not published or is unavailable.":"No chapters have been added yet. Please check again later.";return;}host.className="";
  let lessonTotal=0,mcqTotal=0,writtenTotal=0;
  const prepared=[];
  for(let i=0;i<chapters.length;i++){
   const chapter=chapters[i];
   const lessonSnap=await getDocs(query(collection(db(),"courses",id,"chapters",chapter.id,"lessons"),where("published","==",true)));
   const lessons=sortSequence(lessonSnap.docs.map(d=>({id:d.id,...d.data()})));
   const writtenSnap=await getDocs(query(collection(db(),"courses",id,"chapters",chapter.id,"writtenQuestions"),where("published","==",true)));
   const written=sortSequence(writtenSnap.docs.map(d=>d.data()));
   const questionSnap=await getDocs(query(collection(db(),"courses",id,"chapters",chapter.id,"questions"),where("published","==",true)));
   const mcqCount=questionSnap.size;
   lessonTotal+=lessons.length;mcqTotal+=mcqCount;writtenTotal+=written.length;prepared.push({chapter,lessons,written,mcqCount});
  }
  const stats=node("div","course-stats");
  [["CHAPTERS",chapters.length],["LESSONS",lessonTotal],["MCQs",mcqTotal],["WRITTEN QUESTIONS",writtenTotal]].forEach(([label,value])=>{const box=node("div","course-stat");box.append(node("span","",label),node("strong","",String(value)));stats.append(box)});
  host.append(stats);
  let savedAttempts=[];
  try{
   const progressSnap=await getDocs(query(collection(db(),"students",user.uid,"quizAttempts"),where("courseId","==",id)));
   savedAttempts=progressSnap.docs.map(d=>d.data());
  }catch(progressError){console.warn("Course progress is temporarily unavailable.",progressError);}
  const latestByChapter=new Map();
  savedAttempts.forEach(attempt=>{
   if(!attempt.chapterId||attempt.chapterId==="all")return;
   const stamp=attempt.createdAt?.seconds||0,old=latestByChapter.get(attempt.chapterId);
   if(!old||stamp>(old.createdAt?.seconds||0))latestByChapter.set(attempt.chapterId,attempt);
  });
  const completedChapters=prepared.filter(({chapter,mcqCount})=>mcqCount>0&&latestByChapter.has(chapter.id)).length;
  const averageAccuracy=[...latestByChapter.values()].filter(x=>Number.isFinite(Number(x.percentage))).reduce((sum,x,_,arr)=>sum+Number(x.percentage)/arr.length,0);
  const progressPanel=node("section","course-progress-panel");
  progressPanel.style.cssText="margin:0 0 20px;padding:18px;border:1px solid #ead9aa;border-radius:16px;background:#fffdf7;color:#25324a";
  progressPanel.append(node("h2","chapter-title","Your course progress"));
  const progressMeta=node("p","chapter-description",completedChapters+" of "+prepared.filter(x=>x.mcqCount>0).length+" chapters attempted · "+(latestByChapter.size?Math.round(averageAccuracy)+"% average latest quiz accuracy":"No quiz attempts yet"));
  progressPanel.append(progressMeta);
  const progressBar=node("progress","course-progress-meter");
  progressBar.max=Math.max(1,prepared.filter(x=>x.mcqCount>0).length);progressBar.value=completedChapters;progressBar.setAttribute("aria-label","Chapters with a saved quiz attempt");progressBar.style.cssText="width:100%;height:12px;accent-color:#c79a35";
  progressPanel.append(progressBar);
  if(!latestByChapter.size)progressPanel.append(node("p","muted","Start a chapter quiz to begin building your personal progress report."));
  host.append(progressPanel);
  if(mcqTotal&&!selectedChapter){
   const fullMock=node("a","quiz-button","Full course timed mock · "+Math.max(10,Math.ceil(mcqTotal*0.75))+" min");
   fullMock.href="./quiz.html?courseId="+encodeURIComponent(id)+"&chapterId=all&mode=mock&minutes="+Math.max(10,Math.ceil(mcqTotal*0.75));
   fullMock.style.display="inline-block";fullMock.style.margin="0 0 18px";host.append(fullMock);
  }
  if(selectedChapter){const back=node("a","quiz-button","← Back to subject chapters");back.href="./student-dashboard.html";host.prepend(back);}
  prepared.forEach(({chapter,lessons,written,mcqCount},i)=>{
   const card=node("article","chapter");
   const top=node("div","chapter-top");
   top.append(node("span","chapter-number","CHAPTER "+String(chapter.order||i+1).padStart(2,"0")),node("span","chapter-count",lessons.length+" lessons · "+mcqCount+" MCQs · "+written.length+" written questions"));
   const heading=node("h2","chapter-title",chapter.title||"Untitled chapter");top.append(heading);card.append(top);
   if(chapter.description)card.append(node("p","chapter-description",chapter.description));
   if(!lessons.length)card.append(node("p","muted","Lessons will be added soon."));
   lessons.forEach((lesson,j)=>{
    const item=node("section","lesson");
    const lessonHead=node("div","lesson-head");
    lessonHead.append(node("span","lesson-index",String(lesson.order||j+1).padStart(2,"0")),node("div","lesson-head-copy"));
    lessonHead.lastChild.append(node("span","lesson-label","LEARNING LESSON"),node("h3","lesson-title",lesson.title||"Untitled lesson"));
    item.append(lessonHead);
    if(lesson.type==="text"){const body=node("div","lesson-content");const translated=lesson.explanations?.[selectedLanguage];if(selectedLanguage!=="en"&&(!translated||!String(translated).trim())){const note=node("aside","lesson-callout",selectedLanguage==="ur"?"اس سبق کی اردو وضاحت ابھی شامل نہیں کی گئی؛ فی الحال اصل انگریزی متن دکھایا جا رہا ہے۔":"هن سبق جي سنڌي وضاحت اڃا شامل نه ڪئي وئي آهي؛ في الحال اصل انگريزي متن ڏيکاريو پيو وڃي.");body.append(note);renderMarkdown(body,lesson.content||"");}else renderMarkdown(body,selectedLanguage==="en"?(lesson.content||""):translated);item.append(body);}
    else if(lesson.type==="video"||lesson.type==="pdf"){
     const a=node("a","resource-link",lesson.type==="video"?"Watch video lesson":"Open study PDF");a.href=lesson.content;a.target="_blank";a.rel="noopener noreferrer";item.append(a);
    }else{const body=node("div","lesson-content");const translated=lesson.explanations?.[selectedLanguage];if(selectedLanguage!=="en"&&(!translated||!String(translated).trim())){body.append(node("aside","lesson-callout",selectedLanguage==="ur"?"ترجمہ دستیاب نہیں؛ اصل انگریزی مواد دکھایا جا رہا ہے۔":"ترجمو موجود ناهي؛ اصل انگريزي مواد ڏيکاريو پيو وڃي."));renderMarkdown(body,lesson.content||"");}else renderMarkdown(body,selectedLanguage==="en"?(lesson.content||""):translated);item.append(body);}
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/projectile range, maximum height and time of flight/i.test(lesson.title||""))mountProjectileModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/VSEPR molecular geometry and bond angles/i.test(lesson.title||""))mountVseprModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Kinetic particle model: random motion and gas pressure/i.test(lesson.title||""))mountGasParticleModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Liquid particle model: cohesion, surface tension and evaporation/i.test(lesson.title||""))mountLiquidModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Crystalline and amorphous solids: arrangement and properties/i.test(lesson.title||""))mountSolidStructureModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Le Chatelier.s principle: concentration, pressure and temperature/i.test(lesson.title||""))mountChemicalEquilibriumModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Buffer action and pH calculations/i.test(lesson.title||""))mountBufferModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Blood Vessels and Circulatory Pathways/i.test(lesson.title||""))mountCirculationModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Kidney Structure and the Nephron/i.test(lesson.title||""))mountNephronModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Atomic structure, isotopes and relative atomic mass/i.test(lesson.title||""))mountIsotopeAbundanceModel(item,{language:selectedLanguage});
    if(lesson.type!=="video"&&lesson.type!=="pdf"&&/Eukaryotic Organelles/i.test(lesson.title||""))mountCellStructureModel(item,{language:selectedLanguage});
    mountLessonVideos(item,id,chapter.order||i+1,lesson.order||j+1);
    card.append(item);
   });
   if(written.length){const practice=node("section","written-practice");const crqCount=written.filter(q=>q.type==="crq").length,erqCount=written.filter(q=>q.type==="erq").length;practice.append(node("h3","chapter-title","Written practice — "+crqCount+" CRQs and "+erqCount+" ERQs"));written.forEach((q,qi)=>{const block=node("article","written-question");block.append(node("h4","lesson-title",(q.type||"").toUpperCase()+" "+(qi+1)+" · "+(q.marks||0)+" marks"));const tq=q.translations?.[selectedLanguage]||{};const questionText=selectedLanguage==="en"?(q.question||""):(tq.question||q.question||"");block.append(node("p","lesson-paragraph",questionText));const details=node("details","answer-details");details.append(node("summary","",selectedLanguage==="ur"?"ماڈل جواب اور مارکنگ گائیڈ دیکھیں":selectedLanguage==="sd"?"ماڊل جواب ۽ مارڪنگ گائيڊ ڏسو":"View model answer and marking guide"));const answer=node("div","lesson-content");renderMarkdown(answer,selectedLanguage==="en"?(q.modelAnswer||""):(tq.modelAnswer||q.modelAnswer||""));details.append(answer);const rubricItems=selectedLanguage==="en"?(q.rubric||[]):(tq.rubric||q.rubric||[]);if(Array.isArray(rubricItems)&&rubricItems.length){const rubric=node("ul","lesson-list");rubricItems.forEach(item=>rubric.append(node("li","",item)));details.append(node("h4","lesson-title",selectedLanguage==="ur"?"مارکنگ گائیڈ":selectedLanguage==="sd"?"مارڪنگ گائيڊ":"Marking guide"),rubric)}block.append(details);practice.append(block)});card.append(practice)}
   const latestAttempt=latestByChapter.get(chapter.id);
   if(mcqCount){
    const progressLine=node("div","chapter-progress-line");
    progressLine.style.cssText="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0";
    const meter=node("progress","chapter-progress-meter");meter.max=100;meter.value=latestAttempt?Math.max(0,Math.min(100,Number(latestAttempt.percentage)||0)):0;meter.setAttribute("aria-label","Latest chapter quiz accuracy");meter.style.cssText="width:min(220px,55%);height:10px;accent-color:#c79a35";
    progressLine.append(meter,node("span","muted",latestAttempt?"Latest quiz: "+(Number(latestAttempt.percentage)||0)+"%":"Not attempted yet"));
    card.append(progressLine);
    const quizLink=node("a","quiz-button","Start MCQ practice ("+mcqCount+") →");quizLink.href="./quiz.html?courseId="+encodeURIComponent(id)+"&chapterId="+encodeURIComponent(chapter.id);card.append(quizLink);
    const mockMinutes=Math.max(5,Math.ceil(mcqCount*0.75));
    const mockLink=node("a","quiz-button","Timed mock · "+mockMinutes+" min");mockLink.href="./quiz.html?courseId="+encodeURIComponent(id)+"&chapterId="+encodeURIComponent(chapter.id)+"&mode=mock&minutes="+mockMinutes;mockLink.style.marginLeft="8px";card.append(mockLink);
   }
   host.append(card);
  });
 }catch(error){console.error(error);host.className="empty";host.textContent="Unable to load course content. Please check your connection or contact the Academy administrator.";}
});
