"use strict";
document.getElementById("year").textContent=new Date().getFullYear();
const toggle=document.querySelector(".menu-toggle");
const nav=document.getElementById("nav-links");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"✕":"☰"});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰"}));
const search=document.getElementById("project-search");
const cards=[...document.querySelectorAll(".project-card")];
const filters=[...document.querySelectorAll(".filter-btn")];
const noResults=document.getElementById("no-results");
let activeFilter="all";
function applyProjectFilters(){
 const term=(search.value||"").trim().toLowerCase();
 let shown=0;
 cards.forEach(card=>{
  const categoryMatch=activeFilter==="all"||card.dataset.category===activeFilter;
  const haystack=(card.dataset.search+" "+card.textContent).toLowerCase();
  const searchMatch=!term||haystack.includes(term);
  const visible=categoryMatch&&searchMatch;
  card.hidden=!visible;
  if(visible)shown++;
 });
 noResults.hidden=shown!==0;
}
filters.forEach(button=>button.addEventListener("click",()=>{
 activeFilter=button.dataset.filter;
 filters.forEach(item=>{const selected=item===button;item.classList.toggle("active",selected);item.setAttribute("aria-pressed",String(selected))});
 applyProjectFilters();
}));
search.addEventListener("input",applyProjectFilters);
