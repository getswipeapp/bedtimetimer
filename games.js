'use strict';
/* Rya's Bedtime — Playtime games (V4).
   Uses these globals from app.js / effects.js: mode, active(), unlocked, voiceSamples, request(), blobData(), button(), tab(), FX.
   Public API is unchanged: Games.leave / interrupt / refresh / building. */
window.Games=(()=>{
const el=id=>document.getElementById(id);
const rand=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[rand(a.length)];
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- content ---------- */
const letters=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const nums=Array.from({length:20},(_,i)=>String(i+1));
const shapes=['circle','square','triangle','star','heart','rectangle','oval','diamond','pentagon','hexagon','octagon','crescent'];
const colors={red:'#ff515f',blue:'#4299ff',yellow:'#ffda4b',green:'#52dc88',purple:'#b68aff',orange:'#ff9a45',pink:'#ff89cb',brown:'#ae795a',white:'#fff',black:'#181827',gray:'#9299aa',cyan:'#43e4e9',lime:'#b4ef46',navy:'#253b91',peach:'#ffbd99',lavender:'#d9bdfb'};
const praise=['Great job, Rye-ah Jo!','You did it!','Amazing work!','Well done!'];
const APPLE_PATH='M50 28C9 5 3 50 24 79Q37 95 50 84Q63 95 76 79C97 50 91 5 50 28';
const FOODS={
 apple:['Apples.',`<path fill="#E8505B" d="${APPLE_PATH}"/><path fill="none" stroke="#7A4B2C" stroke-width="6" stroke-linecap="round" d="M50 28Q49 15 56 7"/><path fill="#3FAE5A" d="M53 18Q66 1 84 9Q76 27 53 18"/><ellipse cx="30" cy="42" rx="7" ry="12" fill="#fff" opacity=".5"/>`],
 banana:['Bananas.','<path d="M16 30Q20 80 70 84Q90 84 92 72Q54 70 34 26Q24 16 16 30Z" fill="#FFD23F"/><path d="M26 40Q40 70 78 76" fill="none" stroke="#E0A800" stroke-width="4" stroke-linecap="round"/><path d="M17 30Q18 20 27 20" stroke="#7A4B2C" stroke-width="7" stroke-linecap="round" fill="none"/>'],
 carrot:['Carrots.','<path d="M62 30Q80 40 70 56L24 90Q14 92 16 82L46 34Q52 24 62 30Z" fill="#FF8A3D"/><path d="M44 52l8 6M36 64l8 6" stroke="#D96A1E" stroke-width="4" stroke-linecap="round"/><path d="M62 30Q60 12 72 8M66 32Q80 18 92 22M68 36Q84 34 90 44" stroke="#3FAE5A" stroke-width="7" stroke-linecap="round" fill="none"/>'],
 grapes:['Grapes.','<path d="M52 28Q54 14 66 10" stroke="#7A4B2C" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 18Q72 8 84 18Q72 28 58 18" fill="#3FAE5A"/><g fill="#8B5CF6"><circle cx="34" cy="40" r="13"/><circle cx="56" cy="40" r="13"/><circle cx="76" cy="44" r="12"/><circle cx="44" cy="58" r="13"/><circle cx="66" cy="60" r="13"/><circle cx="54" cy="78" r="13"/></g><g fill="#fff" opacity=".4"><circle cx="30" cy="36" r="4"/><circle cx="52" cy="36" r="4"/><circle cx="40" cy="54" r="4"/></g>'],
 strawberry:['Strawberries.','<path d="M50 92Q14 62 22 38Q30 22 50 28Q70 22 78 38Q86 62 50 92Z" fill="#E8505B"/><path d="M28 30 50 10 72 30 50 38Z" fill="#3FAE5A"/><g fill="#FFE9A8"><circle cx="38" cy="50" r="3"/><circle cx="58" cy="48" r="3"/><circle cx="48" cy="64" r="3"/><circle cx="64" cy="64" r="3"/><circle cx="36" cy="66" r="3"/><circle cx="52" cy="78" r="3"/></g>'],
 orange:['Oranges.','<circle cx="50" cy="56" r="36" fill="#FF9F2E"/><path d="M50 22Q60 6 78 12Q70 28 50 22" fill="#3FAE5A"/><ellipse cx="36" cy="44" rx="8" ry="12" fill="#fff" opacity=".35"/>'],
 milk:['Milk.','<path d="M30 34 42 14H62L74 34V90H30Z" fill="#fff" stroke="#9BB7D4" stroke-width="3" stroke-linejoin="round"/><path d="M40 14H64V6H40Z" fill="#4FA3E3"/><rect x="30" y="48" width="44" height="24" fill="#4FA3E3"/><circle cx="52" cy="60" r="7" fill="#fff"/>'],
 cheese:['Cheese.','<path d="M10 66 74 28Q92 40 90 66V86H10Z" fill="#FFC93C"/><path d="M10 66H90" stroke="#E0A800" stroke-width="3"/><g fill="#E0A800"><circle cx="34" cy="77" r="5"/><circle cx="66" cy="76" r="6"/><circle cx="62" cy="50" r="5"/></g>'],
 eggs:['Eggs.','<ellipse cx="36" cy="52" rx="21" ry="27" fill="#FFF4E0" stroke="#E2C9A0" stroke-width="3"/><ellipse cx="66" cy="57" rx="21" ry="27" fill="#F3D2A8" stroke="#D9B07E" stroke-width="3"/>'],
 yogurt:['Yogurt.','<path d="M26 34H74L68 90H32Z" fill="#fff" stroke="#E5B8D0" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="22" width="60" height="14" rx="6" fill="#FF8FB8"/><circle cx="50" cy="62" r="12" fill="#E8505B"/><path d="M46 50Q50 44 56 48" stroke="#3FAE5A" stroke-width="4" fill="none" stroke-linecap="round"/>'],
 butter:['Butter.','<rect x="6" y="74" width="88" height="10" rx="5" fill="#C9D6E2"/><rect x="14" y="42" width="72" height="34" rx="6" fill="#FFE27A" stroke="#E0B93A" stroke-width="3"/><path d="M14 54H86" stroke="#E0B93A" stroke-width="3"/>'],
 juice:['Juice.','<path d="M56 28 68 8" stroke="#E8505B" stroke-width="6" stroke-linecap="round"/><rect x="30" y="26" width="40" height="66" rx="7" fill="#FF9F2E"/><rect x="30" y="48" width="40" height="22" fill="#fff"/><circle cx="50" cy="59" r="8" fill="#FF9F2E"/>'],
 bread:['Bread.','<path d="M14 46Q14 24 34 24H66Q86 24 86 46Q86 54 80 56V84H20V56Q14 54 14 46Z" fill="#E2A867" stroke="#B5762F" stroke-width="3" stroke-linejoin="round"/><path d="M36 38v14M50 36v16M64 38v14" stroke="#B5762F" stroke-width="4" stroke-linecap="round"/>'],
 cookie:['Cookies.','<circle cx="50" cy="52" r="37" fill="#D9A066"/><g fill="#6B3A1E"><circle cx="36" cy="40" r="6"/><circle cx="60" cy="34" r="5"/><circle cx="68" cy="58" r="6"/><circle cx="42" cy="66" r="6"/><circle cx="52" cy="50" r="4"/></g>'],
 cupcake:['Cupcakes.','<path d="M26 54H74L66 92H34Z" fill="#4FB6C2"/><path d="M38 56l3 34M50 56v36M62 56l-3 34" stroke="#3A94A0" stroke-width="3"/><path d="M20 56Q18 36 36 34Q38 20 50 20Q62 20 64 34Q82 36 80 56Z" fill="#FF8FB8"/><circle cx="50" cy="15" r="8" fill="#E8505B"/>'],
 donut:['Donuts.','<path fill-rule="evenodd" d="M50 15a37 37 0 1 0 .1 0ZM50 41a11 11 0 1 1-.1 0Z" fill="#E2A867"/><path fill-rule="evenodd" d="M50 22a30 30 0 1 0 .1 0ZM50 41a11 11 0 1 1-.1 0Z" fill="#FF8FB8"/><g stroke-width="4" stroke-linecap="round"><path d="M32 40l5 4" stroke="#fff"/><path d="M66 36l-4 5" stroke="#4FA3E3"/><path d="M70 58l-6 2" stroke="#FFD23F"/><path d="M38 68l4-5" stroke="#3FAE5A"/><path d="M54 74l5 3" stroke="#fff"/></g>'],
 muffin:['Muffins.','<path d="M28 56H72L66 92H34Z" fill="#C98A4B"/><path d="M20 58Q16 30 50 26Q84 30 80 58Z" fill="#8A5A2B"/><g fill="#3B2415"><circle cx="40" cy="44" r="4"/><circle cx="58" cy="40" r="4"/><circle cx="66" cy="50" r="3"/><circle cx="50" cy="52" r="3"/></g>'],
 cake:['Cake.','<path d="M12 84V56L78 32Q90 46 88 84Z" fill="#FFE9C2"/><path d="M12 56 78 32Q86 40 88 54L12 68Z" fill="#FF8FB8"/><path d="M12 68 88 54v8L12 76Z" fill="#E8505B"/><circle cx="70" cy="26" r="8" fill="#E8505B"/>']
};
const AISLES=[['Produce',['apple','banana','carrot','grapes','strawberry','orange']],['Dairy',['milk','cheese','eggs','yogurt','butter','juice']],['Bakery',['bread','cookie','cupcake','donut','muffin','cake']]];
/* Voice pack text. The first block is unchanged from V3 so clips already saved keep working; new lines are appended. */
const words=[...letters.map(x=>`The letter ${x}.`),...nums.map(x=>`${x}.`),...shapes.map(x=>`A ${x}.`),...Object.keys(colors).map(x=>`${x}.`),'Find the letter.','Find the number.','Find this shape.','Find this color.','Tap each apple.','Find two matching pictures.','Try again!','Tap to learn.','Match the shape.','Find the missing number.',...letters.map(x=>`Lowercase ${x}.`),...praise,
 'Tap the apples.','Feed the hedgehog.','Count down.','All gone!','What comes next?',"Let's go shopping!",'Find the','Put food in the cart.','Time to check out!',...Object.values(FOODS).map(f=>f[0])];
const pack=[...new Set(words)];
/* What each game says. A game can have its own voice pack; anything missing falls back to the default pack, then the device voice. */
const N20=nums.map(x=>`${x}.`),FOODSAY=Object.values(FOODS).map(f=>f[0]);
const GAME_WORDS={
 tree:['Tap the apples.','Feed the hedgehog.','All gone!',...N20,...praise],
 classic:['Tap each apple.',...N20,...praise],
 shop:["Let's go shopping!",'Find the','Put food in the cart.','Time to check out!','Try again!',...FOODSAY,...N20,...praise],
 count:['Tap each apple.','Count down.','All gone!',...N20,...praise],
 abc:['Find the letter.','Tap to learn.','Try again!',...letters.map(x=>`The letter ${x}.`),...letters.map(x=>`Lowercase ${x}.`),...praise],
 number:['Find the number.','Tap to learn.','Find the missing number.','What comes next?','Try again!',...N20,...praise],
 shape:['Find this shape.','Match the shape.','Tap to learn.','Try again!',...shapes.map(x=>`A ${x}.`),...praise],
 color:['Find this color.','Tap to learn.','Try again!',...Object.keys(colors).map(x=>`${x}.`),...praise],
 memory:['Find two matching pictures.',...FOODSAY,...praise]
};
const gpacks={};for(const k in GAME_WORDS)gpacks[k]=new Map();

/* ---------- state ---------- */
let game='',level=0,gmode='find',target='',options=[],rounds=0,locked=false,timer=0,session=0,speechToken=0,gameAudio=new Audio(),cache=new Map(),voice='',packDB=null,building=false,cancelBuild=false,standalone=false,first=null,matched=new Set(),counted=new Set(),lastPrompt=[],ac=null;
gameAudio.playsInline=true;
const LV=['Easy','Medium','Hard'],FIND=['Find it','find'],LEARN=['Tap to learn','learn'];
const GAMES={
 tree:{name:'Apple Tree',levels:['Up to 5','Up to 10','Up to 20'],modes:[['Count up','up'],['Up, then down','updown']],level:1,mode:'updown'},
 classic:{name:'Apple Pop Classic',levels:LV},
 shop:{name:'Shopping',levels:LV,modes:[['Shopping list','list'],['Free shop','free']],mode:'list'},
 count:{name:'Count With Me',levels:['1 to 5','6 to 10','11 to 20'],modes:[['Count up','up'],['Count down','down']],mode:'up'},
 abc:{name:'ABC Pop',levels:LV,modes:[FIND,LEARN]},
 number:{name:'Number Pop',levels:['1 to 10','1 to 20','Missing number'],modes:[FIND,LEARN,['Count back','back']]},
 shape:{name:'Shape Adventure',levels:LV,modes:[FIND,LEARN,['Drag to match','drag']]},
 color:{name:'Color Splash',levels:LV,modes:[FIND,LEARN]},
 memory:{name:'Memory Match',levels:['2 pairs','4 pairs','6 pairs']},
 draw:{name:'Drawing Pad'}
};
const fxNames=FX.kinds.slice(1,7);
let opts={};try{opts=JSON.parse(localStorage.getItem('rya-game-opts')||'{}')||{}}catch{}
const saveOpts=()=>{try{localStorage.setItem('rya-game-opts',JSON.stringify(opts))}catch{}};

/* ---------- art ---------- */
function svg(inner){return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`}
const food=k=>svg(FOODS[k][1]);
const SHAPE_PATHS={circle:'<circle cx="50" cy="50" r="35"/>',square:'<rect x="18" y="18" width="64" height="64" rx="3"/>',triangle:'<path d="M50 12 92 82H8Z"/>',star:'<path d="M50 7 63 35 94 38 71 59 78 91 50 74 22 91 29 59 6 38 37 35Z"/>',heart:'<path d="M50 87C-23 38 24-3 50 28 76-3 123 38 50 87Z"/>',rectangle:'<rect x="8" y="27" width="84" height="46" rx="3"/>',oval:'<ellipse cx="50" cy="50" rx="42" ry="27"/>',diamond:'<path d="M50 6 85 50 50 94 15 50Z"/>',pentagon:'<path d="M50 8 90 38 75 86 25 86 10 38Z"/>',hexagon:'<path d="M30 12H70L92 50 70 88H30L8 50Z"/>',octagon:'<path d="M32 9H68L91 32V68L68 91H32L9 68V32Z"/>',crescent:'<path d="M65 9A42 42 0 1 0 84 78 36 36 0 0 1 65 9Z"/>'};
const PAPER=['#E8505B','#F7A531','#2F7D4E','#3F6FD8','#8B5CF6','#E0559A'];
function shape(x,c='#d3a1ff',flat=false){
 if(flat)return svg(`<g fill="${c}">${SHAPE_PATHS[x]}</g>`);
 return svg(`<defs><linearGradient id="shape-${x}" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".32" stop-color="${c}"/><stop offset="1" stop-color="#7954bb"/></linearGradient></defs><g fill="${c}" stroke="#fff8" stroke-width="2">${SHAPE_PATHS[x]}</g><g fill="url(#shape-${x})" opacity=".65">${SHAPE_PATHS[x]}</g>`)}
function apple(){return svg(`<path fill="#ff535c" d="${APPLE_PATH}"/><path fill="none" stroke="#754c43" stroke-width="6" stroke-linecap="round" d="M50 28Q49 15 56 7"/><path fill="#7be296" d="M53 18Q66 1 84 9Q76 27 53 18"/><ellipse cx="29" cy="40" rx="8" ry="13" fill="#ffb4ad"/>`)}
const BEAR_FACE='<circle cx="24" cy="26" r="16" fill="#A9714B"/><circle cx="76" cy="26" r="16" fill="#A9714B"/><circle cx="24" cy="26" r="8" fill="#F3C9A5"/><circle cx="76" cy="26" r="8" fill="#F3C9A5"/><circle cx="50" cy="56" r="40" fill="#A9714B"/><ellipse cx="50" cy="68" rx="20" ry="16" fill="#FFF4E0"/><ellipse cx="50" cy="62" rx="7" ry="5" fill="#3B2415"/><path d="M50 66v7M43 76q7 5 14 0" fill="none" stroke="#3B2415" stroke-width="3" stroke-linecap="round"/><circle cx="35" cy="48" r="4.5" fill="#3B2415"/><circle cx="65" cy="48" r="4.5" fill="#3B2415"/>';
function art(g){
 if(g==='abc')return svg('<g stroke="#1B1B1F" stroke-width="4" stroke-linejoin="round"><rect x="6" y="46" width="42" height="42" rx="8" fill="#FF4B3E"/><rect x="52" y="46" width="42" height="42" rx="8" fill="#2D7FF9"/><rect x="29" y="6" width="42" height="42" rx="8" fill="#FFC928"/></g><g font-family="Arial,sans-serif" font-size="28" font-weight="900" text-anchor="middle" fill="#1B1B1F"><text x="50" y="37">A</text><text x="27" y="77">B</text><text x="73" y="77" fill="#fff">C</text></g>');
 if(g==='number')return svg('<g fill="#fff" fill-opacity=".7" stroke="#4FB6C2" stroke-width="4"><circle cx="32" cy="38" r="26"/><circle cx="70" cy="64" r="24"/></g><g font-family="Arial,sans-serif" font-weight="900" text-anchor="middle" fill="#0B6B78"><text x="32" y="49" font-size="30">1</text><text x="70" y="74" font-size="28">2</text></g>');
 if(g==='shape')return svg('<circle cx="30" cy="34" r="22" fill="#F7A531"/><rect x="54" y="12" width="38" height="38" rx="5" fill="#E8505B"/><path d="M50 54 82 94H18Z" fill="#2F7D4E"/>');
 if(g==='color')return svg('<circle cx="28" cy="35" r="23" fill="#ff759c"/><circle cx="70" cy="38" r="23" fill="#72d8ff"/><circle cx="49" cy="72" r="24" fill="#ffdf73"/>');
 if(g==='memory')return svg('<rect x="8" y="16" width="40" height="68" rx="9" fill="#F6C445"/><rect x="52" y="16" width="40" height="68" rx="9" fill="#fff"/><g transform="translate(54 32) scale(.36)">'+FOODS.strawberry[1]+'</g><path d="M28 40v20M18 50h20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>');
 if(g==='count')return svg(BEAR_FACE);
 if(g==='classic')return apple();
 if(g==='tree')return svg('<rect x="43" y="56" width="14" height="38" rx="4" fill="#7A4B2C"/><circle cx="50" cy="40" r="34" fill="#2F8F6B"/><circle cx="34" cy="30" r="16" fill="#3AA57C"/><circle cx="64" cy="46" r="18" fill="#3AA57C"/><g fill="#E8505B"><circle cx="36" cy="34" r="8"/><circle cx="62" cy="28" r="8"/><circle cx="54" cy="54" r="8"/></g><circle cx="88" cy="12" r="8" fill="#FFD86B"/>');
 if(g==='shop')return svg('<g transform="translate(26 6) scale(.3)">'+FOODS.banana[1]+'</g><g transform="translate(46 8) scale(.32)">'+FOODS.apple[1]+'</g><path d="M6 22H20L30 66H80L90 34H24" fill="none" stroke="#C2303C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 36v28M56 36v28M72 36v28" stroke="#C2303C" stroke-width="3"/><circle cx="38" cy="82" r="8" fill="#23324A"/><circle cx="74" cy="82" r="8" fill="#23324A"/>');
 if(g==='draw')return svg('<rect x="12" y="12" width="76" height="76" rx="13" fill="white"/><path d="M23 65Q40 14 55 54T78 32" fill="none" stroke="#c66aff" stroke-width="8" stroke-linecap="round"/><path d="M69 13 74 25 87 26 77 34 80 47 69 40 58 47 61 34 51 26 64 25Z" fill="#ffcc49"/>');
 if(g==='Balloon pop'||g==='Bubble pop')return svg(`<defs><radialGradient id="${g==='Balloon pop'?'ball':'bub'}" cx="30%" cy="25%"><stop stop-color="#fff"/><stop offset=".3" stop-color="${g==='Balloon pop'?'#ff98bf':'#c1f1ff'}"/><stop offset="1" stop-color="${g==='Balloon pop'?'#c13f8d':'#8476db'}" stop-opacity=".85"/></radialGradient></defs><ellipse cx="50" cy="43" rx="29" ry="${g==='Balloon pop'?35:29}" fill="url(#${g==='Balloon pop'?'ball':'bub'})" stroke="#fff8"/>${g==='Balloon pop'?'<path d="M50 78Q40 87 52 98" fill="none" stroke="#fff"/>':''}`);
 if(g==='Confetti party')return svg(Array.from({length:18},(_,i)=>`<rect x="${12+(i*29)%80}" y="${8+(i*37)%84}" width="9" height="4" rx="1" fill="${Object.values(colors)[i%8]}" transform="rotate(${i*31} ${12+(i*29)%80} ${8+(i*37)%84})"/>`).join(''));
 if(g==='Fairy dust')return shape('star','#ffe3a1');
 if(g==='Butterfly garden')return svg('<path d="M49 52C0 58-4 1 30 12Q45 17 49 45C55 5 97 1 95 36Q92 55 53 52C94 55 86 96 59 79L50 59C42 96 4 84 15 65Q23 52 49 52" fill="#d6a0ff" stroke="#ffddfb" stroke-width="2"/><path d="M50 32v34" stroke="#fff" stroke-width="4" stroke-linecap="round"/>');
 return svg('<path d="M61 7A40 40 0 1 1 15 65 35 35 0 0 0 61 7" fill="#ffda72"/><circle cx="80" cy="23" r="3" fill="white"/><circle cx="90" cy="48" r="2" fill="white"/>')}

/* ---------- menu ---------- */
function tile(g,label,fn,cls){let b=document.createElement('button');b.className='gameTile '+cls;b.innerHTML=art(g);let s=document.createElement('span');s.textContent=label;b.append(s);b.onclick=fn;return b}
for(let [g,G] of Object.entries(GAMES))el('learningTiles').append(tile(g,G.name,()=>open(g),'t-'+g));
for(let k of fxNames)el('effectTiles').append(tile(k,k,()=>{if(mode==='announcing'||building)return;silence();standalone=true;FX.unlock();FX.start(k,Infinity,true)},'t-fx'));

/* ---------- voice pack storage (wiring unchanged) ---------- */
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open('rya-game-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips');r.onsuccess=()=>{packDB=r.result;resolve()};r.onerror=()=>reject(r.error)})}
function store(key,value){return new Promise((resolve,reject)=>{let tx=packDB.transaction('clips','readwrite');tx.objectStore('clips').put(value,key);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('Cannot save clip'))})}
function read(key){return new Promise((resolve,reject)=>{let q=packDB.transaction('clips').objectStore('clips').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
function erase(key){return new Promise((resolve,reject)=>{let tx=packDB.transaction('clips','readwrite');tx.objectStore('clips').delete(key);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('Cannot delete clip'))})}
function readGameClips(all){return new Promise((resolve,reject)=>{let out={},q=packDB.transaction('clips').objectStore('clips').openCursor(all?null:IDBKeyRange.bound('g:','g:\uffff'));q.onsuccess=()=>{let c=q.result;if(c){out[c.key]=c.value;c.continue()}else resolve(out)};q.onerror=()=>reject(q.error)})}
async function loadGamePacks(){let all=await readGameClips();for(const k in gpacks){gpacks[k]=new Map();for(const t of GAME_WORDS[k]){let a=all['g:'+k+'|'+t];if(a)gpacks[k].set(t,a)}}}
let ready=openDB().then(async()=>{try{await loadGamePacks()}catch{}try{voice=localStorage.getItem('rya-game-voice')||'';if(voice)await loadPack(voice)}catch{}progress()}).catch(e=>{el('gameAudioStatus').textContent='Voice storage unavailable.'});
async function loadPack(v){let m=new Map();for(let text of pack){let a=await read(v+'|'+text);if(a)m.set(text,a)}cache=m;voice=v;progress()}
const packFor=()=>el('packGame').value;
const tWords=()=>packFor()?GAME_WORDS[packFor()]:pack;
const tHas=t=>packFor()?gpacks[packFor()].has(t):cache.has(t);
async function tSave(g,v,t,a){if(g){await store('g:'+g+'|'+t,a);gpacks[g].set(t,a)}else{await store(v+'|'+t,a);cache.set(t,a)}}
function progress(){const w=tWords(),n=w.filter(tHas).length,g=packFor();el('gameAudioProgress').max=w.length;el('gameAudioProgress').value=n;el('gameAudioStatus').textContent=g?`${GAMES[g].name}: ${n} / ${w.length} clips in its own voice.${n<w.length?' Missing lines use the default voice.':''}`:`${n} / ${w.length} clips saved on this device.`;if(window.WebPack)WebPack.draw()}
function syncVoices(){let s=el('gameVoice'),old=s.value||voice;s.replaceChildren(...Array.from(el('voice').options).map(o=>new Option(o.textContent,o.value)));if([...s.options].some(o=>o.value===old))s.value=old}
function refresh(){syncVoices();progress()}
el('gameLoadVoices').onclick=async()=>{if(active()||building)return;try{if(!unlocked){tab('messages');if(!unlocked)el('password').focus();return}syncVoices()}catch(e){el('gameAudioStatus').textContent=e.message}};
el('gameVoicePreview').onclick=()=>{if(mode==='announcing'||building)return;let src=voiceSamples[el('gameVoice').value];if(src){silence();gameAudio.src=src;gameAudio.play().catch(()=>{el('gameAudioStatus').textContent='Voice preview unavailable.'})}};
el('gameVoice').onchange=async()=>{await ready;if(!packDB||building)return;await loadPack(el('gameVoice').value);localStorage.setItem('rya-game-voice',voice)};

/* ---------- speech + sound ---------- */
function silence(){speechToken++;gameAudio.pause();gameAudio.onended=null;gameAudio.onerror=null;try{speechSynthesis.cancel()}catch{}}
function speak(parts){silence();let t=speechToken;parts=Array.isArray(parts)?parts:[parts];let i=0;
 function next(){if(t!==speechToken||mode==='announcing'||i>=parts.length)return;let text=parts[i++],src=(gpacks[game]&&gpacks[game].get(text))||cache.get(text);if(src){gameAudio.src=src;gameAudio.onended=next;gameAudio.onerror=()=>fallback(text,next);gameAudio.play().catch(()=>fallback(text,next))}else fallback(text,next)}
 function fallback(text,done){if(t!==speechToken)return;try{let u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;u.onend=done;u.onerror=done;speechSynthesis.speak(u)}catch{done()}}
 next()}
function ctx(){try{ac ||=new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac}catch{return null}}
function sound(type){try{if(!ctx())return;let notes=type==='correct'?[523,659,784]:type==='match'?[440,660,880]:type==='count'?[460+Math.random()*170]:type==='retry'?[300]:[250+Math.random()*300];notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.10;o.type=type==='tap'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(type==='tap'?f*.5:f*1.08,t+.12);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.18)})}catch{}}
function tone(f,o={}){try{if(!ctx())return;let t=ac.currentTime+(o.t||0),d=o.d||.25,osc=ac.createOscillator(),g=ac.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g||.1,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+d+.03)}catch{}}
function rustle(){try{if(!ctx())return;let n=Math.floor(ac.sampleRate*.16),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=2600;g.gain.value=.06;s.connect(f);f.connect(g);g.connect(ac.destination);s.start()}catch{}}
const STEP=[0,2,4,5,7,9,11];
function note(i,base=392){let f=base*Math.pow(2,(12*Math.floor(i/7)+STEP[i%7])/12);tone(f,{d:.34,g:.12});tone(f*2,{d:.18,g:.04,type:'triangle'})}
const thunk=()=>tone(150,{to:70,d:.12,g:.14});
const munch=()=>{tone(220,{to:150,d:.07,g:.06,type:'square'});tone(180,{to:120,d:.07,g:.05,type:'square',t:.08})};
const squeak=()=>{tone(700,{to:1300,d:.12,g:.07});tone(1300,{to:900,d:.14,g:.06,t:.12})};
const bell=()=>{tone(880,{d:1.1,g:.09});tone(1320,{d:.9,g:.045});tone(1760,{d:.6,g:.03,t:.05})};
const fanfare=()=>[523,659,784,1047,1319].forEach((f,i)=>{tone(f,{t:i*.09,d:.4,g:.1});tone(f*2,{t:i*.09,d:.2,g:.03,type:'triangle'})});
const beep=()=>tone(1400,{d:.07,g:.06,type:'square'});

/* ---------- shared game helpers ---------- */
function later(fn,ms){let s=session;clearTimeout(timer);timer=setTimeout(()=>{if(s===session&&game)fn()},ms)}
function after(fn,ms){let s=session;setTimeout(()=>{if(s===session&&game)fn()},ms)}
function reward(b){if(!b||calm())return;let r=b.getBoundingClientRect();for(let i=0;i<14;i++){let dot=document.createElement('span');dot.className='gameSpark';dot.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${Object.values(colors)[i%8]};--dx:${Math.cos(i*6.28/14)*85}px;--dy:${Math.sin(i*6.28/14)*85}px`;document.body.append(dot);setTimeout(()=>dot.remove(),750)}}
function stars(){rounds++;el('gameProgress').textContent='★ '+rounds;el('gameProgress').setAttribute('aria-label',rounds+' stars earned')}
function success(b){reward(b);locked=true;stars();b?.classList.add('good');sound('correct');el('gameFeedback').textContent='Great job!';speak(pick(praise));later(newRound,1900)}
function showPrompt(text,parts){let p=el('gamePrompt');p.className='gamePrompt';p.textContent=text;lastPrompt=parts;speak(parts)}
function hud(n){let p=el('gamePrompt');p.className='gamePrompt bigNum';p.textContent=n;if(!calm())p.animate([{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:240,easing:'ease-out'})}
function wobble(e,k=.08){if(e&&!calm())e.animate([{transform:'scale(1,1)'},{transform:`scale(${1+k},${1-k})`},{transform:`scale(${1-k/2},${1+k/2})`},{transform:'scale(1,1)'}],{duration:260,easing:'ease-out'})}
function div(cls,html){let d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;return d}
function pool(){return game==='abc'?(level===0?letters:[...letters,...letters.map(x=>x.toLowerCase())]):game==='number'?nums.slice(0,level===0?10:20):game==='shape'?shapes.slice(0,[4,8,12][level]):Object.keys(colors).slice(0,[6,10,16][level])}
function spoken(x){return game==='abc'?(x===x.toLowerCase()?`Lowercase ${x.toUpperCase()}.`:`The letter ${x}.`):game==='shape'?`A ${x}.`:`${x}.`}
function instruction(){let p={abc:'Find the letter.',number:'Find the number.',shape:'Find this shape.',color:'Find this color.'};return gmode==='learn'?['Tap to learn.']:[p[game],spoken(target)]}
function chooseButton(x,fn,i){let b=document.createElement('button');b.className='gameChoice';b.setAttribute('aria-label',x);
 if(game==='shape')b.innerHTML=shape(x,PAPER[i%PAPER.length],true);
 else if(game==='color')b.innerHTML=svg(`<path d="M50 9C63 9 63 24 73 23S98 30 88 42 96 59 88 70 73 67 68 81 48 98 39 84 17 91 15 74 1 57 15 46 4 29 20 23 40 27 50 9Z" fill="${colors[x]}" stroke="#0002" stroke-width="3"/><ellipse cx="37" cy="33" rx="13" ry="7" fill="#ffffff65"/><circle cx="86" cy="12" r="5" fill="${colors[x]}"/><circle cx="9" cy="87" r="4" fill="${colors[x]}"/>`);
 else b.textContent=x;
 b.onclick=()=>fn(b,x);return b}

/* ---------- rounds ---------- */
function resetScene(){let l=el('gameChoices');l.replaceChildren();l.className='gameChoices';document.querySelectorAll('.flyer,.gameSpark').forEach(e=>e.remove());el('gameFeedback').textContent=''}
function newRound(){
 if(!game||mode==='announcing')return;
 locked=false;first=null;matched=new Set();counted=new Set();el('gameFeedback').textContent='';
 if(game==='tree'){treeRound();return}
 if(game==='shop'){shopRound();return}
 let list=el('gameChoices');list.replaceChildren();list.className='gameChoices';el('gamePrompt').className='gamePrompt';
 if(game==='memory'){memory();return}
 if(game==='count'){count();return}
 if(game==='classic'){classicCount();return}
 if(game==='draw'){drawing();return}
 const learn=gmode==='learn',dragMode=gmode==='drag';
 let p=pool(),n=(game==='color'?[4,6,8]:[3,4,6])[level],old=target;
 target=pick(p.filter(x=>x!==old));options=shuffle([target,...shuffle(p.filter(x=>x!==target)).slice(0,n-1)]);
 if(game==='shape'&&!learn){let prompt=el('gamePrompt');prompt.replaceChildren();let label=document.createElement('div');label.textContent=dragMode?'Drag the matching shape here':'Find this shape';prompt.append(label);let icon=document.createElement('div');icon.id='shapeDrop';icon.className=dragMode?'drop':'';icon.innerHTML=shape(target,'#23324A',true);prompt.append(icon);lastPrompt=dragMode?['Match the shape.',spoken(target)]:instruction();speak(lastPrompt)}
 else if(game==='number'&&gmode==='back'){let t=1+rand(18);p=nums;target=String(t);options=shuffle([target,...shuffle(p.filter(x=>x!==target)).slice(0,n-1)]);showPrompt(`${t+2}   ${t+1}   ?`,['What comes next?'])}
 else if(game==='number'&&level===2&&!learn){target=String(2+rand(18));options=shuffle([target,...shuffle(p.filter(x=>x!==target)).slice(0,n-1)]);showPrompt(`${Number(target)-1}   ?   ${Number(target)+1}`,['Find the missing number.'])}
 else showPrompt(learn?'Tap and listen':game==='abc'?'Find the letter '+target:'Find '+target,instruction());
 options.forEach((x,i)=>{let b=chooseButton(x,(b,v)=>{if(locked)return;
   if(learn){reward(b);sound('tap');speak(spoken(v));b.classList.add('good');later(()=>{b.classList.remove('good');newRound()},1300);return}
   if(v===target){success(b)}else{sound('retry');b.classList.add('retry');setTimeout(()=>b.classList.remove('retry'),350);el('gameFeedback').textContent='Try again!';speak('Try again!')}},i);
  if(game==='shape'&&dragMode){let x0,y0,dragged=false;b.style.touchAction='none';
   b.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;dragged=false;b.setPointerCapture(e.pointerId)};
   b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;let dx=e.clientX-x0,dy=e.clientY-y0;if(Math.hypot(dx,dy)>8)dragged=true;if(dragged){b.style.transform=`translate(${dx}px,${dy}px)`;b.style.position='relative';b.style.zIndex='3'}};
   b.onpointerup=e=>{b.style.transform='';b.style.zIndex='';if(!dragged)return;let r=el('shapeDrop').getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)b.click();b.onclickGuard=true;setTimeout(()=>b.onclickGuard=false,100)};
   b.onpointercancel=()=>{b.style.transform='';b.style.zIndex=''};let click=b.onclick;b.onclick=e=>{if(!b.onclickGuard)click(e)}}
  list.append(b)})}

/* Memory Match — food cards */
function memory(){let list=el('gameChoices');list.classList.add('memoryGrid');list.classList.toggle('dense',level>0);let n=[2,4,6][level],pairs=shuffle(Object.keys(FOODS)).slice(0,n),deck=shuffle([...pairs,...pairs]);showPrompt('Find matching pictures',['Find two matching pictures.']);
 deck.forEach((x,i)=>{let b=document.createElement('button');b.className='gameChoice';b.textContent='?';b.setAttribute('aria-label','Hidden card '+(i+1));
  b.onclick=()=>{if(locked||matched.has(i)||first?.i===i)return;sound('tap');b.innerHTML=food(x);b.classList.add('up');if(!first){first={i,x,b};return}locked=true;let a=first;first=null;
   if(a.x===x){matched.add(a.i);matched.add(i);a.b.classList.add('matched');b.classList.add('matched');a.b.disabled=b.disabled=true;reward(b);sound('match');if(matched.size===deck.length){success(b);return}locked=false;speak(FOODS[x][0])}
   else{later(()=>{a.b.textContent=b.textContent='?';a.b.classList.remove('up');b.classList.remove('up');locked=false},850)}};
  list.append(b)})}

/* Count With Me — feed the bear, counting up or down */
function count(){const down=gmode==='down',n=([1,6,11][level])+rand([5,5,10][level]),host=el('gameChoices');host.className='bearScene';
 const grid=div('gameChoices countGrid'+(n>10?' dense':'')),bear=div('bear',`<svg viewBox="0 0 220 150" aria-hidden="true"><ellipse cx="110" cy="118" rx="92" ry="64" fill="#A9714B"/><ellipse cx="110" cy="124" rx="56" ry="46" fill="#FFF4E0"/><ellipse cx="34" cy="92" rx="18" ry="30" fill="#A9714B" transform="rotate(24 34 92)"/><ellipse cx="186" cy="92" rx="18" ry="30" fill="#A9714B" transform="rotate(-24 186 92)"/><g transform="translate(72 -8) scale(.76)">${BEAR_FACE}</g></svg><span class="bearNum"></span>`);
 host.append(grid,bear);const num=bear.querySelector('.bearNum');let left=n;num.textContent=down?n:0;
 showPrompt(down?'Count down':'Tap each apple',[down?'Count down.':'Tap each apple.']);
 for(let i=0;i<n;i++){let b=document.createElement('button');b.className='gameChoice';b.innerHTML=apple();b.setAttribute('aria-label','Apple '+(i+1));
  b.onclick=()=>{if(locked||counted.has(i))return;counted.add(i);b.disabled=true;reward(b);wobble(bear);
   if(down){left--;note(left);b.classList.add('gone');b.textContent='';num.textContent=left;if(left)speak(`${left}.`);else{locked=true;speak('All gone!');later(()=>success(bear),1300)}}
   else{note(counted.size-1);b.classList.add('counted');b.textContent=String(counted.size);num.textContent=counted.size;speak(`${counted.size}.`);if(counted.size===n){locked=true;later(()=>success(b),1150)}}};
  grid.append(b)}}

/* Apple Pop Classic — the original V3.3 game, left exactly as it was */
function classicCount(){let n=1+Math.floor(Math.random()*[10,15,20][level]),list=el('gameChoices');list.classList.add('countGrid');showPrompt('Tap each apple',['Tap each apple.']);for(let i=0;i<n;i++){let b=document.createElement('button');b.className='gameChoice';b.innerHTML=apple();b.setAttribute('aria-label','Apple '+(i+1));b.onclick=()=>{if(locked||counted.has(i))return;counted.add(i);b.classList.add('counted');b.disabled=true;b.textContent=String(counted.size);reward(b);sound('count');locked=true;speak(`${counted.size}.`);if(counted.size===n){later(()=>success(b),1150)}else later(()=>{locked=false},650)};list.append(b)}}

/* Drawing Pad (unchanged behaviour) */
function drawing(){
 const list=el('gameChoices');list.className='drawingArea';el('gamePrompt').textContent='';el('gameFeedback').textContent='';el('gameProgress').textContent='';
 const tools=document.createElement('div');tools.className='drawTools';const palette=document.createElement('div');palette.className='drawPalette';const canvas=document.createElement('canvas');canvas.className='drawCanvas';canvas.width=720;canvas.height=960;canvas.setAttribute('aria-label','Drawing canvas');const c=canvas.getContext('2d');let pen='Marker',color='#e93b68',pointer=null,last=null,history=[];c.fillStyle='white';c.fillRect(0,0,720,960);
 function snapshot(){history.push(c.getImageData(0,0,720,960));if(history.length>12)history.shift();undo.disabled=false}function select(group,b){for(const x of group.children)x.classList.toggle('selected',x===b)}
 for(const name of ['Pen','Marker','Crayon','Star','Eraser']){const b=button(name,()=>{pen=name;select(tools,b)});b.classList.toggle('selected',name===pen);tools.append(b)}
 for(const k of ['#e93b68','#ff8c26','#ffd323','#36bc65','#20b9e2','#345bd9','#a54de0','#f68dc3','#875432','#222222','#ffffff','#8c949e']){const b=button('',()=>{color=k;select(palette,b);if(pen==='Eraser'){pen='Marker';select(tools,tools.children[1])}});b.style.background=k;b.setAttribute('aria-label','Color '+k);b.classList.toggle('selected',k===color);palette.append(b)}
 const actions=document.createElement('div');actions.className='drawTools';const undo=button('Undo',()=>{if(pointer!==null||!history.length)return;c.putImageData(history.pop(),0,0);undo.disabled=!history.length});undo.disabled=true;actions.append(undo,button('New page',()=>{if(pointer!==null)return;if(!confirm('Start a new blank drawing?'))return;snapshot();c.fillStyle='white';c.fillRect(0,0,720,960)}));
 function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*960/r.height}}
 function stamp(p){c.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,r=i%2?10:24;let x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fillStyle=color;c.fill();sound('tap')}
 function line(a,b){c.globalAlpha=pen==='Crayon'?.55:1;c.lineWidth={Pen:7,Marker:23,Crayon:15,Eraser:40}[pen]||12;c.strokeStyle=pen==='Eraser'?'white':color;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x+.01,b.y+.01);c.stroke();c.globalAlpha=1}
 canvas.onpointerdown=e=>{if(pointer!==null)return;e.preventDefault();snapshot();pointer=e.pointerId;canvas.setPointerCapture(pointer);last=point(e);if(pen==='Star')stamp(last);else line(last,last)};
 canvas.onpointermove=e=>{if(e.pointerId!==pointer)return;let p=point(e);if(pen==='Star'){let d=Math.hypot(p.x-last.x,p.y-last.y);while(d>=48){last={x:last.x+(p.x-last.x)*48/d,y:last.y+(p.y-last.y)*48/d};stamp(last);d=Math.hypot(p.x-last.x,p.y-last.y)}}else{line(last,p);last=p}};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer){pointer=null;last=null}};
 list.append(tools,palette,canvas,actions)}

/* ---------- Apple Tree ---------- */
const TREE_APPLE=`<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${APPLE_PATH}"/><path fill="none" stroke="#7A4B2C" stroke-width="6" stroke-linecap="round" d="M50 28Q49 15 56 7"/><path fill="#8FE0A4" d="M53 18Q66 1 84 9Q76 27 53 18"/><ellipse cx="30" cy="42" rx="7" ry="12" fill="#fff" opacity=".55"/></svg>`;
const TREE_HTML=`<svg class="tStars" width="390" height="470" aria-hidden="true"></svg>
<button class="tMoon" aria-label="Moon"><svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="32" fill="#FFD86B"/><circle cx="24" cy="24" r="6" fill="#F2C44E"/><circle cx="48" cy="46" r="8" fill="#F2C44E"/><circle cx="26" cy="50" r="4" fill="#F2C44E"/><path d="M22 36q4 4 8 0M42 36q4 4 8 0M30 44q6 5 12 0" fill="none" stroke="#7A5A12" stroke-width="2.6" stroke-linecap="round"/></svg></button>
<svg class="tHill" width="390" height="200" aria-hidden="true"><path d="M0 40Q195 -12 390 40V200H0Z" fill="#1F5A4A"/><path d="M0 120Q195 86 390 120V200H0Z" fill="#1A4D40"/></svg>
<svg class="tTrunk" width="90" height="190" aria-hidden="true"><path d="M14 190Q34 100 8 0H82Q56 100 76 190Z" fill="#7A4B2C"/><path d="M40 60q6 40 0 90" fill="none" stroke="#5E381F" stroke-width="5" stroke-linecap="round"/></svg>
<svg class="tCanopy" viewBox="0 0 350 320" aria-hidden="true"><g fill="#2F8F6B"><ellipse cx="175" cy="160" rx="172" ry="150"/><circle cx="72" cy="82" r="72"/><circle cx="278" cy="82" r="72"/><circle cx="70" cy="238" r="70"/><circle cx="280" cy="238" r="70"/></g><g fill="#3AA57C"><circle cx="96" cy="96" r="58"/><circle cx="252" cy="88" r="62"/><circle cx="176" cy="210" r="76"/><circle cx="72" cy="226" r="42"/><circle cx="290" cy="220" r="44"/></g><g fill="#2A7F5F"><circle cx="176" cy="76" r="10"/><circle cx="118" cy="182" r="8"/><circle cx="246" cy="170" r="9"/><circle cx="40" cy="150" r="7"/><circle cx="312" cy="146" r="7"/></g></svg>
<svg class="tBack" width="128" height="100" aria-hidden="true"><ellipse cx="64" cy="24" rx="60" ry="15" fill="#7A4B2C"/></svg>
<svg class="tFront" width="128" height="100" aria-hidden="true"><path d="M5 26Q64 50 123 26L109 90Q64 102 19 90Z" fill="#C98A4B"/><path d="M30 42 36 92M52 46 55 96M76 46 73 96M98 42 92 92M13 60Q64 78 115 60" fill="none" stroke="#A9691B" stroke-width="4" stroke-linecap="round"/><path d="M5 26Q64 50 123 26" fill="none" stroke="#E2A867" stroke-width="9" stroke-linecap="round"/></svg>
<button class="tBasket" aria-label="Basket"></button>
<button class="tHog" aria-label="Hedgehog"><svg aria-hidden="true" width="112" height="88" viewBox="0 0 112 88"><path d="M26 50 30 28 40 38 46 16 56 32 66 10 74 30 86 14 90 36 104 28 100 50 108 60Q100 82 64 83 30 83 26 50Z" fill="#7A4B2C"/><ellipse cx="46" cy="83" rx="10" ry="5" fill="#E8B98A"/><ellipse cx="80" cy="83" rx="10" ry="5" fill="#E8B98A"/><path d="M4 58Q14 36 40 40 60 46 56 66 50 82 28 78 10 74 4 58Z" fill="#E8B98A"/><circle cx="6" cy="58" r="5" fill="#3B2415"/><circle cx="28" cy="52" r="4.5" fill="#3B2415"/><circle cx="29.5" cy="50.5" r="1.6" fill="#fff"/><circle cx="36" cy="64" r="5" fill="#F4A28C"/><path d="M12 66q8 7 16 1" fill="none" stroke="#3B2415" stroke-width="2.6" stroke-linecap="round"/></svg></button>
<div class="tTrack" aria-hidden="true"></div><div class="tBig" aria-hidden="true"></div>`;
const SLOTS12=[],SLOTS20=[],PILE=[];
for(const y of[68,150,232])for(const x of[60,137,213,290])SLOTS12.push([x,y]);
for(const y of[54,122,190,258])for(const x of[50,112,175,238,300])SLOTS20.push([x,y]);
for(let r=0;r<6;r++)for(const x of(r%2?[40,64,88]:[28,52,76,100]))PILE.push([22+x,502-r*17]);
let T=null,hintT=0;
function tAdd(cls,x,y){let d=div(cls);d.style.left=x+'px';d.style.top=y+'px';T.st.append(d);return d}
function tBurst(x,y,n,cols=['#FFD86B','#fff','#E8505B','#8FE0A4','#9FB4FF']){if(calm())return;for(let i=0;i<n;i++){let d=tAdd('tBit',x,y),a=Math.PI*2*i/n+Math.random()*.5,r=50+Math.random()*70;d.style.background=cols[i%cols.length];d.animate([{transform:'translate(0,0) scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-20}px) scale(1.1) rotate(160deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.15}px,${Math.sin(a)*r+50}px) scale(.4) rotate(300deg)`,opacity:0}],{duration:900+Math.random()*300,easing:'ease-out'}).onfinish=()=>d.remove()}}
function tNum(x,y,n){let d=tAdd('tNum',x,y);d.textContent=n;d.animate([{transform:'translateY(0) scale(.4)',opacity:0},{transform:'translateY(-26px) scale(1.2)',opacity:1,offset:.25},{transform:'translateY(-70px) scale(1)',opacity:0}],{duration:950,easing:'ease-out'}).onfinish=()=>d.remove()}
function tChip(n){let cs=T.st.querySelector('.tTrack').children;for(let i=0;i<cs.length;i++){cs[i].classList.toggle('lit',i<n);cs[i].classList.toggle('now',i===n-1)}}
function treeFit(){if(!T||!T.st.isConnected)return;let h=T.st.parentNode,w=h.clientWidth,hh=h.clientHeight;T.K=Math.min(w/390,hh/670)||1;T.st.style.transform=`translate(${(w-390*T.K)/2}px,${(hh-670*T.K)/2}px) scale(${T.K})`}
addEventListener('resize',treeFit);
function treeBuild(host){host.replaceChildren();host.className='treeHost';let st=div('treeStage',TREE_HTML);host.append(st);T={st,K:1,pile:[],count:0,total:0,landed:0,left:0,phase:'',lastN:0};
 let h='';for(let i=0;i<30;i++)h+=`<circle cx="${8+rand(374)}" cy="${rand(440)}" r="${1+Math.random()*1.6}" fill="#fff" style="animation-delay:-${(Math.random()*3).toFixed(2)}s"/>`;st.querySelector('.tStars').innerHTML=h;
 for(let i=0;i<6;i++){let f=tAdd('tFly',20+rand(350),380+rand(190));f.style.animationDuration=(7+rand(6))+'s';f.style.animationDelay=(-rand(8))+'s'}
 const tap=(sel,fn)=>{let e=st.querySelector(sel);e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();fn(e)});e.addEventListener('click',ev=>{if(ev.detail===0)fn(e)})};
 tap('.tMoon',e=>{bell();e.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(180deg) scale(1.25)'},{transform:'rotate(360deg) scale(1)'}],{duration:800,easing:'ease-in-out'});tBurst(58,44,8,['#FFD86B','#fff'])});
 tap('.tHog',e=>{if(T.phase==='feed')treeFeed();else{squeak();e.animate([{transform:'translateY(0)'},{transform:'translateY(-26px)'},{transform:'translateY(0)'}],{duration:420,easing:'ease-out'})}});
 tap('.tBasket',()=>{if(T.phase==='feed')treeFeed();else{thunk();wobble(st.querySelector('.tFront'))}});
 st.addEventListener('pointerdown',e=>{if(!T.phase)return;let r=st.getBoundingClientRect(),x=(e.clientX-r.left)/T.K,y=(e.clientY-r.top)/T.K;
  if(e.target.closest('.tCanopy')){rustle();for(let i=0;i<2;i++){let d=tAdd('tLeaf',x+i*14,y-i*8),dx=(Math.random()-.5)*70;d.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,150px) rotate(${dx>0?260:-260}deg)`,opacity:0}],{duration:1300,easing:'ease-in'}).onfinish=()=>d.remove()}st.querySelector('.tCanopy').animate([{transform:'rotate(0)'},{transform:'rotate(-1.6deg)'},{transform:'rotate(1.6deg)'},{transform:'rotate(0)'}],{duration:320})}
  else{tone(1200+rand(600),{d:.12,g:.035});tBurst(x,y,5,['#fff','#FFD86B'])}});
 treeFit()}
function treeHint(){clearTimeout(hintT);let s=session;hintT=setTimeout(()=>{if(s!==session||game!=='tree'||!T)return;
  if(T.phase==='pick'){let left=[...T.st.querySelectorAll('.tApple:not(.off)')];if(left.length){let b=pick(left);b.classList.add('hint');setTimeout(()=>b.classList.remove('hint'),1500)}}
  else if(T.phase==='feed'){T.st.querySelector('.tHog').animate([{transform:'translateY(0)'},{transform:'translateY(-22px)'},{transform:'translateY(0)'}],{duration:420,easing:'ease-out'});wobble(T.st.querySelector('.tFront'))}
  else return;treeHint()},4500)}
function treeRound(){const host=el('gameChoices');if(!T||!T.st.isConnected||T.st.parentNode!==host)treeBuild(host);const S=session,st=T.st;
 st.querySelectorAll('.tApple,.tNum,.tBit,.tLeaf').forEach(e=>e.remove());T.pile=[];T.count=T.landed=T.left=0;T.phase='pick';
 const [lo,hi]=[[1,5],[4,10],[8,20]][level];let n;do{n=lo+rand(hi-lo+1)}while(n===T.lastN);T.total=T.lastN=n;
 const dense=n>10,size=dense?50:68,j=dense?5:9,gold=rounds>=2&&Math.random()<.35?rand(n):-1;
 shuffle(dense?SLOTS20:SLOTS12).slice(0,n).forEach((p,i)=>{let b=document.createElement('button');b.className='tApple'+(i===gold?' gold':'');b.innerHTML=TREE_APPLE;b.setAttribute('aria-label',i===gold?'Golden apple':'Apple');
  b.style.cssText=`left:${20+p[0]+(Math.random()*2-1)*j-size/2}px;top:${60+p[1]+(Math.random()*2-1)*j-size/2}px;width:${size}px;height:${size}px;animation-delay:-${(Math.random()*2.8).toFixed(2)}s`;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();treePick(b)});b.addEventListener('click',e=>{if(e.detail===0)treePick(b)});st.append(b);
  b.animate([{scale:'0'},{scale:'1.2',offset:.7},{scale:'1'}],{duration:380,delay:i*70,fill:'backwards',easing:'ease-out'})});
 let t=st.querySelector('.tTrack');t.replaceChildren();const per=dense?10:n,w=Math.min(52,Math.floor((358-6*(per-1))/per));
 for(let i=1;i<=n;i++){let c=div('tChipEl');c.textContent=i;c.style.cssText=`width:${w}px;height:${dense?26:52}px;font-size:${dense?15:Math.min(28,w*.62)}px;border-radius:${dense?9:16}px`;t.append(c)}
 tChip(0);hud(0);lastPrompt=['Tap the apples.'];if(S===session)speak(lastPrompt);treeHint()}
function treePick(b){if(!T||T.phase!=='pick'||b.classList.contains('off'))return;const S=session,n=++T.count,size=b.offsetWidth,x=parseFloat(b.style.left),y=parseFloat(b.style.top),slot=PILE[n-1],k=40/size,dx=slot[0]-(x+size/2),dy=slot[1]-(y+size/2),rot=rand(50)-25;
 b.classList.remove('hint');b.classList.add('off');note(n-1,T.total>10?196:392);if(b.classList.contains('gold')){bell();tBurst(x+size/2,y+size/2,10,['#FFD86B','#fff'])}
 tNum(x+size/2,y-10,n);hud(n);tChip(n);speak(`${n}.`);if(n===T.total){T.phase='fall';clearTimeout(hintT)}else treeHint();
 const a=b.animate([{transform:'translate(0,0) scale(1)',easing:'ease-out'},{transform:'translate(0,-18px) scale(1.22)',offset:.2,easing:'cubic-bezier(.5,0,1,.7)'},{transform:`translate(${dx}px,${dy}px) scale(${k}) rotate(${rot}deg)`}],{duration:620,fill:'forwards'});
 a.onfinish=()=>{if(S!==session||!b.isConnected)return;b.style.left=(slot[0]-20)+'px';b.style.top=(slot[1]-20)+'px';b.style.width=b.style.height='40px';b.style.transform=`rotate(${rot}deg)`;a.cancel();thunk();wobble(T.st.querySelector('.tFront'));T.pile[n-1]=b;if(++T.landed===T.total)treeFull()}}
function treeFull(){const st=T.st,n=T.total;fanfare();tBurst(86,495,16);
 if(!calm()){let b=st.querySelector('.tBig');b.textContent=n;b.animate([{opacity:0,transform:'scale(.2) rotate(-12deg)'},{opacity:1,transform:'scale(1.15) rotate(4deg)',offset:.25},{opacity:1,transform:'scale(1) rotate(0)',offset:.4},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0,transform:'scale(1.4)'}],{duration:1500,easing:'ease-out'})}
 if(gmode==='updown'){after(()=>{T.phase='feed';T.left=n;lastPrompt=['Feed the hedgehog.'];speak(lastPrompt);treeHint()},1500);return}
 const step=n>10?110:170;after(()=>{T.pile.forEach((b,i)=>after(()=>treeFly(b),i*step));after(()=>{speak(pick(praise));treeEnd()},n*step+560)},1500)}
function treeFly(b,done){const x=parseFloat(b.style.left)+20,y=parseFloat(b.style.top)+20,dx=272-x,dy=550-y,S=session;b.style.zIndex=7;b.style.transform='';
 b.animate([{transform:'translate(0,0)'},{transform:`translate(${dx/2}px,${Math.min(dy,0)-90}px) rotate(180deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.3) rotate(360deg)`}],{duration:460,fill:'forwards'}).onfinish=()=>{b.remove();if(S!==session||!T)return;munch();wobble(T.st.querySelector('.tHog'),.1);done&&done()}}
function treeFeed(){if(!T||T.phase!=='feed'||!T.left)return;const r=--T.left,b=T.pile[r];hud(r);tChip(r);note(r,T.total>10?196:392);tNum(300,470,r);
 if(r)speak(`${r}.`);else{T.phase='done';clearTimeout(hintT);speak(['All gone!',pick(praise)])}
 treeFly(b,r?null:treeEnd);if(r)treeHint()}
function treeEnd(){squeak();tBurst(314,510,14);stars();T.phase='done';T.st.querySelector('.tHog').animate([{transform:'translateY(0)'},{transform:'translateY(-34px) rotate(-8deg)'},{transform:'translateY(0)'},{transform:'translateY(-18px) rotate(6deg)'},{transform:'translateY(0)'}],{duration:800,easing:'ease-out'});later(newRound,gmode==='updown'?2800:1900)}

/* ---------- Shopping ---------- */
let SH=null;
function shopBuild(host){host.replaceChildren();host.className='shopHost';
 host.innerHTML=`<div class="shopSign"><span></span></div><div class="shopList"></div><div class="shelf"></div>
 <div class="cart"><svg class="cartBack" viewBox="0 0 340 150" aria-hidden="true"><path d="M52 34H290L262 100H62Z" fill="#fff" fill-opacity=".55"/></svg><div class="cartPile"></div>
 <svg class="cartFront" viewBox="0 0 340 150" aria-hidden="true"><g fill="none" stroke="#C2303C" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16H42L62 100H262L290 34H50" stroke-width="8"/><path d="M92 36 98 98M132 36 135 98M172 36V98M212 36 209 98M250 36 240 98M56 58H280M60 80H270" stroke-width="3"/></g><circle cx="94" cy="128" r="14" fill="#23324A"/><circle cx="94" cy="128" r="5" fill="#fff"/><circle cx="236" cy="128" r="14" fill="#23324A"/><circle cx="236" cy="128" r="5" fill="#fff"/></svg>
 <div class="cartBadge">0</div></div>`;
 SH={host,aisle:SH?SH.aisle:0,n:0,goal:0,list:[],at:0}}
function shopAsk(){const k=SH.list[SH.at];lastPrompt=['Find the',FOODS[k][0]];let p=el('gamePrompt');p.className='gamePrompt shopAsk';p.innerHTML='<span>Find</span>'+food(k);speak(lastPrompt);
 [...SH.host.querySelector('.shopList').children].forEach((c,i)=>{c.classList.toggle('now',i===SH.at);c.classList.toggle('done',i<SH.at)})}
function shopRound(){const host=el('gameChoices');if(!SH||SH.host!==host||!host.querySelector('.shelf'))shopBuild(host);
 const [name,keys]=AISLES[SH.aisle],shelf=host.querySelector('.shelf'),lst=host.querySelector('.shopList'),free=gmode==='free';
 host.querySelector('.shopSign span').textContent=name;host.querySelector('.cartPile').replaceChildren();host.querySelector('.cart').classList.remove('away');
 SH.n=0;SH.at=0;host.querySelector('.cartBadge').textContent='0';shelf.replaceChildren();lst.replaceChildren();lst.hidden=free;
 shuffle(keys).forEach(k=>{let b=document.createElement('button');b.className='food';b.innerHTML=food(k);b.setAttribute('aria-label',FOODS[k][0]);b.onclick=()=>shopTap(b,k);shelf.append(b)});
 if(free){SH.goal=[5,10,20][level];SH.list=[];lastPrompt=['Put food in the cart.'];let p=el('gamePrompt');p.className='gamePrompt';p.textContent='Fill the cart';speak(rounds||SH.aisle?lastPrompt:["Let's go shopping!",...lastPrompt])}
 else{SH.list=shuffle(keys).slice(0,[3,4,6][level]);SH.goal=SH.list.length;SH.list.forEach(k=>lst.append(div('listItem',food(k))));shopAsk()}}
function shopTap(b,k){if(locked)return;const free=gmode==='free';
 if(!free&&k!==SH.list[SH.at]){sound('retry');b.classList.add('retry');setTimeout(()=>b.classList.remove('retry'),350);el('gameFeedback').textContent='Try again!';speak(['Try again!',...lastPrompt]);return}
 el('gameFeedback').textContent='';const S=session,n=++SH.n,pile=SH.host.querySelector('.cartPile'),it=div('cartItem',food(k));it.style.visibility='hidden';pile.append(it);
 note(n-1,n>10?196:392);wobble(b,.12);if(free)speak(FOODS[k][0]);
 const a=b.getBoundingClientRect(),z=it.getBoundingClientRect(),f=div('flyer',food(k));f.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(f);
 const dx=z.left+z.width/2-(a.left+a.width/2),dy=z.top+z.height/2-(a.top+a.height/2),sc=z.width/a.width;
 f.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.5}px,${Math.min(dy,0)-70}px) scale(${(1+sc)/2}) rotate(-20deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(${rand(40)-20}deg)`}],{duration:520,easing:'ease-in'}).onfinish=()=>{f.remove();if(S!==session)return;it.style.visibility='';thunk();wobble(SH.host.querySelector('.cart'),.04)};
 let badge=SH.host.querySelector('.cartBadge');badge.textContent=n;wobble(badge,.3);
 if(!free){SH.at++;[...SH.host.querySelector('.shopList').children].forEach((c,i)=>c.classList.toggle('done',i<SH.at))}
 if(n>=SH.goal){locked=true;later(shopCheckout,900)}else if(!free)later(shopAsk,800)}
function shopCheckout(){const items=[...SH.host.querySelector('.cartPile').children],n=items.length,step=n>10?150:220;lastPrompt=['Time to check out!'];speak(lastPrompt);el('gamePrompt').className='gamePrompt bigNum';el('gamePrompt').textContent='';
 items.forEach((it,i)=>after(()=>{it.classList.add('scanned');beep();hud(i+1)},1400+i*step));
 later(()=>{sound('correct');speak([`${n}.`,pick(praise)]);reward(SH.host.querySelector('.cart'));stars();el('gameFeedback').textContent='Great job!';
  later(()=>{SH.host.querySelector('.cart').classList.add('away');later(()=>{SH.aisle=(SH.aisle+1)%AISLES.length;newRound()},700)},2300)},1400+n*step+250)}

/* ---------- shell: options, open, leave ---------- */
function controls(){const G=GAMES[game],l=el('gameLevels'),m=el('gameModes');l.replaceChildren();m.replaceChildren();el('gameRepeat').hidden=game==='draw';el('gameGear').hidden=!(G.levels||G.modes);
 (G.modes||[]).forEach(([s,v])=>{let b=button(s,()=>setOpt({mode:v}));b.classList.toggle('selected',v===gmode);m.append(b)});
 (G.levels||[]).forEach((s,i)=>{let b=button(s,()=>setOpt({level:i}));b.classList.toggle('selected',i===level);l.append(b)})}
function setOpt(o){if('level' in o)level=o.level;if('mode' in o)gmode=o.mode;opts[game]={level,mode:gmode};saveOpts();session++;clearTimeout(timer);clearTimeout(hintT);silence();resetScene();controls();newRound()}
function open(g){if(mode==='announcing'||building)return;silence();FX.unlock();sound('tap');session++;game=g;const G=GAMES[g],o=opts[g]||{};
 level=Number.isInteger(o.level)&&G.levels&&o.level<G.levels.length?o.level:(G.level||0);gmode=G.modes?(G.modes.some(m=>m[1]===o.mode)?o.mode:(G.mode||G.modes[0][1])):'find';
 rounds=0;target='';el('gameMenu').hidden=true;el('gameScreen').hidden=false;el('gameOpts').hidden=true;el('gameTitle').textContent=G.name;el('gameScreen').dataset.game=g;el('gameProgress').textContent='';document.body.classList.add('inGame');resetScene();controls();newRound()}
function leave(){if(building)cancelBuild=true;session++;clearTimeout(timer);clearTimeout(hintT);silence();game='';if(T)T.phase='';if(standalone){FX.stop();standalone=false}el('gameMenu').hidden=false;el('gameScreen').hidden=true;el('gameOpts').hidden=true;document.body.classList.remove('inGame');document.querySelectorAll('.flyer,.gameSpark').forEach(e=>e.remove())}
function interrupt(){leave()}
el('gameBack').onclick=leave;el('gameRepeat').onclick=()=>speak(lastPrompt);
{let h=0;const g=el('gameGear'),end=()=>{clearTimeout(h);g.classList.remove('hold')},show=()=>{end();el('gameOpts').hidden=false};
 g.addEventListener('pointerdown',e=>{e.preventDefault();g.classList.add('hold');h=setTimeout(show,700)});for(const ev of['pointerup','pointerleave','pointercancel'])g.addEventListener(ev,end);
 g.addEventListener('click',e=>{if(e.detail===0)show()});g.addEventListener('contextmenu',e=>e.preventDefault());
 el('gameOptsDone').onclick=()=>{el('gameOpts').hidden=true};el('gameOpts').addEventListener('click',e=>{if(e.target===el('gameOpts'))el('gameOpts').hidden=true})}
new MutationObserver(()=>{if(el('effect').hidden)standalone=false}).observe(el('effect'),{attributes:true,attributeFilter:['hidden']});

/* ---------- voice pack generation ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function clip(text,v){for(let attempt=0;;attempt++){try{let r=await request('generate',{text,voice:v}),blob=await r.blob();if(!blob.type.startsWith('audio/'))throw Error('No audio received');return await blobData(blob)}
  catch(e){/* retry only for busy / network hiccups, never for account or voice errors */if(attempt>=3||cancelBuild||!/429|unavailable|Load failed|Failed to fetch|NetworkError|timed? ?out/i.test(e.message))throw e;el('gameAudioStatus').textContent=`Busy, retrying "${text}"…`;await wait(2000*(attempt+1))}}}
function explain(msg){return /payment_required|Free users/i.test(msg)?'This voice needs a paid ElevenLabs plan. Pick a default voice (listed first) or upgrade ElevenLabs, then try again.':msg}
function lockUI(on){el('gameTestVoice').disabled=el('gameGenerate').disabled=el('gameVoice').disabled=el('packGame').disabled=on}
el('gameGenerate').onclick=async()=>{if(building||active())return;await ready;if(!packDB)return;if(!unlocked||!el('gameVoice').value){el('gameAudioStatus').textContent='Unlock voice generation in Messages first.';return}
 let v=el('gameVoice').value,g=packFor(),w=tWords();building=true;if(!g){try{await loadPack(v)}catch(e){building=false;el('gameAudioStatus').textContent=e.message;return}}
 let missing=w.filter(t=>!tHas(t));if(!missing.length){building=false;el('gameAudioStatus').textContent=`All ${w.length} clips are saved on this device.`;return}
 if(active()||el('playtime').hidden){building=false;return}
 let chars=missing.reduce((n,t)=>n+t.length,0);if(!confirm(`Generate ${missing.length} clips (${chars} text characters)${g?' for '+GAMES[g].name:''}? ElevenLabs credits will be used once.`)){building=false;return}
 if(!g)localStorage.setItem('rya-game-voice',v);cancelBuild=false;lockUI(true);el('gameStop').disabled=false;let lock=null;try{lock=await navigator.wakeLock?.request('screen')}catch{}
 try{for(let text of missing){if(cancelBuild||active())break;let a=await clip(text,v);await tSave(g,v,text,a);progress()}if(w.every(tHas))el('gameAudioStatus').textContent=`Voice pack ready: all ${w.length} clips saved on this device.`}
 catch(e){el('gameAudioStatus').textContent=`Stopped: ${explain(e.message)} Saved ${w.filter(tHas).length} of ${w.length} clips; press Prepare voice pack to resume.`}
 finally{building=false;lockUI(false);el('gameStop').disabled=true;try{lock?.release()}catch{}}};
el('gameTestVoice').onclick=async()=>{if(building||active())return;await ready;let v=el('gameVoice').value;if(!packDB||!unlocked||!v){el('gameAudioStatus').textContent='Unlock and choose a voice first.';return}
 if(!confirm('Test one clip? Only missing audio uses credits.'))return;building=true;cancelBuild=false;lockUI(true);
 try{await loadPack(v);let text=pack[0];if(!cache.has(text)){let a=await clip(text,v);await store(v+'|'+text,a);cache.set(text,a)}localStorage.setItem('rya-game-voice',v);progress();el('gameAudioStatus').textContent+=' Voice test passed.';speak(text)}
 catch(e){el('gameAudioStatus').textContent='Voice test failed: '+explain(e.message)}finally{building=false;lockUI(false)}};
el('gameStop').onclick=()=>{cancelBuild=true;el('gameStop').disabled=true};

/* ---------- voice packs made on the ElevenLabs website (no API needed) ---------- */
{const sel=el('packGame');for(const k in GAME_WORDS)sel.append(new Option(GAMES[k].name+' only',k));
 const PART=10,BREAK='<break time="1.5s" />';let part=0;
 const parts=g=>{let w=GAME_WORDS[g],o=[];for(let i=0;i<w.length;i+=PART)o.push(w.slice(i,i+PART));return o};
 const say=t=>t;
 function draw(){const g=packFor(),box=el('webPack');box.hidden=!g;el('packRemove').hidden=!g;if(!g)return;const ps=parts(g);part=Math.min(part,ps.length-1);const p=ps[part],done=p.every(t=>gpacks[g].has(t));
  el('partLabel').textContent=`Part ${part+1} of ${ps.length}${done?' ✓ saved':''}`;el('partScript').value=p.map(say).join('\n'+BREAK+'\n');el('partPrev').disabled=!part;el('partNext').disabled=part>=ps.length-1;
  const rv=el('partReview');rv.replaceChildren();p.forEach(t=>{let b=button((gpacks[g].has(t)?'▶ ':'– ')+t,()=>{let a=gpacks[g].get(t);if(a&&mode!=='announcing'){silence();gameAudio.src=a;gameAudio.play().catch(()=>{})}});b.disabled=!gpacks[g].has(t);rv.append(b)})}
 sel.onchange=()=>{part=0;el('partStatus').textContent='';progress()};
 el('partPrev').onclick=()=>{part--;el('partStatus').textContent='';draw()};el('partNext').onclick=()=>{part++;el('partStatus').textContent='';draw()};
 el('partCopy').onclick=async()=>{try{await navigator.clipboard.writeText(el('partScript').value);el('partStatus').textContent='Script copied. Paste it into ElevenLabs.'}catch{el('partScript').select();el('partStatus').textContent='Select the script and copy it.'}};
 function wav(x,sr){const b=new ArrayBuffer(44+x.length*2),d=new DataView(b),s=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};s(0,'RIFF');d.setUint32(4,36+x.length*2,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++){let v=Math.max(-1,Math.min(1,x[i]));d.setInt16(44+i*2,v<0?v*32768:v*32767,true)}return new Blob([b],{type:'audio/wav'})}
 /* Cut one recording into n clips at its n-1 longest silences. */
 async function split(file,n){const C=window.AudioContext||window.webkitAudioContext,tmp=new C(),src=await new Promise(async(ok,no)=>{try{tmp.decodeAudioData(await file.arrayBuffer(),ok,no)}catch(e){no(e)}});try{tmp.close()}catch{}
  const sr=22050,O=window.OfflineAudioContext||window.webkitOfflineAudioContext,off=new O(1,Math.ceil(src.duration*sr),sr),node=off.createBufferSource();node.buffer=src;node.connect(off.destination);node.start();
  const x=(await off.startRendering()).getChannelData(0),F=Math.round(sr*.01),fr=Math.floor(x.length/F),e=new Float32Array(fr);let peak=0;
  for(let i=0;i<fr;i++){let q=0;for(let j=i*F;j<(i+1)*F;j++)q+=x[j]*x[j];e[i]=Math.sqrt(q/F);if(e[i]>peak)peak=e[i]}
  const th=Math.max(.004,peak*.06);let a=0,z=fr-1;while(a<fr&&e[a]<=th)a++;while(z>a&&e[z]<=th)z--;if(a>=fr)throw Error('That file sounds silent.');
  let runs=[],st=-1;for(let i=a;i<=z;i++){if(e[i]<=th){if(st<0)st=i}else if(st>=0){if(i-st>=15)runs.push([st,i]);st=-1}}
  if(runs.length<n-1)throw Error(`Heard ${runs.length+1} phrases but this part has ${n}. Use the Eleven Multilingual v2 model with the whole script, then try again.`);
  runs.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]));const shaky=runs.length>n-1&&n>1&&(runs[n-1][1]-runs[n-1][0])>.6*(runs[n-2][1]-runs[n-2][0]),cuts=runs.slice(0,n-1).sort((p,q)=>p[0]-q[0]);
  let segs=[],s=a;for(const c of cuts){segs.push([s,c[0]]);s=c[1]}segs.push([s,z+1]);
  return {shaky,clips:segs.map(([p,q])=>wav(x.subarray(Math.max(0,(p-6)*F),Math.min(x.length,(q+6)*F)),sr))}}
 el('partFile').onchange=async()=>{const f=el('partFile').files[0],g=packFor();el('partFile').value='';if(!f||!g||building||active())return;await ready;if(!packDB){el('partStatus').textContent='Voice storage unavailable.';return}
  const p=parts(g)[part];el('partStatus').textContent='Cutting the recording into clips…';
  try{if(f.size>40e6)throw Error('File is too big.');const r=await split(f,p.length);for(let i=0;i<p.length;i++){let a=await blobData(r.clips[i]);await store('g:'+g+'|'+p[i],a);gpacks[g].set(p[i],a)}
   progress();el('partStatus').textContent=`Saved ${p.length} clips. Tap each line below to check it says the right thing.`+(r.shaky?' The pauses were uneven, so check these carefully.':'')}
  catch(e){el('partStatus').textContent='Not saved: '+(e&&e.message||'could not read that audio file.')}};
 el('packRemove').onclick=async()=>{const g=packFor();if(!g||building||!packDB)return;if(!confirm(`Remove the ${GAMES[g].name} voice pack? The game goes back to the default voice.`))return;for(const t of GAME_WORDS[g])await erase('g:'+g+'|'+t);gpacks[g]=new Map();progress()};
 el('packExport').onclick=async()=>{try{await ready;const clips=await readGameClips(true);if(!Object.keys(clips).length){el('gameAudioStatus').textContent='No voice clips to export yet.';return}let url=URL.createObjectURL(new Blob([JSON.stringify({v:2,voice,clips})],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='rya-voice-packs-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){el('gameAudioStatus').textContent='Export failed: '+e.message}};
 el('packImport').onclick=()=>el('packImportFile').click();
 el('packImportFile').onchange=async()=>{const f=el('packImportFile').files[0];el('packImportFile').value='';if(!f||building)return;try{await ready;const j=JSON.parse(await f.text()),ok=k=>{let i=k.indexOf('|'),t=k.slice(i+1);if(i<1)return false;if(k.startsWith('g:')){let g=k.slice(2,i);return !!GAME_WORDS[g]&&GAME_WORDS[g].includes(t)}return /^[a-zA-Z0-9_-]{1,80}$/.test(k.slice(0,i))&&pack.includes(t)};
   if(!j||typeof j.clips!=='object')throw Error('Not a voice pack file.');let n=0;for(const [k,v] of Object.entries(j.clips)){if(ok(k)&&typeof v==='string'&&/^data:audio\//.test(v)){await store(k,v);n++}}await loadGamePacks();let dv=typeof j.voice==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(j.voice)?j.voice:voice;if(dv){await loadPack(dv);try{localStorage.setItem('rya-game-voice',dv)}catch{}}progress();el('gameAudioStatus').textContent=`Imported ${n} clips. `+el('gameAudioStatus').textContent}catch(e){el('gameAudioStatus').textContent='Import failed: '+e.message}};
 window.WebPack={draw};draw()}
return {leave,interrupt,refresh,get building(){return building}};
})();
