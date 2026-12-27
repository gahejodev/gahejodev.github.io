import {getGrades,sortSequence} from "./course-order.mjs";
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),courseId=params.get("id"),chapterIndex=Math.max(0,Number(params.get("chapter")||1)-1);
const languageNames={en:"English",ur:"اردو",sd:"سنڌي"};
let selectedLanguage="en",activeQuestion=null;
try{const saved=localStorage.getItem("zeerozCourseLanguage");if(["en","ur","sd"].includes(saved))selectedLanguage=saved}catch(_){}
$("previewLanguage").value=selectedLanguage;
$("previewLanguage").addEventListener("change",()=>{selectedLanguage=$("previewLanguage").value;try{localStorage.setItem("zeerozCourseLanguage",selectedLanguage)}catch(_){}render(activePackage)});
let activePackage=null;
function textFor(obj,field){const translated=obj?.translations?.[selectedLanguage]?.[field];return typeof translated==="string"&&translated.trim()?translated:obj?.[field]||""}
function tierLabel(tier){return ({"exam-ready":"Exam-ready","developing":"Developing","foundation":"Starter preview","outline":"Outline only","mixed":"Mixed readiness"})[tier]||"Starter preview"}
function artworkFor(title){
 const value=String(title||"").toLowerCase();
 if(value.includes("biolog"))return "biology";
 if(value.includes("chem"))return "chemistry";
 if(value.includes("physic"))return "physics";
 if(value.includes("math"))return "mathematics";
 if(value.includes("computer")||value.includes("ict"))return "computer-science";
 if(/spsc|fpsc|nts|iba|test|recruit|veterinary|dvm|licence/.test(value))return "test-preparation";
 return "general-science";
}
function renderLessonContent(host,source){
 host.replaceChildren();
 const safeImagePath=value=>/^(?:\.\/)?assets\/images\/[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|svg)$/i.test(value);
 const appendInline=(parent,line)=>{
  const pattern=/(!\[([^\]]*)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)/g;let last=0,m;
  while((m=pattern.exec(line))){
   if(m.index>last)parent.append(document.createTextNode(line.slice(last,m.index)));
   if(m[1]&&safeImagePath(m[3])){const figure=document.createElement("figure"),img=document.createElement("img");img.src="./"+m[3].replace(/^\.\//,"");img.alt=m[2]||"Educational illustration";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>figure.remove());figure.append(img);if(m[2]){const cap=document.createElement("figcaption");cap.textContent=m[2];figure.append(cap)}parent.append(figure)}
   else if(m[4]){const strong=document.createElement("strong");strong.textContent=m[5];parent.append(strong)}
   else parent.append(document.createTextNode(m[0]));
   last=pattern.lastIndex;
  }
  if(last<line.length)parent.append(document.createTextNode(line.slice(last)));
 };
 String(source||"").replace(/\r/g,"").split("\n").forEach(line=>{
  const value=line.trim();if(!value)return;
  const heading=value.match(/^#{1,3}\s+(.+)$/);
  if(heading){const h=document.createElement("h3");appendInline(h,heading[1]);host.append(h);return}
  if(/^[-*]\s+/.test(value)){let list=host.lastElementChild;if(!list||list.tagName!=="UL"){list=document.createElement("ul");host.append(list)}const li=document.createElement("li");appendInline(li,value.replace(/^[-*]\s+/,""));list.append(li);return}
  const p=document.createElement("p");appendInline(p,value);host.append(p);
 });
}

function showError(message){$("previewError").hidden=false;$("previewError").textContent=message;$("previewGrid").hidden=true}
function render(pkg){
 if(!pkg)return;
 const {item,data,chapter}=pkg,lessons=Array.isArray(chapter.lessons)?chapter.lessons:[],lesson=lessons.find(x=>x.type==="text"&&String(x.content||"").trim())||lessons[0],question=(chapter.questions||[]).find(q=>q.question&&q.options&&q.correctOption);
 const tier=chapter.contentTier||item.contentTier||data.contentTier||"foundation";
 document.documentElement.lang=selectedLanguage;document.documentElement.dir=selectedLanguage==="ur"?"rtl":"ltr";
 $("previewTitle").textContent=data.title||item.title;$("previewDescription").textContent=data.description||"Explore a selected lesson from this learning package.";
 const artwork=artworkFor(data.title||item.title);$("previewSubjectArt").src="./assets/images/subjects/"+artwork+".svg";$("previewSubjectArt").alt=(data.title||item.title)+" learning illustration";
 const grades=getGrades(item);$("previewBack").href=grades.length?"./catalog.html?level="+encodeURIComponent(grades[0]):"./catalog.html";$("previewBack").textContent=grades.length?"← Back to Class "+grades[0]+" subjects":"← Back to courses";
 $("previewTier").textContent=tierLabel(tier);$("previewMeta").replaceChildren();
 [[chapter.title||"Selected chapter"],[languageNames[selectedLanguage]],[(lessons.length+" lessons in this chapter")]].forEach(([v])=>{const el=document.createElement("span");el.textContent=v;$("previewMeta").append(el)});
 if(!lesson){showError("This package has a chapter outline, but no readable lesson is available for public preview yet. The student portal may contain other published material.");return}
 $("lessonTitle").textContent=lesson.title||"Lesson preview";$("lessonNote").textContent="Free public preview · "+languageNames[selectedLanguage];
 const translated=lesson.explanations?.[selectedLanguage];renderLessonContent($("lessonContent"),selectedLanguage==="en"||!translated?lesson.content||"Lesson text is not available yet.":translated);
 if(selectedLanguage!=="en"&&!translated){$("lessonNote").textContent+=" · Translation not yet available; showing the original English lesson."}
 activeQuestion=question||null;$("questionOptions").replaceChildren();$("questionFeedback").textContent="";
 if(question){
  const qText=selectedLanguage!=="en"?(question.translations?.[selectedLanguage]?.question||question.question):question.question;
  $("questionText").textContent=qText;
  ["A","B","C","D"].forEach(key=>{const value=selectedLanguage!=="en"?(question.translations?.[selectedLanguage]?.options?.[key]||question.options[key]):question.options[key];const label=document.createElement("label");label.className="question-option";const radio=document.createElement("input");radio.type="radio";radio.name="previewAnswer";radio.value=key;radio.required=true;const span=document.createElement("span");span.textContent=key+". "+value;label.append(radio,span);$("questionOptions").append(label)});
  $("questionForm").hidden=false;
 }else{$("questionText").textContent="A practice question is not included in this chapter preview yet.";$("questionForm").hidden=true}
 $("previewGrid").hidden=false;$("previewError").hidden=true;
}
$("questionForm").addEventListener("submit",event=>{event.preventDefault();if(!activeQuestion)return;const selected=new FormData(event.currentTarget).get("previewAnswer");if(!selected){$("questionFeedback").textContent="Choose an answer first.";return}const correct=selected===activeQuestion.correctOption;const explanation=selectedLanguage!=="en"?(activeQuestion.translations?.[selectedLanguage]?.explanation||activeQuestion.explanation):activeQuestion.explanation;$("questionFeedback").textContent=(correct?"Correct. ":"Not quite. Correct answer: "+activeQuestion.correctOption+". ")+(explanation||"Review the lesson and try again.")});
async function init(){
 if(!courseId){showError("No course was selected. Return to the course catalogue and choose a chapter.");return}
 try{
  const registryResponse=await fetch("./content/courses/index.json",{cache:"no-store"});if(!registryResponse.ok)throw new Error("The public course registry could not be loaded.");
  const registry=await registryResponse.json(),item=(registry.packages||[]).find(p=>p.id===courseId);if(!item)throw new Error("This course is not present in the public course registry.");
  const safePath=String(item.path||"");if(!safePath.startsWith("zeeroz-academy/content/courses/")||!safePath.endsWith(".json"))throw new Error("The registered course path is invalid.");
  const packageResponse=await fetch("./"+safePath.slice("zeeroz-academy/".length),{cache:"no-store"});if(!packageResponse.ok)throw new Error("The selected course package is not available for public preview.");
  const data=await packageResponse.json(),chapters=sortSequence(Array.isArray(data.chapters)?data.chapters:[]);
  if(!chapters.length)throw new Error("This package has no chapter content to preview yet.");
  const chapter=chapters[chapterIndex];if(!chapter)throw new Error("This chapter number is not available in the selected package.");
  activePackage={item,data,chapter};render(activePackage);
 }catch(error){showError(error.message||"The preview could not be loaded. Please return to the catalogue.");console.error("Public course preview:",error)}
}
init();