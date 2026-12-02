const SVG_NS="http://www.w3.org/2000/svg";
const copy={
 en:{title:"Try the projectile model",intro:"Adjust launch speed and angle. The path and calculated values update together.",speed:"Launch speed",angle:"Launch angle",flight:"Flight time",height:"Maximum height",range:"Horizontal range",reset:"Reset model",assumptions:"Model assumptions: launch and landing are at the same height, air resistance is ignored, and gravitational acceleration is constant at 9.81 m/s².",launch:"Launch",land:"Land",heightAxis:"Height",rangeAxis:"Range",description:"Ideal projectile trajectory."},
 ur:{title:"پروجیکٹائل ماڈل آزمائیں",intro:"رفتار اور زاویہ تبدیل کریں؛ راستہ اور حساب شدہ نتائج ساتھ ساتھ بدلیں گے۔",speed:"ابتدائی رفتار",angle:"زاویۂ پرواز",flight:"کل وقت",height:"زیادہ سے زیادہ بلندی",range:"افقی فاصلہ",reset:"ماڈل ری سیٹ کریں",assumptions:"ماڈل کے مفروضے: لانچ اور لینڈنگ کی بلندی یکساں ہے، ہوا کی مزاحمت نظر انداز ہے اور g = 9.81 m/s² مستقل ہے۔",launch:"آغاز",land:"اختتام",heightAxis:"بلندی",rangeAxis:"افقی فاصلہ",description:"مثالی پروجیکٹائل کا راستہ۔"},
 sd:{title:"پروجیکٽائل ماڊل آزمائيو",intro:"رفتار ۽ زاويه بدلايو؛ رستو ۽ حساب ٿيل نتيجا گڏ تبديل ٿيندا۔",speed:"شروعاتي رفتار",angle:"پرواز جو زاويه",flight:"ڪل وقت",height:"وڌ ۾ وڌ اوچائي",range:"افقي فاصلو",reset:"ماڊل ٻيهر سيٽ ڪريو",assumptions:"ماڊل جا مفروضا: شروع ۽ لهڻ جي اوچائي ساڳي آهي، هوا جي مزاحمت نظرانداز آهي ۽ g = 9.81 m/s² مستقل آهي۔",launch:"شروعات",land:"لهڻ",heightAxis:"اوچائي",rangeAxis:"افقي فاصلو",description:"مثالي پروجيڪٽائل جو رستو۔"}
};
function makeNode(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function makeSvg(tag,attrs={}){const el=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;}
export function mountProjectileModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="projectile"]'))return null;
 const t=copy[language]||copy.en;
 const panel=makeNode("section","lesson-visualization projectile-visualization");
 panel.dataset.visualization="projectile";panel.setAttribute("role","region");
 const heading=makeNode("h4","projectile-heading",t.title);heading.id="projectileLessonHeading";
 panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","projectile-intro",t.intro));
 const plot=makeSvg("svg",{viewBox:"0 0 360 205",class:"projectile-plot",role:"img","aria-labelledby":"projectileLessonSvgTitle projectileLessonSvgDesc"});
 const title=makeSvg("title",{id:"projectileLessonSvgTitle"});title.textContent=t.title;
 const desc=makeSvg("desc",{id:"projectileLessonSvgDesc"});desc.textContent=t.description;
 plot.append(title,desc,makeSvg("path",{d:"M30 12V176H342",fill:"none",stroke:"#8292ad","stroke-width":"1.5"}));
 plot.append(makeSvg("path",{d:"M30 45H342M30 88H342M30 132H342",fill:"none",stroke:"#dce5f3","stroke-width":"1","stroke-dasharray":"3 5"}));
 const path=makeSvg("path",{d:"M30 176 Q180 10 330 176",fill:"none",stroke:"#0757e8","stroke-width":"3.5","stroke-linecap":"round"});
 const apex=makeSvg("circle",{cx:180,cy:65,r:5,fill:"#e6a700",stroke:"#fff","stroke-width":"2"});
 const axisLabel=(x,y,value,anchor)=>{const e=makeSvg("text",{x,y,fill:"#526078","font-size":"10","text-anchor":anchor||"start"});e.textContent=value;return e;};
 plot.append(path,apex,makeSvg("circle",{cx:30,cy:176,r:5,fill:"#0c806e"}),makeSvg("circle",{cx:330,cy:176,r:5,fill:"#0c806e"}),axisLabel(34,192,t.launch),axisLabel(304,192,t.land),axisLabel(35,22,t.heightAxis),axisLabel(342,190,t.rangeAxis,"end"));
 panel.append(plot);
 const controls=makeNode("div","projectile-controls");
 const makeControl=(key,min,max,value,step,unit)=>{
  const wrap=makeNode("div","projectile-control"),id="projectileLesson"+key;
  const lab=makeNode("label","",t[key.toLowerCase()]);lab.htmlFor=id;
  const output=makeNode("output","",value+unit);output.htmlFor=id;lab.append(output);
  const input=makeNode("input","");input.id=id;input.type="range";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);
  wrap.append(lab,input);controls.append(wrap);return {input,output};
 };
 const speed=makeControl("Speed",5,40,20,1," m/s"),angle=makeControl("Angle",15,75,45,1,"°");
 panel.append(controls);
 const readouts=makeNode("div","projectile-readouts");readouts.setAttribute("aria-live","polite");readouts.setAttribute("aria-atomic","true");
 const flight=makeNode("article","projectile-readout"),height=makeNode("article","projectile-readout"),range=makeNode("article","projectile-readout");
 flight.append(makeNode("small","",t.flight),makeNode("strong","","2.88 s"));
 height.append(makeNode("small","",t.height),makeNode("strong","","10.19 m"));
 range.append(makeNode("small","",t.range),makeNode("strong","","40.77 m"));
 readouts.append(flight,height,range);panel.append(readouts);
 panel.append(makeNode("p","projectile-formula","T = 2u sin θ / g   ·   H = u² sin² θ / (2g)   ·   R = u² sin 2θ / g"));
 panel.append(makeNode("p","projectile-assumptions",t.assumptions));
 const actions=makeNode("div","projectile-actions"),reset=makeNode("button","light",t.reset);reset.type="button";actions.append(reset);panel.append(actions);
 const update=()=>{
  const u=Number(speed.input.value),degrees=Number(angle.input.value),theta=degrees*Math.PI/180,g=9.81;
  const time=2*u*Math.sin(theta)/g,maxHeight=u*u*Math.sin(theta)*Math.sin(theta)/(2*g),horizontalRange=u*u*Math.sin(2*theta)/g;
  let d="";
  for(let i=0;i<=48;i++){const q=i/48,ti=time*q,xm=u*Math.cos(theta)*ti,ym=u*Math.sin(theta)*ti-.5*g*ti*ti,x=30+(xm/170)*300,y=176-(ym/80)*148;d+=(i?" L":"M")+x.toFixed(2)+" "+y.toFixed(2);}
  path.setAttribute("d",d);apex.setAttribute("cx",String(30+(horizontalRange/2/170)*300));apex.setAttribute("cy",String(176-(maxHeight/80)*148));
  speed.output.textContent=u+" m/s";angle.output.textContent=degrees+"°";
  flight.querySelector("strong").textContent=time.toFixed(2)+" s";height.querySelector("strong").textContent=maxHeight.toFixed(2)+" m";range.querySelector("strong").textContent=horizontalRange.toFixed(2)+" m";
  desc.textContent=t.description+" "+u+" m/s, "+degrees+" degrees. "+time.toFixed(2)+" s flight, "+maxHeight.toFixed(2)+" m maximum height, "+horizontalRange.toFixed(2)+" m range.";
 };
 speed.input.addEventListener("input",update);angle.input.addEventListener("input",update);
 reset.addEventListener("click",()=>{speed.input.value="20";angle.input.value="45";update();});
 update();container.append(panel);return panel;
}


const vseprCopy={en:{title:"Explore molecular geometry",intro:"Choose a molecule to compare electron domains, lone pairs, shape, bond angle and hybridization.",molecule:"Choose a molecule",shape:"Molecular shape",angle:"Approximate bond angle",hybrid:"Hybridization model",domains:"Electron domains",bonding:"Bonding pairs",lone:"Lone pairs",polarity:"Polarity",reset:"Reset selection",assumptions:"Teaching model: labelled 2D projection of a 3D arrangement, not to scale; it does not measure the displayed angle. Values are approximate. Hybridization is a bonding model.",desc:"Schematic geometry for "},ur:{title:"سالماتی جیومیٹری دریافت کریں",intro:"سالمہ منتخب کر کے ڈومین، تنہا جوڑے، شکل، زاویہ اور ہائبرڈائزیشن کا موازنہ کریں۔",molecule:"سالمہ منتخب کریں",shape:"سالماتی شکل",angle:"اندازاً زاویہ",hybrid:"ہائبرڈائزیشن",domains:"الیکٹران ڈومین",bonding:"بند جوڑے",lone:"تنہا جوڑے",polarity:"قطبیت",reset:"انتخاب ری سیٹ کریں",assumptions:"تدریسی ماڈل: خاکہ سہ جہتی ترتیب کا 2D منظر ہے، پیمانے کے مطابق نہیں اور زاویہ اسکرین سے نہیں ناپا جاتا۔ اقدار اندازاً ہیں۔",desc:"سالماتی جیومیٹری: "},sd:{title:"سالماتي جاميٽري ڏسو",intro:"ماليڪيول چونڊيو ۽ ڊومين، اڪيلا جوڙا، شڪل، زاويه ۽ هائبرڊائيزيشن ڀيٽيو.",molecule:"ماليڪيول چونڊيو",shape:"سالماتي شڪل",angle:"لڳ ڀڳ زاويه",hybrid:"هائبرڊائيزيشن",domains:"اليڪٽران ڊومين",bonding:"بند جوڙا",lone:"اڪيلائي وارا جوڙا",polarity:"قطبيت",reset:"چونڊ ري سيٽ ڪريو",assumptions:"تدريسي ماڊل: خاڪو ٽي-dimensional ترتيب جو 2D ڏيک آهي، ماپ مطابق ناهي ۽ زاويه اسڪرين تان نٿو ماپجي. قدر لڳ ڀڳ آهن.",desc:"سالماتي جاميٽري: "}};
const vsepr={CO2:{f:"CO₂",c:"C",t:"O",b:2,l:0,s:{en:"Linear",ur:"خطی",sd:"سڌي ليڪ"},a:"180°",h:"sp",p:{en:"Non-polar; dipoles cancel",ur:"غیر قطبی؛ ڈائی پول ختم",sd:"غير قطبي؛ ڊائپول ختم"},pts:[[58,116],[302,116]],lp:[],n:{en:"Two domains point in opposite directions.",ur:"دو ڈومین مخالف سمتوں میں ہیں۔",sd:"ٻه ڊومين ابتڙ رخن ۾ آهن۔"}},BF3:{f:"BF₃",c:"B",t:"F",b:3,l:0,s:{en:"Trigonal planar",ur:"مثلثی مستوی",sd:"ٽڪنڊي هموار"},a:"120°",h:"sp²",p:{en:"Non-polar; dipoles cancel",ur:"غیر قطبی؛ ڈائی پول ختم",sd:"غير قطبي؛ ڊائپول ختم"},pts:[[180,34],[74,196],[286,196]],lp:[],n:{en:"Three bonding domains lie in one plane.",ur:"تین بند ڈومین ایک مستوی میں ہیں۔",sd:"ٽي بند ڊومين هڪ هموار ۾ آهن۔"}},CH4:{f:"CH₄",c:"C",t:"H",b:4,l:0,s:{en:"Tetrahedral",ur:"چہارسطحی",sd:"ٽيٽراهڊرل"},a:"109.5°",h:"sp³",p:{en:"Non-polar; symmetry cancels dipoles",ur:"غیر قطبی؛ توازن ڈائی پول ختم کرتا ہے",sd:"غير قطبي؛ همواري ڊائپول ختم ڪري ٿي"},pts:[[180,30],[78,165],[282,165],[180,218]],lp:[],n:{en:"Four domains point towards a tetrahedron; this is a 2D projection.",ur:"چار ڈومین چہارسطح کے کونوں کی طرف ہیں؛ یہ 2D منظر ہے۔",sd:"چار ڊومين ٽيٽراهڊرن جي ڪنڊن ڏانهن آهن؛ هي 2D ڏيک آهي۔"}},NH3:{f:"NH₃",c:"N",t:"H",b:3,l:1,s:{en:"Trigonal pyramidal",ur:"مثلثی اہرامی",sd:"ٽڪنڊي هرمي"},a:"≈107°",h:"sp³",p:{en:"Polar",ur:"قطبی",sd:"قطبي"},pts:[[180,43],[84,184],[276,184]],lp:[[180,193]],n:{en:"Three bonds and one lone pair occupy four tetrahedral domains.",ur:"تین بند اور ایک تنہا جوڑا چار ڈومین بناتے ہیں۔",sd:"ٽي بند ۽ هڪ اڪيلو جوڙو چار ڊومين ٺاهين ٿا۔"}},H2O:{f:"H₂O",c:"O",t:"H",b:2,l:2,s:{en:"Bent (V-shaped)",ur:"خمیدہ",sd:"موڙيل"},a:"≈104.5°",h:"sp³",p:{en:"Polar",ur:"قطبی",sd:"قطبي"},pts:[[92,54],[268,54]],lp:[[135,183],[225,183]],n:{en:"Two O–H bonds and two lone pairs give a bent shape.",ur:"دو O–H بند اور دو تنہا جوڑے خمیدہ شکل بناتے ہیں۔",sd:"ٻه O–H بند ۽ ٻه اڪيلا جوڙا موڙيل شڪل ٺاهين ٿا۔"}}};
export function mountVseprModel(container,{language="en"}={}){if(!container||container.querySelector('[data-visualization="vsepr"]'))return null;const lang=["en","ur","sd"].includes(language)?language:"en",t=vseprCopy[lang],panel=makeNode("section","lesson-visualization vsepr-visualization");panel.dataset.visualization="vsepr";panel.setAttribute("role","region");const h=makeNode("h4","vsepr-heading",t.title);h.id="vseprLessonHeading";panel.setAttribute("aria-labelledby",h.id);panel.append(h,makeNode("p","vsepr-intro",t.intro));const wrap=makeNode("div","vsepr-controls"),lab=makeNode("label","",t.molecule);lab.htmlFor="vseprMoleculeSelect";const select=makeNode("select","vsepr-select");select.id="vseprMoleculeSelect";Object.entries(vsepr).forEach(([k,m])=>{const o=makeNode("option","",m.f);o.value=k;select.append(o)});lab.append(select);wrap.append(lab);panel.append(wrap);const svg=makeSvg("svg",{viewBox:"0 0 360 245",class:"vsepr-plot",role:"img","aria-labelledby":"vseprSvgTitle vseprSvgDesc"}),title=makeSvg("title",{id:"vseprSvgTitle"}),desc=makeSvg("desc",{id:"vseprSvgDesc"}),bonds=makeSvg("g"),lone=makeSvg("g"),atoms=makeSvg("g"),labels=makeSvg("g");svg.append(title,desc,bonds,lone,atoms,labels);panel.append(svg);const stats=makeNode("div","vsepr-stats");stats.setAttribute("aria-live","polite");stats.setAttribute("aria-atomic","true");const fields={};for(const k of ["shape","angle","hybrid","domains","bonding","lone","polarity"]){const card=makeNode("article","vsepr-stat");card.append(makeNode("small","",t[k]));fields[k]=makeNode("strong","","");card.append(fields[k]);stats.append(card)}panel.append(stats);const note=makeNode("p","vsepr-note","");panel.append(note,makeNode("p","vsepr-assumptions",t.assumptions));const render=()=>{const m=vsepr[select.value];bonds.replaceChildren();lone.replaceChildren();atoms.replaceChildren();labels.replaceChildren();title.textContent=t.title+" · "+m.f;desc.textContent=t.desc+m.f+". "+m.s[lang]+". "+m.a+". "+m.n[lang];m.pts.forEach(p=>{bonds.append(makeSvg("line",{x1:180,y1:118,x2:p[0],y2:p[1],stroke:"#3157d5","stroke-width":"5","stroke-linecap":"round"}));atoms.append(makeSvg("circle",{cx:p[0],cy:p[1],r:19,fill:"#e8f1ff",stroke:"#3157d5","stroke-width":"2"}));const a=makeSvg("text",{x:p[0],y:p[1]+5,"text-anchor":"middle",fill:"#17336d","font-size":"15","font-weight":"800"});a.textContent=m.t;labels.append(a)});m.lp.forEach(p=>[[-5,-4],[5,4]].forEach(d=>lone.append(makeSvg("circle",{cx:p[0]+d[0],cy:p[1]+d[1],r:4,fill:"#d08a00"}))));atoms.append(makeSvg("circle",{cx:180,cy:118,r:24,fill:"#fff0cf",stroke:"#c88712","stroke-width":"2.5"}));const c=makeSvg("text",{x:180,y:124,"text-anchor":"middle",fill:"#68440a","font-size":"18","font-weight":"900"});c.textContent=m.c;labels.append(c);fields.shape.textContent=m.s[lang];fields.angle.textContent=m.a;fields.hybrid.textContent=m.h;fields.domains.textContent=String(m.b+m.l);fields.bonding.textContent=String(m.b);fields.lone.textContent=String(m.l);fields.polarity.textContent=m.p[lang];note.textContent=m.n[lang]};select.addEventListener("change",render);const reset=makeNode("button","vsepr-reset",t.reset);reset.type="button";reset.addEventListener("click",()=>{select.value="CO2";render();select.focus()});panel.append(reset);render();container.append(panel);return panel}


const gasCopy={
 en:{title:"Explore gas particles and pressure",intro:"Change particle count or temperature and watch random wall collisions.",count:"Particles",temperature:"Temperature",pressure:"Relative pressure index",speed:"Relative particle speed",play:"Play motion",pause:"Pause motion",step:"Step once",reset:"Reset model",assumptions:"Simplified 2D model: fixed volume and one gas species; wall collisions are elastic; particle-particle collisions and attractions are omitted. At fixed volume the pressure index is proportional to particle count × absolute temperature. It is not a measured pressure in pascals.",description:"Gas particles move randomly in a fixed container and reflect from its walls.",status:"Motion is paused."},
 ur:{title:"گیس کے ذرات اور دباؤ دریافت کریں",intro:"ذرات کی تعداد یا درجہ حرارت بدلیں اور دیواروں سے بے ترتیب ٹکراؤ دیکھیں۔",count:"ذرات",temperature:"درجہ حرارت",pressure:"نسبتی دباؤ اشاریہ",speed:"ذرات کی نسبتی رفتار",play:"حرکت چلائیں",pause:"حرکت روکیں",step:"ایک قدم بڑھائیں",reset:"ماڈل ری سیٹ کریں",assumptions:"سادہ 2D ماڈل: حجم اور گیس کی قسم مقرر؛ دیوار سے ٹکراؤ لچکدار؛ ذرات کے باہمی ٹکراؤ اور کشش شامل نہیں۔ مقرر حجم پر دباؤ اشاریہ ذرات کی تعداد × مطلق درجہ حرارت کے متناسب ہے؛ یہ پاسکل میں ناپا ہوا دباؤ نہیں۔",description:"گیس کے ذرات مقرر برتن میں بے ترتیب حرکت کرتے اور دیواروں سے پلٹتے ہیں۔",status:"حرکت رکی ہوئی ہے۔"},
 sd:{title:"گئس جا ذرڙا ۽ دٻاءُ ڏسو",intro:"ذرڙن جو تعداد يا گرمي پد بدلايو ۽ ڀتين سان بي ترتيب ٽڪر ڏسو.",count:"ذرڙا",temperature:"گرمي پد",pressure:"نسبتي دٻاءُ اشارو",speed:"ذرڙن جي نسبتي رفتار",play:"حرڪت هلايو",pause:"حرڪت روڪيو",step:"هڪ قدم وڌايو",reset:"ماڊل ٻيهر سيٽ ڪريو",assumptions:"سادو 2D ماڊل: حجم ۽ گئس جو قسم مقرر؛ ڀت سان ٽڪر لچڪدار؛ پاڻ ۾ ٽڪر ۽ ڇڪ شامل ناهن. مقرر حجم تي دٻاءَ جو اشارو ذرڙن جي تعداد × مطلق گرمي پد جي متناسب آهي؛ هي پاسڪل ۾ ماپيل دٻاءُ ناهي.",description:"گئس جا ذرڙا مقرر ٿانوَ اندر بي ترتيب هلن ٿا ۽ ڀتين تان موٽن ٿا.",status:"حرڪت رڪيل آهي."}
};
let gasModelSequence=0;
export function calculateRelativeGasPressure(particleCount,temperatureK){
 const n=Number(particleCount),t=Number(temperatureK);
 if(!Number.isFinite(n)||!Number.isFinite(t)||n<=0||t<=0)return 0;
 return (n/12)*(t/300);
}
export function mountGasParticleModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="gas-particles"]'))return null;
 const t=gasCopy[language]||gasCopy.en,uid=++gasModelSequence;
 const panel=makeNode("section","lesson-visualization gas-visualization");
 panel.dataset.visualization="gas-particles";panel.setAttribute("role","region");
 const heading=makeNode("h4","gas-heading",t.title);heading.id="gasLessonHeading"+uid;panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","gas-intro",t.intro));
 const plot=makeSvg("svg",{viewBox:"0 0 360 215",class:"gas-plot",role:"img","aria-labelledby":"gasSvgTitle"+uid+" gasSvgDesc"+uid});
 const svgTitle=makeSvg("title",{id:"gasSvgTitle"+uid});svgTitle.textContent=t.title;
 const svgDesc=makeSvg("desc",{id:"gasSvgDesc"+uid});svgDesc.textContent=t.description;
 plot.append(svgTitle,svgDesc,makeSvg("rect",{x:22,y:18,width:316,height:174,rx:10,fill:"#f7faff",stroke:"#8292ad","stroke-width":"2"}));
 const layer=makeSvg("g",{"aria-hidden":"true"});plot.append(layer);panel.append(plot);
 const controls=makeNode("div","gas-controls");
 const makeControl=(name,min,max,value,step,unit)=>{
  const wrap=makeNode("div","gas-control"),id="gasLesson"+uid+name,label=makeNode("label","",t[name.toLowerCase()]);
  label.htmlFor=id;const output=makeNode("output","",String(value)+unit);output.htmlFor=id;label.append(output);
  const input=makeNode("input","");input.id=id;input.type="range";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);
  wrap.append(label,input);controls.append(wrap);return {input,output};
 };
 const count=makeControl("Count",6,24,12,2,""),temp=makeControl("Temperature",200,600,300,10," K");panel.append(controls);
 const readouts=makeNode("div","gas-readouts");readouts.setAttribute("aria-live","polite");readouts.setAttribute("aria-atomic","true");
 const stat=(label,value)=>{const card=makeNode("article","gas-stat");card.append(makeNode("small","",label));const strong=makeNode("strong","",value);card.append(strong);readouts.append(card);return strong};
 const pressure=stat(t.pressure,"1.00×"),speed=stat(t.speed,"1.00×"),total=stat(t.count,"12");panel.append(readouts);
 const actions=makeNode("div","gas-actions"),play=makeNode("button","gas-play",t.play),reset=makeNode("button","gas-reset",t.reset);
 play.type="button";reset.type="button";actions.append(play,reset);panel.append(actions);
 const status=makeNode("p","gas-status",t.status);status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 panel.append(status,makeNode("p","gas-assumptions",t.assumptions));
 let particles=[],raf=0,last=0,playing=false;
 const reduced=!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 function build(){
  layer.replaceChildren();particles=[];
  for(let i=0;i<Number(count.input.value);i++){
   const col=i%6,row=Math.floor(i/6),angle=(i+1)*2.399963229728653,x=48+col*51+(row%2)*4,y=43+row*37;
   const circle=makeSvg("circle",{cx:x,cy:y,r:5,fill:"#3157d5",stroke:"#fff","stroke-width":"1.4"});layer.append(circle);
   const v=1.05+(i%4)*.16;particles.push({x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,circle});
  }
 }
 function draw(){
  const n=Number(count.input.value),k=Number(temp.input.value);
  count.output.textContent=String(n);temp.output.textContent=k+" K";total.textContent=String(n);
  pressure.textContent=calculateRelativeGasPressure(n,k).toFixed(2)+"×";speed.textContent=Math.sqrt(k/300).toFixed(2)+"×";
  svgDesc.textContent=t.description+" "+n+" particles at "+k+" kelvin.";
  for(const p of particles){p.circle.setAttribute("cx",p.x.toFixed(1));p.circle.setAttribute("cy",p.y.toFixed(1));}
 }
 function advance(dt=1){
  const scale=Math.sqrt(Number(temp.input.value)/300);
  for(const p of particles){
   p.x+=p.vx*scale*dt;p.y+=p.vy*scale*dt;
   if(p.x<32){p.x=32;p.vx=Math.abs(p.vx)}if(p.x>328){p.x=328;p.vx=-Math.abs(p.vx)}
   if(p.y<28){p.y=28;p.vy=Math.abs(p.vy)}if(p.y>182){p.y=182;p.vy=-Math.abs(p.vy)}
  }
  draw();
 }
 function stop(){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;play.textContent=reduced?t.step:t.play;status.textContent=t.status;}
 function frame(now){if(!playing)return;if(!last)last=now;const dt=Math.min(2,(now-last)/16.67);last=now;advance(dt);raf=requestAnimationFrame(frame);}
 function toggle(){if(reduced){advance(1);status.textContent=t.step;return}if(playing){stop();return}playing=true;play.textContent=t.pause;status.textContent=t.pause;raf=requestAnimationFrame(frame);}
 count.input.addEventListener("input",()=>{stop();build();draw()});temp.input.addEventListener("input",draw);
 play.addEventListener("click",toggle);reset.addEventListener("click",()=>{stop();count.input.value="12";temp.input.value="300";build();draw();reset.focus()});
 if(reduced)play.textContent=t.step;build();draw();container.append(panel);return panel;
}


const liquidCopy={
 en:{title:"Explore liquid particles",intro:"Adjust temperature and intermolecular attraction to compare thermal motion, escape tendency and surface cohesion.",temperature:"Temperature",attraction:"Intermolecular attraction",motion:"Relative thermal motion",escape:"Relative escape tendency",surface:"Surface-tension trend",reset:"Reset model",low:"Lower",moderate:"Moderate",high:"Higher",weak:"Weaker",medium:"Medium",strong:"Stronger",assumptions:"Qualitative model for a generic liquid. Arrows show relative motion and cohesion only; no numerical vapour pressure, viscosity or measured force is predicted. Real values depend on the substance and conditions.",description:"Closely spaced liquid particles, a surface layer and vapour above the liquid."},
 ur:{title:"مائع کے ذرات دریافت کریں",intro:"درجۂ حرارت اور بین السالماتی کشش بدل کر حرکی حرکت، نکلنے کے رجحان اور سطحی کشش کا موازنہ کریں۔",temperature:"درجۂ حرارت",attraction:"بین السالماتی کشش",motion:"نسبتی حرکی حرکت",escape:"نکلنے کا نسبتی رجحان",surface:"سطحی تناؤ کا رجحان",reset:"ماڈل ری سیٹ کریں",low:"کم",moderate:"درمیانہ",high:"زیادہ",weak:"کمزور",medium:"درمیانی",strong:"مضبوط",assumptions:"عام مائع کا تصوری تدریسی ماڈل۔ تیر صرف نسبتی حرکت اور باہمی کشش دکھاتے ہیں؛ یہ بخاراتی دباؤ، چپچپاہٹ یا ناپی گئی قوت کی عددی پیش گوئی نہیں کرتا۔ حقیقی اقدار مادے اور حالات پر منحصر ہیں۔",description:"مائع کے قریب ذرات، سطحی تہہ اور اس کے اوپر بخارات۔"},
 sd:{title:"مائع جا ذرڙا ڳوليو",intro:"گرمي پد ۽ بين الماليڪيولي ڪشش بدلايو ۽ حرڪي حرڪت، نڪرڻ جي لاڙي ۽ سطحي ڪشش جو ڀيٽ ڪريو.",temperature:"گرمي پد",attraction:"بين الماليڪيولي ڪشش",motion:"نسبتي حرڪي حرڪت",escape:"نڪرڻ جو نسبتي لاڙو",surface:"سطحي ڇڪ جو لاڙو",reset:"ماڊل ري سيٽ ڪريو",low:"گهٽ",moderate:"وچولو",high:"وڌيڪ",weak:"ڪمزور",medium:"وچولي",strong:"مضبوط",assumptions:"عام مائع جو تصوري تدريسي ماڊل. تير رڳو نسبتي حرڪت ۽ پاڻ ۾ ڪشش ڏيکارين ٿا؛ هي ٻاڦ جي دٻاءَ، چپچپاهٽ يا ماپيل قوت جي عددي اڳڪٿي نٿو ڪري. حقيقي قدر مادي ۽ حالتن تي دارومدار رکن ٿا.",description:"مائع جا ويجها ذرڙا، سطح واري پرت ۽ مٿان ٻاڦ."}
};
export function mountLiquidModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="liquid-particles"]'))return null;
 const t=liquidCopy[language]||liquidCopy.en;
 const panel=makeNode("section","lesson-visualization liquid-visualization");
 panel.dataset.visualization="liquid-particles";
 panel.setAttribute("role","region");
 const heading=makeNode("h4","liquid-heading",t.title);
 heading.id="liquidModelHeading";
 panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","liquid-intro",t.intro));
 const plot=makeSvg("svg",{viewBox:"0 0 360 220",class:"liquid-plot",role:"img","aria-labelledby":"liquidSvgTitle liquidSvgDesc"});
 const svgTitle=makeSvg("title",{id:"liquidSvgTitle"});svgTitle.textContent=t.title;
 const desc=makeSvg("desc",{id:"liquidSvgDesc"});desc.textContent=t.description;
 plot.append(svgTitle,desc);
 plot.append(makeSvg("rect",{x:20,y:70,width:320,height:130,rx:15,fill:"#dcefff",stroke:"#6d93bd","stroke-width":2}));
 plot.append(makeSvg("path",{d:"M22 105 Q55 99 88 105 T154 105 T220 105 T286 105 T338 105",fill:"none",stroke:"#2c8ec9","stroke-width":3}));
 const coords=[[48,132],[91,128],[136,145],[183,130],[226,151],[276,128],[316,154],[67,177],[119,178],[169,174],[219,184],[270,178],[307,183],[99,151],[251,143]];
 coords.forEach(([x,y],i)=>plot.append(makeSvg("circle",{cx:x,cy:y,r:i%4===0?7:6,fill:i%3===0?"#0b77b8":"#2d9bc9",stroke:"#fff","stroke-width":1.5})));
 const vapour=[[80,48],[145,31],[226,52],[293,35],[185,59]].map(([x,y])=>{const c=makeSvg("circle",{cx:x,cy:y,r:5,fill:"#8bb8e6",stroke:"#fff","stroke-width":1.5});plot.append(c);return c;});
 const vectors=coords.slice(0,8).map(([x,y],i)=>{const line=makeSvg("path",{d:"M"+x+" "+y+" l4 -3",fill:"none",stroke:"#125b8c","stroke-width":2,"stroke-linecap":"round"});plot.append(line);return {line,x,y,dx:[1,-1,0,1,-1,0,1,-1][i],dy:[-1,0,1,0,-1,1,1,-1][i]};});
 const cohesion=makeSvg("g",{stroke:"#d18a19","stroke-width":2,"stroke-linecap":"round",fill:"none"});plot.append(cohesion);
 const liquidLabel=makeSvg("text",{x:28,y:91,fill:"#24557b","font-size":10,"font-weight":700});liquidLabel.textContent=language==="ur"?"مائع":language==="sd"?"مائع":"Liquid";plot.append(liquidLabel);
 const vapourLabel=makeSvg("text",{x:28,y:23,fill:"#56718d","font-size":10,"font-weight":700});vapourLabel.textContent=language==="ur"?"بخارات":language==="sd"?"ٻاڦ":"Vapour";plot.append(vapourLabel);
 panel.append(plot);
 const controls=makeNode("div","liquid-controls");
 const makeControl=(id,label,min,max,value,step,unit)=>{
  const wrap=makeNode("div","liquid-control"),lab=makeNode("label","",label),out=makeNode("output","",value+unit),input=makeNode("input","");
  input.id=id;input.type="range";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);
  lab.htmlFor=id;out.htmlFor=id;lab.append(out);wrap.append(lab,input);controls.append(wrap);return {input,out};
 };
 const temp=makeControl("liquidTemperature",t.temperature,10,90,25,5," °C");
 const attraction=makeControl("liquidAttraction",t.attraction,1,3,2,1,"");
 panel.append(controls);
 const readouts=makeNode("div","liquid-readouts");readouts.setAttribute("aria-live","polite");readouts.setAttribute("aria-atomic","true");
 const motion=makeNode("article","liquid-stat"),escape=makeNode("article","liquid-stat"),surface=makeNode("article","liquid-stat");
 motion.append(makeNode("small","",t.motion),makeNode("strong","","—"));
 escape.append(makeNode("small","",t.escape),makeNode("strong","","—"));
 surface.append(makeNode("small","",t.surface),makeNode("strong","","—"));
 readouts.append(motion,escape,surface);panel.append(readouts,makeNode("p","liquid-assumptions",t.assumptions));
 const actions=makeNode("div","liquid-actions"),reset=makeNode("button","",t.reset);reset.type="button";actions.append(reset);panel.append(actions);
 const update=()=>{
  const celsius=Number(temp.input.value),strength=Number(attraction.input.value),thermal=(celsius-10)/80;
  const motionWord=celsius<30?t.low:celsius<60?t.moderate:t.high;
  const tendency=thermal*0.68+(3-strength)*0.16;
  const escapeWord=tendency<0.34?t.low:tendency<0.68?t.moderate:t.high;
  const surfaceScore=(1-thermal)*0.55+((strength-1)/2)*0.45;
  const surfaceWord=surfaceScore>=0.65?t.high:surfaceScore>=0.35?t.moderate:t.low;
  const strengthWord=strength===1?t.weak:strength===2?t.medium:t.strong;
  temp.out.textContent=celsius+" °C";attraction.out.textContent=strengthWord;
  motion.querySelector("strong").textContent=motionWord;
  escape.querySelector("strong").textContent=escapeWord;
  surface.querySelector("strong").textContent=surfaceWord;
  vectors.forEach(v=>{const len=4+thermal*11;v.line.setAttribute("d","M"+v.x+" "+v.y+" l"+(v.dx*len).toFixed(1)+" "+(v.dy*len).toFixed(1));});
  const visible=Math.max(1,Math.min(vapour.length,1+Math.round(tendency*4)));
  vapour.forEach((v,i)=>v.setAttribute("opacity",i<visible?"1":"0.18"));
  cohesion.replaceChildren();
  const inward=strength===1?5:strength===2?10:16;
  [[91,105],[183,105],[276,105]].forEach(([x,y])=>cohesion.append(makeSvg("path",{d:"M"+x+" "+(y+1)+" l0 "+inward+" m-3 -3 l3 3 3 -3"})));
  desc.textContent=t.description+" Temperature "+celsius+" degrees Celsius; attraction "+strengthWord+". Relative thermal motion "+motionWord+"; escape tendency "+escapeWord+". Qualitative only.";
 };
 temp.input.addEventListener("input",update);attraction.input.addEventListener("input",update);
 reset.addEventListener("click",()=>{temp.input.value="25";attraction.input.value="2";update();});
 update();container.append(panel);return panel;
}

let solidModelSequence=0;
const solidCopy={
 en:{title:"Explore crystalline and amorphous solids",intro:"Switch the model to compare long-range order with a disordered solid structure.",crystal:"Crystalline",amorphous:"Amorphous",order:"Particle arrangement",melting:"Melting behaviour",cleavage:"Fracture pattern",crystalOrder:"Repeating long-range lattice",amorphousOrder:"No long-range periodic order",crystalMelting:"Relatively sharp melting point",amorphousMelting:"Softens over a temperature range",crystalCleavage:"May split along preferred planes",amorphousCleavage:"No regular lattice cleavage planes",crystalNote:"The repeating lattice creates characteristic planes and symmetry.",amorphousNote:"Local order may exist, but there is no repeating pattern over long distances.",assumptions:"Teaching diagram only, not to scale. Real samples can contain defects, several crystal grains or mixed crystalline and amorphous regions.",description:"A schematic particle arrangement for a crystalline solid."},
 ur:{title:"قلمی اور بے قلمی ٹھوس دیکھیں",intro:"طویل فاصلے کی ترتیب اور بے ترتیب ٹھوس ساخت کا موازنہ کریں۔",crystal:"قلمی",amorphous:"بے قلمی",order:"ذرات کی ترتیب",melting:"پگھلنے کا رویہ",cleavage:"ٹوٹنے کا انداز",crystalOrder:"طویل فاصلے تک دہرایا جانے والا جال",amorphousOrder:"طویل فاصلے کی باقاعدہ ترتیب نہیں",crystalMelting:"نسبتاً واضح نقطۂ پگھلاؤ",amorphousMelting:"درجۂ حرارت کی حد میں نرم ہوتا ہے",crystalCleavage:"ترجیحی سطحوں کے ساتھ ٹوٹ سکتا ہے",amorphousCleavage:"جالی کی باقاعدہ شکست کی سطحیں نہیں",crystalNote:"دہرایا جانے والا جال مخصوص سطحیں اور توازن بناتا ہے۔",amorphousNote:"مقامی ترتیب ہو سکتی ہے، مگر طویل فاصلے تک دہرایا جانے والا نمونہ نہیں۔",assumptions:"صرف تدریسی خاکہ، پیمانے کے مطابق نہیں۔ حقیقی نمونوں میں نقائص، کئی قلمی دانے یا ملی جلی قلمی اور بے قلمی ساخت ہو سکتی ہے۔",description:"قلمی ٹھوس میں ذرات کی خاکہ نما ترتیب۔"},
 sd:{title:"قلمی ۽ بي قلمی ٺوس ڏسو",intro:"ڊگهي فاصلي واري ترتيب ۽ بي ترتيب ٺوس بناوت جو ڀيٽ ڪريو.",crystal:"قلمی",amorphous:"بي قلمی",order:"ذرڙن جي ترتيب",melting:"پگھلڻ جو رويو",cleavage:"ٽٽڻ جو نمونو",crystalOrder:"ڊگهي فاصلي تائين ورجائجندڙ جال",amorphousOrder:"ڊگهي فاصلي واري باقاعده ترتيب ناهي",crystalMelting:"نسبتاً واضح پگھلڻ وارو نقطو",amorphousMelting:"گرمي پد جي حد ۾ نرم ٿئي ٿو",crystalCleavage:"ترجيحي سطحن سان ٽٽي سگهي ٿو",amorphousCleavage:"جال جون باقاعده ٽٽڻ واريون سطحون ناهن",crystalNote:"ورجائجندڙ جال خاص سطحون ۽ همواري پيدا ڪري ٿو.",amorphousNote:"مقامي ترتيب ٿي سگهي ٿي، پر ڊگهي فاصلي تائين ورجائجندڙ نمونو ناهي.",assumptions:"رڳو تدريسي خاڪو، ماپ مطابق ناهي. حقيقي نمونن ۾ نقص، ڪيترائي قلمی داڻا يا گڏيل قلمی ۽ بي قلمی حصا ٿي سگهن ٿا.",description:"قلمی ٺوس ۾ ذرڙن جي خاڪي ترتيب."}
};
const amorphousPoints=[[45,47],[93,38],[143,56],[195,39],[250,51],[310,40],[61,92],[116,105],[164,88],[219,111],[275,91],[326,111],[36,153],[88,143],[138,166],[188,145],[241,158],[297,148],[68,188],[121,190],[177,185],[230,190],[284,181],[329,185]];
export function mountSolidStructureModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="solid-structure"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=solidCopy[lang],uid=++solidModelSequence;
 const panel=makeNode("section","lesson-visualization solid-structure-visualization");
 panel.dataset.visualization="solid-structure";panel.setAttribute("role","region");
 const heading=makeNode("h4","solid-structure-heading",t.title);heading.id="solidStructureHeading"+uid;panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","solid-structure-intro",t.intro));
 const controls=makeNode("div","solid-structure-controls");controls.setAttribute("role","group");controls.setAttribute("aria-label",t.title);
 const crystalButton=makeNode("button","solid-structure-mode",t.crystal),amorphousButton=makeNode("button","solid-structure-mode",t.amorphous);
 crystalButton.type="button";amorphousButton.type="button";controls.append(crystalButton,amorphousButton);panel.append(controls);
 const svg=makeSvg("svg",{viewBox:"0 0 360 220",class:"solid-structure-plot",role:"img","aria-labelledby":"solidStructureSvgTitle"+uid+" solidStructureSvgDesc"+uid});
 const svgTitle=makeSvg("title",{id:"solidStructureSvgTitle"+uid}),svgDesc=makeSvg("desc",{id:"solidStructureSvgDesc"+uid});
 const background=makeSvg("rect",{x:8,y:8,width:344,height:204,rx:14,fill:"#f7faff",stroke:"#d8e3f2","stroke-width":"1.5"});
 const structure=makeSvg("g");svg.append(svgTitle,svgDesc,background,structure);panel.append(svg);
 const stats=makeNode("div","solid-structure-readouts");stats.setAttribute("aria-live","polite");stats.setAttribute("aria-atomic","true");
 const fields={};
 for(const key of ["order","melting","cleavage"]){const card=makeNode("article","solid-structure-stat");card.append(makeNode("small","",t[key]));fields[key]=makeNode("strong","","");card.append(fields[key]);stats.append(card)}
 panel.append(stats);
 const note=makeNode("p","solid-structure-note","");panel.append(note,makeNode("p","solid-structure-assumptions",t.assumptions));
 const render=(mode)=>{
  const crystalline=mode==="crystalline";structure.replaceChildren();
  crystalButton.setAttribute("aria-pressed",String(crystalline));amorphousButton.setAttribute("aria-pressed",String(!crystalline));
  if(crystalline){
   for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=48+c*53,y=43+r*44;if(c<5)structure.append(makeSvg("line",{x1:x,y1:y,x2:x+53,y2:y,stroke:"#b4c5df","stroke-width":"1.5"}));if(r<3)structure.append(makeSvg("line",{x1:x,y1:y,x2:x,y2:y+44,stroke:"#b4c5df","stroke-width":"1.5"}))}
   for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=48+c*53,y=43+r*44;structure.append(makeSvg("circle",{cx:x,cy:y,r:10,fill:(r+c)%2?"#78a9ee":"#3157d5",stroke:"#173d8b","stroke-width":"1.5"}))}
   const label=makeSvg("text",{x:180,y:204,"text-anchor":"middle",fill:"#31507b","font-size":"10","font-weight":"700"});label.textContent="Repeating lattice";structure.append(label);
   fields.order.textContent=t.crystalOrder;fields.melting.textContent=t.crystalMelting;fields.cleavage.textContent=t.crystalCleavage;
   note.textContent=t.crystalNote;svgTitle.textContent=t.crystal;svgDesc.textContent=t.description;
  }else{
   const links=[[0,7],[2,9],[4,10],[6,13],[8,15],[11,17],[12,18],[14,20],[16,22]];
   for(const [a,b] of links){const p=amorphousPoints[a],q=amorphousPoints[b];structure.append(makeSvg("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:"#c3cfdf","stroke-width":"1.2","stroke-dasharray":"3 4"}))}
   amorphousPoints.forEach((p,i)=>structure.append(makeSvg("circle",{cx:p[0],cy:p[1],r:10,fill:i%2?"#8dbfa8":"#2e9873",stroke:"#176a52","stroke-width":"1.5"})));
   const label=makeSvg("text",{x:180,y:204,"text-anchor":"middle",fill:"#31507b","font-size":"10","font-weight":"700"});label.textContent="No repeating long-range pattern";structure.append(label);
   fields.order.textContent=t.amorphousOrder;fields.melting.textContent=t.amorphousMelting;fields.cleavage.textContent=t.amorphousCleavage;
   note.textContent=t.amorphousNote;svgTitle.textContent=t.amorphous;svgDesc.textContent=t.description+" "+t.amorphousOrder;
  }
 };
 crystalButton.addEventListener("click",()=>render("crystalline"));
 amorphousButton.addEventListener("click",()=>render("amorphous"));
 render("crystalline");container.append(panel);return panel;
}


const equilibriumCopy={"en":{"title":"Explore equilibrium shifts","intro":"Choose a disturbance to the Haber equilibrium and see the predicted response.","choose":"Choose a change","none":"At equilibrium (no disturbance)","addN2":"Add nitrogen","removeNH3":"Remove ammonia","compress":"Increase pressure by compression","heat":"Increase temperature","cool":"Decrease temperature","catalyst":"Add a catalyst","reactants":"Reactants","products":"Products","forward":"Forward reaction","reverse":"Reverse reaction","shift":"Predicted shift","right":"Toward ammonia (right)","left":"Toward nitrogen and hydrogen (left)","noneShift":"No equilibrium-position shift","response":"System response","balanced":"Forward and reverse rates are equal at equilibrium","forwardFavoured":"Forward reaction is favoured","reverseFavoured":"Reverse, endothermic direction is favoured","rebalances":"Both rates adjust; the side with fewer gas moles is favoured","bothUp":"Both rates increase; the catalyst does not change the final equilibrium","k":"Equilibrium constant K","same":"Unchanged at the same temperature","down":"Decreases on heating an exothermic forward reaction","up":"Increases on cooling an exothermic forward reaction","reset":"Reset model","assumptions":"Qualitative model for N₂ + 3H₂ ⇌ 2NH₃ + heat. The forward reaction is exothermic and has fewer gas moles on the product side. Pressure response assumes compression at constant temperature. Arrows show a predicted direction, not measured rates or concentrations. A catalyst changes rates, not K or the final equilibrium composition."},"ur":{"title":"توازن کی تبدیلی دریافت کریں","intro":"ہیبر توازن میں تبدیلی منتخب کریں اور متوقع ردِعمل دیکھیں۔","choose":"تبدیلی منتخب کریں","none":"توازن قائم ہے (کوئی تبدیلی نہیں)","addN2":"نائٹروجن بڑھائیں","removeNH3":"امونیا ہٹائیں","compress":"دباؤ بڑھائیں (حجم کم کریں)","heat":"درجۂ حرارت بڑھائیں","cool":"درجۂ حرارت کم کریں","catalyst":"عامل شامل کریں","reactants":"عامل مادے","products":"مصنوعات","forward":"آگے کا عمل","reverse":"الٹا عمل","shift":"متوقع تبدیلی","right":"امونیا کی طرف (دائیں)","left":"نائٹروجن اور ہائیڈروجن کی طرف (بائیں)","noneShift":"توازن کی جگہ میں تبدیلی نہیں","response":"نظام کا ردِعمل","balanced":"توازن پر آگے اور الٹے عمل کی رفتار برابر ہوتی ہے","forwardFavoured":"آگے کے عمل کو ترجیح ملتی ہے","reverseFavoured":"الٹی، حرارت جذب کرنے والی سمت کو ترجیح ملتی ہے","rebalances":"دونوں رفتاریں بدلتی ہیں؛ کم گیسی مول والی طرف ترجیح ملتی ہے","bothUp":"دونوں رفتاریں بڑھتی ہیں؛ عامل آخری توازن نہیں بدلتا","k":"توازن مستقل K","same":"اسی درجۂ حرارت پر تبدیل نہیں ہوتا","down":"حرارت خارج کرنے والے آگے کے عمل میں گرم کرنے سے کم ہوتا ہے","up":"حرارت خارج کرنے والے آگے کے عمل میں ٹھنڈا کرنے سے بڑھتا ہے","reset":"ماڈل ری سیٹ کریں","assumptions":"N₂ + 3H₂ ⇌ 2NH₃ + حرارت کا تصوری ماڈل۔ آگے کا عمل حرارت خارج کرتا ہے اور مصنوعات کی طرف گیسی مول کم ہیں۔ دباؤ کا ردِعمل مستقل درجۂ حرارت پر حجم کم کرنے کے لیے ہے۔ تیر متوقع سمت دکھاتے ہیں، ناپی گئی رفتار یا ارتکاز نہیں۔ عامل رفتار بدلتا ہے، K یا آخری توازنی ترکیب نہیں۔"},"sd":{"title":"توازن جون تبديليون ڏسو","intro":"هيبر توازن ۾ تبديلي چونڊيو ۽ متوقع جواب ڏسو.","choose":"تبديلي چونڊيو","none":"توازن قائم آهي (ڪا تبديلي ناهي)","addN2":"نائٽروجن وڌايو","removeNH3":"امونيا ڪڍو","compress":"دٻاءُ وڌايو (حجم گهٽايو)","heat":"گرمي پد وڌايو","cool":"گرمي پد گهٽايو","catalyst":"ڪيٽالسٽ شامل ڪريو","reactants":"عامل مادا","products":"پيداوارون","forward":"اڳتي وارو عمل","reverse":"پوئتي وارو عمل","shift":"متوقع تبديلي","right":"امونيا ڏانهن (ساڄي)","left":"نائٽروجن ۽ هائيڊروجن ڏانهن (کاٻي)","noneShift":"توازن جي جاءِ ۾ تبديلي ناهي","response":"نظام جو جواب","balanced":"توازن تي اڳتي ۽ پوئتي عمل جون رفتارون برابر آهن","forwardFavoured":"اڳتي واري عمل کي ترجيح ملي ٿي","reverseFavoured":"پوئتي، گرمي جذب ڪندڙ رخ کي ترجيح ملي ٿي","rebalances":"ٻئي رفتارون بدلجن ٿيون؛ گهٽ گئسي مول واري پاسي کي ترجيح ملي ٿي","bothUp":"ٻئي رفتارون وڌن ٿيون؛ ڪيٽالسٽ آخري توازن نٿو بدلائي","k":"توازن جو مستقل K","same":"ساڳئي گرمي پد تي تبديل نٿو ٿئي","down":"گرمي خارج ڪندڙ اڳتي واري عمل ۾ گرم ڪرڻ سان گهٽجي ٿو","up":"گرمي خارج ڪندڙ اڳتي واري عمل ۾ ٿڌو ڪرڻ سان وڌي ٿو","reset":"ماڊل ٻيهر سيٽ ڪريو","assumptions":"N₂ + 3H₂ ⇌ 2NH₃ + گرمي جو تصوري ماڊل. اڳتي وارو عمل گرمي خارج ڪري ٿو ۽ پيداوار واري پاسي گئسي مول گهٽ آهن. دٻاءَ جو جواب مستقل گرمي پد تي حجم گهٽائڻ لاءِ آهي. تير متوقع رخ ڏيکارين ٿا، ماپيل رفتار يا ارتڪاز نه. ڪيٽالسٽ رفتار بدلائي ٿو، K يا آخري توازن واري ملاوٽ نه."}};
const equilibriumScenarios={"addN2":{"direction":"right","rate":"forwardFavoured","k":"same","why":{"en":"Adding a reactant makes the system consume some of it by forming more ammonia.","ur":"عامل مادہ بڑھانے سے نظام اس کا کچھ حصہ استعمال کر کے زیادہ امونیا بناتا ہے۔","sd":"عامل مادو وڌائڻ سان نظام ان جو ڪجهه حصو استعمال ڪري وڌيڪ امونيا ٺاهي ٿو."}},"removeNH3":{"direction":"right","rate":"forwardFavoured","k":"same","why":{"en":"Removing product encourages the forward reaction to replace some of the ammonia.","ur":"مصنوع ہٹانے سے آگے کا عمل کچھ امونیا دوبارہ بنانے کی سمت جاتا ہے۔","sd":"پيداوار ڪڍڻ سان اڳتي وارو عمل ڪجهه امونيا ٻيهر ٺاهڻ ڏانهن وڃي ٿو."}},"compress":{"direction":"right","rate":"rebalances","k":"same","why":{"en":"Compression favours the side with fewer gas moles: two NH₃ versus four reactant gas moles.","ur":"حجم کم کرنے سے کم گیسی مول والی طرف ترجیح ملتی ہے: دو NH₃ بمقابلہ چار عامل گیسی مول۔","sd":"حجم گهٽائڻ سان گهٽ گئسي مول واري پاسي کي ترجيح ملي ٿي: ٻه NH₃، عامل پاسي چار گئسي مول."}},"heat":{"direction":"left","rate":"reverseFavoured","k":"down","why":{"en":"Heat is a product of the exothermic forward reaction. Adding heat favours the endothermic reverse direction.","ur":"حرارت خارج کرنے والے آگے کے عمل میں حرارت مصنوع ہے۔ حرارت بڑھانے سے حرارت جذب کرنے والی الٹی سمت پسندیدہ ہوتی ہے۔","sd":"گرمي خارج ڪندڙ اڳتي واري عمل ۾ گرمي پيداوار آهي. گرمي وڌائڻ سان گرمي جذب ڪندڙ پوئتي رخ پسند ٿيندو."}},"cool":{"direction":"right","rate":"forwardFavoured","k":"up","why":{"en":"Removing heat favours the exothermic forward direction.","ur":"حرارت کم کرنے سے حرارت خارج کرنے والی آگے کی سمت پسندیدہ ہوتی ہے۔","sd":"گرمي گهٽائڻ سان گرمي خارج ڪندڙ اڳتي وارو رخ پسند ٿيندو."}},"catalyst":{"direction":"none","rate":"bothUp","k":"same","why":{"en":"A catalyst speeds both forward and reverse reactions. It helps equilibrium establish sooner but does not change its position.","ur":"عامل آگے اور الٹے دونوں عمل تیز کرتا ہے۔ توازن جلد قائم ہوتا ہے مگر اس کی جگہ نہیں بدلتی۔","sd":"ڪيٽالسٽ اڳتي ۽ پوئتي ٻئي عمل تيز ڪري ٿو. توازن جلد قائم ٿئي ٿو پر ان جي جاءِ نٿي بدلجي."}}};
export function mountChemicalEquilibriumModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="chemical-equilibrium"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=equilibriumCopy[lang];
 const panel=makeNode("section","equilibrium-visualization");
 panel.dataset.visualization="chemical-equilibrium";panel.setAttribute("role","region");panel.dir=lang==="en"?"ltr":"rtl";
 const heading=makeNode("h4","equilibrium-heading",t.title);heading.id="equilibriumHeading";
 panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","equilibrium-intro",t.intro));
 const controls=makeNode("div","equilibrium-controls"),label=makeNode("label","",t.choose),select=makeNode("select","equilibrium-select");
 select.id="equilibriumChange";
 const choices=[["none",t.none],["addN2",t.addN2],["removeNH3",t.removeNH3],["compress",t.compress],["heat",t.heat],["cool",t.cool],["catalyst",t.catalyst]];
 choices.forEach(([value,text])=>{const option=makeNode("option","",text);option.value=value;select.append(option)});
 label.htmlFor=select.id;label.append(select);controls.append(label);panel.append(controls);
 const svg=makeSvg("svg",{viewBox:"0 0 360 178",class:"equilibrium-plot",role:"img","aria-labelledby":"equilibriumSvgTitle equilibriumSvgDesc"});
 const svgTitle=makeSvg("title",{id:"equilibriumSvgTitle"});svgTitle.textContent=t.title;
 const svgDesc=makeSvg("desc",{id:"equilibriumSvgDesc"});
 const leftBox=makeSvg("rect",{x:12,y:38,width:116,height:70,rx:12,fill:"#e8f1ff",stroke:"#3157d5","stroke-width":2});
 const rightBox=makeSvg("rect",{x:232,y:38,width:116,height:70,rx:12,fill:"#e8f7ef",stroke:"#15966b","stroke-width":2});
 const leftText=makeSvg("text",{x:70,y:68,"text-anchor":"middle",fill:"#17336d","font-size":13,"font-weight":800});
 const leftSub=makeSvg("text",{x:70,y:88,"text-anchor":"middle",fill:"#526078","font-size":10});
 const rightText=makeSvg("text",{x:290,y:68,"text-anchor":"middle",fill:"#126443","font-size":14,"font-weight":800});
 const rightSub=makeSvg("text",{x:290,y:88,"text-anchor":"middle",fill:"#526078","font-size":10});
 leftText.textContent="N₂ + 3H₂";leftSub.textContent=t.reactants;rightText.textContent="2NH₃";rightSub.textContent=t.products;
 const forward=makeSvg("line",{x1:137,y1:64,x2:220,y2:64,stroke:"#0757e8","stroke-width":5,"stroke-linecap":"round"});
 const forwardHead=makeSvg("path",{d:"M211 56 L224 64 L211 72 Z",fill:"#0757e8"});
 const reverse=makeSvg("line",{x1:220,y1:91,x2:137,y2:91,stroke:"#15966b","stroke-width":5,"stroke-linecap":"round"});
 const reverseHead=makeSvg("path",{d:"M146 83 L133 91 L146 99 Z",fill:"#15966b"});
 const fLabel=makeSvg("text",{x:178,y:48,"text-anchor":"middle",fill:"#0757e8","font-size":9,"font-weight":800});
 const rLabel=makeSvg("text",{x:178,y:116,"text-anchor":"middle",fill:"#15966b","font-size":9,"font-weight":800});
 fLabel.textContent=t.forward;rLabel.textContent=t.reverse;
 const equation=makeSvg("text",{x:180,y:151,"text-anchor":"middle",fill:"#253a65","font-size":12,"font-weight":800});
 equation.textContent="N₂ + 3H₂ ⇌ 2NH₃ + heat";
 svg.append(svgTitle,svgDesc,leftBox,rightBox,leftText,leftSub,rightText,rightSub,forward,forwardHead,reverse,reverseHead,fLabel,rLabel,equation);
 panel.append(svg);
 const stats=makeNode("div","equilibrium-readouts");stats.setAttribute("aria-live","polite");stats.setAttribute("aria-atomic","true");
 const makeStat=key=>{const card=makeNode("article","equilibrium-stat");card.append(makeNode("small","",t[key]));const value=makeNode("strong","","");card.append(value);stats.append(card);return value};
 const shift=makeStat("shift"),rate=makeStat("response"),k=makeStat("k");
 panel.append(stats);
 const why=makeNode("p","equilibrium-why","");why.setAttribute("role","status");why.setAttribute("aria-live","polite");
 const assumptions=makeNode("p","equilibrium-assumptions",t.assumptions);
 const reset=makeNode("button","equilibrium-reset",t.reset);reset.type="button";
 panel.append(why,assumptions,reset);
 const render=()=>{
  const selected=select.value,scenario=equilibriumScenarios[selected];
  shift.textContent=selected==="none"?t.noneShift:scenario.direction==="right"?t.right:scenario.direction==="left"?t.left:t.noneShift;
  rate.textContent=selected==="none"?t.balanced:t[scenario.rate];
  k.textContent=selected==="none"||scenario.k==="same"?t.same:t[scenario.k];
  why.textContent=selected==="none"?t.none:scenario.why[lang];
  const right=selected!=="none"&&scenario.direction==="right",left=selected!=="none"&&scenario.direction==="left";
  forward.setAttribute("stroke-width",right?"7":"5");reverse.setAttribute("stroke-width",left?"7":"5");
  forward.setAttribute("opacity",left?".48":"1");reverse.setAttribute("opacity",right?".48":"1");
  svgDesc.textContent=shift.textContent+". "+rate.textContent+". "+k.textContent+". "+why.textContent;
 };
 select.addEventListener("change",render);
 reset.addEventListener("click",()=>{select.value="none";render();select.focus()});
 render();container.append(panel);return panel;
}


const bufferCopy={
en:{title:"Buffer action: resist a pH change",intro:"Choose what is added and adjust its amount. Watch the weak acid and conjugate base respond.",acid:"Add strong acid (HCl)",base:"Add strong base (NaOH)",amount:"Amount added",ph:"Estimated pH",ha:"Ethanoic acid (HA)",a:"Acetate (A⁻)",reset:"Reset buffer",acidMode:"Acid added",baseMode:"Base added",formula:"pH = pKa + log₁₀([A⁻]/[HA]) · pKa = 4.76",equations:"H₃O⁺ + CH₃COO⁻ → CH₃COOH + H₂O · OH⁻ + CH₃COOH → CH₃COO⁻ + H₂O",assumptions:"Teaching model: starts with 10 mmol of each component; fixed volume; pKa = 4.76 at 25 °C. Activity, dilution and temperature effects are ignored. Buffer capacity is finite.",description:"Simplified acetate buffer response to a small addition of strong acid or base."},
ur:{title:"بفر کا عمل: pH کی تبدیلی کم کریں",intro:"شامل ہونے والا تیزاب یا اساس منتخب کریں اور مقدار بدلیں۔ دونوں اجزا کا ردعمل دیکھیں۔",acid:"مضبوط تیزاب شامل کریں (HCl)",base:"مضبوط اساس شامل کریں (NaOH)",amount:"شامل مقدار",ph:"اندازاً pH",ha:"ایتھانوئیٹ تیزاب (HA)",a:"ایسیٹیٹ (A⁻)",reset:"بفر ری سیٹ کریں",acidMode:"تیزاب شامل کیا گیا",baseMode:"اساس شامل کی گئی",formula:"pH = pKa + log₁₀([A⁻]/[HA]) · pKa = 4.76",equations:"H₃O⁺ + CH₃COO⁻ → CH₃COOH + H₂O · OH⁻ + CH₃COOH → CH₃COO⁻ + H₂O",assumptions:"تعلیمی ماڈل: ابتدا میں دونوں اجزا 10 mmol، حجم مستقل اور 25 °C پر pKa = 4.76 ہے۔ سرگرمی، dilution اور درجۂ حرارت نظر انداز ہیں۔ بفر کی گنجائش محدود ہے۔",description:"ایسیٹیٹ بفر میں تھوڑا تیزاب یا اساس شامل کرنے کا سادہ ماڈل۔"},
sd:{title:"بفر جو عمل: pH جي تبديلي گهٽايو",intro:"شامل ٿيندڙ تيزاب يا اساس چونڊيو ۽ مقدار بدلايو. ٻنهي جزن جو ردعمل ڏسو.",acid:"مضبوط تيزاب شامل ڪريو (HCl)",base:"مضبوط اساس شامل ڪريو (NaOH)",amount:"شامل مقدار",ph:"اندازي وارو pH",ha:"اٿانوئيڪ تيزاب (HA)",a:"ايسيٽيٽ (A⁻)",reset:"بفر ري سيٽ ڪريو",acidMode:"تيزاب شامل ٿيو",baseMode:"اساس شامل ٿي",formula:"pH = pKa + log₁₀([A⁻]/[HA]) · pKa = 4.76",equations:"H₃O⁺ + CH₃COO⁻ → CH₃COOH + H₂O · OH⁻ + CH₃COOH → CH₃COO⁻ + H₂O",assumptions:"تعليمي ماڊل: شروع ۾ ٻئي جزا 10 mmol، حجم مستقل ۽ 25 °C تي pKa = 4.76 آهي. activity، dilution ۽ گرمي پد نظرانداز آهن. بفر جي گنجائش محدود آهي.",description:"ايسيٽيٽ بفر ۾ ٿورو تيزاب يا اساس شامل ڪرڻ جو سادو ماڊل."}
};
export function calculateBufferPh(added=0,mode="acid"){
 const amount=Math.max(0,Math.min(4,Number(added)||0));
 const acidMode=mode!=="base";
 const ha=acidMode?10+amount:10-amount;
 const conjugateBase=acidMode?10-amount:10+amount;
 return {ha,conjugateBase,ph:4.76+Math.log10(conjugateBase/ha),amount,mode:acidMode?"acid":"base"};
}
export function mountBufferModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="buffer"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=bufferCopy[lang];
 const panel=makeNode("section","lesson-visualization buffer-visualization");panel.dataset.visualization="buffer";panel.setAttribute("role","region");panel.dir=lang==="en"?"ltr":"rtl";
 const heading=makeNode("h4","buffer-heading",t.title);heading.id="bufferLessonHeading";panel.setAttribute("aria-labelledby",heading.id);panel.append(heading,makeNode("p","buffer-intro",t.intro));
 const svg=makeSvg("svg",{viewBox:"0 0 360 176",class:"buffer-plot",role:"img","aria-labelledby":"bufferSvgTitle bufferSvgDesc"});
 const title=makeSvg("title",{id:"bufferSvgTitle"});title.textContent=t.title;const desc=makeSvg("desc",{id:"bufferSvgDesc"});desc.textContent=t.description;
 const label1=makeSvg("text",{x:12,y:34,fill:"#8a4a08","font-size":"11","font-weight":"700"}),label2=makeSvg("text",{x:12,y:92,fill:"#174aa8","font-size":"11","font-weight":"700"});
 const track1=makeSvg("rect",{x:12,y:43,width:260,height:18,rx:8,fill:"#f4e7d5"}),track2=makeSvg("rect",{x:12,y:101,width:260,height:18,rx:8,fill:"#dce8fb"});
 const bar1=makeSvg("rect",{x:12,y:43,width:185,height:18,rx:8,fill:"#d97706"}),bar2=makeSvg("rect",{x:12,y:101,width:185,height:18,rx:8,fill:"#2563eb"});
 const value1=makeSvg("text",{x:345,y:57,fill:"#8a4a08","font-size":"12","font-weight":"800","text-anchor":"end"}),value2=makeSvg("text",{x:345,y:115,fill:"#174aa8","font-size":"12","font-weight":"800","text-anchor":"end"});
 const scale1=makeSvg("text",{x:12,y:148,fill:"#65738c","font-size":"10"}),scale2=makeSvg("text",{x:272,y:148,fill:"#65738c","font-size":"10","text-anchor":"end"});scale1.textContent="0";scale2.textContent="14 mmol";
 svg.append(title,desc,label1,label2,track1,track2,bar1,bar2,value1,value2,scale1,scale2);panel.append(svg);
 const modes=makeNode("div","buffer-modes");modes.setAttribute("role","group");modes.setAttribute("aria-label","Choose addition");
 const acidButton=makeNode("button","buffer-mode",t.acid),baseButton=makeNode("button","buffer-mode",t.base);acidButton.type=baseButton.type="button";modes.append(acidButton,baseButton);panel.append(modes);
 const control=makeNode("div","buffer-control"),id="bufferAmount";const label=makeNode("label","",t.amount);label.htmlFor=id;
 const input=makeNode("input","");input.id=id;input.type="range";input.min="0";input.max="4";input.step="0.5";input.value="0";
 const output=makeNode("output","");output.htmlFor=id;output.textContent="0.0 mmol";label.append(output);control.append(label,input);panel.append(control);
 const readouts=makeNode("div","buffer-readouts");readouts.setAttribute("aria-live","polite");readouts.setAttribute("aria-atomic","true");
 const stat=(text)=>{const box=makeNode("article","buffer-stat");box.append(makeNode("small","",text));const value=makeNode("strong","","—");box.append(value);readouts.append(box);return value;};
 const ph=stat(t.ph),ha=stat(t.ha),a=stat(t.a);panel.append(readouts);
 const status=makeNode("p","buffer-status");status.setAttribute("aria-live","polite");status.setAttribute("aria-atomic","true");panel.append(status);
 const formula=makeNode("p","buffer-formula",t.formula);formula.dir="ltr";panel.append(formula);
 const equations=makeNode("p","buffer-equations",t.equations);equations.dir="ltr";panel.append(equations);
 panel.append(makeNode("p","buffer-assumptions",t.assumptions));
 const reset=makeNode("button","buffer-reset",t.reset);reset.type="button";panel.append(reset);
 let mode="acid";
 const update=()=>{
  const r=calculateBufferPh(input.value,mode);label1.textContent=t.ha;label2.textContent=t.a;
  bar1.setAttribute("width",String(260*r.ha/14));bar2.setAttribute("width",String(260*r.conjugateBase/14));
  value1.textContent=r.ha.toFixed(1)+" mmol";value2.textContent=r.conjugateBase.toFixed(1)+" mmol";output.textContent=r.amount.toFixed(1)+" mmol";
  ph.textContent=r.ph.toFixed(2);ha.textContent=r.ha.toFixed(1)+" mmol";a.textContent=r.conjugateBase.toFixed(1)+" mmol";
  acidButton.setAttribute("aria-pressed",String(mode==="acid"));baseButton.setAttribute("aria-pressed",String(mode==="base"));
  acidButton.classList.toggle("is-active",mode==="acid");baseButton.classList.toggle("is-active",mode==="base");
  status.textContent=(mode==="acid"?t.acidMode:t.baseMode)+": "+r.amount.toFixed(1)+" mmol; "+t.ph+" "+r.ph.toFixed(2)+".";
  desc.textContent=t.description+" "+t.ha+" "+r.ha.toFixed(1)+" mmol; "+t.a+" "+r.conjugateBase.toFixed(1)+" mmol; pH "+r.ph.toFixed(2)+".";
 };
 acidButton.addEventListener("click",()=>{mode="acid";update()});baseButton.addEventListener("click",()=>{mode="base";update()});
 input.addEventListener("input",update);reset.addEventListener("click",()=>{mode="acid";input.value="0";update()});
 update();container.append(panel);return panel;
}


const circulationCopy = {
 en: {
  title:"Double circulation explorer",description:"A simplified pathway from body tissues through the right heart and lungs to the left heart and back to the body.",intro:"Follow the main blood pathway through the heart, lungs and body one step at a time.",
  rightHeart:"Right heart",leftHeart:"Left heart",lungs:"Lungs",body:"Body tissues",
  rightAtrium:"Right atrium",rightVentricle:"Right ventricle",leftAtrium:"Left atrium",leftVentricle:"Left ventricle",
  previous:"Previous step",next:"Next step",reset:"Start again",step:"Step",of:"of",
  low:"Deoxygenated blood",high:"Oxygenated blood",
  assumptions:"Simplified main pulmonary and systemic loop; diagram is not to scale. Oxygen exchange occurs in lung and tissue capillaries. Coronary, hepatic portal and renal pathways are not drawn.",
  steps:[
   {label:"Body tissues → venae cavae → right atrium",detail:"Blood returning from body tissues has relatively little oxygen and enters the right atrium.",oxygen:"low"},
   {label:"Right atrium → tricuspid valve → right ventricle",detail:"The tricuspid valve permits one-way flow into the right ventricle and helps prevent backflow.",oxygen:"low"},
   {label:"Right ventricle → pulmonary artery → lungs",detail:"The right ventricle pumps blood to lung capillaries, where carbon dioxide leaves and oxygen enters.",oxygen:"low"},
   {label:"Lungs → pulmonary veins → left atrium",detail:"Oxygenated blood returns from the lungs through pulmonary veins to the left atrium.",oxygen:"high"},
   {label:"Left atrium → mitral valve → left ventricle",detail:"The mitral valve allows blood to enter the left ventricle and helps prevent backflow.",oxygen:"high"},
   {label:"Left ventricle → aorta → body tissues",detail:"The left ventricle pumps oxygen-rich blood through the aorta to the body; tissue exchange then begins the circuit again.",oxygen:"high"}
  ]
 },
 ur: {
  title:"دوہری گردشِ خون کا ماڈل",description:"جسم، دائیں دل، پھیپھڑوں، بائیں دل اور جسم کے درمیان خون کے راستے کا سادہ خاکہ۔",intro:"دل، پھیپھڑوں اور جسم کے درمیان خون کا بنیادی راستہ مرحلہ وار دیکھیں۔",
  rightHeart:"دایاں دل",leftHeart:"بایاں دل",lungs:"پھیپھڑے",body:"جسم کے بافتے",
  rightAtrium:"دایاں ایٹریم",rightVentricle:"دایاں وینٹریکل",leftAtrium:"بایاں ایٹریم",leftVentricle:"بایاں وینٹریکل",
  previous:"پچھلا مرحلہ",next:"اگلا مرحلہ",reset:"دوبارہ شروع کریں",step:"مرحلہ",of:"از",
  low:"آکسیجن سے کم خون",high:"آکسیجن سے بھرپور خون",
  assumptions:"یہ بنیادی پلمونری اور نظامی گردش کا سادہ خاکہ ہے، پیمانے کے مطابق نہیں۔ آکسیجن کا تبادلہ پھیپھڑوں اور جسم کی کیپلریز میں ہوتا ہے۔ کورونری، ہیپاٹک پورٹل اور گردوں کے راستے اس خاکے میں شامل نہیں۔",
  steps:[
   {label:"جسم کے بافتوں سے وریدانِ اجوف کے ذریعے خون دائیں ایٹریم میں داخل ہوتا ہے",detail:"جسم کے بافتوں سے واپس آنے والے خون میں آکسیجن نسبتاً کم ہوتی ہے اور یہ دائیں ایٹریم میں داخل ہوتا ہے۔",oxygen:"low"},
   {label:"دایاں ایٹریم → ٹرائی کسپیڈ والو → دایاں وینٹریکل",detail:"ٹرائی کسپیڈ والو خون کو دائیں وینٹریکل میں یک طرفہ گزرنے دیتا اور واپسی کے بہاؤ کو روکتا ہے۔",oxygen:"low"},
   {label:"دایاں وینٹریکل → پلمونری شریان → پھیپھڑے",detail:"دایاں وینٹریکل خون کو پھیپھڑوں کی کیپلریز تک پمپ کرتا ہے جہاں کاربن ڈائی آکسائیڈ خارج اور آکسیجن جذب ہوتی ہے۔",oxygen:"low"},
   {label:"پھیپھڑوں سے پلمونری وریدوں کے ذریعے خون بائیں ایٹریم میں آتا ہے",detail:"آکسیجن حاصل کرنے کے بعد خون پلمونری وریدوں کے ذریعے بائیں ایٹریم میں واپس آتا ہے۔",oxygen:"high"},
   {label:"بایاں ایٹریم → مائٹرل والو → بایاں وینٹریکل",detail:"مائٹرل والو خون کو بائیں وینٹریکل میں داخل ہونے دیتا اور واپسی کے بہاؤ کو روکتا ہے۔",oxygen:"high"},
   {label:"بایاں وینٹریکل → شہ رگ → جسم کے بافتے",detail:"بایاں وینٹریکل آکسیجن سے بھرپور خون شہ رگ کے ذریعے جسم تک پمپ کرتا ہے؛ بافتوں میں تبادلے کے بعد چکر دوبارہ شروع ہوتا ہے۔",oxygen:"high"}
  ]
 },
 sd: {
  title:"رت جي ٻٽي گردش جو ماڊل",description:"جسم، ساڄي دل، ڦڦڙن، کاٻي دل ۽ جسم جي وچ ۾ رت جي رستي جو سادو خاڪو.",intro:"دل، ڦڦڙن ۽ جسم جي وچ ۾ رت جو بنيادي رستو هڪ هڪ مرحلي سان ڏسو.",
  rightHeart:"ساڄو دل",leftHeart:"کاٻو دل",lungs:"ڦڦڙ",body:"جسم جون بافتون",
  rightAtrium:"ساڄو ايٽريم",rightVentricle:"ساڄو وينٽريڪل",leftAtrium:"کاٻو ايٽريم",leftVentricle:"کاٻو وينٽريڪل",
  previous:"پويون مرحلو",next:"اڳيون مرحلو",reset:"ٻيهر شروع ڪريو",step:"مرحلو",of:"مان",
  low:"آڪسيجن گهٽ رت",high:"آڪسيجن ڀرپور رت",
  assumptions:"هي بنيادي pulmonary ۽ systemic گردش جو سادو خاڪو آهي، ماپ مطابق ناهي. آڪسيجن جي مٽاسٽا ڦڦڙن ۽ جسم جي ڪيپليرين ۾ ٿئي ٿي. Coronary، hepatic portal ۽ renal رستا هن خاڪي ۾ شامل ناهن.",
  steps:[
   {label:"جسم جي بافتن مان رت venae cavae وسيلي ساڄي ايٽريم ۾ داخل ٿئي ٿو",detail:"جسم جي بافتن مان موٽندڙ رت ۾ آڪسيجن نسبتاً گهٽ هوندي آهي ۽ اهو ساڄي ايٽريم ۾ داخل ٿئي ٿو.",oxygen:"low"},
   {label:"ساڄو ايٽريم → tricuspid valve → ساڄو وينٽريڪل",detail:"Tricuspid valve رت کي ساڄي وينٽريڪل ۾ هڪ طرفو وڃڻ ڏئي ٿو ۽ پوئتي وهڻ کان روڪي ٿو.",oxygen:"low"},
   {label:"ساڄو وينٽريڪل → pulmonary artery → ڦڦڙ",detail:"ساڄو وينٽريڪل رت کي ڦڦڙن جي ڪيپليرين تائين پمپ ڪري ٿو، جتي ڪاربان ڊاءِ آڪسائيڊ ٻاهر ۽ آڪسيجن اندر اچي ٿي.",oxygen:"low"},
   {label:"ڦڦڙن مان رت pulmonary veins وسيلي کاٻي ايٽريم ۾ اچي ٿو",detail:"آڪسيجن حاصل ڪرڻ کان پوءِ رت pulmonary veins وسيلي کاٻي ايٽريم ۾ واپس اچي ٿو.",oxygen:"high"},
   {label:"کاٻو ايٽريم → mitral valve → کاٻو وينٽريڪل",detail:"Mitral valve رت کي کاٻي وينٽريڪل ۾ داخل ٿيڻ ڏئي ٿو ۽ پوئتي وهڻ کان روڪي ٿو.",oxygen:"high"},
   {label:"کاٻو وينٽريڪل → aorta → جسم جون بافتون",detail:"کاٻو وينٽريڪل آڪسيجن ڀرپور رت aorta وسيلي سڄي جسم ڏانهن پمپ ڪري ٿو؛ بافتن ۾ مٽاسٽا کان پوءِ چڪر وري شروع ٿئي ٿو.",oxygen:"high"}
  ]
 }
};
let circulationModelSequence = 0;
export function mountCirculationModel(container,{language="en"}={}) {
 if(!container||container.querySelector('[data-visualization="circulation"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=circulationCopy[lang],uid=++circulationModelSequence;
 const panel=makeNode("section","lesson-visualization circulation-visualization");
 panel.dir=lang==="en"?"ltr":"rtl";
 panel.dataset.visualization="circulation";panel.setAttribute("role","region");
 const heading=makeNode("h4","circulation-heading",t.title);heading.id="circulationHeading"+uid;
 panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","circulation-intro",t.intro));
 const svgId="circulationSvg"+uid,descId="circulationDesc"+uid,titleId="circulationTitle"+uid;
 const svg=makeSvg("svg",{id:svgId,viewBox:"0 0 360 270",class:"circulation-plot",role:"img","aria-labelledby":titleId+" "+descId});
 const svgTitle=makeSvg("title",{id:titleId});svgTitle.textContent=t.title;
 const svgDesc=makeSvg("desc",{id:descId});svgDesc.textContent=t.description;
 const defs=makeSvg("defs");
 const addMarker=(id,color)=>{const marker=makeSvg("marker",{id,viewBox:"0 0 10 10",refX:"8",refY:"5",markerWidth:"6",markerHeight:"6",orient:"auto"});marker.append(makeSvg("path",{d:"M0 0 L10 5 L0 10 z",fill:color}));defs.append(marker);};
 addMarker("circulationBlueArrow"+uid,"#2676bf");addMarker("circulationRedArrow"+uid,"#c84d48");
 svg.append(defs,svgTitle,svgDesc,makeSvg("rect",{x:5,y:5,width:350,height:260,rx:14,fill:"#fbfdff",stroke:"#e3ebf6","stroke-width":"1"}));
 const text=(x,y,value,size=11,weight=700,fill="#294264",anchor="middle")=>{const el=makeSvg("text",{x,y,"font-size":size,"font-weight":weight,fill,"text-anchor":anchor});el.textContent=value;return el;};
 svg.append(text(90,87,t.rightHeart,10,800,"#3678bd"),text(270,87,t.leftHeart,10,800,"#c35d54"));
 const route=[
  {d:"M120 236 C55 236 18 220 18 114",oxygen:"low"},
  {d:"M90 133 L90 150",oxygen:"low"},
  {d:"M160 169 C190 169 190 40 120 40",oxygen:"low"},
  {d:"M240 40 C270 40 270 70 270 95",oxygen:"high"},
  {d:"M270 133 L270 150",oxygen:"high"},
  {d:"M200 169 C200 205 240 205 240 236",oxygen:"high"}
 ];
 const paths=route.map((item)=>{const p=makeSvg("path",{d:item.d,fill:"none",stroke:"#8ea2bc","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round",opacity:"0.55","marker-end":"url(#"+(item.oxygen==="low"?"circulationBlueArrow":"circulationRedArrow")+uid+")"});if(item.oxygen==="low")p.setAttribute("stroke-dasharray","7 5");svg.append(p);return p;});
 const box=(x,y,w,h,label,fill,stroke)=>{svg.append(makeSvg("rect",{x,y,width:w,height:h,rx:10,fill,stroke,"stroke-width":"2"}),text(x+w/2,y+h/2+4,label,10,750,"#233a5f"));};
 box(120,18,120,44,t.lungs,"#eaf5ff","#5d98c8");
 box(20,95,140,38,t.rightAtrium,"#e8f3ff","#4a83ba");
 box(20,150,140,38,t.rightVentricle,"#e8f3ff","#4a83ba");
 box(200,95,140,38,t.leftAtrium,"#fff0ed","#c76d62");
 box(200,150,140,38,t.leftVentricle,"#fff0ed","#c76d62");
 box(120,218,120,36,t.body,"#f1f5f9","#71839b");
 const legend=makeNode("div","circulation-legend");
 const lowLegend=makeNode("span","circulation-low",t.low),highLegend=makeNode("span","circulation-high",t.high);
 legend.setAttribute("aria-label",t.low+"; "+t.high);legend.append(lowLegend,highLegend);panel.append(svg,legend);
 const readout=makeNode("div","circulation-readout");readout.setAttribute("aria-live","polite");readout.setAttribute("aria-atomic","true");
 const stepLabel=makeNode("strong","circulation-step-label",""),detail=makeNode("p","circulation-step-detail","");
 stepLabel.dir=lang==="en"?"ltr":"rtl";detail.dir=lang==="en"?"ltr":"rtl";
 readout.append(stepLabel,detail);panel.append(readout);
 const controls=makeNode("div","circulation-controls");
 const previous=makeNode("button","circulation-button",t.previous),next=makeNode("button","circulation-button",t.next),reset=makeNode("button","circulation-button circulation-reset",t.reset);
 for(const button of [previous,next,reset])button.type="button";
 previous.setAttribute("aria-controls",svgId);next.setAttribute("aria-controls",svgId);reset.setAttribute("aria-controls",svgId);
 controls.append(previous,next,reset);panel.append(controls,makeNode("p","circulation-assumptions",t.assumptions));
 let active=0;
 const update=()=>{
  const step=t.steps[active];
  paths.forEach((path,index)=>{const selected=index===active;const color=route[index].oxygen==="low"?"#2676bf":"#c84d48";path.setAttribute("stroke",selected?color:"#9aabc0");path.setAttribute("stroke-width",selected?"4":"2.5");path.setAttribute("opacity",selected?"1":"0.45");});
  stepLabel.textContent=t.step+" "+(active+1)+" "+t.of+" "+t.steps.length+": "+step.label+" · "+(step.oxygen==="low"?t.low:t.high);
  detail.textContent=step.detail;
  previous.disabled=active===0;next.disabled=active===t.steps.length-1;
  svgDesc.textContent=t.title+". "+step.label+". "+step.detail;
 };
 previous.addEventListener("click",()=>{active=Math.max(0,active-1);update();});
 next.addEventListener("click",()=>{active=Math.min(t.steps.length-1,active+1);update();});
 reset.addEventListener("click",()=>{active=0;update();});
 update();container.append(panel);return panel;
}

const nephronCopy = {
 en:{title:"Nephron explorer",intro:"Follow filtrate through a nephron and see where water, useful solutes and wastes move.",previous:"Previous step",next:"Next step",reset:"Start again",step:"Step",of:"of",blood:"Blood",filtrate:"Filtrate",reabsorbed:"Reabsorbed to blood",glomerulus:"Glomerulus",capsule:"Bowman's capsule",pct:"PCT",loop:"Loop of Henle",dct:"DCT",collecting:"Collecting duct",pelvis:"Renal pelvis",urine:"Urine",assumptions:"Simplified pathway, not to scale. Nephron segments have different permeability and transport properties; actual rates vary with hydration, hormones and physiological state.",stages:[
{label:"Glomerular filtration",detail:"Blood pressure filters water and small solutes from glomerular capillaries into Bowman's capsule. Blood cells and most large plasma proteins remain in the blood."},
{label:"Selective reabsorption in the PCT",detail:"The proximal convoluted tubule returns nearly all filtered glucose and amino acids, plus much of the filtered water and useful ions, to surrounding capillaries."},
{label:"Loop of Henle and the medullary gradient",detail:"The descending limb allows water to leave the filtrate. The ascending limb reabsorbs sodium chloride but is relatively impermeable to water, helping establish the medullary osmotic gradient."},
{label:"Distal adjustment and ADH",detail:"The distal tubule fine-tunes ion and acid-base balance. ADH can increase water permeability in the collecting duct, allowing more water to return to blood."},
{label:"Urine drainage",detail:"The remaining fluid becomes urine. It passes through collecting ducts to the renal pelvis, ureter, bladder and urethra."}]},
 ur:{title:"نیفرون کا تعاملی ماڈل",intro:"نیفرون میں فلٹریٹ کا راستہ دیکھیں اور سمجھیں کہ پانی، مفید مادے اور فضلات کہاں منتقل ہوتے ہیں۔",previous:"پچھلا مرحلہ",next:"اگلا مرحلہ",reset:"دوبارہ شروع کریں",step:"مرحلہ",of:"از",blood:"خون",filtrate:"فلٹریٹ",reabsorbed:"خون میں واپس جذب",glomerulus:"گلومیرولس",capsule:"بومینز کیپسول",pct:"PCT",loop:"لوپ آف ہینلے",dct:"DCT",collecting:"کلیکٹنگ ڈکٹ",pelvis:"رینل پیلوس",urine:"پیشاب",assumptions:"یہ سادہ خاکہ پیمانے کے مطابق نہیں۔ نیفرون کے مختلف حصوں کی نفوذ پذیری اور نقل و حمل مختلف ہوتی ہے؛ اصل رفتار جسم میں پانی، ہارمونز اور جسمانی حالت کے مطابق بدلتی ہے۔",stages:[
{label:"گلومیرولر فلٹریشن",detail:"خون کا دباؤ پانی اور چھوٹے حل شدہ مادوں کو گلومیرولر کیپلریز سے بومینز کیپسول میں منتقل کرتا ہے۔ خون کے خلیات اور زیادہ تر بڑے پلازما پروٹین خون میں رہتے ہیں۔"},
{label:"PCT میں منتخب دوبارہ جذب",detail:"قریب کی پیچ دار نالی تقریباً تمام فلٹر شدہ گلوکوز اور امینو ایسڈز، نیز زیادہ پانی اور ضروری آئن، اردگرد کی کیپلریز میں واپس پہنچاتی ہے۔"},
{label:"لوپ آف ہینلے اور میڈولا کی اسماتی ڈھلوان",detail:"نزولی حصہ پانی کو فلٹریٹ سے باہر جانے دیتا ہے۔ صعودی حصہ سوڈیم کلورائیڈ دوبارہ جذب کرتا ہے مگر پانی کے لیے نسبتاً غیر نفوذ پذیر ہوتا ہے، جس سے میڈولا کی اسماتی ڈھلوان قائم کرنے میں مدد ملتی ہے۔"},
{label:"DCT میں تبدیلی اور ADH",detail:"دور کی نالی آئنوں اور تیزاب و اساس کے توازن کو باریک طور پر منظم کرتی ہے۔ ADH کلیکٹنگ ڈکٹ میں پانی کی نفوذ پذیری بڑھا سکتا ہے، جس سے زیادہ پانی خون میں واپس جاتا ہے۔"},
{label:"پیشاب کا اخراج",detail:"باقی مائع پیشاب بن جاتا ہے۔ یہ کلیکٹنگ ڈکٹس سے رینل پیلوس، یوریٹر، مثانے اور یوریتھرا تک جاتا ہے۔"}]},
 sd:{title:"نيڦرون جو تعاملي ماڊل",intro:"نيڦرون مان فلٽريٽ جو رستو ڏسو ۽ سمجهو ته پاڻي، فائديمند مادا ۽ فضلا ڪٿي منتقل ٿين ٿا۔",previous:"پويون مرحلو",next:"اڳيون مرحلو",reset:"ٻيهر شروع ڪريو",step:"مرحلو",of:"مان",blood:"رت",filtrate:"فلٽريٽ",reabsorbed:"رت ۾ واپس جذب",glomerulus:"گلوميرولس",capsule:"Bowman's capsule",pct:"PCT",loop:"Loop of Henle",dct:"DCT",collecting:"Collecting duct",pelvis:"Renal pelvis",urine:"پيشاب",assumptions:"هي سادو خاڪو ماپ مطابق ناهي۔ نيڦرون جي حصن ۾ نفوذ پذيري ۽ مادو منتقل ڪرڻ جون خاصيتون مختلف آهن؛ اصل رفتار پاڻي، هارمونن ۽ جسماني حالت مطابق بدلجي ٿي۔",stages:[
{label:"Glomerular filtration",detail:"رت جو دٻاءُ پاڻي ۽ ننڍن حل ٿيل مادن کي glomerular capillaries مان Bowman's capsule ۾ منتقل ڪري ٿو۔ رت جا خليا ۽ گهڻا وڏا plasma proteins رت ۾ رهن ٿا۔"},
{label:"PCT ۾ چونڊيل ٻيهر جذب",detail:"Proximal convoluted tubule لڳ ڀڳ سمورو فلٽر ٿيل گلوڪوز ۽ amino acids، گڏوگڏ گهڻو پاڻي ۽ ضروري آئن، ڀرپاسي جي capillaries ڏانهن واپس موڪلي ٿي۔"},
{label:"Loop of Henle ۽ medullary gradient",detail:"لهندڙ حصو پاڻي کي فلٽريٽ مان ٻاهر وڃڻ ڏئي ٿو۔ چڙهندڙ حصو sodium chloride واپس جذب ڪري ٿو پر پاڻيءَ لاءِ نسبتاً غير نفوذ پذير آهي، جنهن سان medullary osmotic gradient ٺهي ٿي۔"},
{label:"DCT جي ترتيب ۽ ADH",detail:"Distal tubule آئنن ۽ acid-base توازن کي وڌيڪ ترتيب ڏئي ٿي۔ ADH، collecting duct ۾ پاڻيءَ جي نفوذ پذيري وڌائي سگهي ٿو، جنهن سان وڌيڪ پاڻي رت ۾ واپس وڃي ٿو۔"},
{label:"پيشاب جي نيڪال",detail:"باقي مائع پيشاب بڻجي ٿو۔ اهو collecting ducts مان renal pelvis، ureter، bladder ۽ urethra ڏانهن وڃي ٿو۔"}]}
};
let nephronModelSequence=0;
export function mountNephronModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="nephron"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=nephronCopy[lang],uid=++nephronModelSequence;
 const panel=makeNode("section","lesson-visualization nephron-visualization");panel.dataset.visualization="nephron";panel.setAttribute("role","region");panel.dir=lang==="en"?"ltr":"rtl";
 const heading=makeNode("h4","nephron-heading",t.title);heading.id="nephronHeading"+uid;panel.setAttribute("aria-labelledby",heading.id);panel.append(heading,makeNode("p","nephron-intro",t.intro));
 const titleId="nephronSvgTitle"+uid,descId="nephronSvgDesc"+uid;
 const svg=makeSvg("svg",{viewBox:"0 0 360 300",class:"nephron-plot",role:"img","aria-labelledby":titleId+" "+descId});
 const svgTitle=makeSvg("title",{id:titleId});svgTitle.textContent=t.title;const svgDesc=makeSvg("desc",{id:descId});svgDesc.textContent=t.stages[0].detail;
 const defs=makeSvg("defs");
 const marker=makeSvg("marker",{id:"nephronArrow"+uid,viewBox:"0 0 10 10",refX:"8",refY:"5",markerWidth:"6",markerHeight:"6",orient:"auto"});marker.append(makeSvg("path",{d:"M0 0 L10 5 L0 10 z",fill:"#2876c7"}));defs.append(marker);
 const greenMarker=makeSvg("marker",{id:"nephronGreenArrow"+uid,viewBox:"0 0 10 10",refX:"8",refY:"5",markerWidth:"5",markerHeight:"5",orient:"auto"});greenMarker.append(makeSvg("path",{d:"M0 0 L10 5 L0 10 z",fill:"#16875a"}));defs.append(greenMarker);
 svg.append(defs,makeSvg("rect",{x:4,y:4,width:352,height:292,rx:14,fill:"#fbfdff",stroke:"#e2eaf5"}));
 const label=(x,y,value,size=9,fill="#314767",anchor="middle")=>{const el=makeSvg("text",{x,y,"font-size":size,"font-weight":"750",fill,"text-anchor":anchor});el.textContent=value;return el;};
 svg.append(label(10,22,t.blood,9,"#a33e45","start"));
 const bloodPath=makeSvg("path",{d:"M12 54 C28 54 34 64 46 64 M108 64 C126 44 143 46 157 62 C174 80 186 94 202 98",fill:"none",stroke:"#c84d48","stroke-width":"4","stroke-linecap":"round"});svg.append(bloodPath);
 const capsule=makeSvg("ellipse",{cx:78,cy:70,rx:42,ry:34,fill:"#f1ebff",stroke:"#8a6bc0","stroke-width":"2"});
 const glomerulus=makeSvg("path",{d:"M48 72 C52 48 66 49 70 69 C74 90 88 88 91 66 C95 48 108 55 107 73",fill:"none",stroke:"#c84d48","stroke-width":"4","stroke-linecap":"round"});
 svg.append(capsule,glomerulus,label(78,32,t.glomerulus,8,"#67469c"),label(78,112,t.capsule,8,"#67469c"));
 const pct=makeSvg("path",{d:"M118 78 C144 78 160 88 160 109 C160 130 139 136 136 154",fill:"none",stroke:"#2876c7","stroke-width":"7","stroke-linecap":"round","marker-end":"url(#nephronArrow"+uid+")"});
 const loop=makeSvg("path",{d:"M136 154 C119 184 121 228 155 237 C190 247 207 224 207 194 C207 174 204 159 207 145",fill:"none",stroke:"#2876c7","stroke-width":"7","stroke-linecap":"round","marker-end":"url(#nephronArrow"+uid+")"});
 const dct=makeSvg("path",{d:"M207 145 C214 122 231 119 248 127 C265 135 267 149 280 150",fill:"none",stroke:"#2876c7","stroke-width":"7","stroke-linecap":"round","marker-end":"url(#nephronArrow"+uid+")"});
 const collecting=makeSvg("path",{d:"M280 150 C282 182 282 222 282 253",fill:"none",stroke:"#2876c7","stroke-width":"7","stroke-linecap":"round","marker-end":"url(#nephronArrow"+uid+")"});
 const pelvis=makeSvg("path",{d:"M282 253 L322 274",fill:"none",stroke:"#2876c7","stroke-width":"7","stroke-linecap":"round","marker-end":"url(#nephronArrow"+uid+")"});
 const reabsorption1=makeSvg("path",{d:"M151 112 L177 91",fill:"none",stroke:"#16875a","stroke-width":"2.5","stroke-dasharray":"4 3","marker-end":"url(#nephronGreenArrow"+uid+")"});
 const reabsorption2=makeSvg("path",{d:"M151 178 L178 163",fill:"none",stroke:"#16875a","stroke-width":"2.5","stroke-dasharray":"4 3","marker-end":"url(#nephronGreenArrow"+uid+")"});
 svg.append(pct,loop,dct,collecting,pelvis,reabsorption1,reabsorption2);
 svg.append(label(146,69,t.pct,9,"#1b5790"),label(161,218,t.loop,9,"#1b5790"),label(246,108,t.dct,9,"#1b5790"),label(300,197,t.collecting,8,"#1b5790"),label(323,291,t.pelvis,8,"#1b5790"));
 const legend=makeNode("div","nephron-legend");legend.setAttribute("aria-label",t.blood+"; "+t.filtrate+"; "+t.reabsorbed);
 legend.append(makeNode("span","nephron-blood",t.blood),makeNode("span","nephron-filtrate",t.filtrate),makeNode("span","nephron-reabsorbed",t.reabsorbed));panel.append(svg,legend);
 const readout=makeNode("div","nephron-readout");readout.setAttribute("aria-live","polite");readout.setAttribute("aria-atomic","true");
 const stepLabel=makeNode("strong","nephron-step-label",""),detail=makeNode("p","nephron-step-detail","");readout.append(stepLabel,detail);panel.append(readout);
 const controls=makeNode("div","nephron-controls");controls.setAttribute("role","group");controls.setAttribute("aria-label",t.title);
 const previous=makeNode("button","nephron-button",t.previous),next=makeNode("button","nephron-button",t.next),reset=makeNode("button","nephron-button nephron-reset",t.reset);
 for(const button of [previous,next,reset]){button.type="button";button.setAttribute("aria-controls",titleId);}
 controls.append(previous,next,reset);panel.append(controls,makeNode("p","nephron-assumptions",t.assumptions));
 const stagePaths=[{path:capsule,stages:[0]},{path:glomerulus,stages:[0]},{path:pct,stages:[1]},{path:loop,stages:[2]},{path:dct,stages:[3]},{path:collecting,stages:[3,4]},{path:pelvis,stages:[4]}];
 let active=0;
 const update=()=>{stagePaths.forEach(item=>{const selected=item.stages.includes(active);item.path.setAttribute("stroke",selected?(item.path===capsule?"#7c55b8":item.path===glomerulus?"#a94343":"#0757c9"):"#9aadc6");item.path.setAttribute("opacity",selected?"1":"0.48");item.path.setAttribute("stroke-width",selected?"8":item.path===capsule?"2":"6");});
  const stage=t.stages[active];stepLabel.textContent=t.step+" "+(active+1)+" "+t.of+" "+t.stages.length+": "+stage.label;detail.textContent=stage.detail;previous.disabled=active===0;next.disabled=active===t.stages.length-1;svgDesc.textContent=t.title+". "+stage.label+". "+stage.detail;};
 previous.addEventListener("click",()=>{active=Math.max(0,active-1);update()});next.addEventListener("click",()=>{active=Math.min(t.stages.length-1,active+1);update()});reset.addEventListener("click",()=>{active=0;update()});
 update();container.append(panel);return panel;
}


const isotopeCopy = {
 en:{title:"Isotope abundance explorer",intro:"Change the percentage of two illustrative isotopes and see how their weighted mean changes.",abundance:"Isotope A abundance",isotopeA:"Isotope A · mass 35",isotopeB:"Isotope B · mass 37",result:"Illustrative relative atomic mass",formula:"Weighted-mean calculation",note:"Teaching model only: mass numbers 35 and 37 are used with a complementary pair of percentages. Real isotope masses are not exact whole numbers and actual abundances depend on the element and sample.",reset:"Reset to 75% / 25%",description:"Two isotope bars show their relative abundances. The weighted mean is calculated from mass numbers 35 and 37."},
 ur:{title:"آئسوٹوپ کی کثرت کا ماڈل",intro:"دو فرضی آئسوٹوپس کی فیصد تبدیل کریں اور دیکھیں کہ وزنی اوسط کیسے بدلتی ہے۔",abundance:"آئسوٹوپ A کی کثرت",isotopeA:"آئسوٹوپ A · کمیت 35",isotopeB:"آئسوٹوپ B · کمیت 37",result:"مثالی نسبتی ایٹمی کمیت",formula:"وزنی اوسط کا حساب",note:"یہ صرف تدریسی ماڈل ہے: کمیت 35 اور 37 کے ساتھ دو تکمیلی فیصد استعمال کیے گئے ہیں۔ حقیقی آئسوٹوپی کمیتیں مکمل عدد نہیں ہوتیں اور اصل کثرت عنصر اور نمونے کے مطابق بدل سکتی ہے۔",reset:"75% / 25% پر واپس جائیں",description:"دو بار آئسوٹوپس کی نسبتی کثرت دکھاتے ہیں۔ وزنی اوسط کمیت 35 اور 37 سے نکالی جاتی ہے۔"},
 sd:{title:"آئسوٽوپ ڪثرت جو ماڊل",intro:"ٻن فرضي آئسوٽوپس جو سيڪڙو بدلايو ۽ ڏسو ته وزني سراسري ڪيئن بدلجي ٿي۔",abundance:"آئسوٽوپ A جي ڪثرت",isotopeA:"آئسوٽوپ A · ماس 35",isotopeB:"آئسوٽوپ B · ماس 37",result:"مثالي نسبتي ايٽمي ماس",formula:"وزني سراسري جو حساب",note:"هي رڳو تدريسي ماڊل آهي: ماس 35 ۽ 37 سان ٻه مڪمل ڪندڙ سيڪڙو استعمال ڪيا ويا آهن۔ حقيقي آئسوٽوپي ماس مڪمل عدد نه هوندي آهي ۽ اصل ڪثرت عنصر ۽ نموني مطابق بدلجي سگهي ٿي۔",reset:"75% / 25% تي واپس وڃو",description:"ٻه بار آئسوٽوپس جي نسبتي ڪثرت ڏيکارين ٿا۔ وزني سراسري ماس 35 ۽ 37 مان ڪڍي وڃي ٿي۔"}
};
let isotopeModelSequence=0;
export function calculateRelativeAtomicMass(massA=35,massB=37,abundanceA=75){const a=Math.max(0,Math.min(100,Number(abundanceA)||0))/100;return Number(massA)*a+Number(massB)*(1-a);}
export function mountIsotopeAbundanceModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="isotope-abundance"]'))return null;
 const lang=["en","ur","sd"].includes(language)?language:"en",t=isotopeCopy[lang],uid=++isotopeModelSequence;
 const panel=makeNode("section","lesson-visualization isotope-visualization");panel.dataset.visualization="isotope-abundance";panel.setAttribute("role","region");panel.dir=lang==="en"?"ltr":"rtl";
 const heading=makeNode("h4","isotope-heading",t.title);heading.id="isotopeHeading"+uid;panel.setAttribute("aria-labelledby",heading.id);panel.append(heading,makeNode("p","isotope-intro",t.intro));
 const controls=makeNode("div","isotope-controls"),sliderId="isotopeAbundance"+uid,label=makeNode("label","isotope-control-label",t.abundance),output=makeNode("output","isotope-value","75%");
 label.htmlFor=sliderId;output.htmlFor=sliderId;label.append(output);
 const slider=makeNode("input","isotope-range");slider.type="range";slider.id=sliderId;slider.min="0";slider.max="100";slider.step="1";slider.value="75";slider.setAttribute("aria-describedby","isotopeModelNote"+uid);controls.append(label,slider);panel.append(controls);
 const titleId="isotopeSvgTitle"+uid,descId="isotopeSvgDesc"+uid,plot=makeSvg("svg",{viewBox:"0 0 360 132",class:"isotope-plot",role:"img","aria-labelledby":titleId+" "+descId});
 const svgTitle=makeSvg("title",{id:titleId});svgTitle.textContent=t.title;const svgDesc=makeSvg("desc",{id:descId});svgDesc.textContent=t.description;
 const text=(x,y,value,anchor="start")=>{const el=makeSvg("text",{x,y,fill:"#40516c","font-size":"10","font-weight":"700","text-anchor":anchor});el.textContent=value;return el;};
 const bgA=makeSvg("rect",{x:126,y:28,width:190,height:18,rx:8,fill:"#e5ebf4"}),bgB=makeSvg("rect",{x:126,y:82,width:190,height:18,rx:8,fill:"#e5ebf4"});
 const barA=makeSvg("rect",{x:126,y:28,width:142.5,height:18,rx:8,fill:"#3157d5"}),barB=makeSvg("rect",{x:126,y:82,width:47.5,height:18,rx:8,fill:"#15966b"});
 const labelA=text(8,41,t.isotopeA),labelB=text(8,95,t.isotopeB),percentA=text(350,41,"75%","end"),percentB=text(350,95,"25%","end");
 plot.append(svgTitle,svgDesc,bgA,bgB,barA,barB,labelA,labelB,percentA,percentB);panel.append(plot);
 const readouts=makeNode("div","isotope-readouts");readouts.setAttribute("aria-live","polite");readouts.setAttribute("aria-atomic","true");
 const result=makeNode("strong","isotope-result","35.50"),resultLabel=makeNode("span","isotope-result-label",t.result);readouts.append(resultLabel,result);panel.append(readouts);
 const formula=makeNode("p","isotope-formula","");panel.append(makeNode("p","isotope-formula-label",t.formula),formula);
 const note=makeNode("p","isotope-note",t.note);note.id="isotopeModelNote"+uid;panel.append(note);
 const reset=makeNode("button","isotope-reset",t.reset);reset.type="button";reset.setAttribute("aria-controls",sliderId);panel.append(reset);
 const update=()=>{const a=Number(slider.value),b=100-a,mean=calculateRelativeAtomicMass(35,37,a);output.textContent=a+"%";barA.setAttribute("width",String(190*a/100));barB.setAttribute("width",String(190*b/100));percentA.textContent=a+"%";percentB.textContent=b+"%";result.textContent=mean.toFixed(2);formula.textContent="Ar = (35 × "+a+" + 37 × "+b+") ÷ 100 = "+mean.toFixed(2);svgDesc.textContent=t.description+" "+t.isotopeA+": "+a+"%. "+t.isotopeB+": "+b+"%.";};
 slider.addEventListener("input",update);reset.addEventListener("click",()=>{slider.value="75";update();slider.focus()});update();container.append(panel);return panel;
}


const cellStructureCopy = {
 en: {
  title:"Explore eukaryotic cell structures",
  intro:"Switch between a typical plant cell and an animal cell, then select a structure to connect its position with its function.",
  cellType:"Cell type",plant:"Plant cell",animal:"Animal cell",select:"Select a structure",selected:"Selected structure",
  note:"Simplified schematic, not to scale. Specialised cells may differ in shape and organelle content.",
  svgTitle:"Simplified plant and animal cell diagrams",
  svgDescription:"A selectable schematic of a typical plant cell and animal cell. Choose a structure in the list to read its main function.",
  structures:{
   cellWall:{name:"Cell wall",detail:"A strong, cellulose-rich outer layer that supports the plant cell, helps it keep its shape and resists excess water uptake."},
   cellMembrane:{name:"Cell membrane",detail:"A selectively permeable phospholipid bilayer with proteins. It regulates exchange and helps cells receive signals."},
   nucleus:{name:"Nucleus",detail:"The nucleus contains most of the cell's DNA and helps regulate gene expression and cell activities."},
   nucleolus:{name:"Nucleolus",detail:"The nucleolus makes ribosomal RNA and assembles ribosomal subunits before they leave the nucleus."},
   mitochondria:{name:"Mitochondria",detail:"Mitochondria carry out key stages of aerobic respiration and produce much of the ATP used by the cell."},
   ribosomes:{name:"Ribosomes",detail:"Ribosomes translate messenger RNA and assemble amino acids into proteins."},
   roughER:{name:"Rough endoplasmic reticulum (RER)",detail:"Ribosome-studded rough ER helps make and fold proteins destined for membranes, organelles or secretion."},
   smoothER:{name:"Smooth endoplasmic reticulum (SER)",detail:"Smooth ER synthesises lipids, participates in detoxification and can store calcium ions."},
   golgi:{name:"Golgi apparatus",detail:"The Golgi modifies, sorts and packages proteins and lipids into vesicles for delivery."},
   lysosome:{name:"Lysosome",detail:"Lysosomes contain digestive enzymes that break down material and recycle worn-out cell components."},
   peroxisome:{name:"Peroxisome",detail:"Peroxisomes carry out oxidation reactions and use catalase to break down harmful hydrogen peroxide."},
   chloroplast:{name:"Chloroplast",detail:"Chloroplasts contain chlorophyll and convert light energy into chemical energy during photosynthesis."},
   vacuole:{name:"Central vacuole",detail:"The large plant-cell vacuole stores water and dissolved substances; its contents help maintain turgor pressure."},
   centriole:{name:"Centrioles",detail:"Centrioles help organise microtubules in many animal cells, including the organisation of the centrosome."},
   cytoskeleton:{name:"Cytoskeleton",detail:"A network of protein filaments that supports cell shape and helps movement and intracellular transport."},
   glyoxysome:{name:"Glyoxysome",detail:"In germinating oil-rich seeds, glyoxysomes help convert stored lipids into compounds that can support seedling growth."}
  }
 },
 ur: {
  title:"یوکاریوٹک خلیے کی ساختیں دریافت کریں",
  intro:"عام پودے اور جانور کے خلیے میں تبدیلی کریں، پھر کسی ساخت کو منتخب کر کے اس کا مقام اور کام سمجھیں۔",
  cellType:"خلیے کی قسم",plant:"پودے کا خلیہ",animal:"جانور کا خلیہ",select:"ایک ساخت منتخب کریں",selected:"منتخب ساخت",
  note:"یہ سادہ خاکہ ہے، پیمانے کے مطابق نہیں۔ مخصوص خلیوں کی شکل اور عضیوں کی موجودگی مختلف ہو سکتی ہے۔",
  svgTitle:"پودے اور جانور کے خلیے کے سادہ خاکے",
  svgDescription:"پودے اور جانور کے خلیے کا قابلِ انتخاب خاکہ۔ فہرست سے ساخت منتخب کریں اور اس کا بنیادی کام پڑھیں۔",
  structures:{
   cellWall:{name:"خلوی دیوار",detail:"سیلولوز سے بنی مضبوط بیرونی تہہ پودے کے خلیے کو سہارا دیتی، شکل برقرار رکھتی اور زیادہ پانی کے دباؤ کا مقابلہ کرتی ہے۔"},
   cellMembrane:{name:"خلوی جھلی",detail:"فاسفولیپڈ کی دوہری تہہ اور پروٹینز پر مشتمل منتخب نفوذ پذیر جھلی مادّوں کے تبادلے اور سگنلز کو منظم کرتی ہے۔"},
   nucleus:{name:"مرکزہ",detail:"مرکزے میں خلیے کا زیادہ تر DNA ہوتا ہے اور یہ جین کے اظہار اور خلیے کی سرگرمیوں کو منظم کرنے میں مدد دیتا ہے۔"},
   nucleolus:{name:"نیوکلیولس",detail:"نیوکلیولس رائبوسومل RNA بناتا اور رائبوسوم کی ذیلی اکائیاں تیار کرتا ہے۔"},
   mitochondria:{name:"مائٹوکانڈریا",detail:"مائٹوکانڈریا ہوائی تنفس کے اہم مراحل انجام دیتے اور خلیے کے استعمال کے لیے ATP بناتے ہیں۔"},
   ribosomes:{name:"رائبوسوم",detail:"رائبوسوم میسنجر RNA کی ہدایات کے مطابق امائنو ایسڈز جوڑ کر پروٹین بناتے ہیں۔"},
   roughER:{name:"رف اینڈوپلازمک ریٹیکولم (RER)",detail:"رائبوسوم والے رف ER جھلیوں، عضیوں یا اخراج کے لیے پروٹین بنانے اور درست تہہ بندی میں مدد دیتا ہے۔"},
   smoothER:{name:"اسموتھ اینڈوپلازمک ریٹیکولم (SER)",detail:"اسموتھ ER چکنائیاں بناتا، بعض کیمیائی مادّوں کے اخراج میں مدد دیتا اور کیلشیم ذخیرہ کر سکتا ہے۔"},
   golgi:{name:"گالجی اپریٹس",detail:"گالجی پروٹین اور چکنائی میں تبدیلی کرتا، انہیں چھانٹتا اور ویسیکلز میں پیک کر کے منزل تک بھیجتا ہے۔"},
   lysosome:{name:"لائسوسوم",detail:"لائسوسوم کے خامرے مادّوں کو توڑتے اور پرانے یا خراب خلیاتی اجزا کو دوبارہ قابلِ استعمال بناتے ہیں۔"},
   peroxisome:{name:"پیروکسی سوم",detail:"پیروکسی سوم آکسیڈیشن کے عمل انجام دیتا ہے؛ اس کا کیٹالیز خامرہ نقصان دہ ہائیڈروجن پرآکسائیڈ توڑتا ہے۔"},
   chloroplast:{name:"کلوروپلاسٹ",detail:"کلوروپلاسٹ میں کلوروفل ہوتا ہے اور ضیائی تالیف کے دوران روشنی کی توانائی کو کیمیائی توانائی میں بدلتا ہے۔"},
   vacuole:{name:"مرکزی ویکیول",detail:"پودے کے خلیے کا بڑا ویکیول پانی اور حل شدہ مادّے ذخیرہ کرتا ہے اور خلیے کا تناؤ برقرار رکھنے میں مدد دیتا ہے۔"},
   centriole:{name:"سینٹریولز",detail:"بہت سے جانوروں کے خلیوں میں سینٹریولز مائیکروٹیوبیولز کی تنظیم میں مدد دیتے ہیں۔"},
   cytoskeleton:{name:"سائٹو اسکیلیٹن",detail:"پروٹین ریشوں کا جال خلیے کی شکل کو سہارا دیتا اور حرکت و اندرونی نقل و حمل میں مدد کرتا ہے۔"},
   glyoxysome:{name:"گلائی آکسی سوم",detail:"تیل والے بیج کے اگنے کے دوران گلائی آکسی سوم ذخیرہ شدہ چکنائی کو ایسے مرکبات میں بدلنے میں مدد دیتا ہے جو پودے کی ابتدائی نشوونما میں کام آتے ہیں۔"}
  }
 },
 sd: {
  title:"يوڪاريوٽڪ خليي جون بناوتون ڳوليو",
  intro:"ٻوٽي ۽ جانور جي عام خليي ۾ مٽايو، پوءِ ڪا بناوت چونڊي ان جي جاءِ ۽ ڪم سمجهو۔",
  cellType:"خليي جو قسم",plant:"ٻوٽي جو خليو",animal:"جانور جو خليو",select:"ڪا بناوت چونڊيو",selected:"چونڊيل بناوت",
  note:"هي سادو خاڪو آهي، حقيقي ماپ مطابق ناهي۔ خاص خلين جي شڪل ۽ عضين جي موجودگي مختلف ٿي سگهي ٿي۔",
  svgTitle:"ٻوٽي ۽ جانور جي خليي جا سادا خاڪا",
  svgDescription:"ٻوٽي ۽ جانور جي خليي جو چونڊ لائق خاڪو۔ فهرست مان بناوت چونڊيو ۽ ان جو بنيادي ڪم پڙهو۔",
  structures:{
   cellWall:{name:"خلوي ڀت",detail:"سيلولوز واري مضبوط ٻاهرين تهه ٻوٽي جي خليي کي سهارو ڏئي ٿي، شڪل قائم رکي ٿي ۽ وڌيڪ پاڻيءَ جي دٻاءَ کي روڪي ٿي۔"},
   cellMembrane:{name:"خلوي جھلي",detail:"فاسفوليپڊ جي ٻٽي تهه ۽ پروٽينن واري چونڊ نفوذ پذير جھلي مادن جي اچ وڃ ۽ سگنلن کي منظم ڪري ٿي۔"},
   nucleus:{name:"مرڪز",detail:"مرڪز ۾ خليي جو گهڻو DNA هوندو آهي ۽ اهو جين جي اظهار ۽ خليي جي سرگرمين کي منظم ڪرڻ ۾ مدد ڪري ٿو۔"},
   nucleolus:{name:"نيوڪليولس",detail:"نيوڪليولس رائبوسومل RNA ٺاهي ٿو ۽ رائبوسوم جون ننڍيون اڪايون تيار ڪري ٿو۔"},
   mitochondria:{name:"مائٽوڪانڊريا",detail:"مائٽوڪانڊريا هوا واري تنفس جا اهم مرحلا هلائي خليي لاءِ ATP ٺاهين ٿا۔"},
   ribosomes:{name:"رائبوسوم",detail:"رائبوسوم ميسينجر RNA جي هدايتن موجب امائنو ايسڊ ملائي پروٽين ٺاهين ٿا۔"},
   roughER:{name:"رف اينڊوپلازمڪ ريٽيڪيولم (RER)",detail:"رائبوسومن وارو رف ER جھلين، عضين يا خارج ٿيڻ لاءِ پروٽين ٺاهڻ ۽ صحيح نموني ويڙهڻ ۾ مدد ڪري ٿو۔"},
   smoothER:{name:"اسموتھ اينڊوپلازمڪ ريٽيڪيولم (SER)",detail:"اسموتھ ER چرٻيون ٺاهي ٿو، ڪجهه ڪيميائي مادن کي بي اثر ڪرڻ ۾ مدد ڪري ٿو ۽ ڪيلشيم ذخيرو ڪري سگهي ٿو۔"},
   golgi:{name:"گالجِي اپريٽس",detail:"گالجِي پروٽين ۽ چرٻين ۾ تبديلي ڪري، انهن کي ڇنڊي ويزيڪلز ۾ پيڪ ڪري منزل ڏانهن موڪلي ٿو۔"},
   lysosome:{name:"لائيسوسوم",detail:"لائيسوسوم جا انزائم مادا ٽوڙين ٿا ۽ پراڻن يا خراب خلوي حصن کي ٻيهر ڪم لائق بڻائين ٿا۔"},
   peroxisome:{name:"پيروڪسيسوم",detail:"پيروڪسيسوم آڪسيڊيشن جا عمل هلائي ٿو؛ ڪيٽاليز انزائم نقصانڪار هائيڊروجن پرآڪسائيڊ ٽوڙي ٿو۔"},
   chloroplast:{name:"ڪلوروپلاسٽ",detail:"ڪلوروپلاسٽ ۾ ڪلوروفل هوندو آهي ۽ ضيائي ترڪيب ۾ روشنيءَ جي توانائي کي ڪيميائي توانائي ۾ بدلائي ٿو۔"},
   vacuole:{name:"مرڪزي ويڪيول",detail:"ٻوٽي جي خليي جو وڏو ويڪيول پاڻي ۽ حل ٿيل مادا رکي ٿو ۽ خليي جو ٽرگر دٻاءُ قائم رکڻ ۾ مدد ڪري ٿو۔"},
   centriole:{name:"سينٽريولز",detail:"ڪيترن ئي جانورن جي خلين ۾ سينٽريولز مائڪروٽيوبولز جي ترتيب ۾ مدد ڏين ٿا۔"},
   cytoskeleton:{name:"سائٽو اسڪيليٽن",detail:"پروٽين تندن جو ڄار خليي جي شڪل کي سهارو ڏئي ٿو ۽ حرڪت توڙي اندروني آمدرفت ۾ مدد ڪري ٿو۔"},
   glyoxysome:{name:"گلائي آڪسي سوم",detail:"تيل وارن ٻجن جي اڀرڻ دوران گلائي آڪسي سوم ذخيرو ٿيل چرٻي کي اهڙن مرڪبن ۾ بدلائڻ ۾ مدد ڪري ٿو جيڪي ٻوٽي جي شروعاتي واڌ لاءِ ڪم اچن ٿا۔"}
  }
 }
};
const cellStructureItems = [
 {id:"cellWall",plantOnly:true},{id:"cellMembrane"},{id:"nucleus"},{id:"nucleolus"},
 {id:"mitochondria"},{id:"ribosomes"},{id:"roughER"},{id:"smoothER"},{id:"golgi"},
 {id:"lysosome"},{id:"peroxisome"},{id:"chloroplast",plantOnly:true},{id:"vacuole",plantOnly:true},
 {id:"centriole",animalOnly:true},{id:"cytoskeleton"},{id:"glyoxysome",plantOnly:true}
];
let cellStructureSequence=0;
export function mountCellStructureModel(container,{language="en"}={}){
 if(!container||container.querySelector('[data-visualization="cell-structure"]'))return null;
 const t=cellStructureCopy[language]||cellStructureCopy.en,uid=++cellStructureSequence;
 const panel=makeNode("section","lesson-visualization cell-structure-visualization");
 panel.dataset.visualization="cell-structure";panel.setAttribute("role","region");
 const heading=makeNode("h4","cell-structure-heading",t.title);heading.id="cellStructureHeading"+uid;
 panel.setAttribute("aria-labelledby",heading.id);
 panel.append(heading,makeNode("p","cell-structure-intro",t.intro));
 const controls=makeNode("div","cell-structure-controls");
 const typeGroup=makeNode("div","cell-structure-type-controls");
 const typeLabel=makeNode("span","cell-structure-control-label",t.cellType);typeLabel.id="cellStructureTypeLabel"+uid;
 typeGroup.setAttribute("role","group");typeGroup.setAttribute("aria-labelledby",typeLabel.id);typeGroup.append(typeLabel);
 const plotId="cellStructurePlot"+uid;
 const plantButton=makeNode("button","",t.plant),animalButton=makeNode("button","",t.animal);
 for(const button of [plantButton,animalButton]){button.type="button";button.setAttribute("aria-controls",plotId);}
 plantButton.setAttribute("aria-pressed","true");animalButton.setAttribute("aria-pressed","false");
 typeGroup.append(plantButton,animalButton);
 const selectWrap=makeNode("div","cell-structure-select-wrap");
 const selectLabel=makeNode("label","cell-structure-control-label",t.select);
 const select=makeNode("select","cell-structure-select");select.id="cellStructureSelect"+uid;selectLabel.htmlFor=select.id;
 for(const item of cellStructureItems){const option=makeNode("option","",t.structures[item.id].name);option.value=item.id;select.append(option);}
 select.value="nucleus";selectWrap.append(selectLabel,select);controls.append(typeGroup,selectWrap);panel.append(controls);
 const titleId="cellStructureSvgTitle"+uid,descId="cellStructureSvgDesc"+uid;
 const plot=makeSvg("svg",{viewBox:"0 0 360 240",class:"cell-structure-plot",role:"img",id:plotId,"aria-labelledby":titleId+" "+descId});
 const svgTitle=makeSvg("title",{id:titleId});svgTitle.textContent=t.svgTitle;
 const svgDesc=makeSvg("desc",{id:descId});svgDesc.textContent=t.svgDescription;
 plot.append(svgTitle,svgDesc);
 const addShape=(tag,attrs,organelle)=>{
  const shape=makeSvg(tag,{...attrs,"data-organelle":organelle,"data-base-stroke":attrs.stroke||"none","data-base-width":attrs["stroke-width"]||"1"});
  plot.append(shape);return shape;
 };
 const addLabel=(id,x,y,plantOnly=false,animalOnly=false)=>{
  const label=makeSvg("text",{x,y,fill:"#41516c","font-size":"8","font-weight":"700","text-anchor":"middle"});
  label.textContent=t.structures[id].name;
  if(plantOnly)label.setAttribute("data-plant-only","true");
  if(animalOnly)label.setAttribute("data-animal-only","true");
  plot.append(label);
 };
 addShape("rect",{x:14,y:14,width:332,height:206,rx:25,fill:"#e8f2dc",stroke:"#4f8a56","stroke-width":"7","data-plant-only":"true"},"cellWall");
 addShape("rect",{x:25,y:25,width:310,height:184,rx:19,fill:"#f4f8e9",stroke:"#4c9290","stroke-width":"2","data-plant-only":"true"},"cellMembrane");
 addShape("ellipse",{cx:180,cy:118,rx:151,ry:96,fill:"#f0f7ff",stroke:"#4c9290","stroke-width":"3","data-animal-only":"true"},"cellMembrane");
 addShape("ellipse",{cx:178,cy:106,rx:45,ry:36,fill:"#d9d8f6",stroke:"#6661a8","stroke-width":"2"},"nucleus");
 addShape("circle",{cx:190,cy:105,r:11,fill:"#8d82c8",stroke:"#5d539c","stroke-width":"2"},"nucleolus");
 addShape("ellipse",{cx:68,cy:106,rx:25,ry:14,fill:"#f5b68f",stroke:"#b56c43","stroke-width":"2"},"mitochondria");
 addShape("path",{d:"M48 106 C56 93 63 119 72 104 S86 94 89 108",fill:"none",stroke:"#a55e3d","stroke-width":"2"},"mitochondria");
 addShape("path",{d:"M124 66 C138 52 151 57 164 69 M120 78 C137 64 151 70 163 82 M122 90 C137 78 151 84 161 96",fill:"none",stroke:"#8a62a8","stroke-width":"3","stroke-linecap":"round"},"roughER");
 addShape("path",{d:"M222 70 C241 56 259 67 250 82 S233 94 250 105 M226 94 C245 82 263 92 255 108",fill:"none",stroke:"#39938d","stroke-width":"3","stroke-linecap":"round"},"smoothER");
 const ribosomePoints=[[126,62],[139,55],[153,61],[161,73],[123,78],[139,72],[154,81],[126,91],[143,86],[157,94],[235,62],[249,68],[261,82]];
 for(const point of ribosomePoints)addShape("circle",{cx:point[0],cy:point[1],r:2.4,fill:"#314d86",stroke:"#314d86","stroke-width":"1"},"ribosomes");
 addShape("path",{d:"M264 145 C278 135 295 137 305 146 M260 155 C278 145 296 148 308 157 M262 165 C279 157 295 160 306 168",fill:"none",stroke:"#d18a3b","stroke-width":"4","stroke-linecap":"round"},"golgi");
 addShape("circle",{cx:290,cy:69,r:10,fill:"#e9a2a2",stroke:"#a94f58","stroke-width":"2"},"lysosome");
 addShape("circle",{cx:102,cy:64,r:8,fill:"#d7b7e7",stroke:"#805a9a","stroke-width":"2"},"peroxisome");
 addShape("ellipse",{cx:68,cy:171,rx:25,ry:13,fill:"#b6df9e",stroke:"#538b48","stroke-width":"2","data-plant-only":"true"},"chloroplast");
 addShape("path",{d:"M50 169 H86 M54 174 H82 M58 178 H78",fill:"none",stroke:"#4d7f43","stroke-width":"2","data-plant-only":"true"},"chloroplast");
 addShape("rect",{x:235,y:92,width:75,height:68,rx:12,fill:"#d8eef7",stroke:"#5b9fb2","stroke-width":"2","data-plant-only":"true"},"vacuole");
 addShape("rect",{x:105,y:173,width:27,height:7,rx:3,fill:"#e7bb76",stroke:"#9b7440","stroke-width":"2","data-animal-only":"true"},"centriole");
 addShape("rect",{x:116,y:164,width:7,height:25,rx:3,fill:"#e7bb76",stroke:"#9b7440","stroke-width":"2","data-animal-only":"true"},"centriole");
 addShape("path",{d:"M43 137 C85 122 112 132 145 151 M92 38 C110 52 122 112 145 144 M214 38 C201 69 222 121 250 135 M145 196 C166 174 198 177 220 197",fill:"none",stroke:"#9aa8b9","stroke-width":"1.5","stroke-dasharray":"4 4"},"cytoskeleton");
 addShape("circle",{cx:105,cy:147,r:7,fill:"#d8c18b",stroke:"#9a7c43","stroke-width":"2","data-plant-only":"true"},"glyoxysome");
 addLabel("nucleus",178,111);addLabel("mitochondria",68,127);addLabel("golgi",284,184);
 addLabel("chloroplast",68,192,true);addLabel("vacuole",272,129,true);
 panel.append(plot);
 const readout=makeNode("div","cell-structure-readout");readout.setAttribute("aria-live","polite");readout.setAttribute("aria-atomic","true");
 const selected=makeNode("strong","cell-structure-selected",t.selected);
 const name=makeNode("strong","cell-structure-name",t.structures.nucleus.name);
 const detail=makeNode("p","cell-structure-detail",t.structures.nucleus.detail);
 readout.append(selected,name,detail);panel.append(readout);
 panel.append(makeNode("p","cell-structure-note",t.note));
 const update=()=>{
  const chosen=select.value,record=t.structures[chosen]||t.structures.nucleus;
  for(const shape of plot.querySelectorAll("[data-organelle]")){
   const active=shape.getAttribute("data-organelle")===chosen;
   shape.setAttribute("data-active",active?"true":"false");
   shape.setAttribute("stroke",active?"#d18a00":shape.getAttribute("data-base-stroke")||"none");
   shape.setAttribute("stroke-width",active?"4":shape.getAttribute("data-base-width")||"1");
  }
  name.textContent=record.name;detail.textContent=record.detail;
  svgDesc.textContent=t.svgDescription+" "+record.name+": "+record.detail;
 };
 const setType=next=>{
  plantButton.setAttribute("aria-pressed",next==="plant"?"true":"false");
  animalButton.setAttribute("aria-pressed",next==="animal"?"true":"false");
  for(const shape of plot.querySelectorAll("[data-plant-only]"))shape.setAttribute("display",next==="plant"?"inline":"none");
  for(const shape of plot.querySelectorAll("[data-animal-only]"))shape.setAttribute("display",next==="animal"?"inline":"none");
  for(const option of select.options){const item=cellStructureItems.find(entry=>entry.id===option.value);option.disabled=!!(next==="animal"&&item?.plantOnly||next==="plant"&&item?.animalOnly);}
  const selectedItem=cellStructureItems.find(entry=>entry.id===select.value);
  if(!selectedItem||selectedItem.plantOnly&&next==="animal"||selectedItem.animalOnly&&next==="plant")select.value="nucleus";
  plot.setAttribute("data-cell-type",next);update();
 };
 plantButton.addEventListener("click",()=>setType("plant"));
 animalButton.addEventListener("click",()=>setType("animal"));
 select.addEventListener("change",update);
 setType("plant");container.append(panel);return panel;
}
