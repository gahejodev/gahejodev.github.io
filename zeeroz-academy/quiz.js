import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {collection,doc,getDoc,getDocs,query,where,addDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {sortSequence} from "./course-order.mjs";
const $=id=>document.getElementById(id),db=()=>window.ZeerozFirebase.db;
const params=new URLSearchParams(location.search),courseId=params.get("courseId"),chapterId=params.get("chapterId");
const mode=params.get("mode")==="mock"?"timed-mock":"practice";
const minutes=Math.max(1,Math.min(240,Number(params.get("minutes"))||0));
let user=null,questions=[],courseTitle="",chapterTitle="",deadline=0,timerHandle=null,submitted=false,timeExpired=false;
const language=()=>localStorage.getItem("zeerozCourseLanguage")||"en";
function textFor(q,field){const l=language();return l==="en"?(q[field]||""):(q.translations?.[l]?.[field]||q[field]||"");}
function translated(q,field){return textFor(q,field);}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function clock(){
 const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 const timer=$("quizTimer");if(timer){timer.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");timer.classList.toggle("warning",left<=60);}
 if(left<=0&&!submitted){timeExpired=true;clearInterval(timerHandle);submitQuiz(true);}
}
function renderQuestions(){
 const host=$("questions");host.replaceChildren();
 questions.forEach((q,i)=>{
  const card=el("section","question"),question=textFor(q,"question")||"Question";
  card.append(el("h3","",(i+1)+". "+question));
  if(q.topic)card.append(el("p","muted",q.topic));
  ["A","B","C","D"].forEach(k=>{
   const label=el("label","option"),input=document.createElement("input");input.type="radio";input.name=q.id;input.value=k;
   input.addEventListener("change",()=>{const done=questions.filter(x=>document.querySelector('input[name="'+CSS.escape(x.id)+'"]:checked')).length;$("quizProgress").textContent=done+" / "+questions.length+" answered";});
   const opts=language()==="en"?q.options:q.translations?.[language()]?.options||q.options;
   label.append(input,document.createTextNode(k+". "+(opts?.[k]||"")));card.append(label);
  });
  host.append(card);
 });
}
onAuthStateChanged(window.ZeerozFirebase.auth,async u=>{
 const select=$("quizLanguage");if(select){select.value=language();select.addEventListener("change",()=>{localStorage.setItem("zeerozCourseLanguage",select.value);location.reload();});}
 if(!u){location.href="./student-login.html";return;}user=u;
 if(!courseId||!chapterId){$("quizTitle").textContent="Quiz not found";$("quizInfo").textContent="Open a quiz from a course chapter.";return;}
 try{
  const pair=await Promise.all([getDoc(doc(db(),"courses",courseId)),getDoc(doc(db(),"courses",courseId,"chapters",chapterId))]);
  const c=pair[0],ch=pair[1];if(!c.exists()||!ch.exists()||c.data().published!==true||ch.data().published!==true)throw new Error("This chapter is not available.");
  courseTitle=c.data().title||"Course";chapterTitle=ch.data().title||"Chapter";
  const qs=await getDocs(query(collection(db(),"courses",courseId,"chapters",chapterId,"questions"),where("published","==",true)));
  questions=sortSequence(qs.docs.map(d=>({id:d.id,...d.data()})));
  $("quizTitle").textContent=chapterTitle+(mode==="timed-mock"?" · Timed Mock":" · Practice Quiz");
  $("quizInfo").textContent=courseTitle+" · "+questions.length+" MCQs"+(mode==="timed-mock"?" · "+minutes+" minute time limit":" · Untimed practice");
  if(!questions.length){$("questions").append(el("p","status","No published MCQs are available for this chapter yet."));$("submitQuiz").disabled=true;return;}
  renderQuestions();$("quizProgress").textContent="0 / "+questions.length+" answered";
  if(mode==="timed-mock"&&minutes){deadline=Date.now()+minutes*60000;clock();timerHandle=setInterval(clock,1000);}
 }catch(e){$("quizInfo").textContent=e.message;$("submitQuiz").disabled=true;}
});
async function submitQuiz(auto=false){
 if(submitted||!user||!questions.length)return;
 const answers={};let correct=0,answered=0;const topicMap=new Map();
 for(const q of questions){
  const picked=document.querySelector('input[name="'+CSS.escape(q.id)+'"]:checked'),value=picked?picked.value:"";
  answers[q.id]=value;if(value)answered++;const hit=value===q.correctOption;if(hit)correct++;
  const topic=q.topic||chapterTitle||"General";if(!topicMap.has(topic))topicMap.set(topic,{topic,correct:0,total:0});const stat=topicMap.get(topic);stat.total++;if(hit)stat.correct++;
 }
 if(!auto&&answered<questions.length){$("result").textContent="Please answer every question before submitting.";return;}
 submitted=true;clearInterval(timerHandle);$("submitQuiz").disabled=true;
 const total=questions.length,percentage=Math.round(correct/total*100),durationMinutes=mode==="timed-mock"?minutes:0;
 const elapsedSeconds=mode==="timed-mock"?Math.max(0,Math.min(durationMinutes*60,Math.floor((durationMinutes*60000-(deadline-Date.now()))/1000))):0;
 const topicResults=[...topicMap.values()].map(x=>({...x,percentage:Math.round(x.correct/x.total*100)})).sort((a,b)=>a.percentage-b.percentage);
 try{
  await addDoc(collection(db(),"students",user.uid,"quizAttempts"),{uid:user.uid,courseId,chapterId,courseTitle,chapterTitle,totalQuestions:total,correctAnswers:correct,score:correct,percentage,answers,mode,durationMinutes,timeExpired:!!(auto&&mode==="timed-mock"),elapsedSeconds,topicResults,createdAt:serverTimestamp()});
  const panel=el("section","result"),weak=topicResults.filter(x=>x.percentage<70);
  panel.append(el("h2","","Quiz completed!"),el("p","","Your score: "+correct+" / "+total),el("p","","Accuracy: "+percentage+"%"));
  if(mode==="timed-mock")panel.append(el("p","",timeExpired?"Time expired; unanswered items were marked incorrect.":"Time used: "+Math.ceil(elapsedSeconds/60)+" minutes"));
  panel.append(el("h3","","Topic performance"));
  topicResults.forEach(x=>panel.append(el("p","",x.topic+": "+x.correct+"/"+x.total+" ("+x.percentage+"%)")));
  if(weak.length){panel.append(el("h3","","Topics to revise"));weak.forEach(x=>panel.append(el("p","",x.topic+" — "+x.percentage+"% accuracy")));}
  else panel.append(el("p","","Good work: all topic areas are at or above 70%."));
  panel.append(el("h3","","Answer review"));
  questions.forEach((q,i)=>{const picked=answers[q.id]||"Not answered",ex=translated(q,"explanation");panel.append(el("p","",(i+1)+". "+(picked===q.correctOption?"Correct":"Review")+" · Your answer: "+picked+" · Correct: "+q.correctOption+(ex?" · "+ex:"")));});
  const link=el("a","btn","View all results");link.href="./results.html";panel.append(link);$("result").replaceChildren(panel);
  $("questions").querySelectorAll("input").forEach(x=>x.disabled=true);
 }catch(err){submitted=false;$("submitQuiz").disabled=false;$("result").textContent="Could not save your result: "+err.message;}
}
$("quizForm").addEventListener("submit",e=>{e.preventDefault();submitQuiz(false);});
