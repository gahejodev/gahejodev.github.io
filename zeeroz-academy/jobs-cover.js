(() => {
"use strict";
const $=id=>document.getElementById(id);
const windowEl=$("jobsDrawerWindow"),dotsEl=$("jobsDrawerDots"),countEl=$("jobsDrawerCount");
if(!windowEl||!dotsEl||!countEl)return;
let jobs=[],index=0,timer=null;
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const validUrl=v=>{try{return new URL(v).protocol==="https:"}catch(_){return false}};
function active(j){const today=new Date();today.setHours(0,0,0,0);const deadline=String(j.closingDate||"");const parsed=new Date(deadline+"T23:59:59");return j.status==="active"&&j.verified===true&&/^\d{4}-\d{2}-\d{2}$/.test(deadline)&&Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===deadline&&parsed>=today&&validUrl(j.advertisementUrl)&&validUrl(j.applyUrl)}
function render(){
 if(!jobs.length){
  countEl.textContent="No verified active vacancies";
  windowEl.innerHTML='<article class="jobs-drawer-card jobs-drawer-empty"><span class="jobs-drawer-label">ZEEROZ JOBS · OFFICIAL SOURCES</span><h2>No verified vacancies to feature right now.</h2><p>We only show jobs after checking the original advertisement and official application route. Visit the jobs page for monitored sources and the latest verified updates.</p><div class="jobs-drawer-actions"><a href="./jobs.html">Open Available Jobs →</a></div></article>';
  dotsEl.replaceChildren();return;
 }
 if(index>=jobs.length)index=0;
 const j=jobs[index],details=[j.location||j.province,j.category,Number(j.posts)>0?j.posts+" posts":null,j.closingDate?"Closes "+j.closingDate:"Deadline not specified"].filter(Boolean);
 const ad=validUrl(j.advertisementUrl)?'<a class="secondary" href="'+esc(j.advertisementUrl)+'" target="_blank" rel="noopener noreferrer">Original ad ↗</a>':"";
 const apply=validUrl(j.applyUrl)?'<a href="'+esc(j.applyUrl)+'" target="_blank" rel="noopener noreferrer">Apply officially →</a>':"";
 windowEl.innerHTML='<article class="jobs-drawer-card"><span class="jobs-drawer-label">VERIFIED JOB POSTER · '+esc(j.province||"PAKISTAN")+'</span><div><h2>'+esc(j.title||"Available opportunity")+'</h2><p class="jobs-drawer-employer">'+esc(j.employer||"Official employer")+'</p><div class="jobs-drawer-details">'+details.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div></div><div class="jobs-drawer-actions">'+ad+apply+'<a class="secondary" href="./jobs.html">All jobs</a></div></article>';
 countEl.textContent=(index+1)+" / "+jobs.length+" verified";
 dotsEl.innerHTML=jobs.map((_,i)=>'<button type="button" aria-label="Show job poster '+(i+1)+'" aria-current="'+(i===index?'true':'false')+'" data-index="'+i+'"></button>').join("");
}
function stop(){if(timer){clearInterval(timer);timer=null}}
function start(){stop();if(!reduced&&jobs.length>1)timer=setInterval(()=>{index=(index+1)%jobs.length;render()},6500)}
function move(step){if(!jobs.length)return;index=(index+step+jobs.length)%jobs.length;render();start()}
$("jobsDrawerPrev")?.addEventListener("click",()=>move(-1));
$("jobsDrawerNext")?.addEventListener("click",()=>move(1));
dotsEl.addEventListener("click",e=>{const b=e.target.closest("button[data-index]");if(!b)return;index=Number(b.dataset.index)||0;render();start()});
const drawer=windowEl.closest(".jobs-drawer");
drawer?.addEventListener("mouseenter",stop);drawer?.addEventListener("mouseleave",start);
drawer?.addEventListener("focusin",stop);drawer?.addEventListener("focusout",e=>{if(!drawer.contains(e.relatedTarget))start()});
document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
fetch("./jobs-data.json?"+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("jobs data unavailable");return r.json()}).then(data=>{jobs=(Array.isArray(data.jobs)?data.jobs:[]).filter(active);render();start()}).catch(()=>{jobs=[];render()});
})();