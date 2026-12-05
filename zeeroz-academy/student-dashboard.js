import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, getDocs, query, where, limit } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {getGrades,getSubject,sortCoursePackages,sortSequence} from "./course-order.mjs";
const $=id=>document.getElementById(id);
const languageKey="zeerozCourseLanguage";let language="en";try{language=localStorage.getItem(languageKey)||"en"}catch(_){}if(!["en","ur","sd"].includes(language))language="en";
const ui={en:{language:"Language",welcome:"Welcome",logout:"Sign out",kicker:"YOUR PERSONAL LEARNING SPACE",intro:"Choose a class, explore a subject and turn every chapter into progress. Your next step is always one tap away.",action:"Explore my courses →",classes:"Classes",subjects:"Subjects",chapters:"Chapters",quiz:"My quiz results",quizIntro:"Review your quiz scores and learning progress.",quizLink:"View my results",assessment:"Timed assessments",assessmentIntro:"Attempt published tests, CRQs and ERQs within the given time.",assessmentLink:"Open assessments",courses:"Published courses",announcements:"Academy announcements",steps:["1 · Class","2 · Subject","3 · Chapter"],back:"← Back",classLabel:"Class",subjectLabel:"Subject",chooseClass:"Choose a class to begin",chooseSubject:"Choose a subject",chooseChapter:"Choose a chapter",subjectsCount:"subjects",chaptersCount:"chapters",lessons:"lessons",open:"Open chapter →",noSubjects:"No published subjects for this class yet.",noChapters:"No published chapters in this subject yet.",emptyAnnouncements:"No announcements yet."},ur:{language:"زبان",welcome:"خوش آمدید",logout:"لاگ آؤٹ",kicker:"آپ کی ذاتی تعلیمی جگہ",intro:"جماعت منتخب کریں، مضمون دیکھیں اور ہر باب کے ساتھ اپنی تعلیمی پیش رفت بڑھائیں۔",action:"میرے کورسز دیکھیں →",classes:"جماعتیں",subjects:"مضامین",chapters:"ابواب",quiz:"میرے کوئز نتائج",quizIntro:"اپنے کوئز اسکور اور تعلیمی پیش رفت دیکھیں۔",quizLink:"نتائج دیکھیں",assessment:"وقت کے ساتھ ٹیسٹ",assessmentIntro:"مقررہ وقت میں شائع شدہ ٹیسٹ، CRQs اور ERQs حل کریں۔",assessmentLink:"ٹیسٹ کھولیں",courses:"شائع شدہ کورسز",announcements:"اکیڈمی کے اعلانات",steps:["1 · جماعت","2 · مضمون","3 · باب"],back:"← واپس",classLabel:"جماعت",subjectLabel:"مضمون",chooseClass:"آغاز کے لیے جماعت منتخب کریں",chooseSubject:"مضمون منتخب کریں",chooseChapter:"باب منتخب کریں",subjectsCount:"مضامین",chaptersCount:"ابواب",lessons:"اسباق",open:"باب کھولیں ←",noSubjects:"اس جماعت کے لیے ابھی کوئی مضمون شائع نہیں ہوا۔",noChapters:"اس مضمون میں ابھی کوئی باب شائع نہیں ہوا۔",emptyAnnouncements:"ابھی کوئی اعلان نہیں۔"},sd:{language:"ٻولي",welcome:"ڀليڪار",logout:"لاگ آئوٽ",kicker:"توهان جي ذاتي سکيا جي جاءِ",intro:"ڪلاس چونڊيو، مضمون ڏسو ۽ هر باب سان پنهنجي سکيا اڳتي وڌايو.",action:"منهنجا ڪورس ڏسو →",classes:"ڪلاس",subjects:"مضمون",chapters:"باب",quiz:"منهنجا ڪوئز نتيجا",quizIntro:"پنهنجا ڪوئز اسڪور ۽ سکيا جي اڳڀرائي ڏسو.",quizLink:"نتيجا ڏسو",assessment:"وقت وارا ٽيسٽ",assessmentIntro:"مقرر وقت اندر شايع ٿيل ٽيسٽ، CRQs ۽ ERQs حل ڪريو.",assessmentLink:"ٽيسٽ کوليو",courses:"شايع ٿيل ڪورس",announcements:"اڪيڊمي جا اعلان",steps:["1 · ڪلاس","2 · مضمون","3 · باب"],back:"← واپس",classLabel:"ڪلاس",subjectLabel:"مضمون",chooseClass:"شروع ڪرڻ لاءِ ڪلاس چونڊيو",chooseSubject:"مضمون چونڊيو",chooseChapter:"باب چونڊيو",subjectsCount:"مضمون",chaptersCount:"باب",lessons:"سبق",open:"باب کوليو ←",noSubjects:"هن ڪلاس لاءِ اڃا ڪو مضمون شايع ناهي ٿيو.",noChapters:"هن مضمون ۾ اڃا ڪو باب شايع ناهي ٿيو.",emptyAnnouncements:"اڃا ڪو اعلان ناهي."}};
const t=k=>ui[language][k]??ui.en[k]??k;
function applyDashboardLanguage(){document.documentElement.lang=language;document.documentElement.dir=language==="ur"?"rtl":"ltr";const values={dashboardLanguageLabel:t("language"),logout:t("logout"),welcomeKicker:t("kicker"),welcomeIntro:t("intro"),welcomeAction:t("action"),overviewClassesLabel:t("classes"),overviewSubjectsLabel:t("subjects"),overviewChaptersLabel:t("chapters"),quizHeading:t("quiz"),quizIntro:t("quizIntro"),quizLink:t("quizLink"),assessmentHeading:t("assessment"),assessmentIntro:t("assessmentIntro"),assessmentLink:t("assessmentLink"),coursesHeading:t("courses"),announcementsHeading:t("announcements")};for(const [id,value] of Object.entries(values)){const el=$(id);if(el)el.textContent=value;}const sel=$("dashboardLanguage");if(sel)sel.value=language;}
const languageSelect=$("dashboardLanguage");if(languageSelect){languageSelect.value=language;languageSelect.addEventListener("change",()=>{language=languageSelect.value;try{localStorage.setItem(languageKey,language)}catch(_){}applyDashboardLanguage();renderCourses()});}
applyDashboardLanguage();

function renderOverview(){
 const grades=new Set(courseRecords.flatMap(r=>r.grades));
 const subjects=new Set(courseRecords.map(r=>r.subject).filter(Boolean));
 const chapters=courseRecords.reduce((n,r)=>n+r.chapters.length,0);
 const values={overviewClasses:grades.size,overviewSubjects:subjects.size,overviewChapters:chapters};
 for(const [id,value] of Object.entries(values)){const el=$(id);if(el)el.textContent=String(value)}
}
$("logout").addEventListener("click",async()=>{if(window.ZeerozFirebase)await signOut(window.ZeerozFirebase.auth);location.href="./student-login.html"});
function renderAnnouncements(target,items,empty){
 const el=$(target);el.innerHTML="";
 if(!items.length){el.textContent=empty;return}
 for(const d of items){const box=document.createElement("article");box.className="item";const h=document.createElement("strong");h.textContent=d.title||"Untitled";const p=document.createElement("p");p.className="muted";p.textContent=d.message||"";box.append(h,p);el.append(box);}
}
function addStyles(){
 if(document.getElementById("coursePathStyles"))return;
 const style=document.createElement("style");style.id="coursePathStyles";style.textContent=`
 #courses{margin-top:12px}.course-path{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 14px}.course-path span{background:#edf2fb;color:#53617a;border-radius:9px;padding:8px 11px;font-size:11px;font-weight:850}.course-path span.active{background:#071b49;color:#fff}.course-select-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.course-select-card{width:100%;text-align:left;background:#f9fbff;border:1px solid #e1e9f6;border-radius:14px;padding:16px;cursor:pointer;color:#071b49}.course-select-card:hover{border-color:#0757e8;background:#f1f6ff}.course-select-card strong{display:block;font-size:15px}.course-select-card small{display:block;color:#65718a;margin-top:5px;font-size:11px}.course-chapter-list{display:grid;gap:9px}.course-chapter{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#f9fbff;border:1px solid #e1e9f6;border-radius:13px;padding:14px}.course-chapter strong{display:block;color:#071b49}.course-chapter small{display:block;color:#65718a;margin-top:4px}.course-chapter a{color:#0757e8;font-size:12px;font-weight:850;white-space:nowrap}.course-back{border:1px solid #d8e2f2;background:#fff;color:#071b49;border-radius:10px;padding:9px 12px;font-weight:800;cursor:pointer;margin-bottom:12px}.course-help{font-size:12px;color:#65718a;margin:0 0 12px}@media(max-width:600px){.course-select-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.course-select-card{padding:13px}.course-chapter{align-items:flex-start;flex-direction:column}.course-chapter a{white-space:normal}}`;
 document.head.append(style);
}
let courseRecords=[],selectedGrade=null,selectedSubject=null;
function chapterBelongsToGrade(ch,record,grade){const match=String(ch.title||"").match(/^Grade\s+(XII|XI|IX|X)\b/i);return match?match[1].toUpperCase()===grade:record.grades.length===1&&record.grades[0]===grade;}
function renderCourses(){
 const el=$("courses");el.replaceChildren();el.classList.remove("empty");addStyles();
 const path=document.createElement("div");path.className="course-path";
 const activeStep=selectedGrade===null?0:selectedSubject===null?1:2;
 t("steps").forEach((label,index)=>{const button=document.createElement("button");button.type="button";button.textContent=label;if(index===activeStep)button.classList.add("active");button.disabled=index>activeStep;button.addEventListener("click",()=>{if(button.disabled)return;if(index===0){selectedGrade=null;selectedSubject=null}else if(index===1){selectedSubject=null}renderCourses()});path.append(button)});el.append(path);
 const back=document.createElement("button");back.className="course-back";back.textContent=t("back");back.hidden=selectedGrade===null;back.addEventListener("click",()=>{if(selectedSubject!==null)selectedSubject=null;else selectedGrade=null;renderCourses()});el.append(back);
 const records=courseRecords.filter(r=>!selectedGrade||r.grades.includes(selectedGrade));
 if(selectedGrade===null){
  const grid=document.createElement("div");grid.className="course-select-grid";
  ["IX","X","XI","XII"].forEach(g=>{const rows=courseRecords.filter(r=>r.grades.includes(g));const subjects=new Set(rows.map(r=>r.subject));const card=document.createElement("button");card.className="course-select-card";card.dataset.grade=g;card.setAttribute("aria-label",t("classLabel")+" "+g+", "+subjects.size+" "+t("subjectsCount"));const strong=document.createElement("strong");strong.textContent=t("classLabel")+" "+g;const small=document.createElement("small");small.textContent=subjects.size+" "+t("subjectsCount")+" · "+rows.reduce((n,r)=>n+r.chapters.length,0)+" "+t("chaptersCount");card.append(strong,small);card.addEventListener("click",()=>{selectedGrade=g;selectedSubject=null;renderCourses()});grid.append(card)});
  const prompt=document.createElement("p");prompt.className="course-help";prompt.textContent=t("chooseClass");el.append(prompt,grid);return;
 }
 if(selectedSubject===null){
  const subjects=[...new Set(records.map(r=>r.subject))].sort((x,y)=>x.localeCompare(y));
  if(!subjects.length){el.textContent=t("noSubjects");return}
  const grid=document.createElement("div");grid.className="course-select-grid";
  subjects.forEach(subject=>{const rows=records.filter(r=>r.subject===subject);const count=rows.reduce((n,r)=>n+r.chapters.length,0);const card=document.createElement("button");card.className="course-select-card";card.dataset.subject=subject;card.setAttribute("aria-label",t("subjectLabel")+" "+subject+", "+count+" "+t("chaptersCount"));const strong=document.createElement("strong");strong.textContent=subject;const small=document.createElement("small");small.textContent=count+" "+t("chaptersCount");card.append(strong,small);card.addEventListener("click",()=>{selectedSubject=subject;renderCourses()});grid.append(card)});
  const prompt=document.createElement("p");prompt.className="course-help";prompt.textContent=t("chooseSubject");el.append(prompt,grid);return;
 }
 const rows=records.filter(r=>r.subject===selectedSubject);if(window.ZeerozSubjectLogo)window.ZeerozSubjectLogo.mount(el,selectedSubject,selectedGrade);const list=document.createElement("div");list.className="course-chapter-list";
 rows.forEach(r=>r.chapters.filter(ch=>chapterBelongsToGrade(ch,r,selectedGrade)).forEach(ch=>{const item=document.createElement("article");item.className="course-chapter";const info=document.createElement("div"),title=document.createElement("strong"),meta=document.createElement("small");title.textContent=ch.title||"Untitled chapter";meta.textContent=(r.title||selectedSubject)+" · "+(ch.lessonCount??0)+" "+t("lessons");info.append(title,meta);const link=document.createElement("a");link.href="./course.html?id="+encodeURIComponent(r.id)+"&chapter="+encodeURIComponent(ch.id);link.textContent=t("open");item.append(info,link);list.append(item)}));
 if(!list.children.length){el.textContent=t("noChapters");}else{const prompt=document.createElement("p");prompt.className="course-help";prompt.textContent=t("chooseChapter");el.append(prompt,list)}
}
onAuthStateChanged(window.ZeerozFirebase.auth,async user=>{
 if(!user){location.href="./student-login.html";return}
 $("hello").textContent=t("welcome")+", "+(user.displayName||"Student");$("email").textContent=user.email||"";
 try{
  const db=window.ZeerozFirebase.db;
  const [c,a]=await Promise.all([getDocs(query(collection(db,"courses"),where("published","==",true))),getDocs(query(collection(db,"announcements"),where("published","==",true),limit(30)))]);
  const courses=c.docs.map(x=>({id:x.id,...x.data()}));
  courseRecords=(await Promise.all(courses.map(async course=>{
   const grades=getGrades(course);if(!grades.length)return null;
   const snap=await getDocs(query(collection(db,"courses",course.id,"chapters"),where("published","==",true)));
   const chapters=sortSequence(snap.docs.map(d=>({id:d.id,...d.data()})));
   return {id:course.id,title:course.title||"Untitled course",subject:getSubject(course),grades,chapters};
  }))).filter(Boolean);
  courseRecords=sortCoursePackages(courseRecords);
  renderOverview();
  renderCourses();
  const announcementItems=a.docs.map(x=>x.data()).sort((x,y)=>(y.createdAt?.seconds||0)-(x.createdAt?.seconds||0));
  renderAnnouncements("announcements",announcementItems,t("emptyAnnouncements"));
 }catch(e){$("courses").textContent="Unable to load courses. Ask the Academy administrator to check Firestore setup.";renderAnnouncements("announcements",[],"Unable to load announcements.");console.error(e)}
});