(() => {
"use strict";
const $=s=>document.querySelector(s),safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=new Date();today.setHours(0,0,0,0);
let jobs=[];
function validOfficialUrl(value){try{const u=new URL(value);return u.protocol==="https:"}catch(_){return false}}
function validClosingDate(value){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(value||"")))return false;const d=new Date(value+"T23:59:59");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value&&d>=today}
function card(job,archived=false){
 const tags=[job.category,job.province,job.employer].filter(Boolean).map(x=>'<span class="job-tag">'+safe(x)+'</span>').join("");
 const deadline=job.closingDate?"Closing date: "+safe(job.closingDate):"Closing date: Not specified";
 const extra=[Number.isFinite(Number(job.posts))&&Number(job.posts)>0?Number(job.posts)+" posts":null,job.publicationDate?"Published: "+safe(job.publicationDate):null].filter(Boolean).map(x=>"<span class=\"job-tag\">"+safe(x)+"</span>").join("");
 const ad=validOfficialUrl(job.advertisementUrl)?'<a class="secondary" href="'+safe(job.advertisementUrl)+'" target="_blank" rel="noopener noreferrer">Original advertisement ↗</a>':"";
 const apply=validOfficialUrl(job.applyUrl)?'<a href="'+safe(job.applyUrl)+'" target="_blank" rel="noopener noreferrer">Official apply link ↗</a>':"";
 return '<article class="job-card"><div class="job-meta">'+tags+extra+(job.verified?'<span class="job-tag">Verified from official source</span>':'')+'</div><h3>'+safe(job.title)+'</h3><p><strong>'+safe(job.employer||"Employer not specified")+'</strong> · '+safe(job.location||"Location not specified")+'</p><p>'+safe(job.eligibility||"Eligibility: Not specified")+'</p><p>'+deadline+(archived?" · Archived":"")+'</p><p>Source: '+safe(job.sourceName||"Official source")+' · Checked: '+safe(job.verifiedAt||"Not recorded")+'</p><div class="job-actions">'+ad+apply+'</div></article>';
}
function render(){
 const q=($("#jobSearch").value||"").trim().toLowerCase(),cat=$("#jobCategory").value,prov=$("#jobProvince").value;
 const active=jobs.filter(j=>j.status==="active"&&j.verified===true&&validOfficialUrl(j.advertisementUrl)&&validOfficialUrl(j.applyUrl)&&validClosingDate(j.closingDate)&&(!cat||j.category===cat)&&(!prov||j.province===prov)&&(!q||[j.title,j.employer,j.location,j.category,j.eligibility].join(" ").toLowerCase().includes(q)));
 const archived=jobs.filter(j=>["archived","cancelled","expired"].includes(j.status)||(j.status==="active"&&j.closingDate&&new Date(j.closingDate+"T23:59:59")<today));
 $("#jobCount").textContent=active.length+" verified active "+(active.length===1?"vacancy":"vacancies");
 $("#activeJobs").innerHTML=active.length?active.map(j=>card(j)).join(""):'<div class="jobs-empty"><strong>Abhi koi verified active vacancy listed nahi hai.</strong><br>Hum official sources monitor kar rahe hain. Nayi vacancy sirf original official advertisement aur apply link verify hone ke baad yahan publish hogi. Aap official portals ke links neeche dekh sakte hain.</div>';
 $("#archivedJobs").innerHTML=archived.length?archived.map(j=>card(j,true)).join(""):'<p class="jobs-empty">No archived advertisements yet.</p>';
}
async function init(){
 try{
  const [jr,sr]=await Promise.all([fetch("./jobs-data.json?"+Date.now(),{cache:"no-store"}),fetch("./jobs-source-status.json?"+Date.now(),{cache:"no-store"})]);
  if(!jr.ok)throw Error("Jobs catalogue unavailable");const data=await jr.json();jobs=Array.isArray(data.jobs)?data.jobs:[];jobs.sort((a,b)=>String(b.publicationDate||b.verifiedAt||"").localeCompare(String(a.publicationDate||a.verifiedAt||"")));
  if(sr.ok){const status=await sr.json();const rows=Array.isArray(status.sources)?status.sources:[];$("#sourceStatus").innerHTML=rows.map(s=>'<span class="source-pill">'+safe(s.name)+'<small>'+safe(s.status||"Not checked")+'</small></span>').join("")||"Source status will appear after the first monitor run.";$("#jobsUpdated").textContent="Last monitoring run: "+(status.generatedAt||"Not yet run")+" · "+(status.successfulChecks||0)+" of "+rows.length+" sources checked successfully."}
  render();
 }catch(error){$("#activeJobs").innerHTML='<div class="jobs-empty">Jobs catalogue is temporarily unavailable. Please try again later.</div>';$("#jobCount").textContent="Temporarily unavailable";$("#sourceStatus").textContent="Source status unavailable."}
}
["jobSearch","jobCategory","jobProvince"].forEach(id=>$("#"+id).addEventListener(id==="jobSearch"?"input":"change",render));
init();
})();