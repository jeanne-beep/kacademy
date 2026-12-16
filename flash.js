// Medical terminology flashcards: [category, front, back, example]
const FLASH=[
 ['Prefixes','hypo-','under, below, low','hypothermia = low body temperature'],
 ['Prefixes','hyper-','over, above, high','hypertension = high blood pressure'],
 ['Prefixes','brady-','slow','bradycardia = slow heart rate'],
 ['Prefixes','tachy-','fast','tachycardia = fast heart rate'],
 ['Prefixes','peri-','around','pericardium = sac around the heart'],
 ['Prefixes','endo-','within, inside','endoscopy = looking inside the body'],
 ['Prefixes','dys-','difficult, painful, abnormal','dyspnea = difficult breathing'],
 ['Prefixes','a- / an-','without, not','anemia = without enough blood (red cells)'],
 ['Prefixes','poly-','many, much','polyuria = a lot of urine'],
 ['Prefixes','intra-','inside, within','intravenous = inside a vein'],
 ['Prefixes','inter-','between','intercostal = between the ribs'],
 ['Prefixes','sub-','below, under','subcutaneous = under the skin'],
 ['Prefixes','supra-','above','suprapubic = above the pubic bone'],
 ['Prefixes','epi-','upon, above','epigastric = above the stomach'],
 ['Prefixes','pre- / post-','before / after','preoperative = before surgery'],
 ['Prefixes','bi- / tri-','two / three','bilateral = both sides'],
 ['Prefixes','hemi-','half','hemisphere = half of the brain'],
 ['Prefixes','neo-','new','neonatal = newborn'],
 ['Prefixes','anti-','against','antibiotic = against bacteria'],
 ['Prefixes','mal-','bad, poor','malnutrition = poor nutrition'],
 ['Suffixes','-itis','inflammation','appendicitis = inflammation of the appendix'],
 ['Suffixes','-ectomy','surgical removal','appendectomy = removal of the appendix'],
 ['Suffixes','-ology','study of','cardiology = study of the heart'],
 ['Suffixes','-algia','pain','neuralgia = nerve pain'],
 ['Suffixes','-oma','tumor, mass','hepatoma = liver tumor'],
 ['Suffixes','-scopy','viewing with a scope','colonoscopy = viewing the colon'],
 ['Suffixes','-graphy','recording an image','sonography = recording with sound'],
 ['Suffixes','-gram','the image or record','sonogram = the picture made with sound'],
 ['Suffixes','-megaly','enlargement','cardiomegaly = enlarged heart'],
 ['Suffixes','-plasty','surgical repair','rhinoplasty = repair of the nose'],
 ['Suffixes','-ostomy','making a new opening','colostomy = opening into the colon'],
 ['Suffixes','-otomy','cutting into','craniotomy = cutting into the skull'],
 ['Suffixes','-pnea','breathing','apnea = no breathing'],
 ['Suffixes','-uria','urine condition','hematuria = blood in the urine'],
 ['Suffixes','-emia','blood condition','anemia = low red blood cells'],
 ['Suffixes','-osis','abnormal condition','cirrhosis = scarring condition of the liver'],
 ['Suffixes','-pathy','disease','neuropathy = nerve disease'],
 ['Suffixes','-penia','too few, deficiency','leukopenia = too few white blood cells'],
 ['Suffixes','-rrhea','flow, discharge','diarrhea = flow through'],
 ['Suffixes','-sclerosis','hardening','arteriosclerosis = hardening of the arteries'],
 ['Roots','cardi/o','heart','cardiology'],
 ['Roots','angi/o','vessel','angiogram = image of vessels'],
 ['Roots','pulmon/o, pneum/o','lung','pulmonology; pneumonia'],
 ['Roots','bronch/o','airway (bronchus)','bronchitis'],
 ['Roots','gastr/o','stomach','gastritis'],
 ['Roots','hepat/o','liver','hepatitis'],
 ['Roots','cholecyst/o','gallbladder','cholecystitis'],
 ['Roots','col/o','colon, large intestine','colonoscopy'],
 ['Roots','nephr/o, ren/o','kidney','nephrectomy; renal'],
 ['Roots','cyst/o','bladder (or sac)','cystitis = bladder inflammation'],
 ['Roots','neur/o','nerve','neurology'],
 ['Roots','encephal/o','brain','encephalitis'],
 ['Roots','oste/o','bone','osteoporosis'],
 ['Roots','arthr/o','joint','arthritis'],
 ['Roots','my/o','muscle','myalgia = muscle pain'],
 ['Roots','dermat/o','skin','dermatology'],
 ['Roots','hemat/o','blood','hematology'],
 ['Roots','splen/o','spleen','splenomegaly'],
 ['Roots','pancreat/o','pancreas','pancreatitis'],
 ['Roots','thyr/o','thyroid','thyroidectomy'],
 ['Roots','mamm/o, mast/o','breast','mammography; mastectomy'],
 ['Roots','hyster/o, uter/o','uterus','hysterectomy'],
 ['Roots','ophthalm/o','eye','ophthalmology'],
 ['Roots','ot/o','ear','otitis = ear inflammation'],
 ['Roots','rhin/o','nose','rhinitis'],
 ['Roots','sono','sound','sonography'],
 ['Roots','therm/o','heat','hypothermia'],
 ['Roots','cyt/o','cell','cytology = study of cells'],
 ['Roots','lith/o','stone','cholelithiasis = gallstones'],
 ['Directions','Anterior','front of the body','the sternum is anterior to the spine'],
 ['Directions','Posterior','back of the body','the kidneys are posterior'],
 ['Directions','Superior','toward the head, above','the heart is superior to the stomach'],
 ['Directions','Inferior','toward the feet, below','the stomach is inferior to the heart'],
 ['Directions','Medial','toward the midline','the nose is medial to the eyes'],
 ['Directions','Lateral','away from the midline','the ears are lateral to the nose'],
 ['Directions','Proximal','nearer the attachment or trunk','the elbow is proximal to the wrist'],
 ['Directions','Distal','farther from the attachment or trunk','the wrist is distal to the elbow'],
 ['Directions','Supine / Prone','face up / face down','sonography exams often start supine'],
 ['Directions','Bilateral / Unilateral','both sides / one side','bilateral kidneys'],
 ['Planes','Sagittal plane','divides the body into left and right','Sagittal splits Sides'],
 ['Planes','Coronal plane','divides the body into front and back','a coronal view shows the front'],
 ['Planes','Transverse plane','divides the body into top and bottom','also called a cross-section'],
 ['Planes','Midline','the imaginary line down the middle of the body','the nose is on the midline'],
 ['Quadrants','RUQ','right upper quadrant: liver, gallbladder','gallbladder pain is often RUQ'],
 ['Quadrants','LUQ','left upper quadrant: stomach, spleen','spleen is in the LUQ'],
 ['Quadrants','RLQ','right lower quadrant: appendix','appendicitis pain often RLQ'],
 ['Quadrants','LLQ','left lower quadrant: part of the colon','sigmoid colon is LLQ'],
 ['Abbreviations','NPO','nothing by mouth','NPO before an abdominal ultrasound'],
 ['Abbreviations','BP','blood pressure','BP 120/80'],
 ['Abbreviations','HR','heart rate','HR 72 beats per minute'],
 ['Abbreviations','Dx','diagnosis','Dx: gallstones'],
 ['Abbreviations','Hx','history','family Hx of diabetes'],
 ['Abbreviations','Rx','prescription, treatment','Rx: antibiotics'],
 ['Abbreviations','Sx','symptoms','Sx: fever and cough'],
 ['Abbreviations','STAT','immediately','STAT order for an exam'],
 ['Abbreviations','CBC','complete blood count','a common blood test'],
 ['Abbreviations','US','ultrasound','abdominal US'],
 ['Abbreviations','CT','computed tomography','CT scan of the chest'],
 ['Abbreviations','MRI','magnetic resonance imaging','MRI of the knee'],
 ['Sonography','Echogenic','reflects sound waves, looks bright','bone is highly echogenic'],
 ['Sonography','Anechoic','no echoes, looks black','fluid in a cyst is anechoic'],
 ['Sonography','Hypoechoic','fewer echoes, looks darker than nearby tissue','many tumors look hypoechoic'],
 ['Sonography','Hyperechoic','more echoes, looks brighter than nearby tissue','fat can look hyperechoic'],
 ['Sonography','Transducer','the probe that sends and receives sound','a curved probe is used for the abdomen'],
 ['Sonography','Gain','how much the returning signal is amplified (brightness)','raise gain to brighten the whole image'],
 ['Sonography','Depth','how far into the body the image reaches','a deeper view needs a lower frequency'],
 ['Sonography','Frequency','pitch of the sound; higher = better detail, less depth','linear probes use higher frequency']
];
const FLASH_CATS=[...new Set(FLASH.map(c=>c[0]))];

// ---- flashcard study view (Ryley) ----
let fcCat='All',fcI=0,fcFlip=false,fcOrder=null;
const fcKey=()=>'kae_fc_'+me,fcKnown=()=>JSON.parse(localStorage.getItem(fcKey())||'{}');
function fcDeck(){let d=FLASH.map((c,i)=>({c,i})).filter(x=>fcCat==='All'||x.c[0]===fcCat);
  if(fcCat==='Review')d=FLASH.map((c,i)=>({c,i})).filter(x=>!fcKnown()[x.i]);
  if(fcOrder&&fcOrder.cat===fcCat)d.sort((a,b)=>fcOrder.r[a.i]-fcOrder.r[b.i]);return d}
function vFlash(){const d=fcDeck(),k=fcKnown(),known=FLASH.filter((c,i)=>k[i]).length;
  if(fcI>=d.length)fcI=0;const x=d[fcI];
  const cats=['All',...FLASH_CATS,'Review'].map(c=>`<button class="btn ${c===fcCat?'g':'s'} sm" onclick="fcCat='${c}';fcI=0;fcFlip=false;render()">${c==='Review'?'Still learning':c}</button>`).join(' ');
  return`<h1>🃏 Medical terminology flashcards</h1><p class="mut sm">Tap the card to flip it. Mark each one “Got it” or “Again”. You know ${known} of ${FLASH.length}.</p>
  <div class="bar"><i style="width:${known/FLASH.length*100}%"></i></div><p>${cats}</p>
  ${x?`<div class="card" style="text-align:center;min-height:170px;cursor:pointer" onclick="fcFlip=!fcFlip;render()"><p class="sm mut">${esc(x.c[0])} · card ${fcI+1} of ${d.length}</p>
  ${fcFlip?`<h2>${esc(x.c[2])}</h2><p class="sm mut">Example: ${esc(x.c[3])}</p>`:`<h1 style="font-size:34px">${esc(x.c[1])}</h1><p class="sm mut">Tap to see the meaning</p>`}</div>
  <div class="row"><button class="btn s" onclick="fcMove(-1)">◀ Back</button><button class="btn r" onclick="fcMark(${x.i},false)">Again</button><button class="btn g" onclick="fcMark(${x.i},true)">Got it ✓</button><button class="btn s" onclick="fcMove(1)">Next ▶</button></div>`
  :'<div class="card"><p>All cards in this set are marked “Got it” 🎉</p></div>'}
  <div class="row"><button class="btn s" onclick="fcShuffle()">🔀 Shuffle</button><button class="btn s" onclick="if(confirm('Reset your progress?')){localStorage.removeItem(fcKey());render()}">Reset progress</button>
  <a class="btn g" href="MedTerm-Flashcards.pdf" download>⬇️ Download printable PDF</a></div>`}
function fcMove(n){const d=fcDeck();fcI=(fcI+n+d.length)%Math.max(d.length,1);fcFlip=false;render()}
function fcMark(i,ok){const k=fcKnown();if(ok)k[i]=1;else delete k[i];localStorage.setItem(fcKey(),JSON.stringify(k));fcFlip=false;if(fcCat==='Review')fcI=Math.min(fcI,Math.max(fcDeck().length-1,0));else fcMove(1);render()}
function fcShuffle(){const r={};FLASH.forEach((c,i)=>r[i]=Math.random());fcOrder={cat:fcCat,r};fcI=0;fcFlip=false;render()}