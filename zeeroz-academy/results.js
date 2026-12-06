import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {collection,getDocs,query,where,orderBy} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const host=document.getElementById("results");
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function card(title,subtitle,score,date){const c=node("article","card"),h=node("h2","",title),p=node("p","",subtitle),s=node("strong","",score),d=node("p","muted",date);c.append(h,p,s,d);return c;}
onAuthStateChanged(window.ZeerozFirebase.auth,async user=>{
 if(!user){location.href="./student-login.html";return;}
 try{
  const db=window.ZeerozFirebase.db;
  const oldQ=query(collection(db,"students",user.uid,"quizAttempts"),orderBy("createdAt","desc"));
  const oldSnap=await getDocs(oldQ),quizItems=oldSnap.docs.map(d=>({kind:"practice",data:d.data()})),items=[...quizItems];
  const as=await getDocs(query(collection(db,"assessments"),where("published","==",true)));
  for(const a of as.docs){const attempts=await getDocs(query(collection(db,"assessments",a.id,"attempts"),where("uid","==",user.uid)));attempts.docs.forEach(d=>items.push({kind:"assessment",assessmentId:a.id,attemptId:d.id,data:d.data()}));}
  items.sort((a,b)=>(b.data.createdAt?.seconds||b.data.submittedAt?.seconds||0)-(a.data.createdAt?.seconds||a.data.submittedAt?.seconds||0));
  host.replaceChildren();
  if(!items.length){host.textContent="You have not attempted any quizzes or assessments yet.";return;}
  const topicMap=new Map();
  quizItems.forEach(item=>(item.data.topicResults||[]).forEach(t=>{const key=t.topic||"General";if(!topicMap.has(key))topicMap.set(key,{topic:key,correct:0,total:0,attempts:0});const v=topicMap.get(key);v.correct+=Number(t.correct)||0;v.total+=Number(t.total)||0;v.attempts++;}));
  if(topicMap.size){
   const section=node("section","card");section.append(node("h2","","Topic performance and weak-area analysis"),node("p","muted","Aggregated from your saved chapter quizzes and timed mocks."));
   const ranked=[...topicMap.values()].filter(x=>x.total).map(x=>({...x,percentage:Math.round(x.correct/x.total*100)})).sort((a,b)=>a.percentage-b.percentage);
   const weak=ranked.filter(x=>x.percentage<70);
   if(weak.length){section.append(node("h3","","Recommended revision priorities"));weak.slice(0,8).forEach(x=>section.append(node("p","",x.topic+" — "+x.percentage+"% accuracy ("+x.correct+"/"+x.total+")")));}else section.append(node("p","","No tracked topic is currently below 70% accuracy."));
   section.append(node("h3","","All tracked topics"));ranked.forEach(x=>section.append(node("p","",x.topic+": "+x.percentage+"% · "+x.attempts+" topic attempts")));host.append(section);
  }
  items.forEach(item=>{
   const x=item.data,title=x.chapterTitle||x.assessmentTitle||"Assessment",subtitle=x.courseTitle||("Status: "+(x.status||"Submitted"));
   const score=x.status==="graded"?"Score: "+x.score+"/"+x.totalMarks+" · "+x.percentage+"%":(x.percentage!==undefined?"Score: "+x.score+"/"+x.totalQuestions+" · "+x.percentage+"%"+(x.mode==="timed-mock"?" · Timed mock"+(x.timeExpired?" (time expired)":""):""):"Awaiting teacher review");
   const date=x.createdAt?.toDate?x.createdAt.toDate().toLocaleString():x.submittedAt?.toDate?x.submittedAt.toDate().toLocaleString():"Recently completed";
   const c=card(title,subtitle,score,date);
   if(item.kind==="practice"&&Array.isArray(x.topicResults)&&x.topicResults.length){const p=node("p","muted","Weak topics: "+x.topicResults.filter(t=>t.percentage<70).map(t=>t.topic).join(", "));c.append(p);}
   if(item.kind==="assessment"&&x.status==="graded"&&x.percentage>=50){const link=node("a","btn","View certificate");link.href="./certificate.html?assessmentId="+encodeURIComponent(item.assessmentId)+"&attemptId="+encodeURIComponent(item.attemptId);c.append(link);}
   if(item.kind==="assessment"&&x.feedback)c.append(node("p","","Teacher feedback: "+x.feedback));
   host.append(c);
  });
 }catch(e){host.textContent="Unable to load results: "+e.message;}
});
