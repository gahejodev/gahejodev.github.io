import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {sortCoursePackages,sortSequence} from "../zeeroz-academy/course-order.mjs";
const $=id=>document.getElementById(id);
let voiceTrackPreviewUrl=null,voiceTrackPreviewToken=0;
function formatAudioDuration(seconds){
 if(!Number.isFinite(seconds)||seconds<0)return "duration unavailable";
 const total=Math.floor(seconds),hours=Math.floor(total/3600),minutes=Math.floor((total%3600)/60),secs=total%60;
 return hours?hours+":"+String(minutes).padStart(2,"0")+":"+String(secs).padStart(2,"0"):minutes+":"+String(secs).padStart(2,"0");
}
function formatAudioFileSize(bytes){
 if(!Number.isFinite(bytes)||bytes<0)return "size unavailable";
 if(bytes<1024)return bytes+" B";
 const units=["KB","MB","GB"];let size=bytes/1024,index=0;
 while(size>=1024&&index<units.length-1){size/=1024;index++}
 return size.toFixed(size>=10?0:1)+" "+units[index];
}
function clearVoiceTrackPreview(){
 voiceTrackPreviewToken++;
 const preview=$("voiceTrackPreview");
 if(preview){preview.pause();preview.removeAttribute("src");preview.load();preview.hidden=true}
 if(voiceTrackPreviewUrl){URL.revokeObjectURL(voiceTrackPreviewUrl);voiceTrackPreviewUrl=null}
}
function updateVoiceTrackPreview(){
 const input=$("voiceTrack"),preview=$("voiceTrackPreview"),info=$("voiceTrackInfo");
 if(!input||!preview||!info)return;
 clearVoiceTrackPreview();
 const token=voiceTrackPreviewToken;
 const file=input.files?.[0];
 const clearButton=$("clearVoiceTrack");
 if(clearButton)clearButton.disabled=!file;
 if(!file){info.textContent="No external voice-over selected. Generate a local voice or choose an audio file.";return}
 if(!file.size){info.textContent="The selected audio file is empty. Choose another file.";return}
 if(file.type&&!file.type.startsWith("audio/")){info.textContent="This file is not identified as audio. Choose an MP3, WAV or M4A file.";return}
 voiceTrackPreviewUrl=URL.createObjectURL(file);
 preview.src=voiceTrackPreviewUrl;preview.hidden=false;
 const summary="Selected: "+file.name+" · "+formatAudioFileSize(file.size);
 info.textContent=summary+" · Reading duration…";
 preview.addEventListener("loadedmetadata",()=>{
  if(token!==voiceTrackPreviewToken)return;
  const duration=formatAudioDuration(preview.duration);
  info.textContent=summary+" · "+duration;
  if(file.size>=75*1024*1024)info.textContent+=" · Large file: mobile browser memory may be limited during export.";
 },{once:true});
 preview.addEventListener("error",()=>{
  if(token!==voiceTrackPreviewToken)return;
  info.textContent=summary+" · This browser could not decode the preview. Try MP3 or WAV before exporting.";
 },{once:true});
 preview.load();
}
$("voiceTrack")?.addEventListener("change",updateVoiceTrackPreview);
$("clearVoiceTrack")?.addEventListener("click",()=>{const input=$("voiceTrack");if(!input)return;input.value="";updateVoiceTrackPreview();input.focus()});
window.addEventListener("pagehide",clearVoiceTrackPreview);
let packages=[],courseData=null,scenes=[],sceneIndex=0,allowed=false,playbackToken=0;
let latestExportedVideo=null,cancel3DExport=null;
let aiVisualClipElement=null,aiVisualClipUrl=null;
const status=m=>$("status").textContent=m;
let studioPreflight={sceneExport:false,full3DExport:false,mime:""};
async function getLocalStorageEstimate(){
 if(!navigator.storage||typeof navigator.storage.estimate!=="function")return null;
 try{
  const estimate=await navigator.storage.estimate();
  const quotaBytes=Number(estimate?.quota),usageBytes=Number(estimate?.usage);
  if(!Number.isFinite(quotaBytes)||quotaBytes<=0||!Number.isFinite(usageBytes)||usageBytes<0)return null;
  return {quotaBytes,usageBytes,availableBytes:Math.max(0,quotaBytes-usageBytes)};
 }catch(_){return null}
}
function localVideoStorageError(error,fallback){
 if(error?.name==="QuotaExceededError"||/quota/i.test(error?.message||"")){
  const friendly=new Error("Browser storage quota was reached. The video was not added. Remove older local video attachments only if you no longer need them, or keep this downloaded export elsewhere. Zeeroz Studio does not delete existing videos automatically.");
  friendly.name="QuotaExceededError";return friendly;
 }
 return error||new Error(fallback);
}
function runStudioPreflight(){
 return getLocalStorageEstimate().then(storageEstimate=>runStudioPreflightWithStorage(storageEstimate));
}
function runStudioPreflightWithStorage(storageEstimate){
 const recorder=typeof window.MediaRecorder==="function";
 const canvasCapture=typeof HTMLCanvasElement!=="undefined"&&typeof HTMLCanvasElement.prototype.captureStream==="function";
 const audioApi=typeof window.AudioContext==="function"||typeof window.webkitAudioContext==="function";
 const webgl2=typeof window.WebGL2RenderingContext!=="undefined";
 const audioWorklet=typeof window.AudioWorkletNode==="function";
 const mimeCandidates=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
 let mime="";
 if(recorder)for(const candidate of mimeCandidates){try{if(MediaRecorder.isTypeSupported(candidate)){mime=candidate;break}}catch(_){}}
 const indexedDBAvailable="indexedDB" in window;
 const online=typeof navigator.onLine==="boolean"?navigator.onLine:null;
 studioPreflight={sceneExport:recorder&&canvasCapture&&!!mime,full3DExport:recorder&&canvasCapture&&!!mime&&audioApi&&webgl2&&audioWorklet,mime,webgl2,audioWorklet,audioApi,indexedDBAvailable,storageEstimate};
 const items=[
  {label:"Canvas recording",ok:canvasCapture,detail:canvasCapture?"Canvas captureStream is available.":"This browser cannot capture a canvas stream."},
  {label:"MediaRecorder",ok:recorder,detail:recorder?"Browser recording API is available.":"MediaRecorder is unavailable."},
  {label:"Recording format",ok:!!mime,detail:mime?"Browser reports "+mime+"; actual encoding can still depend on device resources.":"No supported MP4/WebM recording type was reported."},
  {label:"Web Audio",ok:audioApi,detail:audioApi?"AudioContext is available for narration.":"Web Audio is unavailable."},
  {label:"WebGL 2",ok:webgl2,detail:webgl2?"WebGL 2 API is present for the 3D teacher.":"The 3D teacher requires WebGL 2."},
  {label:"AudioWorklet",ok:audioWorklet,detail:audioWorklet?"AudioWorklet is present for lip-sync processing.":"The 3D lip-sync engine requires AudioWorklet."},
  {label:"Local Social Queue",ok:indexedDBAvailable,detail:indexedDBAvailable?"IndexedDB is available for browser-local video attachments.":"Local video queue storage is unavailable."},
  {label:"Estimated local space",ok:!storageEstimate||storageEstimate.availableBytes>0,detail:storageEstimate?formatAudioFileSize(storageEstimate.availableBytes)+" estimated free of "+formatAudioFileSize(storageEstimate.quotaBytes)+". Approximate only; not reserved.":"This browser does not expose a storage estimate; the save operation will report actual quota errors."},
  {label:"Network",ok:online!==false,detail:online===false?"Offline: cached models may work; first-time model downloads need a connection.":online===true?"Online: remote model files can be requested when needed.":"Network state is not exposed by this browser."}
 ];
 const list=$("readinessChecks");
 if(list){list.replaceChildren();for(const item of items){const li=document.createElement("li");li.className=item.ok?"ready":"needs-attention";const mark=document.createElement("span");mark.className="mark";mark.setAttribute("aria-hidden","true");mark.textContent=item.ok?"✓":"!";const label=document.createElement("strong");label.textContent=item.label;const detail=document.createElement("small");detail.textContent=item.detail;li.append(mark,label,detail);list.append(li)}}
 const summary=$("readinessSummary");
 if(summary)summary.textContent=studioPreflight.full3DExport?"3D export prerequisites are present ("+(mime.includes("mp4")?"MP4":"WebM")+"). A long recording can still fail if this device runs short of memory or encoder resources.":studioPreflight.sceneExport?"16:9 scene export is available; 3D teacher export needs WebGL 2, Web Audio and AudioWorklet.":"Video recording is not fully supported here. You can still review lesson text and storyboard scenes.";
 if($("exportVideo"))$("exportVideo").disabled=!studioPreflight.sceneExport;
 if($("generateCompleteVideo"))$("generateCompleteVideo").disabled=!studioPreflight.full3DExport;
 if($("export3DVideo"))$("export3DVideo").disabled=!studioPreflight.full3DExport||!studioAvatarReady||!$("voiceTrack")?.files?.[0];
 return studioPreflight;
}
const SOCIAL_VIDEO_DB="zeeroz-social-media";
function openSocialVideoDb(){
 return new Promise((resolve,reject)=>{
  if(!("indexedDB" in window)){reject(new Error("This browser does not support local video storage."));return}
  const request=indexedDB.open(SOCIAL_VIDEO_DB,1);
  request.onupgradeneeded=()=>{const database=request.result;if(!database.objectStoreNames.contains("videos"))database.createObjectStore("videos",{keyPath:"key"})};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error("Could not open local video storage."));
 });
}
async function storeSocialVideo(key,blob,fileName,metadata={}){
 const database=await openSocialVideoDb();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction("videos","readwrite");
  tx.objectStore("videos").put({key,blob,fileName,mimeType:blob.type||"video/webm",sizeBytes:blob.size,createdAt:Date.now(),...metadata});
  tx.oncomplete=()=>{database.close();resolve()};
  tx.onerror=()=>{const error=localVideoStorageError(tx.error,"Could not save the video locally.");database.close();reject(error)};
  tx.onabort=()=>{const error=localVideoStorageError(tx.error,"Local video save was cancelled.");database.close();reject(error)};
 });
}
async function removeStoredSocialVideo(key){
 const database=await openSocialVideoDb();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction("videos","readwrite");
  tx.objectStore("videos").delete(key);
  tx.oncomplete=()=>{database.close();resolve()};
  tx.onerror=()=>{const error=tx.error;database.close();reject(error)};
 });
}

function academySlug(value){return String(value||"").toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,72)||"untitled"}
function getAcademyVideoMetadata(){const x=window.currentLesson;if(!x?.courseId)return null;return {courseId:x.courseId,courseTitle:x.course,chapterOrder:x.chapterOrder,chapterTitle:x.chapter,lessonOrder:x.lessonOrder,lessonTitle:x.lesson?.title||"Lesson",title:$("videoTitle")?.value||x.lesson?.title||"Zeeroz Academy Lesson",language:$("language")?.value||"en",source:"ZEEROZ AI Studio",schemaVersion:1}}
async function saveAcademyLessonVideo(blob,fileName){const metadata=getAcademyVideoMetadata();if(!metadata)return false;const key="academy-video:"+metadata.courseId+":"+metadata.chapterOrder+":"+metadata.lessonOrder;await storeSocialVideo(key,blob,fileName,{...metadata,academyVideo:true});return true}
function downloadAcademyVideoSidecar(metadata,fileName,mimeType){if(!metadata)return false;const record={schemaVersion:1,id:metadata.courseId+"-"+metadata.chapterOrder+"-"+metadata.lessonOrder,fileName,mimeType,createdAt:new Date().toISOString(),...metadata};const blob=new Blob([JSON.stringify(record,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=fileName+".video.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return true}
function clean(s){return String(s||"").replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\*\*(.*?)\*\*/g,"$1").replace(/\*(.*?)\*/g,"$1").replace(/^\s*[-*]\s+/gm,"").replace(/^\s*\d+[.)]\s+/gm,"").replace(/\s+/g," ").trim()}
function fill(select,items,placeholder){select.replaceChildren(new Option(placeholder,""));items.forEach((x,i)=>select.add(new Option(x.label,String(i))));select.disabled=!items.length}
async function init(){const reg=await fetch("https://gahejodev.github.io/zeeroz-academy/content/courses/index.json",{cache:"no-store"});if(!reg.ok)throw new Error("Course registry could not be loaded.");const data=await reg.json();packages=sortCoursePackages(data.packages||[]);fill($("course"),packages.map(p=>({label:p.title})),"Choose a course package")}
onAuthStateChanged(window.ZeerozFirebase.auth,async user=>{
 if(!user){document.body.innerHTML="<main style='font:16px system-ui;max-width:560px;margin:12vh auto;padding:24px'><h2>Admin sign-in required</h2><p>Please sign in with your Academy administrator account.</p><a href='https://gahejodev.github.io/zeeroz-academy/student-login.html'>Open sign-in</a></main>";return}
 try{const token=await user.getIdTokenResult(true);if(token.claims.admin!==true){document.body.innerHTML="<main style='font:16px system-ui;max-width:560px;margin:12vh auto;padding:24px'><h2>Access denied</h2><p>This account is not authorised as an Academy administrator.</p><a href='https://gahejodev.github.io/zeeroz-academy/student-dashboard.html'>Return to Student Desk</a></main>";return}allowed=true;await init()}catch(e){status("Studio could not start: "+e.message)}
});
$("course").addEventListener("change",async()=>{const p=packages[Number($("course").value)];courseData=null;fill($("chapter"),[],"Loading chapters…");fill($("lesson"),[],"Select a chapter first");$("loadLesson").disabled=true;if(!p)return;try{const r=await fetch("https://gahejodev.github.io/zeeroz-academy/content/courses/"+p.id+".json");if(!r.ok)throw new Error("Course package unavailable.");courseData=await r.json();courseData.chapters=sortSequence(courseData.chapters||[]);fill($("chapter"),courseData.chapters.map(c=>({label:c.title})),"Choose a chapter");status("Course loaded: "+p.title)}catch(e){status(e.message)}});
$("chapter").addEventListener("change",()=>{const ch=courseData?.chapters?.[Number($("chapter").value)];if(ch)ch.lessons=sortSequence(ch.lessons||[]);fill($("lesson"),(ch?.lessons||[]).map(l=>({label:l.title})),"Choose a lesson");$("loadLesson").disabled=!ch?.lessons?.length});
function makeSceneList(markdown){const sections=[];let heading="Lesson introduction",lines=[],image="";for(const raw of markdown.split(/\r?\n/)){const line=raw.trim();if(!line||line==="---")continue;const im=line.match(/^!\[[^\]]*\]\(([^)]+)\)/);if(im){image=im[1];continue}const m=line.match(/^#{1,3}\s+(.+)$/);if(m){if(lines.length)sections.push({title:heading,body:lines.join(" "),image});heading=clean(m[1]);lines=[];image=""}else{const t=clean(line);if(t)lines.push(t)}}if(lines.length)sections.push({title:heading,body:lines.join(" "),image});const result=[];sections.forEach(s=>{const sentences=s.body.match(/[^.!?]+[.!?]?/g)||[s.body];let buf="";sentences.forEach(part=>{const t=part.trim();if(!t)return;if(buf&&buf.length+t.length>420){result.push({title:s.title,narration:buf.trim(),image:s.image});buf=""}buf+=(buf?" ":"")+t});if(buf)result.push({title:s.title,narration:buf.trim(),image:s.image})});return result}
$("loadLesson").addEventListener("click",()=>{if(!allowed)return;const chapter=courseData.chapters[Number($("chapter").value)],lesson=chapter.lessons[Number($("lesson").value)];const coursePackage=packages[Number($("course").value)];window.currentLesson={courseId:coursePackage?.id,course:courseData.title,chapter:chapter.title,chapterOrder:Number($("chapter").value)+1,lessonOrder:Number($("lesson").value)+1,lesson};$("videoTitle").value=lesson.title+" | "+courseData.title;$("editor").hidden=false;$("previewCard").hidden=true;scenes=[];$("sceneList").replaceChildren();$("scriptOutput").value="";status("Lesson ready. Generate the storyboard when ready.")});
let lesson3D=null,lesson3DLoading=null,lastExport3DScene="";
async function initLesson3D(){
 if(lesson3D)return lesson3D;
 if(lesson3DLoading)return lesson3DLoading;
 lesson3DLoading=(async()=>{
  const host=$("lesson3DStage");if(!host)throw new Error("3D stage is missing.");
  const loading=$("lesson3DLoading"),label=$("scene3DLabel");
  if(loading)loading.textContent="Loading the animated Biology model…";
  const mod=await import("./lesson-3d-engine.js?v=low-power-export-sync-2026-11-27");
  const engine=await mod.createLesson3D(host);
  lesson3D={renderer:{domElement:engine.getCanvas()},setScene:engine.setScene,setProgress:engine.setProgress,reset:engine.reset,dispose:engine.dispose};
  if(loading)loading.style.display="none";
  if(label)label.textContent="3D model ready · drag to rotate · pinch/scroll to zoom";
  return lesson3D;
 })().catch(e=>{lesson3DLoading=null;const loading=$("lesson3DLoading"),label=$("scene3DLabel");if(loading)loading.textContent="3D model could not load: "+e.message;if(label)label.textContent="3D preview unavailable: "+e.message;throw e});
 return lesson3DLoading;
}
function updateLesson3D(){
 const s=scenes[sceneIndex];if(!s)return;
 initLesson3D().then(engine=>{const kind=engine.setScene(s);const label=$("scene3DLabel");if(label)label.textContent=({cell:"Cell structure · organelles",chloroplast:"Chloroplast · photosynthesis",mitochondrion:"Mitochondrion · ATP and respiration",dna:"DNA · double helix"})[kind]||"3D science model"}).catch(()=>{});
}
$("reset3DView")?.addEventListener("click",()=>lesson3D?.reset());
function drawScene(){const s=scenes[sceneIndex];if(!s)return;updateLesson3D();$("slideKicker").textContent=(courseData?.title||"ZEEROZ ACADEMY").toUpperCase();$("slideTitle").textContent=s.title;const pts=s.narration.match(/.{1,115}(?:\s|$)/g)||[s.narration];$("slidePoints").replaceChildren(...pts.slice(0,4).map(t=>{const p=document.createElement("p");p.textContent="• "+t.trim();return p}));const visual=$("slideVisual");visual.replaceChildren();if(s.image&&s.image.startsWith("assets/images/biology/")&&!s.image.includes("..")){const img=document.createElement("img");img.src="./"+s.image;img.alt=s.title+" teaching diagram";img.loading="lazy";img.onerror=()=>{visual.textContent="Diagram unavailable for this lesson section."};visual.append(img)}else{const steps=s.narration.split(/[,;:]|\b(?:then|next|finally|and)\b/i).map(x=>x.trim()).filter(x=>x.length>3).slice(0,5);const flow=document.createElement("div");flow.className="diagram";steps.forEach((x,i)=>{const node=document.createElement("span");node.textContent=x.slice(0,42);if(i===sceneIndex%Math.max(steps.length,1))node.classList.add("active");flow.append(node)});visual.append(flow)}$("sceneNarration").value=s.narration;$("sceneCounter").textContent="Scene "+(sceneIndex+1)+" of "+scenes.length;$("prevScene").disabled=sceneIndex===0;$("nextScene").disabled=sceneIndex===scenes.length-1;$("progress").style.width=((sceneIndex+1)/scenes.length*100)+"%"}
function renderList(){const host=$("sceneList");host.replaceChildren();scenes.forEach((s,i)=>{const card=document.createElement("article");card.className="scene";const title=document.createElement("strong");title.textContent=(i+1)+". "+s.title;const p=document.createElement("p");p.textContent=s.narration;const edit=document.createElement("button");edit.className="secondary";edit.textContent="Preview this scene";edit.addEventListener("click",()=>{sceneIndex=i;drawScene()});card.append(title,p,edit);host.append(card)});$("speakAll").disabled=!scenes.length;$("previewCard").hidden=!scenes.length;$("scriptOutput").value=scenes.map((x,n)=>"SCENE "+(n+1)+": "+x.title+"\n"+x.narration).join("\n\n");sceneIndex=0;drawScene()}
function getSelectedLessonContent(){const lesson=window.currentLesson?.lesson;if(!lesson)return "";const lang=$("language").value||"en";if(lang!=="en"){const translated=lesson.explanations?.[lang];if(typeof translated==="string"&&translated.trim())return translated;status((lang==="ur"?"Urdu":"Sindhi")+" explanation is not available for this lesson; English content will be used.");}return lesson.content||""}
function buildSelectedLessonScenes(){const lesson=window.currentLesson?.lesson;if(!lesson)return false;const lang=$("language").value||"en";const source=getSelectedLessonContent();scenes=makeSceneList(source).map(s=>({...s,language:lang,visualType:/method|stage|process|cycle|step/i.test(s.title)?"process":"concept"}));if(!scenes.length){status("No lesson text was found in this language.");return false}renderList();return true}
$("makeScenes").addEventListener("click",()=>{if(!buildSelectedLessonScenes())return;status(scenes.length+" "+({en:"English",ur:"Urdu",sd:"Sindhi"}[$("language").value]||"")+" storyboard scenes prepared. You can review them, or generate the complete video directly.")});
$("prevScene").addEventListener("click",()=>{sceneIndex=Math.max(0,sceneIndex-1);drawScene()});$("sceneNarration").addEventListener("input",()=>{if(!scenes[sceneIndex])return;scenes[sceneIndex].narration=$("sceneNarration").value;const cards=$("sceneList").querySelectorAll(".scene p");if(cards[sceneIndex])cards[sceneIndex].textContent=scenes[sceneIndex].narration;$("scriptOutput").value=scenes.map((x,n)=>"SCENE "+(n+1)+": "+x.title+"\n"+x.narration).join("\n\n")});$("nextScene").addEventListener("click",()=>{sceneIndex=Math.min(scenes.length-1,sceneIndex+1);drawScene()});
$("copyScript").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("scriptOutput").value);status("Narration script copied.")}catch(e){$("scriptOutput").select();status("Select the script and use Copy on your phone.")}});
$("downloadBoard").addEventListener("click",()=>{const payload={schemaVersion:1,project:"Zeeroz Academy Video Studio",createdAt:new Date().toISOString(),courseId:window.currentLesson?.courseId,course:courseData?.title,chapterOrder:window.currentLesson?.chapterOrder,chapter:window.currentLesson?.chapter,lessonOrder:window.currentLesson?.lessonOrder,lesson:window.currentLesson?.lesson?.title,videoTitle:$("videoTitle").value,language:$("language").value,sourceLanguage:$("language").value,scenes};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="zeeroz-storyboard.json";a.click();URL.revokeObjectURL(url);status("Storyboard JSON downloaded to your phone.")});
async function playSceneSequence(token){if(token!==playbackToken||sceneIndex>=scenes.length)return;drawScene();const s=scenes[sceneIndex];const avatar=document.querySelector(".avatar");avatar.classList.add("speaking");const lang=({en:"en-US",ur:"ur-PK",sd:"sd-PK"})[$("language").value]||"en-US";await new Promise(resolve=>{const utterance=new SpeechSynthesisUtterance(s.title+". "+s.narration);utterance.lang=lang;utterance.rate=.9;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2)));if(voice)utterance.voice=voice;utterance.onend=resolve;utterance.onerror=resolve;speechSynthesis.speak(utterance)});avatar.classList.remove("speaking");if(token!==playbackToken)return;if(sceneIndex<scenes.length-1){sceneIndex++;await playSceneSequence(token)}else{status("Lesson preview complete. All "+scenes.length+" scenes played.");$("progress").style.width="100%"}}
$("speakAll").addEventListener("click",()=>{if(!("speechSynthesis" in window)){status("Your browser does not support speech preview.");return}speechSynthesis.cancel();playbackToken++;sceneIndex=0;status("Playing the lesson scene by scene. Voice depends on your phone's installed voices.");playSceneSequence(playbackToken)});
$("stopVoice").addEventListener("click",()=>{playbackToken++;if("speechSynthesis" in window)speechSynthesis.cancel();document.querySelector(".avatar")?.classList.remove("speaking");status("Voice preview stopped.")});


// 720p browser-side WebM export. A supplied voice-over file is mixed into the final recording.
function wrapCanvasText(ctx,text,x,y,maxWidth,lineHeight,maxLines=5){const words=String(text||"").split(/\s+/);let line="",lines=[];for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);lines.slice(0,maxLines).forEach((v,i)=>ctx.fillText(v,x,y+i*lineHeight))}
function loadSceneImage(path){return new Promise(resolve=>{if(!path||!path.startsWith("assets/images/biology/")||path.includes(".."))return resolve(null);const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src="./"+path})}
function drawExportFrame(ctx,s,index,total,img,seconds){ctx.fillStyle="#f4f7fc";ctx.fillRect(0,0,1280,720);ctx.fillStyle="#14264d";ctx.fillRect(0,0,310,720);
 // Warm, dimensional illustrated teacher: hair, face, ears, eyes, nose, mouth, shirt and blazer.
 ctx.save();ctx.translate(0,Math.sin(seconds*2)*2);
 // shoulders and jacket
 ctx.fillStyle="#263f70";ctx.beginPath();ctx.moveTo(35,620);ctx.quadraticCurveTo(48,440,155,430);ctx.quadraticCurveTo(265,440,278,620);ctx.closePath();ctx.fill();
 ctx.fillStyle="#f2f4f8";ctx.beginPath();ctx.moveTo(118,448);ctx.lineTo(155,505);ctx.lineTo(192,448);ctx.lineTo(179,620);ctx.lineTo(131,620);ctx.closePath();ctx.fill();
 ctx.fillStyle="#d7a17e";ctx.fillRect(133,390,44,65);
 // ears
 ctx.fillStyle="#c98d6b";ctx.beginPath();ctx.ellipse(67,280,16,27,0,0,Math.PI*2);ctx.ellipse(243,280,16,27,0,0,Math.PI*2);ctx.fill();
 // face
 const face=ctx.createRadialGradient(125,225,12,155,280,125);face.addColorStop(0,"#f4c9a7");face.addColorStop(1,"#c98d6b");ctx.fillStyle=face;ctx.beginPath();ctx.ellipse(155,275,91,116,0,0,Math.PI*2);ctx.fill();
 // hair silhouette and side locks
 ctx.fillStyle="#30272a";ctx.beginPath();ctx.moveTo(65,258);ctx.quadraticCurveTo(46,130,151,139);ctx.quadraticCurveTo(242,126,247,238);ctx.quadraticCurveTo(215,203,194,195);ctx.quadraticCurveTo(143,220,91,196);ctx.quadraticCurveTo(88,233,65,258);ctx.fill();
 // eyebrows and eyes
 ctx.strokeStyle="#49312d";ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(103,253);ctx.quadraticCurveTo(122,242,137,252);ctx.moveTo(174,252);ctx.quadraticCurveTo(191,242,208,253);ctx.stroke();
 ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(121,270,15,10,0,0,Math.PI*2);ctx.ellipse(190,270,15,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#49352e";ctx.beginPath();ctx.arc(124,271,6,0,Math.PI*2);ctx.arc(187,271,6,0,Math.PI*2);ctx.fill();
 // nose and friendly animated smile
 ctx.strokeStyle="#b9785e";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(155,275);ctx.quadraticCurveTo(145,306,158,309);ctx.stroke();
 ctx.fillStyle="#874b4b";ctx.beginPath();ctx.ellipse(155,337,17,5+Math.abs(Math.sin(seconds*12))*6,0,0,Math.PI*2);ctx.fill();
 // subtle beard shadow
 ctx.strokeStyle="rgba(91,57,48,.25)";ctx.lineWidth=3;ctx.beginPath();ctx.arc(155,310,65,.3,2.8);ctx.stroke();
 // lapels and tie
 ctx.fillStyle="#172b50";ctx.beginPath();ctx.moveTo(116,449);ctx.lineTo(145,485);ctx.lineTo(128,540);ctx.lineTo(93,466);ctx.fill();ctx.beginPath();ctx.moveTo(194,449);ctx.lineTo(165,485);ctx.lineTo(182,540);ctx.lineTo(217,466);ctx.fill();
 ctx.fillStyle="#d6b35b";ctx.beginPath();ctx.moveTo(155,485);ctx.lineTo(167,505);ctx.lineTo(155,574);ctx.lineTo(143,505);ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 23px system-ui";ctx.fillText("ZEEROZ TEACHER",155,655);ctx.fillStyle="#f2ce60";ctx.font="bold 15px system-ui";ctx.fillText("YOUR FRIENDLY GUIDE",155,682);ctx.textAlign="left";
 ctx.fillStyle="#3157d5";ctx.font="bold 20px system-ui";ctx.fillText("ZEEROZ ACADEMY",365,82);ctx.fillStyle="#10234d";ctx.font="bold 42px system-ui";wrapCanvasText(ctx,s.title,365,150,850,52,2);ctx.fillStyle="#26334f";ctx.font="26px system-ui";wrapCanvasText(ctx,s.narration,365,260,830,38,6);
 if(img){const scale=Math.min(650/img.width,190/img.height);ctx.drawImage(img,365,490,img.width*scale,img.height*scale)}else{const labels=s.narration.split(/[,;:]|\b(?:then|next|finally|and)\b/i).map(x=>x.trim()).filter(x=>x.length>3).slice(0,5);let x=365,y=510;ctx.font="bold 19px system-ui";labels.forEach(v=>{const label=v.slice(0,34),w=Math.min(240,ctx.measureText(label).width+34);ctx.fillStyle="#e7efff";ctx.fillRect(x,y,w,48);ctx.fillStyle="#18366f";ctx.fillText(label,x+14,y+31);x+=w+12;if(x>1120){x=365;y+=62}})}
 ctx.fillStyle="#dce5f5";ctx.fillRect(365,650,830,7);ctx.fillStyle="#15966b";ctx.fillRect(365,650,830*(index+1)/total,7);ctx.fillStyle="#56627a";ctx.font="18px system-ui";ctx.fillText("Scene "+(index+1)+" / "+total,365,690)}

let cancelPreviewExport=null;
async function exportLessonVideo(){
 if(!scenes.length){status("Generate the storyboard before exporting.");return}
 if(!studioPreflight.sceneExport){status("This browser does not report a compatible canvas-recording format. Review the storyboard or use a supported browser.");return}
 const button=$("exportVideo"),cancelButton=$("cancelPreviewExport");button.disabled=true;cancelButton.hidden=false;cancelButton.disabled=false;$("exportProgress").style.width="0%";
 const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;const ctx=canvas.getContext("2d"),stream=canvas.captureStream(25);
 let audioContext=null,audioElement=null,audioUrl=null,recorder=null,recorderDone=null,chunks=[],cancelled=false,cancelResolve;
 const token=Symbol("cancelled"),cancelPromise=new Promise(resolve=>{cancelResolve=resolve});
 const waitFor=async promise=>{const result=await Promise.race([Promise.resolve(promise),cancelPromise]);if(result===token)throw new Error("Export cancelled by user.");return result};
 const file=$("voiceTrack").files?.[0];
 cancelPreviewExport=()=>{if(cancelled)return;cancelled=true;cancelButton.disabled=true;status("Cancelling preview export…");try{audioElement?.pause()}catch(_){}try{if(recorder&&recorder.state!=="inactive")recorder.stop()}catch(_){}cancelResolve(token)};
 try{
  if(file){audioUrl=URL.createObjectURL(file);audioElement=new Audio(audioUrl);audioElement.preload="auto";await waitFor(new Promise((resolve,reject)=>{audioElement.onloadedmetadata=resolve;audioElement.onerror=()=>reject(new Error("Voice-over audio could not be opened."))}));audioContext=new(window.AudioContext||window.webkitAudioContext)();await waitFor(audioContext.resume());const source=audioContext.createMediaElementSource(audioElement),dest=audioContext.createMediaStreamDestination();source.connect(dest);source.connect(audioContext.destination);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t))}
  const mime=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw new Error("No compatible MP4/WebM recording format is available.");
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000});recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorderDone=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=()=>reject(new Error("Video recording failed."))});recorder.start(500);if(audioElement)await waitFor(audioElement.play());
  const totalWeight=scenes.reduce((n,s)=>n+Math.max(1,s.narration.length),0);let elapsed=0;
  for(let i=0;i<scenes.length;i++){const s=scenes[i],img=await waitFor(loadSceneImage(s.image));const duration=audioElement?Math.max(1200,(audioElement.duration||60)*1000*Math.max(1,s.narration.length)/totalWeight):Math.max(5000,Math.min(18000,s.narration.split(/\\s+/).length/2.5*1000));const began=performance.now();while(performance.now()-began<duration){drawExportFrame(ctx,s,i,scenes.length,img,(performance.now()-began)/1000);$("exportProgress").style.width=Math.min(100,(elapsed+performance.now()-began)/((audioElement?.duration||scenes.length*8)*1000)*100)+"%";await waitFor(new Promise(resolve=>setTimeout(resolve,40)))}elapsed+=duration}
  if(cancelled)throw new Error("Export cancelled by user.");if(audioElement){audioElement.pause();audioElement.currentTime=0}recorder.stop();await recorderDone;if(cancelled)throw new Error("Export cancelled by user.");
  const blob=new Blob(chunks,{type:mime});const extension=mime.includes("mp4")?"mp4":"webm";if(!blob.size)throw new Error("The exported video was empty.");const safeName=(($("videoTitle").value||"zeeroz-lesson").replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"zeeroz-lesson")+"-"+Date.now()+"."+extension;const metadata=getAcademyVideoMetadata();let savedToAcademy=false;try{savedToAcademy=await saveAcademyLessonVideo(blob,safeName);if(savedToAcademy)downloadAcademyVideoSidecar(metadata,safeName,mime)}catch(saveError){console.warn("Academy local video library save failed:",saveError)}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=safeName;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status("Video exported as "+extension.toUpperCase()+" ("+(blob.size/1048576).toFixed(1)+" MB). "+(savedToAcademy?"Also saved in Academy Video Library on this browser; publish the video and its .video.json sidecar to make it available to all students. ":"Local library save unavailable; keep the downloaded export. ")+(file?"Uploaded narration included.":"This export has no voice-over; upload narration audio to include sound."));$("exportProgress").style.width="100%";
 }catch(e){if(recorder&&recorder.state!=="inactive")try{recorder.stop()}catch(_){}if(cancelled){chunks.length=0;status("Export cancelled. No partial video was downloaded.")}else status("Export error: "+e.message)}
 finally{if(audioElement)try{audioElement.pause();audioElement.currentTime=0}catch(_){}stream.getTracks().forEach(t=>t.stop());if(audioContext)await audioContext.close().catch(()=>{});if(audioUrl)URL.revokeObjectURL(audioUrl);cancelPreviewExport=null;cancelButton.hidden=true;cancelButton.disabled=true;button.disabled=!studioPreflight.sceneExport}
}
$("cancelPreviewExport").addEventListener("click",()=>cancelPreviewExport?.());
$("exportVideo").addEventListener("click",exportLessonVideo);


/* Real 3D teacher integrated into the lesson studio. Reuses the narration file selected above. */
let studioAvatar=null,studioAudioUrl=null,studioAvatarReady=false;
const avatarStatus=m=>{const el=$("avatarStatus");if(el)el.textContent=m};
async function initStudioAvatar(){
 const play=$("play3DVoice"),style=$("studioAvatarStyle"),host=$("studioAvatar");
 if(!play||!host)return;
 try{
  const mod=await import("https://esm.sh/@interviewflowai/talking-avatar@0.3.0?bundle");
  const {AVATARS,TalkingAvatar}=mod;
  const create=async()=>{
   try{studioAvatar?.dispose()}catch(e){}
   studioAvatar=null;studioAvatarReady=false;play.disabled=true;
   avatarStatus("Loading selected 3D teacher…");
   studioAvatar=new TalkingAvatar({container:host,avatarUrl:style.value==="male"?AVATARS.male:undefined,onError:e=>avatarStatus("3D avatar error: "+(e?.message||e))});
   try{await studioAvatar.ready}catch(e){studioAvatarReady=false;avatarStatus("3D teacher failed to load: "+e.message);return}
   studioAvatarReady=true;
   runStudioPreflight();
   const file=$("voiceTrack").files?.[0];
   play.disabled=!file;
   if($("export3DVideo"))$("export3DVideo").disabled=!studioPreflight.full3DExport||!file;
   avatarStatus(file?"3D teacher ready. Play the selected lesson narration.":"3D teacher ready. Upload narration audio above.");
  };
  style.addEventListener("change",create);create();
  $("voiceTrack").addEventListener("change",()=>{
   const file=$("voiceTrack").files?.[0];
   play.disabled=!studioAvatarReady||!file;
   if($("export3DVideo"))$("export3DVideo").disabled=!studioAvatarReady||!file;
   avatarStatus(file?"Narration selected: "+file.name+". Ready for 3D lip-sync.":"Upload a narration audio file.");runStudioPreflight();
  });
  play.addEventListener("click",async()=>{
   const file=$("voiceTrack").files?.[0];if(!studioAvatar||!file)return;
   play.disabled=true;
   try{
    if(studioAudioUrl)URL.revokeObjectURL(studioAudioUrl);
    studioAudioUrl=URL.createObjectURL(file);
    avatarStatus("3D teacher is speaking. Lip-sync follows the uploaded narration.");
    await studioAvatar.speak(studioAudioUrl);
    avatarStatus("Narration finished.");
   }catch(e){avatarStatus("3D playback error: "+e.message)}
   finally{play.disabled=!$("voiceTrack").files?.[0]}
  });
 }catch(e){avatarStatus("Could not load the 3D avatar engine. Check internet and refresh. "+e.message)}
}
// Local Urdu neural TTS: uses the selected lesson storyboard directly.
// The browser Piper engine accepts explicit Hugging Face model/config URLs; no PATH_MAP registry.
let ttsAudioUrl=null,ttsBusy=false,ttsEngineCache={},ttsGeneration=0,ttsScriptsReady=null;
const ttsStatus=$("ttsStatus"),ttsButton=$("ttsGenerate"),ttsAudio=$("ttsAudio"),ttsDownload=$("ttsDownload");
function currentLessonNarration(){
 if(!scenes.length)return "";
 return scenes.map(s=>s.narration.trim()).filter(Boolean).join("\n\n");
}
function setGeneratedVoiceFile(blob){
 const file=new File([blob],"zeeroz-lesson-voice.wav",{type:"audio/wav"});
 const transfer=new DataTransfer();transfer.items.add(file);
 $("voiceTrack").files=transfer.files;
 $("voiceTrack").dispatchEvent(new Event("change",{bubbles:true}));
}
function loadClassicScript(src){
 return new Promise((resolve,reject)=>{
  const existing=[...document.scripts].find(x=>x.src===src);
  if(existing){if(existing.dataset.loaded==="yes")return resolve();existing.addEventListener("load",resolve,{once:true});existing.addEventListener("error",()=>reject(new Error("Required audio engine script failed: "+src)),{once:true});return}
  const script=document.createElement("script");script.src=src;script.async=false;
  script.onload=()=>{script.dataset.loaded="yes";resolve()};
  script.onerror=()=>reject(new Error("Required audio engine script could not load: "+src));
  document.head.append(script);
 });
}
async function ensureUrduPiper(){
 if(ttsScriptsReady)return ttsScriptsReady;
 ttsScriptsReady=(async()=>{
  ttsStatus.textContent="Browser ONNX runtime aur Urdu phonemizer load ho rahe hain…";
  await loadClassicScript("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.26.0/dist/ort.wasm.min.js");
  await loadClassicScript("https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.js");
  await loadClassicScript("./urdu-piper-browser.js?v=tts-persistent-cache-1");
  if(!window.ZeerozPiper)throw new Error("Urdu Piper browser engine did not initialize.");
  await window.ZeerozPiper.getPhonemizer();
  return window.ZeerozPiper;
 })().catch(e=>{ttsScriptsReady=null;throw e});
 return ttsScriptsReady;
}
function splitUrduNarration(text,maxChars=360){
 const sentences=String(text).split(/(?<=[۔.!؟?])\s+|\n+/).map(x=>x.trim()).filter(Boolean),chunks=[];
 let current="";
 for(const sentence of sentences){
  if(sentence.length>maxChars){
   if(current){chunks.push(current);current=""}
   let part="";
   for(const word of sentence.split(/\s+/)){
    if(part&&part.length+word.length+1>maxChars){chunks.push(part);part=""}
    part+=(part?" ":"")+word;
   }
   if(part)chunks.push(part);
  }else if(current&&current.length+sentence.length+1>maxChars){chunks.push(current);current=sentence}
  else current+=(current?" ":"")+sentence;
 }
 if(current)chunks.push(current);
 return chunks;
}
async function getPiperVoiceEngine(engine,voiceId){
 if(ttsEngineCache[voiceId])return ttsEngineCache[voiceId];
 const urls={
  "ur_PK-fasih-medium":{
   model:"https://huggingface.co/IhorShevchuk/piper-voice-ur-fasih/resolve/main/ur_PK-fasih-medium-model.onnx",
   config:"https://huggingface.co/IhorShevchuk/piper-voice-ur-fasih/resolve/main/ur_PK-fasih-medium-model.onnx.json"
  },
  "ur_PK-aegis_female-medium":{
   model:"https://huggingface.co/mahwizzzz/piper-voice-ur-aegis-female/resolve/main/ur_PK-aegis_female-medium.onnx",
   config:"https://huggingface.co/mahwizzzz/piper-voice-ur-aegis-female/resolve/main/ur_PK-aegis_female-medium.onnx.json"
  },
  "en_US-ryan-medium":{
   model:"https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/medium/en_US-ryan-medium.onnx",
   config:"https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/medium/en_US-ryan-medium.onnx.json"
  },
  "en_US-amy-medium":{
   model:"https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx",
   config:"https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx.json"
  }
 };
 const selected=urls[voiceId];if(!selected)throw new Error("Unknown neural voice selected.");
 ttsStatus.textContent="Selected neural voice model download ho raha hai (taqreeban 64 MB). Pehli dafa kuch waqt lag sakta hai…";
 const enginePromise=engine.createEngine(selected.model,selected.config,p=>{
  if(p?.stage==="opening")ttsStatus.textContent="Voice model 100% download ho gaya. Ab phone voice engine open kar raha hai — 64 MB model ko load hone mein waqt lag sakta hai; is stage par screen rukti hui lag sakti hai. Browser band na karein.";
  else if(p?.stage==="ready")ttsStatus.textContent="Neural voice engine ready. Ab narration generate ho rahi hai…";
  else if(p?.total)ttsStatus.textContent="Urdu model download: "+Math.round(p.loaded*100/p.total)+"%";
 });
 ttsEngineCache[voiceId]=enginePromise;
 try{return await enginePromise}catch(e){delete ttsEngineCache[voiceId];throw e}
}

// Persistent per-scene narration checkpoints. If a tab closes or a phone runs low
// on memory, completed scenes can be reused instead of synthesized again.
let ttsCheckpointDbPromise=null;
function openTtsCheckpointDb(){
 if(!("indexedDB" in window))return Promise.resolve(null);
 if(!ttsCheckpointDbPromise)ttsCheckpointDbPromise=new Promise(resolve=>{
  const req=indexedDB.open("zeeroz-studio-audio-v1",1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("scenes"))db.createObjectStore("scenes",{keyPath:"key"})};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
 });
 return ttsCheckpointDbPromise;
}
async function ttsCheckpointKey(voiceId,scene){
 const raw=voiceId+"|"+scene.title+"|"+scene.narration;
 if(window.crypto?.subtle){
  try{const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));return voiceId+":"+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){}
 }
 let hash=2166136261;for(let i=0;i<raw.length;i++){hash^=raw.charCodeAt(i);hash=Math.imul(hash,16777619)}
 return voiceId+":"+ (hash>>>0).toString(16);
}
async function readTtsCheckpoint(key){
 const db=await openTtsCheckpointDb();if(!db)return null;
 return new Promise(resolve=>{try{const tx=db.transaction("scenes","readonly"),req=tx.objectStore("scenes").get(key);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null)}catch(e){resolve(null)}});
}
async function saveTtsCheckpoint(key,sampleRate,samples){
 const db=await openTtsCheckpointDb();if(!db)return false;
 return new Promise(resolve=>{try{const tx=db.transaction("scenes","readwrite");tx.objectStore("scenes").put({key,sampleRate,pcm:samples.slice().buffer,savedAt:Date.now()});tx.oncomplete=()=>resolve(true);tx.onerror=()=>resolve(false);tx.onabort=()=>resolve(false)}catch(e){resolve(false)}});
}

async function generateLessonAudio(){
 if(ttsBusy)return;
 const text=currentLessonNarration();
 if(!text){ttsStatus.textContent="Pehle lesson select karke Generate storyboard press karein.";return}
 const lessonLanguage=$("language").value;if(lessonLanguage==="sd")throw new Error("Sindhi neural voice model abhi verified nahi. Filhal English ya Urdu lesson explanation select karein.");
 ttsBusy=true;ttsButton.disabled=true;const token=++ttsGeneration;let ttsPhase="initializing browser audio engine";
 try{
  ttsPhase="loading browser phonemizer and ONNX runtime";
  const engine=await ensureUrduPiper();
  const voiceId=lessonLanguage==="ur"?($("ttsVoice").value==="female"?"ur_PK-aegis_female-medium":"ur_PK-fasih-medium"):($("ttsVoice").value==="female"?"en_US-amy-medium":"en_US-ryan-medium");
  ttsPhase="opening the downloaded neural voice model in phone memory";
  const model=await getPiperVoiceEngine(engine,voiceId);
  // Synthesize storyboard scenes separately for exact audio-to-scene timing.
  const pcmParts=[],sceneTimeline=[],silence=new Float32Array(Math.round(model.sampleRate*.22));
  let sampleCursor=0,totalChunks=scenes.reduce((n,sc)=>n+splitUrduNarration(sc.narration,300).length,0),chunkNumber=0;
  for(let sceneNo=0;sceneNo<scenes.length;sceneNo++){
   if(token!==ttsGeneration)throw new Error("Audio generation user ne stop kar di.");
   const scene=scenes[sceneNo],checkpointKey=await ttsCheckpointKey(voiceId,scene);
   const cached=await readTtsCheckpoint(checkpointKey);
   let scenePcm=cached?.sampleRate===model.sampleRate&&cached?.pcm?new Float32Array(cached.pcm):null;
   if(scenePcm?.length){
    ttsStatus.textContent="Saved voice resume ho rahi hai · Scene "+(sceneNo+1)+"/"+scenes.length+"…";
   }else{
    const chunks=splitUrduNarration(scene.narration,300),sceneParts=[];
    for(let ci=0;ci<chunks.length;ci++){
     if(token!==ttsGeneration)throw new Error("Audio generation user ne stop kar di.");
     chunkNumber++;ttsStatus.textContent=(lessonLanguage==="ur"?"Urdu":"English")+" voice generate ho rahi hai · Scene "+(sceneNo+1)+"/"+scenes.length+" · Part "+chunkNumber+"/"+totalChunks+"…";
     ttsPhase="synthesizing scene "+(sceneNo+1)+" audio part "+(ci+1)+"/"+chunks.length;
     sceneParts.push(await model.speak(chunks[ci]));
    }
    const sceneSamples=sceneParts.reduce((n,p)=>n+p.length,0);
    if(!sceneSamples)throw new Error("Scene "+(sceneNo+1)+" mein narration text nahi mila.");
    scenePcm=new Float32Array(sceneSamples);let sceneOffset=0;
    sceneParts.forEach(part=>{scenePcm.set(part,sceneOffset);sceneOffset+=part.length});
    await saveTtsCheckpoint(checkpointKey,model.sampleRate,scenePcm);
   }
   const sceneSamples=scenePcm.length;
   sceneTimeline.push({index:sceneNo,start:sampleCursor/model.sampleRate,end:(sampleCursor+sceneSamples)/model.sampleRate,duration:sceneSamples/model.sampleRate});
   pcmParts.push(scenePcm);sampleCursor+=sceneSamples;
   if(sceneNo<scenes.length-1){pcmParts.push(silence);sampleCursor+=silence.length}
  }
  if(token!==ttsGeneration)return;
  const pcm=new Float32Array(sampleCursor);let offset=0;
  pcmParts.forEach(part=>{pcm.set(part,offset);offset+=part.length});
  window.zeerozAudioTimeline=sceneTimeline;window.zeerozAudioDuration=pcm.length/model.sampleRate;
  const wav=engine.toWav(pcm,model.sampleRate);
  if(!(wav instanceof Blob)||!wav.size)throw new Error("Urdu voice engine ne valid WAV file return nahi ki.");
  if(ttsAudioUrl)URL.revokeObjectURL(ttsAudioUrl);
  ttsAudioUrl=URL.createObjectURL(wav);ttsAudio.src=ttsAudioUrl;ttsAudio.style.display="block";
  ttsDownload.href=ttsAudioUrl;ttsDownload.hidden=false;setGeneratedVoiceFile(wav);
  ttsStatus.textContent=(lessonLanguage==="ur"?"Urdu":"English")+" audio ready! Har completed scene ka voice checkpoint is device par save hai; dobara generate karne par unchanged scenes reuse honge.";
  ttsAudio.pause();ttsAudio.currentTime=0;
 }catch(e){
  const detail=typeof e==="number"?"WASM/ONNX error code "+e:(e?.message||String(e));
  console.error("[Zeeroz neural TTS]",{phase:ttsPhase,error:e,stack:e?.stack});
  if(token===ttsGeneration)ttsStatus.textContent="Audio failed during "+ttsPhase+": "+detail+". Agar ye dobara aaye to ye exact stage/error share karein.";
  throw e;
 }finally{if(token===ttsGeneration){ttsBusy=false;ttsButton.disabled=false}}
}
$("ttsGenerate")?.addEventListener("click",()=>generateLessonAudio().catch(()=>{}));
$("ttsStop")?.addEventListener("click",()=>{ttsGeneration++;ttsBusy=false;if(ttsButton)ttsButton.disabled=false;if(ttsAudio){ttsAudio.pause();ttsAudio.currentTime=0}ttsStatus.textContent="Audio generation/playback stopped.";});
initStudioAvatar();

/* AI VISUAL HYBRID: optional externally generated clip, composited by the free local renderer. */
function createAiVisualPrompt(){
 const scene=scenes[sceneIndex]||{title:window.currentLesson?.lesson?.title||"Selected lesson",narration:(window.currentLesson?.lesson?.content||"").slice(0,700)};
 const course=courseData?.title||window.currentLesson?.course||"Zeeroz Academy";
 const chapter=window.currentLesson?.chapter||"";
 const lang=({en:"English",ur:"Urdu",sd:"Sindhi"})[$("language")?.value||"en"]||"English";
 return [
  "Create a scientifically accurate, visually rich educational B-roll video for Zeeroz Academy.",
  "Topic: "+course+". "+chapter+". Scene: "+scene.title+".",
  "Learning context: "+String(scene.narration||"").slice(0,900),
  "Visual direction: polished semi-realistic 3D educational animation, clear subject, physically plausible motion, cinematic but uncluttered lighting, smooth camera movement, detailed scientific visualization, accessible for secondary-school students.",
  "Format: vertical 9:16, 720p, 8 seconds. One continuous shot. No cuts, no captions, no written labels, no logos, no watermark, no presenter, no narration or music. Keep the science visually accurate and avoid adding unsupported objects.",
  "The clip will be used as the science visual while a separate Zeeroz teacher voice explains the lesson in "+lang+"."
 ].join("\n");
}
$("buildAiPrompt")?.addEventListener("click",()=>{
 const prompt=$("aiVisualPrompt");if(!prompt)return;
 if(!window.currentLesson?.lesson){$("aiVisualStatus").textContent="Pehle Academy se lesson select aur load karein.";return}
 if(!scenes.length&&!buildSelectedLessonScenes())return;
 prompt.value=createAiVisualPrompt();
 $("aiVisualStatus").textContent="Selected lesson scene ke liye AI visual prompt tayyar hai. Isay Google Flow mein paste karein.";
});
$("copyAiPrompt")?.addEventListener("click",async()=>{
 const prompt=$("aiVisualPrompt");if(!prompt?.value){$("buildAiPrompt")?.click();if(!prompt?.value)return}
 try{await navigator.clipboard.writeText(prompt.value);$("aiVisualStatus").textContent="AI visual prompt copied. Ab Google Flow mein paste karein."}
 catch(e){prompt.focus();prompt.select();$("aiVisualStatus").textContent="Prompt select kar diya hai. Phone par Copy use karein."}
});
$("aiVisualClip")?.addEventListener("change",()=>{
 const input=$("aiVisualClip"),file=input?.files?.[0],preview=$("aiVisualPreview"),note=$("aiVisualStatus");
 if(!file||!preview||!note)return;
 const ext=(file.name.split(".").pop()||"").toLowerCase();
 if(!(file.type==="video/mp4"||file.type==="video/webm"||["mp4","webm"].includes(ext))){note.textContent="Sirf MP4 ya WebM AI clip select karein.";input.value="";return}
 if(file.size>150*1024*1024){note.textContent="Clip 150 MB se chhoti rakhein, warna mobile export memory limit hit kar sakta hai.";input.value="";return}
 if(aiVisualClipUrl)URL.revokeObjectURL(aiVisualClipUrl);
 aiVisualClipUrl=URL.createObjectURL(file);
 aiVisualClipElement=preview;
 preview.pause();preview.src=aiVisualClipUrl;preview.muted=true;preview.loop=true;preview.playsInline=true;preview.hidden=false;preview.load();
 $("useAiVisualClip").checked=true;
 note.textContent="AI clip ready: "+file.name+" · "+(file.size/1048576).toFixed(1)+" MB. Final 9:16 export mein science display ke andar use hogi; Zeeroz teacher aur narration local rahenge.";
});
$("clearAiVisualClip")?.addEventListener("click",()=>{
 const input=$("aiVisualClip"),preview=$("aiVisualPreview");
 if(aiVisualClipElement){aiVisualClipElement.pause();aiVisualClipElement.removeAttribute("src");aiVisualClipElement.load()}
 if(aiVisualClipUrl){URL.revokeObjectURL(aiVisualClipUrl);aiVisualClipUrl=null}
 aiVisualClipElement=null;if(input)input.value="";if(preview)preview.hidden=true;
 if($("useAiVisualClip"))$("useAiVisualClip").checked=false;
 if($("aiVisualStatus"))$("aiVisualStatus").textContent="AI clip cleared. Export will use the free local 3D science engine.";
});
window.addEventListener("pagehide",()=>{try{aiVisualClipElement?.pause()}catch(_){}if(aiVisualClipUrl)URL.revokeObjectURL(aiVisualClipUrl)});

/* Record the real 3D avatar canvas together with the lesson narration. */
async function exportReal3DTeacher(){
 const button=$("export3DVideo"),status3D=$("export3DStatus"),progress=$("export3DProgress");
 try{await initLesson3D()}catch(e){status3D.textContent="3D science model unavailable: "+e.message;return}
 const file=$("voiceTrack").files?.[0];
 if(!studioAvatar||!studioAvatarReady){status3D.textContent="3D teacher is not ready yet.";return}
 if(!file){status3D.textContent="Upload the complete narration audio first.";return}
 const avatarCanvas=$("studioAvatar").querySelector("canvas");
 if(!avatarCanvas){status3D.textContent="3D render canvas was not found. Refresh and try again.";return}
 if(!studioPreflight.full3DExport){status3D.textContent="This browser/device is missing a 3D export requirement. Check Device readiness above.";return}
 button.disabled=true;progress.style.width="0%";
 const quality=$("reelQuality")?.value==="720"?{label:"720 × 1280",width:720,height:1280,fps:24,videoBitsPerSecond:1800000}:{label:"1080 × 1920",width:1080,height:1920,fps:30,videoBitsPerSecond:3500000};
 const qualitySelect=$("reelQuality");if(qualitySelect)qualitySelect.disabled=true;
 const cancelButton=$("cancel3DExport");if(cancelButton){cancelButton.hidden=false;cancelButton.disabled=true;}
 let audioContext=null,source=null,recorder=null,raf=0,recordStream=null,recorderDone=null,playbackTimeout=null,cancelRequested=false,cancelReject=null;
 const cancelPromise=new Promise((_,reject)=>{cancelReject=reject});
 cancel3DExport=()=>{if(cancelRequested)return;cancelRequested=true;if(cancelButton)cancelButton.disabled=true;status3D.textContent="Cancelling export…";try{cancelReject?.(new Error("Export cancelled by user."))}catch(_){}try{source?.stop()}catch(_){}try{if(recorder&&recorder.state!=="inactive")recorder.stop()}catch(_){}};
 try{
  status3D.textContent="Preparing narration and 3D recording…";
  audioContext=new(window.AudioContext||window.webkitAudioContext)();
  await audioContext.resume();
  const bytes=await file.arrayBuffer();
  const audioBuffer=await audioContext.decodeAudioData(bytes.slice(0));
  const sceneImages=await Promise.all(scenes.map(s=>loadSceneImage(s.image)));
  const sourceStream=audioContext.createMediaStreamDestination();
  source=audioContext.createBufferSource();source.buffer=audioBuffer;source.connect(sourceStream);
  // Vertical 9:16 output for Reels and Shorts.
  const out=document.createElement("canvas");out.width=quality.width;out.height=quality.height;
  const ctx=out.getContext("2d");
  const videoStream=out.captureStream(quality.fps);recordStream=videoStream;
  sourceStream.stream.getAudioTracks().forEach(t=>videoStream.addTrack(t));
  const mime=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime)throw new Error("This browser does not support a compatible video recording format.");
  const chunks=[];
  recorder=new MediaRecorder(videoStream,{mimeType:mime,videoBitsPerSecond:quality.videoBitsPerSecond,audioBitsPerSecond:128000});
  recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
  const finished=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=()=>reject(new Error("Recording failed."))});recorderDone=finished;finished.catch(()=>{});
  const title=$("videoTitle").value||window.currentLesson?.lesson?.title||"Zeeroz Academy Lesson";
  const scenePositionAt=(seconds)=>{
   const timeline=window.zeerozAudioTimeline||[];
   const active=timeline.find(t=>seconds>=t.start&&seconds<t.end);
   if(active)return {scene:scenes[active.index],index:active.index,progress:Math.max(0,Math.min(1,(seconds-active.start)/Math.max(.01,active.duration)))};
   const previous=[...timeline].reverse().find(t=>seconds>=t.end);
   if(previous)return {scene:scenes[previous.index],index:previous.index,progress:1};
   if(timeline.length&&seconds<timeline[0].start)return {scene:scenes[0],index:0,progress:0};
   let remaining=Math.max(0,seconds),idx=0;
   for(let i=0;i<scenes.length;i++){const d=Math.max(1.5,audioBuffer.duration*Math.max(1,scenes[i].narration.length)/scenes.reduce((n,x)=>n+Math.max(1,x.narration.length),0));if(remaining<d)return {scene:scenes[i],index:i,progress:remaining/d};remaining-=d;idx=i}
   return {scene:scenes[idx]||{title,narration:"Welcome to Zeeroz Academy"},index:idx,progress:1};
  };
  const draw=()=>{
   const position=scenePositionAt(audioContext.currentTime-startedAt),sc=position.scene;
   const sceneKey=sc.title+"|"+sc.narration;if(lesson3D&&sceneKey!==lastExport3DScene){lesson3D.setScene(sc);lastExport3DScene=sceneKey}
   lesson3D?.setProgress?.(position.progress);
   lesson3D?.renderNow?.();
   const w=1080,h=1920,rtl=($("language")?.value||"en")==="ur";ctx.setTransform(out.width/w,0,0,out.height/h,0,0);
   const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#0b1530");bg.addColorStop(.48,"#172d59");bg.addColorStop(1,"#081226");
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   ctx.fillStyle="rgba(255,255,255,.045)";ctx.beginPath();ctx.roundRect(34,34,1012,1852,42);ctx.fill();
   ctx.fillStyle="#f2ce60";ctx.font="800 28px system-ui";ctx.textAlign="center";ctx.fillText("ZEEROZ ACADEMY",540,94);
   ctx.fillStyle="#d9e5ff";ctx.font="600 17px system-ui";ctx.fillText("LEARN  •  PRACTICE  •  EXCEL",540,128);
   ctx.fillStyle="rgba(255,255,255,.075)";ctx.beginPath();ctx.roundRect(78,166,924,490,32);ctx.fill();
   try{const ratio=avatarCanvas.width/Math.max(1,avatarCanvas.height);let dw=820,dh=420;if(dw/dh>ratio)dw=dh*ratio;else dh=dw/ratio;ctx.save();ctx.beginPath();ctx.roundRect(130,184,820,420,24);ctx.clip();ctx.drawImage(avatarCanvas,130+(820-dw)/2,184+(420-dh)/2,dw,dh);ctx.restore()}catch(e){}
   ctx.fillStyle="#ffffff";ctx.textAlign="center";ctx.font="800 24px system-ui";ctx.fillText("YOUR ZEEROZ AI TEACHER",540,630);
   ctx.fillStyle="#f2ce60";ctx.font="800 19px system-ui";ctx.fillText("TODAY'S LESSON",540,720);
   ctx.fillStyle="#ffffff";ctx.font="800 40px system-ui";
   const wrap=(txt,x,y,max,lineH,maxLines,align="left")=>{const words=String(txt||"").split(/\s+/);let line="",count=0;ctx.textAlign=align;for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>max&&line){ctx.fillText(line,x,y+count*lineH);line=word;if(++count>=maxLines)return}else line=test}if(line&&count<maxLines)ctx.fillText(line,x,y+count*lineH)};
   wrap(sc.title,540,778,900,50,2,"center");
   ctx.fillStyle="rgba(255,255,255,.075)";ctx.beginPath();ctx.roundRect(78,875,924,620,32);ctx.fill();
   const subject3D=lesson3D?.renderer?.domElement,sceneImage=sceneImages[position.index];
   ctx.save();ctx.beginPath();ctx.roundRect(96,893,888,584,24);ctx.clip();
   if($("useAiVisualClip")?.checked&&aiVisualClipElement&&aiVisualClipElement.readyState>=2){try{ctx.drawImage(aiVisualClipElement,96,893,888,584)}catch(e){}}else if(subject3D&&subject3D.width&&subject3D.height){const sw=subject3D.width,sh=subject3D.height,scale=Math.max(888/sw,584/sh),dw=sw*scale,dh=sh*scale;ctx.drawImage(subject3D,96+(888-dw)/2,893+(584-dh)/2,dw,dh)}
   else if(sceneImage){const scale=Math.min(850/sceneImage.width,540/sceneImage.height);ctx.drawImage(sceneImage,540-sceneImage.width*scale/2,1185-sceneImage.height*scale/2,sceneImage.width*scale,sceneImage.height*scale)}
   else{const gradient=ctx.createRadialGradient(540,1170,30,540,1170,440);gradient.addColorStop(0,"#315a96");gradient.addColorStop(1,"#101d3a");ctx.fillStyle=gradient;ctx.fillRect(96,893,888,584);ctx.fillStyle="#dbe7ff";ctx.font="700 28px system-ui";ctx.textAlign="center";ctx.fillText("3D SCIENCE DEMONSTRATION",540,1180)}
   ctx.restore();
   ctx.fillStyle="rgba(255,255,255,.09)";ctx.beginPath();ctx.roundRect(78,1530,924,260,30);ctx.fill();
   ctx.fillStyle="#f2ce60";ctx.font="800 18px system-ui";ctx.textAlign=rtl?"right":"left";ctx.fillText("TEACHER EXPLAINS",rtl?960:120,1580);
   ctx.fillStyle="#ffffff";ctx.font="500 28px system-ui";ctx.direction=rtl?"rtl":"ltr";wrap(sc.narration,rtl?960:120,1635,840,43,4,rtl?"right":"left");
   ctx.direction="ltr";ctx.textAlign="left";
   ctx.fillStyle="rgba(255,255,255,.18)";ctx.fillRect(120,1820,840,8);ctx.fillStyle="#20c997";ctx.fillRect(120,1820,840*Math.min(1,(audioContext.currentTime-startedAt)/audioBuffer.duration),8);
   ctx.fillStyle="#d6e1f5";ctx.font="600 18px system-ui";ctx.textAlign="center";ctx.fillText("SCENE "+(position.index+1)+" / "+Math.max(1,scenes.length),540,1858);
   ctx.fillStyle="#f2ce60";ctx.font="700 18px system-ui";ctx.fillText("ZEEROZACADEMY.COM  •  EDUCATION FOR EVERYONE",540,1900);
   ctx.textAlign="left";ctx.direction="ltr";progress.style.width=Math.min(100,(audioContext.currentTime-startedAt)/audioBuffer.duration*100)+"%";raf=requestAnimationFrame(draw);
  };
  recorder.start(500);
  lastExport3DScene="";lesson3D?.reset?.();
  status3D.textContent="Starting synchronized 3D teacher, animated science scene and audio recording at "+quality.label+" / "+quality.fps+" fps…";
  await studioAvatar.attachStream(sourceStream.stream);
  if($("useAiVisualClip")?.checked){if(!aiVisualClipElement||aiVisualClipElement.readyState<2)throw new Error("AI visual clip is not ready. Wait for its preview to load or uncheck Use AI clip.");aiVisualClipElement.currentTime=0;await aiVisualClipElement.play();}
  const startedAt=audioContext.currentTime;
  source.onended=()=>{if(recorder&&recorder.state!=="inactive")recorder.stop()};
  const playbackPromise=new Promise((resolve,reject)=>{playbackTimeout=setTimeout(()=>reject(new Error("Recording timed out before the narration finished.")),Math.max(30000,audioBuffer.duration*1000+15000));source.addEventListener("ended",()=>{clearTimeout(playbackTimeout);playbackTimeout=null;resolve()},{once:true})});
  if(cancelButton)cancelButton.disabled=false;
  source.start();
  draw();
  await Promise.race([playbackPromise,cancelPromise]);
  if(cancelRequested)throw new Error("Export cancelled by user.");
  if(recorder.state!=="inactive")recorder.stop();
  await finished;
  cancelAnimationFrame(raf);raf=0;
  const blob=new Blob(chunks,{type:mime});
  if(!blob.size)throw new Error("The recorded video is empty.");
  const actualMime=blob.type||mime,extension=actualMime.includes("mp4")?"mp4":"webm";
  latestExportedVideo={blob,title,mimeType:actualMime,extension,createdAt:Date.now(),resolution:quality.label,frameRate:quality.fps};
  const academyMetadata=getAcademyVideoMetadata(),academyFileName=(title.replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"zeeroz-3d-lesson")+"-"+Date.now()+"."+extension;let academySaved=false;try{academySaved=await saveAcademyLessonVideo(blob,academyFileName);if(academySaved)downloadAcademyVideoSidecar(academyMetadata,academyFileName,actualMime)}catch(saveError){console.warn("Academy local video library save failed:",saveError)}
  const socialButton=$("saveToSocialQueue");if(socialButton)socialButton.disabled=false;
  const socialStatus=$("socialQueueStatus");if(socialStatus)socialStatus.textContent="Video ready ("+(blob.size/1048576).toFixed(1)+" MB). Ab ise Social Queue mein save kar sakte hain.";
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=(title.replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"zeeroz-3d-lesson")+"-reel."+extension;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  progress.style.width="100%";
  status3D.textContent="Vertical 9:16 Reel exported at "+quality.label+" / "+quality.fps+" fps ("+(blob.size/1048576).toFixed(1)+" MB) as "+extension.toUpperCase()+". "+(academySaved?"Saved in Academy Video Library on this browser. Publish the video and its .video.json sidecar for all students. ":"")+(extension==="mp4"?"MP4 is ready for Facebook Reels.":"This browser does not expose native MP4 recording; WebM was created. Facebook compatibility may vary.");
  return true;
 }catch(e){
  status3D.textContent=cancelRequested?"Export cancelled. No partial video was downloaded.":"3D export could not finish: "+e.message;
  if(recorder&&recorder.state!=="inactive")try{recorder.stop()}catch(_){}
  if(recorderDone)await recorderDone.catch(()=>{});
  return false;
 }finally{
  if(playbackTimeout)clearTimeout(playbackTimeout);
  cancel3DExport=null;
  if(cancelButton){cancelButton.hidden=true;cancelButton.disabled=true;}
  if(raf)cancelAnimationFrame(raf);
  try{source?.stop()}catch(e){}
  try{if(aiVisualClipElement){aiVisualClipElement.pause();aiVisualClipElement.currentTime=0}}catch(e){}
  recordStream?.getTracks().forEach(t=>t.stop());
  if(audioContext)await audioContext.close().catch(()=>{});
  if(qualitySelect)qualitySelect.disabled=false;
  button.disabled=!studioPreflight.full3DExport||!studioAvatarReady||!$("voiceTrack").files?.[0];
 }
}

$("export3DVideo")?.addEventListener("click",exportReal3DTeacher);
$("cancel3DExport")?.addEventListener("click",()=>cancel3DExport?.());

// One-click lesson production: generate fresh Urdu narration from the current
// storyboard, attach it to the 3D teacher, then export one combined WebM.
async function generateCompleteLessonVideo(){
 const button=$("generateCompleteVideo");
 if(!window.currentLesson?.lesson){status("Pehle Academy se course, chapter aur lesson select karein.");return}
 if($("language").value==="sd"){$("ttsStatus").textContent="Sindhi neural voice abhi verified nahi. Urdu ya English explanation select karein.";return}
 button.disabled=true;
 try{
  if(!scenes.length){status("Lesson scenes automatically prepare ho rahe hain…");if(!buildSelectedLessonScenes())throw new Error("Selected lesson mein usable content nahi mila.");}
  $("previewCard").hidden=false;
  status("Complete lesson production started. Voice, 3D visuals aur video ek workflow mein tayyar honge.");
  const avatarDeadline=Date.now()+45000;
  while(!studioAvatarReady&&Date.now()<avatarDeadline){avatarStatus("3D teacher initialize ho raha hai…");await new Promise(resolve=>setTimeout(resolve,250));}
  if(!studioAvatarReady||!studioAvatar)throw new Error("3D teacher 45 seconds mein ready nahi hua. Page refresh karke dobara try karein.");
  await initLesson3D();
  const previousGeneratedUrl=ttsAudioUrl;
  $("voiceTrack").value="";$("voiceTrack").dispatchEvent(new Event("change",{bubbles:true}));$("ttsAudio")?.pause();
  $("ttsStatus").textContent="Complete video: selected language aur voice mein narration ban rahi hai…";
  await generateLessonAudio();
  const generated=$("voiceTrack").files?.[0];
  if(!generated||!ttsAudioUrl||ttsAudioUrl===previousGeneratedUrl)throw new Error("Narration WAV tayyar nahi hui; Voice status check karein.");
  $("ttsAudio")?.pause();
  status("Voice ready. Ab 3D teacher, animated lesson visuals aur narration sync ho rahe hain…");
  const exported=await exportReal3DTeacher();
  if(!exported)throw new Error("Video export failed. Detailed status neeche dekhein.");
  status("Complete lesson video successfully export ho gayi.");
 }catch(e){status("Complete video could not be generated: "+(e?.message||String(e)))}
 finally{button.disabled=!studioPreflight.full3DExport}
}
$("generateCompleteVideo")?.addEventListener("click",generateCompleteLessonVideo);

$("voiceTrack")?.addEventListener("change",()=>{const b=$("export3DVideo");if(b)b.disabled=!studioPreflight.full3DExport||!studioAvatarReady||!$("voiceTrack").files?.[0];runStudioPreflight()});
$("checkStudioReadiness")?.addEventListener("click",runStudioPreflight);

$("saveToSocialQueue")?.addEventListener("click",async()=>{
 const button=$("saveToSocialQueue"),note=$("socialQueueStatus");
 if(!latestExportedVideo?.blob){note.textContent="Pehle Generate Complete Lesson Video chalayein.";return}
 const platforms=[...document.querySelectorAll('input[name="socialPlatform"]:checked')].map(x=>x.value);
 if(!platforms.length){note.textContent="Kam az kam ek platform select karein.";return}
 const user=window.ZeerozFirebase?.auth?.currentUser;
 if(!user||!allowed){note.textContent="Admin sign-in required.";return}
 button.disabled=true;
 let localKey="";
 try{
  localKey="studio-"+crypto.randomUUID();
  const safeTitle=(latestExportedVideo.title||"zeeroz-lesson").replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"zeeroz-lesson";
  const fileName=safeTitle+"-reel."+(latestExportedVideo.extension||((latestExportedVideo.mimeType||"").includes("mp4")?"mp4":"webm"));
  const storageEstimate=await getLocalStorageEstimate();
  const videoBytes=latestExportedVideo.blob.size;
  const requiredBytes=videoBytes+Math.max(4*1024*1024,Math.ceil(videoBytes*.05));
  if(storageEstimate&&storageEstimate.availableBytes<requiredBytes){
   const proceed=window.confirm("Browser estimate: "+formatAudioFileSize(storageEstimate.availableBytes)+" available; this video is "+formatAudioFileSize(videoBytes)+". The estimate is approximate and does not reserve space. Continue? Existing local videos will not be deleted.");
   if(!proceed){note.textContent="Save cancelled. Existing local videos were not changed.";button.disabled=false;return;}
  }
  await storeSocialVideo(localKey,latestExportedVideo.blob,fileName);
  const publishMode=$("socialPublishMode").value;
  const lesson=window.currentLesson?.lesson;
  const description=[
   "Lesson: "+(lesson?.title||latestExportedVideo.title||"Zeeroz Academy"),
   "Course: "+(courseData?.title||"Zeeroz Academy"),
   window.currentLesson?.chapter?"Chapter: "+window.currentLesson.chapter:"",
   "",
   ...scenes.slice(0,8).map(s=>s.title+". "+s.narration)
  ].filter(Boolean).join("\n").slice(0,5000);
  const ref=await addDoc(collection(window.ZeerozFirebase.db,"socialPosts"),{
   title:latestExportedVideo.title||"Zeeroz Academy Lesson",
   videoUrl:"",
   localVideoKey:localKey,
   localVideoName:fileName,
   videoStorage:"indexeddb",
   mimeType:latestExportedVideo.mimeType,
   sizeBytes:latestExportedVideo.blob.size,
   websiteUrl:"https://gahejodev.github.io/zeeroz-academy/",
   description,
   language:$("language").value||"en",
   platforms,
   publishMode,
   scheduleAt:null,
   status:publishMode==="approval"?"draft":"awaiting_platform_setup",
   platformResults:{},
   createdAt:serverTimestamp(),
   updatedAt:serverTimestamp(),
   createdBy:user.uid
  });
  note.textContent="Video Social Queue mein save ho gayi. Record: "+ref.id+". Ab queue khol kar preview aur review karein.";
 }catch(e){
  if(localKey){try{await removeStoredSocialVideo(localKey)}catch(_){}}
  note.textContent="Queue save nahi ho saki: "+(e?.message||String(e));
  button.disabled=false;
 }
});

runStudioPreflight();
window.addEventListener("beforeunload",()=>{if(studioAudioUrl)URL.revokeObjectURL(studioAudioUrl);try{studioAvatar?.dispose()}catch(e){}});
