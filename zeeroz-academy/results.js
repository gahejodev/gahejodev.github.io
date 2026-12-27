import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {collection,getDocs,query,where,orderBy} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const host=document.getElementById("results");
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function card(title,subtitle,score,date){const c=node("article","card");c.append(node("h2","",title),node("p","",subtitle),node("strong","",score),node("p","muted",date));return c;}
onAuthStateChanged(window.ZeerozFirebase.auth,async user=>{if(!user){location.href="./student-login.html";return;}try{const db=window.ZeerozFirebase.db,oldQ=query(collection(db,"students",user.uid,"quizAttempts"),orderBy("createdAt","desc")),oldSnap=await getDocs(oldQ),quizItems=oldSnap.docs.map(d=>({kind:"practice",data:d.data()})),items=[...quizItems];const as=await getDocs(query(collection(db,"assessments"),where("published","==",true)));for(const a of as.docs){const attempts=await getDocs(query(collection(db,"assessments",a.id,"attempts"),where("uid","==",user.uid)));attempts.docs.forEach(d=>items.push({kind:"assessment",assessmentId:a.id,attemptId:d.id,data:d.data()}));}items.sort((a,b)=>(b.data.createdAt?.seconds||b.data.submittedAt?.seconds||0)-(a.data.createdAt?.seconds||a.data.submittedAt?.seconds||0));host.replaceChildren();if(!items.length){host.textContent="You have not attempted any quizzes or assessments yet.";return;}
 const courseGroups=new Map();
 for(const item of quizItems){
  const x=item.data;if(!x.courseId||!Number.isFinite(Number(x.percentage)))continue;
  if(!courseGroups.has(x.courseId))courseGroups.set(x.courseId,[]);
  courseGroups.get(x.courseId).push(x);
 }
 if(courseGroups.size){
  const report=node("section","card");
  report.append(node("h2","","Course-level performance"),node("p","muted","Chapter coverage counts chapters attempted at least once; accuracy uses your latest attempt per chapter."));
  for(const [courseId,attempts] of courseGroups){
   const byChapter=new Map();
   attempts.forEach(x=>{const key=x.chapterId||x.chapterTitle||"unknown",stamp=x.createdAt?.seconds||0,old=byChapter.get(key);if(!old||stamp>(old.createdAt?.seconds||0))byChapter.set(key,x);});
   const latest=[...attempts].sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0))[0];
   const accuracy=[...byChapter.values()].reduce((sum,x)=>sum+Number(x.percentage||0),0)/Math.max(1,byChapter.size);
   const best=Math.max(...attempts.map(x=>Number(x.percentage)||0));
   const course=node("article","course-performance");
   course.style.cssText="margin:14px 0;padding:15px;border:1px solid #ead9aa;border-radius:14px;background:#fffdf7";
   course.append(node("h3","",latest.courseTitle||courseId));
   course.append(node("p","",byChapter.size+" chapter(s) attempted · "+attempts.length+" quiz attempt(s) · "+Math.round(accuracy)+"% latest-per-chapter average · "+Math.round(best)+"% best score"));
   const meter=node("progress","");meter.max=100;meter.value=Math.round(accuracy);meter.setAttribute("aria-label","Average latest chapter accuracy");meter.style.cssText="width:100%;height:11px;accent-color:#c79a35";course.append(meter);
   const latestDate=latest.createdAt?.toDate?latest.createdAt.toDate().toLocaleDateString():"";
   course.append(node("p","muted","Most recent activity: "+(latestDate||"Date unavailable")));
   report.append(course);
  }
  host.append(report);
 }
 const topicMap=new Map();
 for(const item of quizItems){const x=item.data;if(!x.courseId||!x.chapterId||!x.answers)continue;try{const questionGroups=[];if(x.chapterId==="all"){const chapters=await getDocs(query(collection(db,"courses",x.courseId,"chapters"),where("published","==",true)));for(const ch of chapters.docs){const qs=await getDocs(query(collection(db,"courses",x.courseId,"chapters",ch.id,"questions"),where("published","==",true)));questionGroups.push(...qs.docs.map(d=>({id:d.id,data:d.data(),chapterTitle:ch.data().title||x.chapterTitle})));}}else{const qs=await getDocs(query(collection(db,"courses",x.courseId,"chapters",x.chapterId,"questions"),where("published","==",true)));questionGroups.push(...qs.docs.map(d=>({id:d.id,data:d.data(),chapterTitle:x.chapterTitle})));}questionGroups.forEach(item=>{const q=item.data,topic=q.topic||item.chapterTitle||"General";if(!topicMap.has(topic))topicMap.set(topic,{topic,correct:0,total:0,attempts:0});const v=topicMap.get(topic),answer=x.answers[item.id];v.total++;v.attempts++;if(answer&&answer===q.correctOption)v.correct++;});}catch(error){console.warn("Could not calculate topic results for a past quiz",error);}}
 if(topicMap.size){const section=node("section","card");section.append(node("h2","","Topic performance and weak-area analysis"),node("p","muted","Calculated from your saved answers and the published topic-tagged questions."));const ranked=[...topicMap.values()].filter(x=>x.total).map(x=>({...x,percentage:Math.round(x.correct/x.total*100)})).sort((a,b)=>a.percentage-b.percentage),weak=ranked.filter(x=>x.percentage<70);if(weak.length){section.append(node("h3","","Recommended revision priorities"));weak.slice(0,8).forEach(x=>section.append(node("p","",x.topic+" — "+x.percentage+"% accuracy ("+x.correct+"/"+x.total+")")));}else section.append(node("p","","No tracked topic is currently below 70% accuracy."));section.append(node("h3","","All tracked topics"));ranked.forEach(x=>section.append(node("p","",x.topic+": "+x.percentage+"% · "+x.attempts+" answered questions")));host.append(section);}
 items.forEach(item=>{const x=item.data,title=x.chapterTitle||x.assessmentTitle||"Assessment",subtitle=x.courseTitle||("Status: "+(x.status||"Submitted")),score=x.status==="graded"?"Score: "+x.score+"/"+x.totalMarks+" · "+x.percentage+"%":(x.percentage!==undefined?"Score: "+x.score+"/"+x.totalQuestions+" · "+x.percentage+"%":"Awaiting teacher review"),date=x.createdAt?.toDate?x.createdAt.toDate().toLocaleString():x.submittedAt?.toDate?x.submittedAt.toDate().toLocaleString():"Recently completed",c=card(title,subtitle,score,date);if(item.kind==="assessment"&&x.status==="graded"&&x.percentage>=50){const link=node("a","btn","View certificate");link.href="./certificate.html?assessmentId="+encodeURIComponent(item.assessmentId)+"&attemptId="+encodeURIComponent(item.attemptId);c.append(link);}if(item.kind==="assessment"&&x.feedback)c.append(node("p","","Teacher feedback: "+x.feedback));host.append(c);});
 }catch(e){host.textContent="Unable to load results: "+e.message;}});
