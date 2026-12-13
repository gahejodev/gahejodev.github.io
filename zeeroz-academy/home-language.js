import {
  mountLiquidModel, mountSolidStructureModel, mountChemicalEquilibriumModel, mountCirculationModel
} from "./visual-learning.js?v=language-switcher-2026-11-29";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "zeerozCourseLanguage";
let activeLanguage = "en";
const copy = {
  en: {
    language:"Language", nav:["Learning","Testing Services","Student Login"],
    heroEyebrow:"A smarter way to learn", heroIntro:"School learning, competitive-test preparation and future-ready skills — all in one growing academy.", learningTitle:"Your next big idea starts here.", learningIntro:"Choose your class, build strong concepts and learn by exploring.", testingTitle:"Prepare for the opportunity you want.", testingIntro:"Recruitment, competitive and admission-test pathways — organised by testing body.",
    discoveryEyebrow:"A real-world question", discoveryTitle:"How does sunlight become electricity?", discoveryIntro:"Explore the science inside a solar panel. Start with a simple question, then uncover the idea behind the technology.", discoveryTags:["Light energy","Silicon cells","Electric current"], discoveryAction:"Reveal the science", discoveryHide:"Hide the science", discoveryReveal:"Sunlight carries energy in photons. In a solar cell, light can free charge carriers in a semiconductor such as silicon; the cell's internal electric field helps drive charge through an external circuit. This is a simplified introduction, not a full engineering design.",
    labTitle:"Visual Learning Lab", labIntro:"Real, interactive science models that let you change a variable, observe the result and connect it with the lesson.",
    projectile:"Projectile Motion", projectileIntro:"Change the launch speed and angle. Follow the path of an ideal projectile under constant gravity.",
    launch:"Launch speed", angle:"Launch angle", flight:"Flight time", height:"Maximum height", range:"Horizontal range", reset:"Reset experiment",
    mitosis:"Explore Mitosis", mitosisIntro:"Move through the main stages of cell division and observe how duplicated chromosomes are separated.",
    previous:"← Previous stage", next:"Next stage →", restart:"Start again", cell:"Explore a Cell",
    cellIntro:"Switch between a typical plant and animal cell, then select an organelle to discover its role.",
    plant:"Plant cell", animal:"Animal cell", fluid:"Fluids: Pressure & Flow",
    depth:"Depth", ratio:"Area ratio A₁/A₂", pressure:"Gauge pressure", wideSpeed:"Wide-pipe speed", narrowSpeed:"Narrow-pipe speed",
    surface:"Surface", depthH:"Depth h", wide:"Wide section", narrow:"Narrow", fluidCaption:"Assumptions: water density 1000 kg/m³, g = 9.81 m/s², steady incompressible flow and no leakage. Continuity gives A₁v₁ = A₂v₂; pressure is gauge pressure ρgh.", all:"Explore all interactive experiments", fewer:"Show fewer experiments",
    organelles:["Cell membrane","Nucleus","Mitochondrion","Chloroplast","Vacuole","Cell wall"],
    stages:["Prophase","Metaphase","Anaphase","Telophase","Cytokinesis"],
    stageNotes:[
      "Chromosomes condense and become visible. The nuclear envelope begins to break down and the spindle starts to form.",
      "Chromosomes line up near the cell equator. Spindle fibres attach to chromosome regions called kinetochores.",
      "Sister chromatids separate and move towards opposite poles of the cell.",
      "Chromosomes reach the poles and new nuclear envelopes begin to form around each set.",
      "The cytoplasm divides, producing two daughter cells with the same chromosome number as the parent cell."
    ],
    cellInfo:[
      ["Cell membrane","A selectively permeable boundary that regulates movement of substances into and out of the cell."],
      ["Nucleus","Contains most of the cell's DNA. Gene expression helps regulate cell activities."],
      ["Mitochondrion","Carries out most aerobic respiration in eukaryotic cells and produces much of the cell's ATP."],
      ["Chloroplast","Contains chlorophyll and is the main site of photosynthesis in green plant cells."],
      ["Large central vacuole","Stores cell sap and helps maintain turgor pressure in many plant cells."],
      ["Cell wall","A cellulose-rich layer outside the plant cell membrane that supports and protects the cell."]
    ]
  },
  ur: {
    language:"زبان", nav:["سیکھیں","ٹیسٹنگ سروسز","طالب علم لاگ اِن"],
    heroEyebrow:"آپ کے تعلیمی سفر کا آغاز یہاں سے", heroIntro:"اسکول کی تعلیم، مسابقتی امتحانات اور مستقبل کی مہارتیں — ایک ہی پلیٹ فارم پر۔", learningTitle:"آپ کا اگلا بڑا تعلیمی قدم یہاں سے شروع ہوتا ہے۔", learningIntro:"اپنی جماعت منتخب کریں، تصورات مضبوط بنائیں اور دریافت کے ذریعے سیکھیں۔", testingTitle:"اپنے مطلوبہ موقع کی تیاری کریں۔", testingIntro:"بھرتی، مسابقتی اور داخلہ ٹیسٹ کی تیاری — ادارے کے لحاظ سے۔",
    discoveryEyebrow:"حقیقی دنیا کا ایک سوال", discoveryTitle:"سورج کی روشنی بجلی میں کیسے بدلتی ہے؟", discoveryIntro:"سولر پینل کے اندر موجود سائنس کو دریافت کریں۔ ایک آسان سوال سے آغاز کریں اور ٹیکنالوجی کے بنیادی اصول کو سمجھیں۔", discoveryTags:["روشنی کی توانائی","سلیکان سیلز","برقی رو"], discoveryAction:"سائنس سمجھیں", discoveryHide:"سائنس چھپائیں", discoveryReveal:"سورج کی روشنی فوٹونز کی صورت میں توانائی لاتی ہے۔ سولر سیل میں روشنی سلیکان جیسے نیم موصل مادّے میں برقی بار رکھنے والے ذرات کو آزاد کر سکتی ہے۔ سیل کا اندرونی برقی میدان ان باربردار ذرات کو بیرونی سرکٹ میں حرکت دینے میں مدد کرتا ہے۔ یہ بنیادی تعارف ہے، مکمل انجینئرنگ ڈیزائن نہیں۔",
    labTitle:"بصری تعلیمی لیب", labIntro:"انٹرایکٹو سائنسی ماڈلز میں متغیر بدلیں، نتیجہ دیکھیں اور اسے سبق سے جوڑیں۔",
    projectile:"پروجیکٹائل حرکت", projectileIntro:"ابتدائی رفتار اور زاویہ بدلیں اور مستقل کششِ ثقل میں جسم کا راستہ دیکھیں۔",
    launch:"ابتدائی رفتار", angle:"زاویۂ پرواز", flight:"پرواز کا وقت", height:"زیادہ سے زیادہ بلندی", range:"افقی فاصلہ", reset:"تجربہ ری سیٹ کریں",
    mitosis:"مائیٹوسس دیکھیں", mitosisIntro:"خلوی تقسیم کے اہم مراحل دیکھیں اور کروموسوم کی علیحدگی کا مشاہدہ کریں۔",
    previous:"← پچھلا مرحلہ", next:"اگلا مرحلہ →", restart:"دوبارہ شروع کریں", cell:"خلیے کا مطالعہ",
    cellIntro:"پودے اور جانور کے خلیے میں تبدیلی کریں، پھر کسی عضیے کو منتخب کر کے اس کا کام جانیں۔",
    plant:"پودے کا خلیہ", animal:"جانور کا خلیہ", fluid:"سیال: دباؤ اور بہاؤ",
    depth:"گہرائی", ratio:"رقبے کا تناسب A₁/A₂", pressure:"گیج دباؤ", wideSpeed:"چوڑے پائپ کی رفتار", narrowSpeed:"تنگ پائپ کی رفتار",
    surface:"سطح", depthH:"گہرائی h", wide:"چوڑا حصہ", narrow:"تنگ حصہ", fluidCaption:"مفروضے: پانی کی کثافت 1000 kg/m³، g = 9.81 m/s²، مستقل غیر قابلِ انضغاط بہاؤ اور کوئی رساؤ نہیں۔ تسلسل کا اصول A₁v₁ = A₂v₂ ہے؛ گیج دباؤ ρgh ہے۔", all:"تمام تجربات دیکھیں", fewer:"کم تجربات دکھائیں",
    organelles:["خلوی جھلی","مرکزہ","مائٹوکانڈریا","کلوروپلاسٹ","ویکیول","خلوی دیوار"],
    stages:["ابتدائی مرحلہ","وسطی مرحلہ","علیحدگی کا مرحلہ","اختتامی مرحلہ","خلوی تقسیم"],
    stageNotes:[
      "کروموسوم سکڑ کر واضح ہو جاتے ہیں۔ مرکزے کی جھلی ٹوٹنا شروع ہوتی ہے اور اسپنڈل بننے لگتا ہے۔",
      "کروموسوم خلیے کے وسط میں قطار بناتے ہیں۔ اسپنڈل ریشے کائنیٹو کورز سے جڑتے ہیں۔",
      "سسٹر کرومیٹڈز الگ ہو کر خلیے کے مخالف سروں کی طرف حرکت کرتے ہیں۔",
      "کروموسوم سروں تک پہنچتے ہیں اور ہر مجموعے کے گرد نئی مرکزے کی جھلی بنتی ہے۔",
      "سائٹوپلازم تقسیم ہو کر دو نئے خلیے بناتا ہے جن میں کروموسوم کی تعداد والدین خلیے کے برابر ہوتی ہے۔"
    ],
    cellInfo:[
      ["خلوی جھلی","ایک منتخب طور پر نفوذ پذیر حد جو مادّوں کی خلیے میں آمد و رفت کو کنٹرول کرتی ہے۔"],
      ["مرکزہ","خلیے کا زیادہ تر DNA رکھتا ہے اور جینز خلیے کی سرگرمیوں کو منظم کرتے ہیں۔"],
      ["مائٹوکانڈریا","یوکیریوٹک خلیوں میں زیادہ تر ہوائی تنفس اور ATP کی پیداوار کا مقام ہے۔"],
      ["کلوروپلاسٹ","کلوروفل رکھتا ہے اور سبز پودوں کے خلیوں میں ضیائی تالیف کا بنیادی مقام ہے۔"],
      ["بڑی مرکزی ویکیول","خلوی رس ذخیرہ کرتی ہے اور پودوں کے خلیوں میں تناؤ کا دباؤ برقرار رکھنے میں مدد دیتی ہے۔"],
      ["خلوی دیوار","سیلولوز سے بنی بیرونی تہہ جو خلیے کو سہارا اور تحفظ دیتی ہے۔"]
    ]
  },
  sd: {
    language:"ٻولي", nav:["سکيا","ٽيسٽنگ سروسز","شاگرد لاگ اِن"],
    heroEyebrow:"توهان جي سکيا جو سفر هتان شروع ٿئي ٿو", heroIntro:"اسڪول جي تعليم، مقابلي جي امتحانن ۽ مستقبل جي مهارتن لاءِ هڪ ئي پليٽ فارم۔", learningTitle:"توهان جو ايندڙ وڏو تعليمي قدم هتان شروع ٿئي ٿو.", learningIntro:"پنهنجو ڪلاس چونڊيو، بنيادي تصورن کي مضبوط ڪريو ۽ ڳولا ذريعي سکيو.", testingTitle:"پنهنجي گهربل موقعي لاءِ تياري ڪريو.", testingIntro:"ڀرتي، مقابلي ۽ داخلا ٽيسٽن جي تياري — اداري موجب ترتيب ڏنل.",
    discoveryEyebrow:"حقيقي دنيا جو هڪ سوال", discoveryTitle:"سج جي روشني بجلي ۾ ڪيئن بدلجي ٿي؟", discoveryIntro:"سولر پينل اندر موجود سائنس کي ڳوليو. هڪ سادي سوال کان شروع ڪري هن ٽيڪنالاجي جو بنيادي اصول سمجهو.", discoveryTags:["روشني جي توانائي","سلڪان سيل","برقي وهڪرو"], discoveryAction:"سائنس ڏسو", discoveryHide:"سائنس لڪايو", discoveryReveal:"سج جي روشني فوٽانن جي صورت ۾ توانائي کڻي اچي ٿي. سولر سيل ۾ روشني سلڪان جهڙي نيم موصل مادي اندر برقي بار وارن ذرڙن کي آزاد ڪري سگهي ٿي. سيل جو اندروني برقي ميدان انهن ذرڙن کي ٻاهرين سرڪٽ ۾ هلڻ ۾ مدد ڪري ٿو. هي بنيادي تعارف آهي، مڪمل انجنيئرنگ ڊيزائن نه آهي۔",
    labTitle:"بصري سکيا ليب", labIntro:"انٽرايڪٽو سائنس ماڊلز ۾ تبديلي آڻيو، نتيجو ڏسو ۽ ان کي سبق سان ڳنڍيو.",
    projectile:"پروجیکٽائل حرڪت", projectileIntro:"شروعاتي رفتار ۽ زاويه بدلايو ۽ مستقل ڪششِ ثقل ۾ جسم جو رستو ڏسو.",
    launch:"شروعاتي رفتار", angle:"پرواز جو زاويه", flight:"پرواز جو وقت", height:"وڌ ۾ وڌ اوچائي", range:"افقي فاصلو", reset:"تجربو ري سيٽ ڪريو",
    mitosis:"مائٽوسس ڏسو", mitosisIntro:"خلوي ورهاست جا اهم مرحلا ڏسو ۽ ڪروموسوم جي جدا ٿيڻ جو مشاهدو ڪريو.",
    previous:"← پويون مرحلو", next:"اڳيون مرحلو →", restart:"ٻيهر شروع ڪريو", cell:"خاني جو مطالعو",
    cellIntro:"ٻوٽي ۽ جانور جي خاني ۾ مٽايو، پوءِ عضوي کي چونڊي ان جو ڪم ڄاڻو.",
    plant:"ٻوٽي جو خانو", animal:"جانور جو خانو", fluid:"سيال: دٻاءُ ۽ وهڪرو",
    depth:"اونهائي", ratio:"ايراضي جو تناسب A₁/A₂", pressure:"گيج دٻاءُ", wideSpeed:"ويڪري پائپ جي رفتار", narrowSpeed:"سوڙهي پائپ جي رفتار",
    surface:"مٿاڇرو", depthH:"اونهائي h", wide:"ويڪرو حصو", narrow:"سوڙهو حصو", fluidCaption:"مفروضا: پاڻي جي ڪثافت 1000 kg/m³، g = 9.81 m/s²، مستقل ناقابلِ دٻاءُ وهڪرو ۽ رساءُ ناهي. تسلسل A₁v₁ = A₂v₂؛ گيج دٻاءُ ρgh آهي.", all:"سڀ تجربا ڏسو", fewer:"گهٽ تجربا ڏيکاريو",
    organelles:["خلوي جھلي","نيوڪليس","مائٽوڪانڊريون","ڪلوروپلاسٽ","ويڪيول","خلوي ڀت"],
    stages:["شروعاتي مرحلو","وچون مرحلو","الڳ ٿيڻ وارو مرحلو","آخري مرحلو","خلوي ورهاست"],
    stageNotes:[
      "ڪروموسوم گهاٽا ٿي نظر اچڻ لڳن ٿا. نيوڪليئر جھلي ٽٽڻ شروع ٿئي ٿي ۽ اسپنڊل ٺهڻ لڳي ٿو.",
      "ڪروموسوم خاني جي وچ ۾ قطار ۾ بيهن ٿا. اسپنڊل جا ڌاڳا ڪائنيٽوڪور سان ڳنڍجن ٿا.",
      "سسٽر ڪروميٽڊ جدا ٿي خاني جي ابتڙ پاسن ڏانهن وڃن ٿا.",
      "ڪروموسوم ڪنارن تي پهچن ٿا ۽ هر مجموعي جي چوڌاري نئين نيوڪليئر جھلي ٺهي ٿي.",
      "سائٽوپلازم ورهائجي ٻه نوان خانا ٺاهي ٿو، جن ۾ ڪروموسوم جو تعداد والدين خاني جيترو رهي ٿو."
    ],
    cellInfo:[
      ["خلوي جھلي","هڪ چونڊيل نفوذ پذير حد، جيڪا مادن جي خاني اندر ۽ ٻاهر اچ وڃ کي ضابطي ۾ رکي ٿي."],
      ["نيوڪليس","خاني جو گهڻو DNA رکي ٿو ۽ جين خاني جي سرگرمين کي منظم ڪن ٿا."],
      ["مائٽوڪانڊريون","يوڪريوٽڪ خانن ۾ گهڻو ڪري هوائي تنفس ۽ ATP جي پيداوار جو هنڌ آهي."],
      ["ڪلوروپلاسٽ","ڪلوروفل رکي ٿو ۽ سائي ٻوٽن جي خانن ۾ ضيائي ترڪيب جو اهم هنڌ آهي."],
      ["وڏي مرڪزي ويڪيول","خلوي رس محفوظ ڪري ٿي ۽ ڪيترن ٻوٽن جي خانن ۾ ٽرگر دٻاءُ برقرار رکڻ ۾ مدد ڪري ٿي."],
      ["خلوي ڀت","سيلولوز واري ٻاهرين تهه جيڪا خاني کي سهارو ۽ حفاظت ڏئي ٿي."]
    ]
  }
};

function mountHomeModels(language) {
  const mounts = [
    ["liquidHomeDemo", mountLiquidModel],
    ["solidHomeDemo", mountSolidStructureModel],
    ["equilibriumHomeDemo", mountChemicalEquilibriumModel],
    ["circulationHomeDemo", mountCirculationModel]
  ];
  for (const [id, mount] of mounts) {
    const host = $(id);
    if (host) { host.replaceChildren(); mount(host, { language }); }
  }
}
function applyLanguage(language) {
  const lang = copy[language] ? language : "en";
  const t = copy[lang];
  activeLanguage = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  const select = $("homeLanguage");
  if (select) select.value = lang;
  const nav = [...document.querySelectorAll("#primaryNav a")];
  t.nav.forEach((value, index) => { if (nav[index]) nav[index].textContent = value; });
  const installNav = $("zeerozInstallNav"); if (installNav) installNav.textContent = lang === "ur" ? "ایپ انسٹال کریں" : lang === "sd" ? "ايپ انسٽال ڪريو" : "Install App";
  const languageLabel = document.querySelector(".home-language span");
  if (languageLabel) languageLabel.textContent = t.language;
  const set = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const setSelector = (selector, value) => { const el = document.querySelector(selector); if (el) el.textContent = value; };
  setSelector(".hero .eyebrow", t.heroEyebrow);
  setSelector(".hero p", t.heroIntro);
  set("learningTitle",t.learningTitle);set("testingTitle",t.testingTitle);
  setSelector(".learning-section .academy-section-heading p",t.learningIntro);setSelector(".testing-section .academy-section-heading p",t.testingIntro);
  set("discoveryEyebrow", t.discoveryEyebrow);
  set("discoveryTitle", t.discoveryTitle);
  set("discoveryIntro", t.discoveryIntro);
  ["discoveryTag1","discoveryTag2","discoveryTag3"].forEach((id,index)=>set(id,t.discoveryTags[index]));
  const discoveryButton=$("discoveryRevealButton");
  const discoveryReveal=$("discoveryReveal");
  if(discoveryButton&&discoveryReveal){
    const expanded=discoveryButton.getAttribute("aria-expanded")==="true";
    discoveryButton.firstChild.textContent=(expanded?t.discoveryHide:t.discoveryAction)+" ";
    discoveryReveal.textContent=t.discoveryReveal;
  }
  set("visualLabTitle", t.labTitle);
  setSelector("#visual-learning-lab .section-head p", t.labIntro);
  set("projectileTitle", t.projectile);
  setSelector("#projectileTitle + p", t.projectileIntro);
  set("projectileLaunchText", lang === "ur" ? "آغاز" : lang === "sd" ? "شروعات" : "Launch");
  set("projectileLandText", lang === "ur" ? "اختتام" : lang === "sd" ? "لهڻ" : "Land");
  set("projectileHeightText", lang === "ur" ? "بلندی" : lang === "sd" ? "اوچائي" : "Height");
  set("projectileRangeText", t.range + " →");
  const controlLabels = [
    ["launchSpeed", t.launch], ["launchAngle", t.angle]
  ];
  for (const [id, label] of controlLabels) {
    const input = $(id), node = input?.closest(".visual-control")?.querySelector("label");
    if (node) node.firstChild.textContent = label + " ";
  }
  const readoutLabels = [["flightTime",t.flight],["maxHeight",t.height],["rangeValue",t.range]];
  for (const [id,label] of readoutLabels) {
    const node = $(id)?.closest(".visual-readout")?.querySelector("small");
    if (node) node.textContent = label;
  }
  set("resetProjectile", t.reset);
  set("mitosisTitle", t.mitosis);
  setSelector("#mitosisTitle + p", t.mitosisIntro);
  set("mitosisPrev", t.previous); set("mitosisNext", t.next); set("mitosisReset", t.restart);
  set("cellExplorerTitle", t.cell);
  setSelector("#cellExplorerTitle + p", t.cellIntro);
  set("plantCellButton", t.plant); set("animalCellButton", t.animal);
  document.querySelectorAll("[data-organelle]").forEach((button,index) => {
    if (t.organelles[index]) button.textContent = t.organelles[index];
  });
  const selected = document.querySelector("[data-organelle][aria-pressed='true']");
  const selectedIndex = selected ? [...document.querySelectorAll("[data-organelle]")].indexOf(selected) : 0;
  const info = t.cellInfo[selectedIndex] || t.cellInfo[0];
  set("cellOrganelleName", info[0]); set("cellOrganelleDescription", info[1]);
  set("fluidLabTitle", t.fluid);
  set("fluidCaption",t.fluidCaption);
  const fluidDepthLabel = $("fluidDepth")?.closest(".visual-control")?.querySelector("label");
  if (fluidDepthLabel) fluidDepthLabel.firstChild.textContent = t.depth + " ";
  const fluidRatioLabel = $("fluidRatio")?.closest(".visual-control")?.querySelector("label");
  if (fluidRatioLabel) fluidRatioLabel.firstChild.textContent = t.ratio + " ";
  const fluidIds = ["fluidSurfaceText","fluidDepthText","fluidWideText","fluidNarrowText"];
  [t.surface,t.depthH,t.wide,t.narrow].forEach((value,index) => set(fluidIds[index],value));
  const fluidStats = [...document.querySelectorAll("#fluidLabCard .visual-readout small")];
  [t.pressure,t.wideSpeed,t.narrowSpeed].forEach((value,index) => { if(fluidStats[index]) fluidStats[index].textContent=value; });
  const toggle = $("visualLabToggle");
  if (toggle) {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.innerHTML = (expanded ? t.fewer : t.all) + ' <span aria-hidden="true">' + (expanded ? "−" : "＋") + "</span>";
  }
  const mitosisStage = $("mitosisStage");
  if (mitosisStage) {
    const match = mitosisStage.textContent.match(/(?:Stage|مرحلہ|مرحلو)\s*(\d+)/);
    const index = match ? Math.max(0,Math.min(4,Number(match[1])-1)) : 0;
    mitosisStage.textContent = (lang==="ur"?"مرحلہ ":lang==="sd"?"مرحلو ":"Stage ") + (index+1) + " / 5 · " + t.stages[index];
    set("mitosisDescription",t.stageNotes[index]);
    set("mitosisSvgDesc",t.stages[index] + ": " + t.stageNotes[index]);
  }
  mountHomeModels(lang);
}

function refreshDynamicExperimentText() {
  const t = copy[activeLanguage] || copy.en;
  const stage = $("mitosisStage");
  if (stage) {
    const match = stage.textContent.match(/(\\d+)/);
    const index = match ? Math.max(0,Math.min(4,Number(match[1])-1)) : 0;
    stage.textContent = (activeLanguage==="ur"?"مرحلہ ":activeLanguage==="sd"?"مرحلو ":"Stage ") + (index+1) + " / 5 · " + t.stages[index];
    const note=$("mitosisDescription");if(note)note.textContent=t.stageNotes[index];
    setSvgDescription(t.stages[index]+": "+t.stageNotes[index]);
  }
  const active=document.querySelector("[data-organelle][aria-pressed='true']");
  const index=active?[...document.querySelectorAll("[data-organelle]")].indexOf(active):0;
  const info=t.cellInfo[index]||t.cellInfo[0];
  const name=$("cellOrganelleName"),detail=$("cellOrganelleDescription");
  if(name)name.textContent=info[0];if(detail)detail.textContent=info[1];
  const fluidDesc=$("fluidSvgDesc");
  if(fluidDesc)fluidDesc.textContent=activeLanguage==="ur"?"گہرائی کے ساتھ پانی کا دباؤ بڑھتا ہے۔ تنگ پائپ میں بہاؤ کی رفتار بڑھتی ہے۔":activeLanguage==="sd"?"پاڻي جو دٻاءُ اونهائي سان وڌي ٿو. سوڙهي پائپ ۾ وهڪري جي رفتار وڌي ٿي.":"Water pressure increases with depth. Flow speed increases in the narrower pipe.";
}
function setSvgDescription(value){const el=$("mitosisSvgDesc");if(el)el.textContent=value;}
["mitosisPrev","mitosisNext","mitosisReset","plantCellButton","animalCellButton"].forEach(id=>$(id)?.addEventListener("click",()=>queueMicrotask(refreshDynamicExperimentText)));
$("cellOrganelleControls")?.addEventListener("click",()=>queueMicrotask(refreshDynamicExperimentText));
["fluidDepth","fluidRatio"].forEach(id=>$(id)?.addEventListener("input",()=>queueMicrotask(refreshDynamicExperimentText)));

const selector = $("homeLanguage");
let current = "en";
try { current = localStorage.getItem(STORAGE_KEY) || "en"; } catch (_) {}
if (selector) selector.addEventListener("change", () => applyLanguage(selector.value));
applyLanguage(current);
refreshDynamicExperimentText();

$("discoveryRevealButton")?.addEventListener("click",()=>{
  const button=$("discoveryRevealButton"),panel=$("discoveryReveal");
  const expanded=button.getAttribute("aria-expanded")!=="true";
  button.setAttribute("aria-expanded",String(expanded));
  panel.hidden=!expanded;
  const t=copy[activeLanguage]||copy.en;
  button.firstChild.textContent=(expanded?t.discoveryHide:t.discoveryAction)+" ";
  button.querySelector("span").textContent=expanded?"↑":"→";
});
