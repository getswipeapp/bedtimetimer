'use strict';
/* Rya's Bedtime — Playtime games (V5).
   Uses these globals from app.js / effects.js: mode, active(), unlocked, voiceSamples, request(), blobData(), button(), tab(), FX.
   Public API is unchanged: Games.leave / interrupt / refresh / building. */
window.Games=(()=>{
const el=id=>document.getElementById(id);
const rand=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[rand(a.length)];
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ART=window.GameArt||{};
/* em(key) draws one picture from art.js, sized by the font-size around it */
const PICS=new Set('apple b_circle b_diamond b_heart b_oval b_rectangle b_square b_star b_triangle bacon bag bagel baguette ball ball_blue ball_gold ball_orange ball_pink ball_purple ball_red balloon balloons banana barn basket bdaycake beans bear bee bell bg_abc bg_barn bg_barn_open bg_boom bg_bubbles bg_bugs bg_carwash bg_checkout bg_count bg_draw bg_kitchen bg_memory bg_party bg_pop bg_shopfloor bg_splash bg_stage bg_table bg_tree_day bg_tree_night bg_xmas bg_xmas_night bg_zoo bg_zoo_farm bg_zoo_forest bg_zoo_ice bg_zoo_pond bg_zoo_savanna bird bk_batter bk_bowl bk_butter bk_egg bk_flour bk_milk bk_sugar blueberries bow bowl box bread broccoli brush bubblewand bucket bulb bunny burger bush butter butterfly cake candle candle_lit candy cane cardback carrot cart cat caterpillar cereal cheese cherry chest chicken chocolate cloud clownfish cocoa cookie coolsun corn cow crab cream creamcan crocodile croissant crown cucumber cupcake deer dog donut drops duck egg eggs elephant fireworks fish flamingo flower foam fox frog gem gift gingerbread giraffe grapes grocerybag h_hose h_shower h_sponge h_spray h_towel ham hammer happystar hat heart hedgehog hen hippo honey horse hose hotdog ic_abc ic_classic ic_color ic_count ic_draw ic_memory ic_number ic_shape ic_shop ic_tree ic_xmas ic_zoo icecream jar juice kangaroo kite koala ladybug lemon lettuce lilypad lion lobster lollipop mac_bowl mac_cheese mac_dry mac_milk mac_pot mac_shred mac_spoon match medal milk mitt monkey moon mouse mud mushroom net nut orange owl pan pan_baked pan_batter pancakes panda partyhat pasta peach peanuts pear penguin pepper picnicbasket pie pig pineapple piping pizza plaincake plate plum pond popcorn popper potato pretzel pz_cooked pz_counter pz_dough pz_mozz pz_mushroom pz_oven pz_pan pz_pepperoni pz_peppers pz_sauce pz_table queen raccoon rainbow register rice robot rocket roller rosette rubberduck salt sandwich santahat shaker sheep shelf shootingstar shower shrimp sign smoothie snail snowflake soap sorter soup splat sponge spraybottle sprinkles squirrel star steak stocking strawberry sun sundae t_basecake t_blueberries t_cakemask t_candle t_cherry t_cookie t_cream t_flower t_heart t_lollipop t_orange t_plaincake t_star t_strawberry taco teddy tiger tomato topstar towel tp_bacon tp_basil tp_ham tp_jalapeno tp_olive tp_onion tp_pepperoni tp_pineapple tp_sausage tp_tomato trophy turtle umbrella unicorn v_ambulance v_bulldozer v_bus v_crane v_dump v_excavator v_fire v_garbage v_mixer v_monster v_pickup v_police v_race v_tow v_tractor v_train van waffle wand watermelon wballoon whisk xylophone yoyo zebra'.split(' '));
const em=k=>PICS.has(k)?`<img class="em pix" src="img/${k}.webp" alt="" draggable="false">`:`<svg class="em" viewBox="0 0 100 100" aria-hidden="true">${ART[k]||''}</svg>`;

/* ---------- content ---------- */
const letters=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const nums=Array.from({length:20},(_,i)=>String(i+1));
const shapes=['circle','square','triangle','star','heart','rectangle','oval','diamond','pentagon','hexagon','octagon','crescent'];
const colors={red:'#ff515f',blue:'#4299ff',yellow:'#ffda4b',green:'#52dc88',purple:'#b68aff',orange:'#ff9a45',pink:'#ff89cb',brown:'#ae795a',white:'#fff',black:'#181827',gray:'#9299aa',cyan:'#43e4e9',lime:'#b4ef46',navy:'#253b91',peach:'#ffbd99',lavender:'#d9bdfb'};
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const spokenText=t=>t.replace(/\b\d+\b/g,m=>NUMW[+m]??m);   /* digits are always sent as words, so "4." can never be read as "for" */
const praise=['Great job!','You did it!','Amazing work!','Well done!','Way to go!','Super job!','Awesome!','Nice one!','Good job!','Wow, you did it!'];
let praiseBag=[],praiseLast='';
const praiseLine=()=>{if(!praiseBag.length){praiseBag=shuffle([...praise]);if(praiseBag[praiseBag.length-1]===praiseLast)praiseBag.unshift(praiseBag.pop())}return praiseLast=praiseBag.pop()};
const APPLE_PATH='M50 28C9 5 3 50 24 79Q37 95 50 84Q63 95 76 79C97 50 91 5 50 28';
/* A is for apple… */
const ABC={A:['apple','apple'],B:['bear','bear'],C:['cat','cat'],D:['dog','dog'],E:['egg','egg'],F:['fish','fish'],G:['grapes','grapes'],H:['hat','hat'],I:['icecream','ice cream'],J:['juice','juice'],K:['kite','kite'],L:['lion','lion'],M:['moon','moon'],N:['nut','nut'],O:['orange','orange'],P:['pig','pig'],Q:['queen','queen'],R:['rainbow','rainbow'],S:['sun','sun'],T:['tomato','tomato'],U:['umbrella','umbrella'],V:['van','van'],W:['watermelon','watermelon'],X:['xylophone','xylophone'],Y:['yoyo','yo-yo'],Z:['zebra','zebra']};
const isFor=L=>`${L} is for ${ABC[L][1]}.`;
/* The grocery store: 7 aisles, 9 foods each. [picture, name] */
const AISLES=[
 ['Fruit','apple','#FFE3E0',[['apple','Apples'],['banana','Bananas'],['grapes','Grapes'],['strawberry','Strawberries'],['orange','Oranges'],['watermelon','Watermelon'],['pineapple','Pineapple'],['peach','Peaches'],['blueberries','Blueberries']]],
 ['Veggies','carrot','#DFF3D8',[['carrot','Carrots'],['corn','Corn'],['broccoli','Broccoli'],['cucumber','Cucumbers'],['tomato','Tomatoes'],['potato','Potatoes'],['pepper','Peppers'],['lettuce','Lettuce'],['mushroom','Mushrooms']]],
 ['Meat','chicken','#FCE1D2',[['chicken','Chicken'],['steak','Steak'],['bacon','Bacon'],['burger','Burgers'],['hotdog','Hot dogs'],['fish','Fish'],['shrimp','Shrimp'],['ham','Ham'],['lobster','Lobster']]],
 ['Dairy','cheese','#DCEBFA',[['milk','Milk'],['cheese','Cheese'],['eggs','Eggs'],['butter','Butter'],['icecream','Ice cream'],['juice','Juice'],['smoothie','Smoothie'],['honey','Honey'],['cocoa','Cocoa']]],
 ['Bakery','bread','#F6E6CC',[['bread','Bread'],['croissant','Croissants'],['baguette','Baguette'],['pretzel','Pretzels'],['bagel','Bagels'],['waffle','Waffles'],['pancakes','Pancakes'],['pie','Pie'],['pizza','Pizza']]],
 ['Sweets','lollipop','#FBDDF0',[['candy','Candy'],['lollipop','Lollipops'],['chocolate','Chocolate'],['donut','Donuts'],['cookie','Cookies'],['cupcake','Cupcakes'],['cake','Cake'],['bdaycake','Birthday cake'],['popcorn','Popcorn']]],
 ['Pantry','soup','#EDE4F7',[['peanuts','Peanuts'],['pasta','Pasta'],['rice','Rice'],['soup','Soup'],['salt','Salt'],['cereal','Cereal'],['beans','Beans'],['taco','Tacos'],['sandwich','Sandwiches']]]
];
const ALLFOOD=AISLES.flatMap((a,i)=>a[3].map(f=>({e:f[0],name:f[1],say:f[1]+'.',aisle:i})));
const ANIMALS=[['dog','Dog'],['cat','Cat'],['pig','Pig'],['cow','Cow'],['duck','Duck'],['frog','Frog'],['lion','Lion'],['bear','Bear'],['fox','Fox'],['owl','Owl'],['bee','Bee'],['clownfish','Fish'],['horse','Horse'],['sheep','Sheep'],['hen','Chicken'],['bunny','Bunny'],['monkey','Monkey'],['elephant','Elephant'],['giraffe','Giraffe'],['penguin','Penguin'],['tiger','Tiger'],['zebra','Zebra'],['panda','Panda'],['koala','Koala'],['turtle','Turtle'],['butterfly','Butterfly'],['ladybug','Ladybug'],['snail','Snail'],['crab','Crab'],['mouse','Mouse'],['deer','Deer'],['raccoon','Raccoon'],['hedgehog','Hedgehog'],['squirrel','Squirrel'],['hippo','Hippo'],['kangaroo','Kangaroo'],['flamingo','Flamingo'],['crocodile','Crocodile'],['bird','Bird'],['caterpillar','Caterpillar']].map(a=>({e:a[0],name:a[1],say:a[1]+'.'}));
/* Apple Tree: what grows on the tree, and who comes to eat */
const pic=k=>`<img class="pix" src="img/${k}.webp" alt="" draggable="false">`;
const FRUITS=[['apples','apple'],['oranges','orange'],['pears','pear'],['lemons','lemon'],['plums','plum'],['peaches','peach'],['strawberries','strawberry'],['bananas','banana']].map(f=>({name:f[0],pic:f[1],color:'#E8505B'}));
const fruitSvg=f=>pic(f.pic);
const FRIENDS=[['hedgehog','hedgehog'],['bunny','bunny'],['squirrel','squirrel'],['pig','pig'],['fox','fox'],['bear','bear'],['mouse','mouse'],['deer','deer'],['raccoon','raccoon'],['owl','owl'],['turtle','turtle'],['koala','koala'],['panda','panda'],['monkey','monkey']];
const BEARFOOD=['apple','honey','fish','strawberry','cookie','carrot','blueberries','banana'];
const HOWMANY=['duck','frog','star','clownfish','balloon','cookie','ladybug','flower','bee','butterfly','snail','crab','turtle','bird'];
const STAMPS=['star','heart','rainbow','flower','butterfly','apple','sun','moon'];
const STAMP_IMG={};for(const k of STAMPS){const im=new Image();im.src=PICS.has(k)?`img/${k}.webp`:'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${ART[k]||''}</svg>`);STAMP_IMG[k]=im}

/* Christmas Tree: the ornament box */
const ORNS=[...['Red','Blue','Gold','Purple','Pink','Orange'].map(n=>({say:`${n} ornament.`,pic:'ball_'+n.toLowerCase()})),{say:'Silver ornament.',pic:'ball'},
 {say:'Star.',pic:'star'},{say:'Heart.',pic:'heart'},{say:'Bell.',pic:'bell'},{say:'Candy cane.',pic:'cane'},{say:'Snowflake.',pic:'snowflake'},{say:'Bow.',pic:'bow'},{say:'Gingerbread man.',pic:'gingerbread'},{say:'Stocking.',pic:'stocking'},{say:'Light.',pic:'bulb'}];
/* Feed the Zoo: [animal, the foods it likes, pen color]. Each meal is a mix, so she never feeds the same thing twice in a row. */
const ZOO=[['monkey',['banana','grapes','peanuts','orange','apple'],'#BFE3A8'],['elephant',['peanuts','watermelon','apple','carrot','lettuce'],'#EAD9B0'],['giraffe',['lettuce','carrot','apple','broccoli','corn'],'#F3E7A1'],['lion',['steak','chicken','ham','fish','burger'],'#F6D08A'],
 ['penguin',['fish','shrimp','lobster','icecream'],'#CFEAF7'],['bear',['honey','fish','blueberries','strawberry','apple'],'#C9E2C0'],['bunny',['carrot','lettuce','broccoli','strawberry','cucumber'],'#D6F0C4'],['pig',['corn','apple','potato','carrot','bread'],'#F3D6C6'],
 ['tiger',['steak','chicken','ham','fish','bacon'],'#F8D9A8'],['hippo',['watermelon','lettuce','corn','apple','cucumber'],'#CFE6F2'],['zebra',['carrot','apple','lettuce','corn','peach'],'#E4F0C8'],['panda',['apple','carrot','rice','lettuce','banana'],'#D5EDC9'],
 ['kangaroo',['carrot','lettuce','apple','broccoli','peanuts'],'#F4DDB6'],['koala',['lettuce','apple','honey','peach','blueberries'],'#DDE8D0'],['crocodile',['fish','chicken','steak','shrimp','ham'],'#CDE8C2'],['flamingo',['shrimp','fish','rice','lobster','blueberries'],'#FBDDE6'],
 ['dog',['steak','chicken','bacon','hotdog','ham'],'#E9DDC8'],['cat',['fish','milk','chicken','shrimp','cheese'],'#F1E3D2'],['cow',['corn','lettuce','apple','carrot','bread'],'#DCEFC7'],['duck',['bread','corn','lettuce','rice','blueberries'],'#CFE9F5'],
 ['horse',['apple','carrot','corn','lettuce','peach'],'#EBDDBB'],['sheep',['lettuce','carrot','apple','corn','bread'],'#DDF0D0'],['fox',['chicken','blueberries','eggs','fish','strawberry'],'#F6D9B8'],['squirrel',['peanuts','apple','corn','strawberry','mushroom'],'#E6DDBE'],
 ['mouse',['cheese','peanuts','bread','cookie','strawberry'],'#E8E2EE'],['turtle',['lettuce','strawberry','tomato','cucumber','carrot'],'#D2EBC4'],['raccoon',['corn','fish','eggs','grapes','sandwich'],'#DDE2E8'],['frog',['blueberries','lettuce','tomato','cucumber','peach'],'#CDEBBE']];
const FOODBY=Object.fromEntries(ALLFOOD.map(f=>[f.e,f]));
const zooSay=z=>`The ${z[0]} is hungry!`,zooWants=(z,k)=>`The ${z[0]} wants ${FOODBY[k].name.toLowerCase()}.`;

/* What each game says. The instruction plays once when a game opens (and on Listen); after that only the target is spoken. */
const N20=nums.map(x=>`${x}.`);
const WASH_LINES=['Spray off the mud.','Spray on the soap.','Scrub, scrub, scrub!','Rinse off the bubbles.'];
const BARN_A=['cow','horse','sheep','pig','dog','cat','hen','duck','bunny','mouse'],TEDDY_F=['apples','honey pots','fish','strawberries','cookies','carrots','blueberries','bananas'],
 MUD_A=['pig','dog','elephant','hippo','bear','cow','horse','sheep','monkey','lion','bunny','cat','duck','panda','tiger','zebra'],MUD_V=['excavator','dump truck','garbage truck','bulldozer','cement mixer','fire truck','tractor','school bus','tow truck','crane','monster truck','race car','police car','ambulance','pickup truck','train'],
 SPL_C=['red','blue','yellow','green','purple','orange','pink'],teddySing=n=>n.replace(/(ie)?s$/,m=>m==='ies'?'y':'');
const GAME_WORDS={
 tree:[...new Set(FRUITS.map(f=>`Pick the ${f.name}.`)),...FRIENDS.map(f=>`Feed the ${f[1]}.`),'All gone!',...N20,...praise],
 classic:['Tap each apple.',...N20,...praise],
 shop:['Fill up the cart.','Time to check out!',...AISLES.map(a=>a[0]+'.'),...ALLFOOD.map(f=>`Can you find the ${f.name.toLowerCase()}?`),...N20,...praise],
 xmas:['Decorate the tree.','Merry Christmas!',...ORNS.map(o=>o.say),...['Teddy bear!','Balloon!','Yo-yo!','Kite!','Van!','Xylophone!','Bunny!','Puppy!','Kitty!','Cookie!','Lollipop!','Cupcake!','Hat!','Candy!','Duck!','Penguin!','Chocolate!','Gingerbread man!','Donut!','Trophy!'],...N20,...praise],
 zoo:[...ZOO.map(zooSay),...new Set(ZOO.flatMap(z=>z[1].map(k=>zooWants(z,k)))),'Yum yum! All full!',...N20,...praise],
 count:[...TEDDY_F.map(f=>`Teddy wants ${f}.`),'Yummy!',...N20.slice(0,10),...praise],
 abc:['Tap a letter to hear it.',...letters.map(x=>`Can you find the letter ${x}?`),...letters.map(x=>`Can you find lowercase ${x}?`),...letters.map(x=>`The letter ${x}.`),...letters.map(x=>`Lowercase ${x}.`),...letters.map(isFor),...praise],
 barn:['Who is in the barn?','Nobody there.',...BARN_A.flatMap(a=>[`Can you find the ${a}?`,`You found the ${a}!`,`The ${a}.`,`No, that's the ${a}!`]),...praise],
 wash:[...WASH_LINES,...[...MUD_A,...MUD_V].map(n=>`Uh oh! The ${n} is all muddy!`),'All clean!',...praise],
 cake:["Let's bake a cake! Put everything in the bowl.",'Flour!','Sugar!','Egg!','Milk!','Butter!','Now mix it all up!','Pour it in the pan.','Put it in the oven.','Ding! Take it out.',"Let's decorate the cake!",'Spread the frosting all over the cake!','Hooray!','Now eat the cake!','Happy birthday!','Blow out the candles.','Yummy! Tap the cake to eat it!','All gone!','Yum yum!','Thank you!',...['dog','cat','bunny','bear','monkey','pig','elephant','hippo'].flatMap(a=>[`Feed the ${a}! Tap the cake.`,`Feed the ${a}!`]),...N20.slice(0,10),...praise],
 splash:[...SPL_C.map(c=>`Can you find the color ${c}?`),...N20.slice(0,10).map(n=>`Can you find number ${n.slice(0,-1)}?`),...N20.slice(0,10),...praise],
 shape:['Tap a shape to hear its name.',...shapes.map(x=>`Can you find the ${x}?`),...shapes.map(x=>`A ${x}.`),...praise],
 mac:["Let's make mac and cheese! Tap the pot.",'Turn on the water!','The pot is full!','Turn on the stove!','Now wait for the bubbles!',"It's boiling!",'Shake in some salt!','Just a little salt!','Pour in the noodles!','Stir the noodles!','The noodles are soft!','Pour out the water!','All the water is gone!','Pour in the milk!','Sprinkle in the cheese!','Lots of cheese!','Mix it all up!','So cheesy!','Scoop it into the bowl!','Yum! Ready to eat!','Feed your friends, or take a bite!',...praise],
 pizza:['Tap the sauce, then spread it with the spoon!','Tap the sauce bowl to get the spoon!','Spoon on the sauce!','Sprinkle the cheese!','Add as many toppings as you want!','Into the oven!','Yum, it smells so good!','Tap the pizza to cut it!','Eat a slice, or drag one to a friend!','pepperoni.','olive.','sausage.','bacon.','pineapple.','basil.','onion.','ham.','pepper.','mushroom.','jalapeno.','tomato.',...praise],
 store:['Fill up your cart!','Ready to check out?','All done!',...ALLFOOD.map(f=>f.say),...praise],
 memory:['Find two pictures that match.',...ANIMALS.map(a=>a.say),...ALLFOOD.map(f=>f.say),...praise]
};
/* The default pack is everything any game says. 'The letter A.' stays first: it is the test clip. */
const pack=[...new Set(['The letter A.',...Object.values(GAME_WORDS).flat()])];
const gpacks={};for(const k in GAME_WORDS)gpacks[k]=new Map();

/* ---------- state ---------- */
let game='',level=0,gmode='find',target='',options=[],rounds=0,locked=false,timer=0,session=0,speechToken=0,gameAudio=new Audio(),cache=new Map(),voice='',packDB=null,building=false,cancelBuild=false,standalone=false,first=null,matched=new Set(),counted=new Set(),lastPrompt=[],ac=null,lastInstr='',misses=0,roundKind='';
gameAudio.playsInline=true;
const LV=['Easy','Medium','Hard'],MIX=['Mix it up','mix'],FIND=['Find it','find'],LEARN=['Tap to learn','learn'];
const GAMES={
 tree:{name:'Apple Tree',levels:['Up to 5','Up to 10','Up to 20'],modes:[['Count up','up'],['Up, then down','updown']],level:1,mode:'updown'},
 classic:{name:'Apple Pop Classic',levels:LV},
 shop:{name:'Shopping',levels:LV,modes:[['Find the food','list'],['Free shop','free']],mode:'list'},
 xmas:{name:'Christmas Tree',levels:['6 presents','9 presents','12 presents'],level:1},
 zoo:{name:'Feed the Zoo',levels:['3 to 5 foods','5 to 8 foods','8 to 12 foods']},
 barn:{name:'Peekaboo Barn',levels:['3 animals','4 animals','6 animals'],modes:[['Find the animal','find'],['Peek at everyone','peek']],mode:'find',level:1},
 wash:{name:'Bath Time',levels:['A little muddy','Muddy','Very muddy'],modes:[['Animals and trucks','both'],['Animals','animals'],['Trucks','trucks']],mode:'both',level:0},
 cake:{name:'Birthday Cake'},
 count:{name:'Count With Me',levels:['1 to 5','6 to 10','11 to 20'],modes:[['Count up','up'],['Count down','down']],mode:'up'},
 abc:{name:'ABC Pop',levels:LV,modes:[MIX,FIND,['A is for…','pic'],LEARN],mode:'mix'},
 splash:{name:'Splash',levels:['3 balloons','4 balloons','6 balloons'],modes:[MIX,['Colors','color'],['Numbers','num'],['Color and number','both']],mode:'mix',level:1},
 shape:{name:'Shape Adventure',levels:LV,modes:[['Tap or drag','find'],LEARN],mode:'find'},
 memory:{name:'Memory Match',levels:['Pick the cards in the game']},
 draw:{name:'Drawing Pad'},
 store:{name:'Grocery Store'},
 pizza:{name:'Make Pizza'},
 mac:{name:'Mac & Cheese'},
 pop:{name:'Balloon Pop',fun:1,fx:'Balloon pop'},bubbles:{name:'Bubble Pop',fun:1,fx:'Bubble pop'},boom:{name:'Fireworks',fun:1},bugs:{name:'Bug Garden',fun:1}
};
const ICON={shape:'sorter',wash:'sponge',cake:'bdaycake',barn:'barn',splash:'ic_color',pop:'balloons',bubbles:'bubblewand',boom:'fireworks',bugs:'butterfly'};
const fxNames=FX.kinds.slice(1,7);
let opts={};try{opts=JSON.parse(localStorage.getItem('rya-game-opts')||'{}')||{}}catch{}
const saveOpts=()=>{try{localStorage.setItem('rya-game-opts',JSON.stringify(opts))}catch{}};

/* ---------- art ---------- */
function svg(inner){return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`}
const SHAPE_PATHS={circle:'<circle cx="50" cy="50" r="35"/>',square:'<rect x="18" y="18" width="64" height="64" rx="3"/>',triangle:'<path d="M50 12 92 82H8Z"/>',star:'<path d="M50 7 63 35 94 38 71 59 78 91 50 74 22 91 29 59 6 38 37 35Z"/>',heart:'<path d="M50 87C-23 38 24-3 50 28 76-3 123 38 50 87Z"/>',rectangle:'<rect x="8" y="27" width="84" height="46" rx="3"/>',oval:'<ellipse cx="50" cy="50" rx="42" ry="27"/>',diamond:'<path d="M50 6 85 50 50 94 15 50Z"/>',pentagon:'<path d="M50 8 90 38 75 86 25 86 10 38Z"/>',hexagon:'<path d="M30 12H70L92 50 70 88H30L8 50Z"/>',octagon:'<path d="M32 9H68L91 32V68L68 91H32L9 68V32Z"/>',crescent:'<path d="M65 9A42 42 0 1 0 84 78 36 36 0 0 1 65 9Z"/>'};
const PAPER=['#E8505B','#F7A531','#2F7D4E','#3F6FD8','#8B5CF6','#E0559A'];
function shape(x,c='#d3a1ff',flat=false){
 if(flat)return svg(`<g fill="${c}">${SHAPE_PATHS[x]}</g>`);
 return svg(`<defs><linearGradient id="shape-${x}" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".32" stop-color="${c}"/><stop offset="1" stop-color="#7954bb"/></linearGradient></defs><g fill="${c}" stroke="#fff8" stroke-width="2">${SHAPE_PATHS[x]}</g><g fill="url(#shape-${x})" opacity=".65">${SHAPE_PATHS[x]}</g>`)}
function apple(){return svg(`<path fill="#ff535c" d="${APPLE_PATH}"/><path fill="none" stroke="#754c43" stroke-width="6" stroke-linecap="round" d="M50 28Q49 15 56 7"/><path fill="#7be296" d="M53 18Q66 1 84 9Q76 27 53 18"/><ellipse cx="29" cy="40" rx="8" ry="13" fill="#ffb4ad"/>`)}
/* Things that can be painted any color in Color Splash */
const PAINTABLE=[
 c=>`<path d="M50 9C63 9 63 24 73 23S98 30 88 42 96 59 88 70 73 67 68 81 48 98 39 84 17 91 15 74 1 57 15 46 4 29 20 23 40 27 50 9Z" fill="${c}" stroke="#0002" stroke-width="3"/><ellipse cx="37" cy="33" rx="13" ry="7" fill="#ffffff65"/>`,
 c=>`<path d="M50 78Q44 88 54 98" fill="none" stroke="#888" stroke-width="3"/><ellipse cx="50" cy="42" rx="31" ry="37" fill="${c}" stroke="#0002" stroke-width="3"/><path d="M45 78h10l-5-7z" fill="${c}"/><ellipse cx="38" cy="28" rx="8" ry="12" fill="#ffffff70"/>`,
 c=>`<path d="M8 50Q34 16 66 34L92 22V78L66 66Q34 84 8 50Z" fill="${c}" stroke="#0002" stroke-width="3"/><circle cx="28" cy="46" r="5" fill="#fff"/><circle cx="29" cy="46" r="2.5" fill="#222"/>`,
 c=>`<g fill="${c}" stroke="#0002" stroke-width="2"><circle cx="50" cy="22" r="17"/><circle cx="77" cy="42" r="17"/><circle cx="67" cy="73" r="17"/><circle cx="33" cy="73" r="17"/><circle cx="23" cy="42" r="17"/></g><circle cx="50" cy="50" r="14" fill="#FFD23F" stroke="#0002" stroke-width="2"/>`,
 c=>`<path d="M8 62H92V74H8Z" fill="${c}" stroke="#0002" stroke-width="3"/><path d="M22 62 30 40H64L78 62Z" fill="${c}" stroke="#0002" stroke-width="3"/><path d="M36 44H48V58H32ZM54 44H62L70 58H54Z" fill="#DDF3FF"/><circle cx="28" cy="76" r="9" fill="#222"/><circle cx="72" cy="76" r="9" fill="#222"/>`
];
const BEAR_FACE='<circle cx="24" cy="26" r="16" fill="#A9714B"/><circle cx="76" cy="26" r="16" fill="#A9714B"/><circle cx="24" cy="26" r="8" fill="#F3C9A5"/><circle cx="76" cy="26" r="8" fill="#F3C9A5"/><circle cx="50" cy="56" r="40" fill="#A9714B"/><ellipse cx="50" cy="68" rx="20" ry="16" fill="#FFF4E0"/><ellipse cx="50" cy="62" rx="7" ry="5" fill="#3B2415"/><path d="M50 66v7M43 76q7 5 14 0" fill="none" stroke="#3B2415" stroke-width="3" stroke-linecap="round"/><circle cx="35" cy="48" r="4.5" fill="#3B2415"/><circle cx="65" cy="48" r="4.5" fill="#3B2415"/>';
const CART_SVG='<g fill="none" stroke="#C2303C" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16H42L62 100H262L290 34H50" stroke-width="8"/><path d="M92 36 98 98M132 36 135 98M172 36V98M212 36 209 98M250 36 240 98M56 58H280M60 80H270" stroke-width="3"/></g><circle cx="94" cy="128" r="14" fill="#23324A"/><circle cx="94" cy="128" r="5" fill="#fff"/><circle cx="236" cy="128" r="14" fill="#23324A"/><circle cx="236" cy="128" r="5" fill="#fff"/>';
function art(g){
 if(ICON[g]||PICS.has('ic_'+g))return `<img class="tileIc" src="img/${ICON[g]||'ic_'+g}.webp" alt="" draggable="false">`;
 if(g==='abc')return svg('<g stroke="#1B1B1F" stroke-width="4" stroke-linejoin="round"><rect x="6" y="46" width="42" height="42" rx="8" fill="#FF4B3E"/><rect x="52" y="46" width="42" height="42" rx="8" fill="#2D7FF9"/><rect x="29" y="6" width="42" height="42" rx="8" fill="#FFC928"/></g><g font-family="Arial,sans-serif" font-size="28" font-weight="900" text-anchor="middle" fill="#1B1B1F"><text x="50" y="37">A</text><text x="27" y="77">B</text><text x="73" y="77" fill="#fff">C</text></g>');
 if(g==='number')return svg('<g fill="#fff" fill-opacity=".7" stroke="#4FB6C2" stroke-width="4"><circle cx="32" cy="38" r="26"/><circle cx="70" cy="64" r="24"/></g><g font-family="Arial,sans-serif" font-weight="900" text-anchor="middle" fill="#0B6B78"><text x="32" y="49" font-size="30">1</text><text x="70" y="74" font-size="28">2</text></g>');
 if(g==='shape')return svg('<circle cx="30" cy="34" r="22" fill="#F7A531"/><rect x="54" y="12" width="38" height="38" rx="5" fill="#E8505B"/><path d="M50 54 82 94H18Z" fill="#2F7D4E"/>');
 if(g==='color')return svg(PAINTABLE[0]('#ff759c').replace('M50 9','M50 9')+'<circle cx="80" cy="22" r="14" fill="#72d8ff"/><circle cx="20" cy="82" r="12" fill="#ffdf73"/>');
 if(g==='memory')return `<div class="tileEm">${em('dog')}${em('strawberry')}</div>`;
 if(g==='count')return svg(BEAR_FACE);
 if(g==='zoo')return `<div class="tileEm">${em('monkey')}${em('banana')}</div>`;
 if(g==='xmas')return svg('<rect x="44" y="80" width="12" height="14" fill="#7A4B2C"/><path d="M50 12 84 82H16Z" fill="#1F7A4D"/><path d="M50 12 72 50H28Z" fill="#2C9A62"/><circle cx="40" cy="62" r="6" fill="#E8453C"/><circle cx="60" cy="70" r="6" fill="#FFC93C"/><circle cx="52" cy="42" r="5" fill="#3F7FE8"/><path d="M50 2 53 10 61 10 55 15 57 23 50 18 43 23 45 15 39 10 47 10Z" fill="#FFD93B"/>');
 if(g==='classic')return apple();
 if(g==='tree')return svg('<rect x="43" y="56" width="14" height="38" rx="4" fill="#7A4B2C"/><circle cx="50" cy="40" r="34" fill="#2F8F6B"/><circle cx="34" cy="30" r="16" fill="#3AA57C"/><circle cx="64" cy="46" r="18" fill="#3AA57C"/><circle cx="36" cy="34" r="8" fill="#E8505B"/><circle cx="62" cy="28" r="8" fill="#FF9F2E"/><circle cx="54" cy="54" r="8" fill="#FFD93B"/><circle cx="88" cy="12" r="8" fill="#FFD86B"/>');
 if(g==='pizza')return `<div class="tileEm" style="font-size:58px">${em('pizza')}</div>`;
 if(g==='mac')return `<div class="tileEm storeEm">${pic('mac_bowl')}</div>`;
 if(g==='store')return `<div class="tileEm storeEm">${em('grocerybag')}${em('apple')}${em('bread')}</div>`;
 if(g==='shop')return `<div class="tileEm cartEm">${em('banana')}${em('cheese')}${em('cupcake')}<svg viewBox="0 0 340 150" aria-hidden="true">${CART_SVG}</svg></div>`;
 if(g==='draw')return svg('<rect x="12" y="12" width="76" height="76" rx="13" fill="white"/><path d="M23 65Q40 14 55 54T78 32" fill="none" stroke="#c66aff" stroke-width="8" stroke-linecap="round"/><path d="M69 13 74 25 87 26 77 34 80 47 69 40 58 47 61 34 51 26 64 25Z" fill="#ffcc49"/>');
 if(g==='Balloon pop'||g==='Bubble pop')return svg(`<defs><radialGradient id="${g==='Balloon pop'?'ball':'bub'}" cx="30%" cy="25%"><stop stop-color="#fff"/><stop offset=".3" stop-color="${g==='Balloon pop'?'#ff98bf':'#c1f1ff'}"/><stop offset="1" stop-color="${g==='Balloon pop'?'#c13f8d':'#8476db'}" stop-opacity=".85"/></radialGradient></defs><ellipse cx="50" cy="43" rx="29" ry="${g==='Balloon pop'?35:29}" fill="url(#${g==='Balloon pop'?'ball':'bub'})" stroke="#fff8"/>${g==='Balloon pop'?'<path d="M50 78Q40 87 52 98" fill="none" stroke="#fff"/>':''}`);
 if(g==='Confetti party')return svg(Array.from({length:18},(_,i)=>`<rect x="${12+(i*29)%80}" y="${8+(i*37)%84}" width="9" height="4" rx="1" fill="${Object.values(colors)[i%8]}" transform="rotate(${i*31} ${12+(i*29)%80} ${8+(i*37)%84})"/>`).join(''));
 if(g==='Fairy dust')return shape('star','#ffe3a1');
 if(g==='Butterfly garden')return svg('<path d="M49 52C0 58-4 1 30 12Q45 17 49 45C55 5 97 1 95 36Q92 55 53 52C94 55 86 96 59 79L50 59C42 96 4 84 15 65Q23 52 49 52" fill="#d6a0ff" stroke="#ffddfb" stroke-width="2"/><path d="M50 32v34" stroke="#fff" stroke-width="4" stroke-linecap="round"/>');
 return svg('<path d="M61 7A40 40 0 1 1 15 65 35 35 0 0 0 61 7" fill="#ffda72"/><circle cx="80" cy="23" r="3" fill="white"/><circle cx="90" cy="48" r="2" fill="white"/>')}

/* ---------- menu ---------- */
function tile(g,label,fn,cls){let b=document.createElement('button');b.className='gameTile '+cls;b.innerHTML=art(g);let s=document.createElement('span');s.textContent=label;b.append(s);b.onclick=fn;return b}
for(let [g,G] of Object.entries(GAMES))el(G.fun?'effectTiles':'learningTiles').append(tile(g,G.name,()=>{if(!G.fx){open(g);return}if(mode==='announcing'||building)return;silence();standalone=true;FX.unlock();FX.start(G.fx,Infinity,true)},'t-'+g+(G.fun?' t-fun':'')));

/* ---------- voice pack storage (wiring unchanged) ---------- */
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open('rya-game-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips');r.onsuccess=()=>{packDB=r.result;resolve()};r.onerror=()=>reject(r.error)})}
function saveClip(key,value){return new Promise((resolve,reject)=>{let tx=packDB.transaction('clips','readwrite');tx.objectStore('clips').put(value,key);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('Cannot save clip'))})}
function read(key){return new Promise((resolve,reject)=>{let q=packDB.transaction('clips').objectStore('clips').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
function erase(key){return new Promise((resolve,reject)=>{let tx=packDB.transaction('clips','readwrite');tx.objectStore('clips').delete(key);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('Cannot delete clip'))})}
function readGameClips(all){return new Promise((resolve,reject)=>{let out={},q=packDB.transaction('clips').objectStore('clips').openCursor(all?null:IDBKeyRange.bound('g:','g:\uffff'));q.onsuccess=()=>{let c=q.result;if(c){out[c.key]=c.value;c.continue()}else resolve(out)};q.onerror=()=>reject(q.error)})}
async function loadGamePacks(){let all=await readGameClips();for(const k in gpacks){gpacks[k]=new Map();for(const t of GAME_WORDS[k]){let a=all['g:'+k+'|'+t];if(a)gpacks[k].set(t,a)}}}
let ready=openDB().then(async()=>{try{await loadGamePacks()}catch{}try{voice=localStorage.getItem('rya-game-voice')||'';if(voice)await loadPack(voice)}catch{}progress()}).catch(e=>{el('gameAudioStatus').textContent='Voice storage unavailable.'});
async function loadPack(v){let m=new Map();for(let text of pack){let a=await read(v+'|'+text);if(a)m.set(text,a)}cache=m;voice=v;progress()}
const packFor=()=>el('packGame').value;
const tWords=()=>packFor()?GAME_WORDS[packFor()]:pack;
/* the voice pack that lives in the repo (voice/*.json) is the default; clips saved on this device win, and anything missing from both falls back to the device voice */
const repo=new Map();
const repoReady=(async()=>{try{const m=await (await fetch('voice/manifest.json',{cache:'no-cache'})).json();await Promise.all(m.files.map(async f=>{try{const j=await (await fetch('voice/'+f)).json();for(const t in j.clips)repo.set(t,j.clips[t])}catch{}}));try{progress()}catch{}}catch{}})();
const tHas=t=>repo.has(t)||(packFor()?gpacks[packFor()].has(t):cache.has(t));
async function tSave(g,v,t,a){if(g){await saveClip('g:'+g+'|'+t,a);gpacks[g].set(t,a)}else{await saveClip(v+'|'+t,a);cache.set(t,a)}}
function progress(){const w=tWords(),n=w.filter(tHas).length,g=packFor();el('gameAudioProgress').max=w.length;el('gameAudioProgress').value=n;el('gameAudioStatus').textContent=g?`${GAMES[g].name}: ${n} / ${w.length} clips in its own voice.${n<w.length?' Missing lines use the default voice.':''}`:`${n} / ${w.length} clips saved on this device.`;if(window.WebPack)WebPack.draw()}
function syncVoices(){let s=el('gameVoice'),old=s.value||voice;s.replaceChildren(...Array.from(el('voice').options).map(o=>new Option(o.textContent,o.value)));if([...s.options].some(o=>o.value===old))s.value=old}
function refresh(){syncVoices();el('gameUnlock').hidden=!!unlocked;progress()}
el('gameLoadVoices').onclick=async()=>{if(active()||building)return;try{if(!unlocked){el('gamePassword').focus();return}syncVoices()}catch(e){el('gameAudioStatus').textContent=e.message}};
el('gameUnlock').onsubmit=async e=>{e.preventDefault();if(active()||building)return;const p=el('gamePassword').value;if(!p)return;el('password').value=p;el('gameAudioStatus').textContent='Unlocking…';await loadVoices();el('gamePassword').value='';refresh();if(!unlocked)el('gameAudioStatus').textContent=el('voiceStatus').textContent||'Could not unlock.'};
el('gameCredits').onclick=async()=>{if(!unlocked){el('gameCreditText').textContent='Unlock first.';return}try{el('gameCreditText').textContent='Checking…';const j=await (await request('usage')).json(),d=j.reset?new Date(j.reset*1000).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}):'unknown';el('gameCreditText').textContent=`${j.left.toLocaleString()} credits left of ${j.limit.toLocaleString()} (${j.tier}). Credits come back on ${d}.`}catch(e){el('gameCreditText').textContent=e.message}};
el('gameVoicePreview').onclick=()=>{if(mode==='announcing'||building)return;let src=voiceSamples[el('gameVoice').value];if(src){silence();gameAudio.src=src;gameAudio.play().catch(()=>{el('gameAudioStatus').textContent='Voice preview unavailable.'})}};
el('gameVoice').onchange=async()=>{await ready;if(!packDB||building)return;await loadPack(el('gameVoice').value);localStorage.setItem('rya-game-voice',voice)};

/* ---------- speech + sound ---------- */
let speaking=false,pending=null,watch=0,liveU=null;
function silence(){speechToken++;pending=null;speaking=false;clearTimeout(watch);gameAudio.pause();gameAudio.onended=null;gameAudio.onerror=null;try{speechSynthesis.cancel()}catch{}}
/* speak(parts) never cuts a line off: if something is still playing, the newest request waits its turn. speak(parts,true) interrupts. */
function speak(parts,now,done){parts=Array.isArray(parts)?parts:[parts];if(!parts.length){done&&done();return}if(speaking&&!now){pending={parts,done};return}silence();run(parts,done)}
function run(parts,done){const t=speechToken;let i=0;speaking=true;
 function next(){if(t!==speechToken)return;clearTimeout(watch);
  if(mode==='announcing'||i>=parts.length){speaking=false;done&&done();if(pending){let p=pending;pending=null;run(p.parts,p.done)}return}
  const text=parts[i++],src=(gpacks[game]&&gpacks[game].get(text))||cache.get(text)||repo.get(text);let used=false;const go=()=>{if(!used){used=true;next()}};
  watch=setTimeout(go,Math.min(6000,1300+text.length*95));
  const robot=()=>{if(t!==speechToken||used)return;try{let u=new SpeechSynthesisUtterance(spokenText(text));liveU=u;u.lang='en-US';u.rate=.9;u.onend=go;u.onerror=go;speechSynthesis.speak(u)}catch{go()}};
  if(src){gameAudio.src=src;gameAudio.onended=go;gameAudio.onerror=robot;gameAudio.play().catch(robot)}else robot()}
 next()}
/* Counting: every number is said in full and in order. The next tap waits until the number has been spoken. */
let gate=0;
function sayNum(parts){const t0=Date.now();gate=t0+1700;speak(parts,false,()=>{gate=Math.min(gate,Math.max(t0+450,Date.now()))})}
const waiting=()=>Date.now()<gate;
function notYet(b){if(b&&!calm())b.animate([{transform:'rotate(0)'},{transform:'rotate(-7deg)'},{transform:'rotate(7deg)'},{transform:'rotate(0)'}],{duration:220})}
function ctx(){try{ac ||=new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac}catch{return null}}
function sound(type){try{if(!ctx())return;let notes=type==='correct'?[523,659,784]:type==='match'?[440,660,880]:type==='count'?[460+Math.random()*170]:type==='retry'?[300]:[250+Math.random()*300];notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.10;o.type=type==='tap'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(type==='tap'?f*.5:f*1.08,t+.12);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.18)})}catch{}}
function tone(f,o={}){try{if(!ctx())return;let t=ac.currentTime+(o.t||0),d=o.d||.25,osc=ac.createOscillator(),g=ac.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g||.1,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+d+.03)}catch{}}
function rustle(){try{if(!ctx())return;let n=Math.floor(ac.sampleRate*.16),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=2600;g.gain.value=.06;s.connect(f);f.connect(g);g.connect(ac.destination);s.start()}catch{}}
const STEP=[0,2,4,5,7,9,11];
function note(i,base=392){let f=base*Math.pow(2,(12*Math.floor(i/7)+STEP[i%7])/12);tone(f,{d:.34,g:.12});tone(f*2,{d:.18,g:.04,type:'triangle'})}
const thunk=()=>tone(150,{to:70,d:.12,g:.14});
/* real recordings live in snd/*.mp3; a sound with no recording falls back to a synth blip */
const SND={},SND_ALL='dog cat cow pig sheep hen rooster frog crow bird bee crickets engine train siren horn pour drip creak knock clap scrub shower firework giggle'.split(' ');
function sfxLoad(n){if(SND[n]!==undefined||!ctx())return;SND[n]=null;fetch(`snd/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(buf=>{SND[n]=buf}).catch(()=>{})}
function sfx(n,o={}){try{if(!ctx())return null;if(!SND[n]){sfxLoad(n);return null}const src=ac.createBufferSource(),g=ac.createGain();src.buffer=SND[n];src.playbackRate.value=o.rate||1;src.loop=!!o.loop;g.gain.value=o.g??.7;src.connect(g);g.connect(ac.destination);src.start(ac.currentTime+(o.t||0));
  return {stop(){try{g.gain.setTargetAtTime(0,ac.currentTime,.06);src.stop(ac.currentTime+.3)}catch{}}}}catch{return null}}
const ANIMAL_SND={dog:'dog',cat:'cat',cow:'cow',pig:'pig',sheep:'sheep',hen:'hen',frog:'frog',bird:'bird',bee:'bee',owl:'crow',penguin:'crow',flamingo:'crow'};
const boing=()=>{tone(260,{to:520,d:.16,g:.1,type:'triangle'});tone(520,{to:390,d:.18,g:.08,type:'triangle',t:.14})};
function animalSnd(a,g=.7){const k=ANIMAL_SND[a];if(k&&sfx(k,{g}))return true;if(a==='duck'){tone(520,{to:360,d:.12,g:.13,type:'square'});tone(520,{to:360,d:.12,g:.13,type:'square',t:.2})}else boing();return false}
const chew=()=>{for(let i=0;i<3;i++){noise(.09,{t:i*.17,f:1100,fto:350,g:.2});tone(140,{to:95,d:.07,g:.07,type:'square',t:i*.17})}};
const uhoh=()=>{tone(349,{d:.17,g:.17,type:'triangle'});tone(247,{d:.3,g:.17,type:'triangle',t:.2})};
const munch=()=>{return chew();tone(220,{to:150,d:.07,g:.06,type:'square'});tone(180,{to:120,d:.07,g:.05,type:'square',t:.08})};
const squeak=()=>{tone(700,{to:1300,d:.12,g:.07});tone(1300,{to:900,d:.14,g:.06,t:.12})};
const tweet=()=>{if(sfx('bird',{g:.5}))return;tone(2200,{to:3000,d:.08,g:.05});tone(2600,{to:3400,d:.08,g:.05,t:.12});tone(2300,{to:3100,d:.1,g:.05,t:.24})};
const bell=()=>{tone(880,{d:1.1,g:.09});tone(1320,{d:.9,g:.045});tone(1760,{d:.6,g:.03,t:.05})};
const fanfare=()=>[523,659,784,1047,1319].forEach((f,i)=>{tone(f,{t:i*.09,d:.4,g:.1});tone(f*2,{t:i*.09,d:.2,g:.03,type:'triangle'})});
const beep=()=>tone(1400,{d:.07,g:.06,type:'square'});

/* ---------- shared game helpers ---------- */
function later(fn,ms){let s=session;clearTimeout(timer);timer=setTimeout(()=>{if(s===session&&game)fn()},ms)}
function after(fn,ms){let s=session;setTimeout(()=>{if(s===session&&game)fn()},ms)}
function div(cls,html){let d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;return d}
function reward(b){if(!b||calm())return;let r=b.getBoundingClientRect();for(let i=0;i<14;i++){let dot=document.createElement('span');dot.className='gameSpark';dot.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${Object.values(colors)[i%8]};--dx:${Math.cos(i*6.28/14)*85}px;--dy:${Math.sin(i*6.28/14)*85}px`;document.body.append(dot);setTimeout(()=>dot.remove(),750)}}
/* ---------- rewards: every finished round earns a star; rounds in a row earn bigger shows and a prize ---------- */
const PRIZES=['happystar','medal','rosette','balloons','unicorn','rocket','gem','wand','robot','sundae','coolsun','shootingstar','popper','fireworks','chest','crown','star','heart','balloon','rainbow','flower','sun','moon','kite','cupcake','donut','lollipop','teddy','trophy','yoyo','butterfly','ladybug','bunny','panda','koala','penguin','icecream','cookie','gift','bell'].filter(k=>PICS.has(k));
let bank={stars:0,best:0,prizes:[]},streak=0;try{Object.assign(bank,JSON.parse(localStorage.getItem('rya-stars')||'{}'))}catch{}
const saveBank=()=>{try{localStorage.setItem('rya-stars',JSON.stringify(bank))}catch{}};
const chips=[];function mkChip(big){const b=document.createElement('button');b.className='starChip'+(big?' big':'');b.setAttribute('aria-label','Stars');b.innerHTML=`${pic('star')}<span></span>`;chips.push(b);return b}
function chipSync(bump){for(const c of chips){c.lastChild.textContent=bank.stars;if(bump&&!calm())c.animate([{scale:'1'},{scale:'1.35'},{scale:'1'}],{duration:320,easing:'ease-out'})}}
function noise(d,o={}){try{if(!ctx())return;const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+(o.t||0);src.buffer=b;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||800,t);if(o.fto)f.frequency.exponentialRampToValueAtTime(o.fto,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g||.2,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(f);f.connect(g);g.connect(ac.destination);src.start(t)}catch{}}
const ding=()=>{tone(1319,{d:.3,g:.09});tone(1976,{d:.42,g:.06,t:.07});tone(2637,{d:.3,g:.03,t:.07})};
const twinkle=(n=8,t0=0)=>{for(let i=0;i<n;i++)tone(1800+Math.random()*2200,{d:.18,g:.035,t:t0+i*.07})};
const whoosh=(t=0)=>noise(.5,{t,type:'bandpass',f:500,fto:3200,g:.09,a:.3});
const boom=(t=0)=>{noise(.9,{t,f:900,fto:120,g:.32});tone(110,{to:42,d:.5,g:.3,t});for(let i=0;i<7;i++)noise(.05,{t:t+.25+Math.random()*.7,type:'highpass',f:4000,g:.06})};
const pops=(n,t0=0)=>{for(let i=0;i<n;i++)noise(.08,{t:t0+i*.09+Math.random()*.05,type:'bandpass',f:1200+Math.random()*1800,g:.16})};
const tada=(t0=0)=>{[[523,0],[659,.12],[784,.24],[1047,.36],[784,.52],[1047,.64]].forEach(([f,t])=>{tone(f,{t:t0+t,d:.3,g:.11,type:'triangle'});tone(f*2,{t:t0+t,d:.25,g:.035})});[523,659,784,1047].forEach(f=>tone(f,{t:t0+.8,d:1.1,g:.07,type:'triangle'}))};
const cheer=(t0=0)=>{noise(1.6,{t:t0,type:'bandpass',f:1800,fto:2600,g:.07,a:.5});for(let i=0;i<5;i++)tone(700+Math.random()*500,{to:1100+Math.random()*500,d:.35,g:.03,t:t0+.1+i*.22})};
/* canvas particles for the big shows */
const RF={cv:null,g:null,ps:[],raf:0,t:0};
function rfAdd(p){RF.ps.push(Object.assign({x:0,y:0,vx:0,vy:0,g:900,drag:.6,life:2,age:0,rot:Math.random()*6,vr:(Math.random()-.5)*10,size:10,color:'#fff',kind:'conf'},p));if(!RF.cv){RF.cv=document.createElement('canvas');RF.cv.className='rewardFx';document.body.append(RF.cv);const d=Math.min(2,devicePixelRatio||1);RF.cv.width=innerWidth*d;RF.cv.height=innerHeight*d;RF.g=RF.cv.getContext('2d');RF.g.scale(d,d)}if(!RF.raf){RF.t=performance.now();RF.raf=requestAnimationFrame(rfLoop)}}
function rfStar(g,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill()}
function rfLoop(now){const dt=Math.min(.04,(now-RF.t)/1000);RF.t=now;const g=RF.g;g.clearRect(0,0,innerWidth,innerHeight);
 for(const p of RF.ps){p.age+=dt;p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const k=Math.max(0,1-p.age/p.life);
  if(p.kind==='rocket'){g.globalAlpha=1;g.fillStyle='#FFE9A8';g.beginPath();g.arc(p.x,p.y,3.5,0,7);g.fill();if(Math.random()<.7)rfAdd({kind:'spark',x:p.x,y:p.y,vx:(Math.random()-.5)*30,vy:40,g:60,life:.4,size:2.5,color:'#FFD86B'});
   if(p.ty!=null?p.y<=p.ty:(p.vy>-60||p.age>=p.life)){p.age=p.life+1;fwBurst(p.x,p.y,p.fw==null?rand(10):p.fw,p.color)}continue}
  g.save();g.translate(p.x,p.y);
  if(p.kind==='conf'){g.rotate(p.rot);g.globalAlpha=Math.min(1,k*3);g.fillStyle=p.color;g.scale(1,Math.cos(p.age*9+p.rot));g.fillRect(-p.size/2,-p.size/4,p.size,p.size/2)}
  else if(p.kind==='star'){g.rotate(p.rot);g.globalAlpha=Math.min(1,k*3);g.fillStyle=p.color;rfStar(g,p.size)}
  else if(p.kind==='bub'){g.globalAlpha=Math.min(1,k*2.5);g.fillStyle='#ffffff55';g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.arc(0,0,p.size,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-p.size*.35,-p.size*.35,p.size*.22,0,7);g.fill()}
  else if(p.kind==='spark'){g.globalAlpha=k;g.fillStyle=p.color;g.shadowColor=p.color;g.shadowBlur=8;g.beginPath();g.arc(0,0,p.size*(.5+k*.5),0,7);g.fill()}
  else if(p.kind==='balloon'){g.globalAlpha=1;g.translate(Math.sin(p.age*2.2+p.rot)*14,0);g.strokeStyle='#fff9';g.lineWidth=1.5;g.beginPath();g.moveTo(0,p.size*1.2);g.quadraticCurveTo(8,p.size*2,0,p.size*2.8);g.stroke();g.fillStyle=p.color;g.beginPath();g.ellipse(0,0,p.size,p.size*1.2,0,0,7);g.fill();g.beginPath();g.moveTo(-4,p.size*1.15);g.lineTo(4,p.size*1.15);g.lineTo(0,p.size*1.35);g.fill();g.fillStyle='#fff6';g.beginPath();g.ellipse(-p.size*.35,-p.size*.45,p.size*.2,p.size*.32,-.5,0,7);g.fill()}
  g.restore()}
 RF.ps=RF.ps.filter(p=>p.age<p.life&&p.y<innerHeight+120&&p.y>-400);g.globalAlpha=1;
 if(RF.ps.length)RF.raf=requestAnimationFrame(rfLoop);else{RF.raf=0;RF.cv.remove();RF.cv=null}}
function fwBurst(x,y,type,col){sfx('firework',{g:.8,rate:.8+Math.random()*.5})||boom();
 const sp=(a,v,o={})=>rfAdd(Object.assign({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,drag:1.6,life:1.2+Math.random()*.5,size:3.2,color:col},o)),T=Math.PI*2,c2=RCOL[rand(8)];
 if(type===0)for(let i=0;i<50;i++)sp(T*i/50,150+Math.random()*200,{color:i%4?col:'#fff'});
 else if(type===1)for(let i=0;i<44;i++)sp(T*i/44,300,{drag:1.9});
 else if(type===2){for(let i=0;i<40;i++)sp(T*i/40,330,{drag:1.9});for(let i=0;i<26;i++)sp(T*i/26,170,{drag:1.9,color:c2})}
 else if(type===3)for(let i=0;i<60;i++)sp(T*Math.random(),80+Math.random()*190,{g:260,drag:.9,life:2.2+Math.random()*.8,color:i%3?'#FFD86B':'#FFF3B0',size:2.6});
 else if(type===4)for(let k=0;k<8;k++)for(let j=0;j<7;j++)sp(T*k/8+.2,120+j*45,{drag:1.3,g:200,life:1.5,size:4-j*.3});
 else if(type===5)for(let i=0;i<54;i++){const t=T*i/54,hx=16*Math.sin(t)**3,hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));rfAdd({kind:'spark',x,y,vx:hx*19,vy:hy*19,g:40,drag:1.9,life:1.7,size:3.6,color:'#FF5FA8'})}
 else if(type===6)for(let i=0;i<60;i++){const k=i/60*5,a0=Math.floor(k),f=k-a0,p=q=>[Math.cos(T*q/5*2-Math.PI/2),Math.sin(T*q/5*2-Math.PI/2)],A=p(a0),B=p(a0+1);rfAdd({kind:'spark',x,y,vx:(A[0]+(B[0]-A[0])*f)*300,vy:(A[1]+(B[1]-A[1])*f)*300,g:40,drag:1.9,life:1.7,size:3.4,color:'#FFD23F'})}
 else if(type===7){for(let i=0;i<34;i++)sp(T*i/34,140+Math.random()*160);for(let i=0;i<10;i++)setTimeout(()=>{const ox=x+(Math.random()-.5)*190,oy=y+(Math.random()-.5)*190;noise(.05,{type:'highpass',f:4500,g:.1});for(let k=0;k<8;k++)rfAdd({kind:'spark',x:ox,y:oy,vx:Math.cos(T*k/8)*70,vy:Math.sin(T*k/8)*70,g:80,drag:2,life:.45,size:2.4,color:'#fff'})},350+i*90)}
 else if(type===8)for(let i=0;i<64;i++)sp(T*i/16,90+i*4.5,{drag:1.5,color:i%2?col:c2});
 else for(let i=0;i<96;i++)sp(T*i/96+Math.random()*.05,120+Math.random()*260,{color:RCOL[i%8],size:3});}
const RCOL=['#E8453C','#FFC93C','#3F7FE8','#5DB85A','#FF8FB8','#8B5CF6','#20B9E2','#FF9F2E'];
function fxConfetti(n=140){const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++){const left=i%2===0,a=(left?-Math.PI/3:-2*Math.PI/3)+(Math.random()-.5)*.7,v=700+Math.random()*700;rfAdd({kind:Math.random()<.2?'star':'conf',x:left?-10:W+10,y:H*.82,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,drag:1.1,life:3.2,size:8+Math.random()*8,color:RCOL[i%8]})}}
function fxFireworks(n=6){const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++){const S=session;setTimeout(()=>{if(S!==session)return;whoosh();rfAdd({kind:'rocket',x:W*(.15+Math.random()*.7),y:H+10,vx:(Math.random()-.5)*80,vy:-(H*1.25+Math.random()*H*.5),g:H*1.15,drag:0,life:1.6,color:RCOL[rand(8)]})},i*420)}}
function fxBalloons(n=22){const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++)rfAdd({kind:'balloon',x:W*(.05+Math.random()*.9),y:H+40+Math.random()*H*.6,vy:-(170+Math.random()*130),g:0,drag:0,life:6,size:20+Math.random()*12,color:RCOL[i%8]})}
function fxStarRain(n=40){const W=innerWidth;for(let i=0;i<n;i++)rfAdd({kind:'star',x:Math.random()*W,y:-20-Math.random()*300,vx:(Math.random()-.5)*60,vy:150+Math.random()*200,g:500,drag:.2,life:3,size:9+Math.random()*10,color:i%3?'#FFD23F':'#fff'})}
function rfBurst(elm,kind,n,cols,v=420){if(calm()||!elm)return;const r=elm.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random()*.4,q=v*(.5+Math.random()*.6);rfAdd({kind,x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-120,g:700,drag:1.4,life:1.1+Math.random()*.5,size:kind==='spark'?4:7+Math.random()*7,color:cols[i%cols.length]})}}
/* each game answers a right tap with its own sound and burst */
function juice(b){const S=session,seq=(ns,gap=70,base=392)=>ns.forEach((k,i)=>setTimeout(()=>{if(S===session)note(k,base)},i*gap));
 if(game==='abc'){seq([0,2,4,7,9]);rfBurst(b,'star',16,['#FF4B3E','#2D7FF9','#FFC928','#19A463'])}
 else if(game==='memory'){twinkle(8);rfBurst(b,'star',12,['#FFD23F','#fff'])}
 else if(game==='count'||game==='zoo'){seq([0,4,7],90,330);rfBurst(b,'conf',18,RCOL)}
 else if(game==='classic'){seq([7,4,0,4,7],60)}}
/* a little star flies up to the counter */
function starFly(n=1){const chip=chips.find(c=>c.offsetParent)||chips[0],z=chip.getBoundingClientRect();for(let i=0;i<n;i++){const d=div('starFly',pic('star'));document.body.append(d);const x0=innerWidth/2+(Math.random()-.5)*120,y0=innerHeight*.5+(Math.random()-.5)*80;
  if(calm()){d.remove();continue}d.animate([{transform:`translate(${x0}px,${y0}px) scale(.2) rotate(0deg)`,opacity:0},{transform:`translate(${x0}px,${y0-50}px) scale(1.5) rotate(40deg)`,opacity:1,offset:.3},{transform:`translate(${z.left+z.width/2-30}px,${z.top+z.height/2-30}px) scale(.45) rotate(360deg)`,opacity:1}],{duration:820,delay:i*140,easing:'cubic-bezier(.5,0,.3,1)',fill:'backwards'}).onfinish=()=>{d.remove();chipSync(true)}}}
/* the big show: prize sticker on a sunburst, with a different animation each time */
function party(kind,prize,n){const S=session,lay=div('rewardLayer',`<div class="rays"></div><div class="rewardPrize">${pic(prize)}</div><div class="rewardRow">${Array.from({length:Math.min(n,10)},()=>pic('star')).join('')}</div>`);document.body.append(lay);
 const long=kind===0?5200:kind===2?4600:3600;
 if(!calm()){if(kind===1){fxConfetti();pops(10);tada();cheer(.3)}else if(kind===2){fxFireworks(6);tada(.2)}else if(kind===3){fxBalloons();fxStarRain(30);tada();twinkle(14,.3);cheer(.5)}else{fxConfetti(180);fxFireworks(7);fxBalloons(14);pops(12);tada();cheer(.4);bell()}}else tada();
 lay.querySelectorAll('.rewardRow img').forEach((im,i)=>{if(!calm())im.animate([{scale:'0'},{scale:'1.4',offset:.6},{scale:'1'}],{duration:300,delay:500+i*110,fill:'backwards'});setTimeout(()=>{if(lay.isConnected)tone(880*Math.pow(2,i/12*2),{d:.14,g:.06})},500+i*110)});
 setTimeout(()=>{if(calm())lay.remove();else lay.animate([{opacity:1},{opacity:0}],{duration:350}).onfinish=()=>lay.remove()},long)}
function award(){streak++;bank.stars++;if(streak>bank.best)bank.best=streak;
 if(streak%5===0){const fresh=PRIZES.filter(p=>!bank.prizes.includes(p)),prize=fresh.length?fresh[0]:pick(PRIZES);if(fresh.length)bank.prizes.push(prize);saveBank();chipSync(true);const S=session;setTimeout(()=>{if(S===session)party((streak/5)%4,prize,streak)},650);return}
 saveBank();if(streak===3||streak%5===3){starFly(3);if(!calm())fxStarRain(26);twinkle(10);ding()}else{starFly(1);ding()}}
/* her prize shelf: tap the star counter on the games menu */
function showPrizes(){sound('tap');const lay=div('prizeBook',`<button class="navBtn prizeClose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.500 12 4l9 7.500M6 10v10h12V10"/></svg></button><div class="prizeTop">${pic('star')}<b>${bank.stars}</b></div><button class="prizeBuy" aria-label="Surprise prize for 10 stars">${pic('box')}<span>10</span>${pic('star')}</button><div class="prizeGrid">${PRIZES.map(p=>`<i class="${bank.prizes.includes(p)?'won':''}">${pic(p)}</i>`).join('')}</div>`);
 document.body.append(lay);lay.querySelector('.prizeClose').onclick=()=>lay.remove();
 {const buy=lay.querySelector('.prizeBuy'),fresh=()=>PRIZES.filter(p=>!bank.prizes.includes(p));buy.classList.toggle('off',bank.stars<10||!fresh().length);
  buy.onclick=()=>{if(!fresh().length)return;if(bank.stars<10){uhoh();if(!calm())buy.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'8px 0'},{translate:'0 0'}],{duration:300});return}
   bank.stars-=10;const prize=pick(fresh());bank.prizes.push(prize);saveBank();chipSync(true);lay.remove();party(1,prize,0);setTimeout(()=>{if(!document.querySelector('.prizeBook'))showPrizes()},3800)}}
 lay.querySelectorAll('i.won').forEach(i=>i.onclick=()=>{ding();if(!calm())i.animate([{rotate:'0deg',scale:'1'},{rotate:'-12deg',scale:'1.2'},{rotate:'12deg',scale:'1.2'},{rotate:'0deg',scale:'1'}],{duration:450})})}
{const big=mkChip(true);big.onclick=showPrizes;el('gameMenu').prepend(big);document.querySelector('.gameTop').append(mkChip(false));chipSync()}

/* Round rewards: stars in most games; Shape Adventure and Color Splash collect what she found. */
function stars(){rounds++;award();const p=el('gameProgress');
 if((game==='shape'||game==='color')&&target){if(!p.classList.contains('trophies')){p.textContent='';p.classList.add('trophies')}p.append(div('trophy',game==='shape'?shape(target,PAPER[rounds%PAPER.length],true):`<i style="background:${colors[target]}"></i>`));while(p.children.length>8)p.firstChild.remove()}
 else{p.classList.remove('trophies');p.textContent='★ '+rounds}p.setAttribute('aria-label',rounds+' rounds done')}
function success(b,pre,hold=1900){misses=0;reward(b);juice(b);locked=true;stars();b?.classList.add('good');sound('correct');el('gameFeedback').textContent='Great job!';speak([...(pre||[]),praiseLine()]);later(newRound,hold)}
/* A wrong tap is just a soft sound. After the second miss the target is said again. */
function miss(b,again){streak=0;uhoh();if(b&&!calm())b.animate([{translate:'0 0'},{translate:'-9px 0'},{translate:'9px 0'},{translate:'-6px 0'},{translate:'0 0'}],{duration:300});b.classList.add('retry');setTimeout(()=>b.classList.remove('retry'),350);el('gameFeedback').textContent='Try again!';if(++misses>=2&&again&&again.length){misses=0;speak(again)}}
/* The instruction is spoken only when it changes; Listen repeats instruction + target. */
function ask(instr,say=[]){lastPrompt=instr?[instr,...say]:[...say];const p=instr&&instr!==lastInstr?[instr,...say]:say;if(instr)lastInstr=instr;speak(p)}
function showPrompt(text,parts){let p=el('gamePrompt');p.className='gamePrompt';p.textContent=text;lastPrompt=parts;speak(parts)}
function hud(n){let p=el('gamePrompt');p.className='gamePrompt bigNum';p.textContent=n;if(!calm())p.animate([{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:240,easing:'ease-out'})}
function wobble(e,k=.08){if(e&&!calm())e.animate([{transform:'scale(1,1)'},{transform:`scale(${1+k},${1-k})`},{transform:`scale(${1-k/2},${1+k/2})`},{transform:'scale(1,1)'}],{duration:260,easing:'ease-out'})}
function flyTo(from,to,html,done){const a=from.getBoundingClientRect(),z=to.getBoundingClientRect(),S=session;if(calm()||!a.width){done&&done();return}
 const f=div('flyer',html);f.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;font-size:${Math.min(a.width,a.height)*.8}px`;document.body.append(f);
 const dx=z.left+z.width/2-(a.left+a.width/2),dy=z.top+z.height/2-(a.top+a.height/2),sc=Math.max(.3,Math.min(1,Math.min(z.width,z.height)/Math.max(a.width,a.height)));
 f.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.5}px,${Math.min(dy,0)-70}px) scale(${(1+sc)/2}) rotate(-20deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(${rand(40)-20}deg)`}],{duration:520,easing:'ease-in'}).onfinish=()=>{f.remove();if(S===session&&done)done()}}
function pool(){return game==='abc'?(level===0?letters:[...letters,...letters.map(x=>x.toLowerCase())]):game==='number'?nums.slice(0,[5,10,20][level]):game==='shape'?shapes.slice(0,[4,6,8][level]):Object.keys(colors).slice(0,[6,10,16][level])}
function spoken(x){return game==='abc'?(x===x.toLowerCase()?`Lowercase ${x.toUpperCase()}.`:`The letter ${x}.`):game==='shape'?`A ${x}.`:`${x}.`}
let paint=0;
function chooseButton(x,fn,i){let b=document.createElement('button');b.className='gameChoice';b.setAttribute('aria-label',x);
 if(game==='shape')b.innerHTML=pic('b_'+x);
 else if(game==='color')b.innerHTML=svg(PAINTABLE[paint](colors[x]));
 else if(game==='number'&&+x<=10)b.innerHTML=`<b>${x}</b><span class="pips">${'<i></i>'.repeat(+x)}</span>`;
 else b.textContent=x;
 b.onclick=()=>fn(b,x);return b}

/* ---------- rounds ---------- */
function resetScene(){let l=el('gameChoices');l.replaceChildren();l.className='gameChoices';document.querySelectorAll('.flyer,.gameSpark,.barnWho,.splBig').forEach(e=>e.remove());el('gameFeedback').textContent='';let p=el('gameProgress');p.className='gameProgress';p.textContent=''}
function newRound(){
 if(!game||mode==='announcing')return;
 locked=false;first=null;matched=new Set();counted=new Set();misses=0;el('gameFeedback').textContent='';
 if(game==='tree'){treeRound();return}
 if(game==='shop'){shopRound();return}
 if(game==='store'){store();return}
 if(game==='pizza'){pizza();return}
 if(game==='mac'){macncheese();return}
 if(game==='xmas'){xmasRound();return}
 let list=el('gameChoices');list.replaceChildren();list.className='gameChoices';el('gamePrompt').className='gamePrompt';
 if(game==='memory'){memory();return}
 if(game==='count'){count();return}
 if(game==='zoo'){zoo();return}
 if(game==='classic'){classicCount();return}
 if(game==='draw'){drawing();return}
 if(game==='splash'){splash();return}
 if(game==='barn'){barn();return}
 if(game==='wash'){wash();return}
 if(game==='cake'){cake();return}
 if(GAMES[game].fun){toy();return}
 findRound(list)}

/* ABC Pop, Number Pop, Shape Adventure, Color Splash.
   The thing to find sits on a big card above the choices (tap the card to hear it again).
   Shapes can be tapped or dragged into the hole. */
const MIXES={abc:['find','find','pic'],number:['find','many','missing','back']};
const CHOICES={abc:[4,6,8],shape:[4,6,6],color:[4,6,8],number:[3,4,4]};
const EAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/></svg>';
function findRound(list){
 const P=el('gamePrompt'),n=CHOICES[game][level],old=target,p=pool();
 let kind=gmode;if(!['find','learn','mix','pic','many','missing','back'].includes(kind))kind='find';
 if(kind==='mix'){const ks=MIXES[game]||['find'];do{kind=pick(ks)}while(ks.length>2&&kind===roundKind&&Math.random()<.6)}
 const max=[5,10,20][level];if(game==='number'&&level===0&&gmode==='mix'&&(kind==='missing'||kind==='back'))kind='many';
 roundKind=kind;const learn=kind==='learn';let instr='',say=[],reveal=null;
 const choose=(pl,t)=>{target=t;options=shuffle([t,...shuffle(pl.filter(x=>x!==t)).slice(0,n-1)])},fresh=pl=>pick(pl.filter(x=>x!==old));
 list.className='findScene';const card=document.createElement('button'),grid=div('gameChoices');card.className='askCard';card.setAttribute('aria-label','Hear it again');card.onclick=()=>speak(lastPrompt,true);list.append(card,grid);
 P.className='gamePrompt';P.textContent='';
 if(game==='abc'){choose(p,fresh(p));const U=target.toUpperCase();
  if(learn){instr='Tap a letter to hear it.';card.innerHTML=EAR;card.classList.add('listen')}
  else if(kind==='pic'){say=[isFor(U)];card.classList.add('pic');card.innerHTML=em(ABC[U][0])+`<span>${ABC[U][1]}</span>`}
  else{say=[target===target.toLowerCase()?`Can you find lowercase ${U}?`:`Can you find the letter ${U}?`];card.innerHTML=`<b>${target}</b>`}}
 else if(game==='number'){const all=nums.slice(0,max);
  if(learn){choose(p,pick(p));instr='Tap a number to hear it.';card.innerHTML=EAR;card.classList.add('listen')}
  else if(kind==='many'){const t=1+rand(max);choose(all,String(t));instr='How many?';reveal=[`${t}.`];card.classList.add('many',t>10?'lots':t>5?'some':'few');card.innerHTML=em(pick(HOWMANY)).repeat(t)}
  else if(kind==='missing'){const t=2+rand(max-2);choose(all,String(t));instr='Which number is missing?';reveal=[`${t}.`];card.classList.add('seq');card.innerHTML=`<b>${t-1}</b><b class="q">?</b><b>${t+1}</b>`}
  else if(kind==='back'){const t=1+rand(max-2);choose(all,String(t));instr='What comes next?';reveal=[`${t}.`];card.classList.add('seq');card.innerHTML=`<b>${t+2}</b><b>${t+1}</b><b class="q">?</b>`}
  else{choose(p,fresh(p));instr='Find the number I say.';say=[`${target}.`];card.innerHTML=`<b>${target}</b>`}}
 else if(game==='shape'){choose(p,fresh(p));
  if(learn){instr='Tap a shape to hear its name.';card.innerHTML=EAR;card.classList.add('listen')}
  else{say=[`Can you find the ${target}?`];card.classList.add('hole');card.innerHTML=pic('b_'+target)}}
 else{choose(p,fresh(p));paint=rand(PAINTABLE.length);
  if(learn)instr='Tap a color to hear its name.';else{instr='Find the color I say.';say=[`${target}.`]}card.innerHTML=EAR;card.classList.add('listen')}
 ask(instr,say);
 const right=(b,v)=>{if(kind==='pic')b.innerHTML=em(ABC[v.toUpperCase()][0]);
   if(game==='shape'){locked=true;const art=b.innerHTML;flyTo(b,card,art,()=>{card.classList.add('filled');card.innerHTML=art;wobble(card,.1);thunk();tone(520,{d:.09,g:.12,type:'triangle'});tone(780,{d:.12,g:.08,type:'triangle',t:.07});rfBurst(card,'star',14,['#FFD23F','#F2B25C','#fff'])});b.style.visibility='hidden';b.style.transform='';success(card,reveal,2300)}else success(b,reveal)};
 const wrong=(b,v)=>{miss(b,say);if(game==='number'&&misses)speak(`${v}.`)};
 options.forEach((x,i)=>{let b=chooseButton(x,(b,v)=>{if(locked||Date.now()-(b.dragged||0)<400)return;
   if(learn){reward(b);sound('tap');b.classList.add('good');if(game==='abc'){speak(isFor(v.toUpperCase()));b.innerHTML=em(ABC[v.toUpperCase()][0])}else speak(spoken(v));later(newRound,1600);return}
   v===target?right(b,v):wrong(b,v)},i);
  if(game==='shape'&&!learn){let x0=0,y0=0,moved=false;b.style.touchAction='none';
   b.addEventListener('pointerdown',e=>{if(locked)return;x0=e.clientX;y0=e.clientY;moved=false;try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('lift')});
   b.addEventListener('pointermove',e=>{if(!b.classList.contains('lift'))return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.hypot(dx,dy)>8)moved=true;if(moved)b.style.transform=`translate(${dx}px,${dy}px) scale(1.1)`;
    const r=card.getBoundingClientRect();card.classList.toggle('over',moved&&e.clientX>r.left-30&&e.clientX<r.right+30&&e.clientY>r.top-30&&e.clientY<r.bottom+30)});
   const drop=e=>{if(!b.classList.contains('lift'))return;b.classList.remove('lift');const over=card.classList.contains('over');card.classList.remove('over');if(!moved){b.style.transform='';return}b.dragged=Date.now();
    if(over&&!locked&&x===target){right(b,x);return}
    b.style.transition='transform .25s';b.style.transform='';setTimeout(()=>{b.style.transition=''},260);if(over&&!locked)wrong(b,x)};
   b.addEventListener('pointerup',drop);b.addEventListener('pointercancel',drop)}
  grid.append(b)})}

/* Memory Match — animal cards one round, food cards the next */
function flip(b,up){if(calm()){b.classList.toggle('up',up);return}b.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:130,easing:'ease-in'}).onfinish=()=>{b.classList.toggle('up',up);b.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:130,easing:'ease-out'})}}
const MEM_SIZES=[4,8,12,16,24,32],MEM_COLS={4:2,8:4,12:3,16:4,24:4,32:4};let memN=8;try{memN=+localStorage.getItem('rya-mem-n')||8}catch{}if(!MEM_COLS[memN])memN=8;
function memory(){const wrap=el('gameChoices'),n=memN/2,animals=rounds%2===0,pairs=shuffle(animals?ANIMALS:ALLFOOD).slice(0,n),deck=shuffle([...pairs,...pairs]);
 wrap.className='memWrap';const pickRow=div('memPick'),list=div('memGrid');wrap.append(pickRow,list);el('gamePrompt').textContent='';ask('Find two pictures that match.');
 /* she picks how many cards right here */
 for(const k of MEM_SIZES){const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-label',k+' cards');b.classList.toggle('selected',k===memN);b.onclick=()=>{if(k===memN)return;memN=k;try{localStorage.setItem('rya-mem-n',k)}catch{}sound('tap');clearTimeout(timer);locked=false;newRound()};pickRow.append(b)}
 const c=MEM_COLS[memN],r=memN/c,gap=memN>16?6:8,W=Math.min(wrap.clientWidth||362,c*132+(c-1)*gap),cw=(W-(c-1)*gap)/c,availH=(wrap.clientHeight||innerHeight-200)-70,rh=Math.min(cw*1.33,(availH-(r-1)*gap)/r);
 list.style.cssText=`grid-template-columns:repeat(${c},1fr);grid-auto-rows:${rh}px;gap:${gap}px;width:${W}px;--fs:${Math.min(cw,rh)*.82}px`;
 deck.forEach((x,i)=>{let b=document.createElement('button');b.className='gameChoice card';b.innerHTML=`<span class="back">?</span><span class="face">${em(x.e)}</span>`;b.setAttribute('aria-label','Card '+(i+1));
  b.onclick=()=>{if(locked||matched.has(i)||first?.i===i)return;sound('tap');flip(b,true);if(ANIMAL_SND[x.e])setTimeout(()=>sfx(ANIMAL_SND[x.e],{g:.35}),150);if(!first){first={i,x,b};return}locked=true;let a=first;first=null;
   if(a.x===x){matched.add(a.i);matched.add(i);a.b.disabled=b.disabled=true;
    /* let her see the pair: both cards grow and the name is said before anything else happens */
    after(()=>{for(const c of [a.b,b]){c.classList.add('matched');if(!calm())c.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:700,easing:'ease-in-out'})}reward(b);sound('match');
     if(matched.size===deck.length)success(b,[x.say],3200);else{speak(x.say);after(()=>{locked=false},900)}},320)}
   else{streak=0;setTimeout(uhoh,350);later(()=>{flip(a.b,false);flip(b,false);locked=false},1400)}};
  list.append(b)})}

/* Count With Me — the bear's treats are scattered around a different place each round (pond, berry bush, honey shelf, picnic).
   Each one she taps flies into his mouth; he gets rounder as he eats, and every number is spoken in order. */
const BEAR_PLACE={fish:'pond',strawberry:'bush',blueberries:'bush',honey:'shelf',apple:'picnic',cookie:'picnic',carrot:'picnic',banana:'picnic'};
const FOODNAME={apple:'apples',honey:'honey pots',fish:'fish',strawberry:'strawberries',cookie:'cookies',carrot:'carrots',blueberries:'blueberries',banana:'bananas'};
/* Feed Teddy: he asks for a number of one food. Two foods are on the blanket; every right one fills a spot on his card and is counted out loud. */
function count(){const n=([1,3,5][level])+rand([4,5,6][level]),host=el('gameChoices'),treat=BEARFOOD[rounds%BEARFOOD.length],name=FOODNAME[treat]||'treats';const FC={apple:1,strawberry:1,honey:2,banana:2,fish:3,blueberries:3,cookie:4,carrot:5};let other;do{other=pick(BEARFOOD)}while(FC[other]===FC[treat]);host.className='bearScene';
 const kinds=shuffle([...Array(n+1+rand(2)).fill(treat),...Array(2+rand(3)).fill(other)]),total=kinds.length;
 const field=div('field '+BEAR_PLACE[treat]),bear=div('bear',`<img src="img/teddy.webp" alt="" draggable="false"><i class="bearMouth"></i>`),card=div('bearAsk',`<div class="want"><b>${n}</b>${em(treat)}</div><div class="slots">${'<i></i>'.repeat(n)}</div>`);
 host.append(field,bear,card);const mouth=bear.querySelector('.bearMouth'),slots=[...card.querySelectorAll('.slots i')];let eaten=0;
 el('gamePrompt').className='gamePrompt';el('gamePrompt').textContent='';ask('',[`Teddy wants ${name}.`,`${n}.`]);
 const W=field.clientWidth||340,H=field.clientHeight||380,cols=total<=4?2:total<=9?3:total<=16?4:5,rows=Math.ceil(total/cols),cw=W/cols,ch=H/rows,size=Math.min(104,Math.min(cw,ch)*.8);
 shuffle(Array.from({length:cols*rows},(_,k)=>k)).slice(0,total).forEach((cell,i)=>{const kind=kinds[i],cx=(cell%cols+.5)*cw+(Math.random()-.5)*(cw-size)*.7,cy=(Math.floor(cell/cols)+.5)*ch+(Math.random()-.5)*(ch-size)*.7;
  let b=document.createElement('button');b.className='treat';b.innerHTML=em(kind);b.setAttribute('aria-label',kind);b.style.cssText=`left:${cx-size/2}px;top:${cy-size/2}px;width:${size}px;height:${size}px;font-size:${size}px;animation-delay:-${(Math.random()*3).toFixed(2)}s`;
  if(!calm())b.animate([{scale:'0'},{scale:'1.15',offset:.7},{scale:'1'}],{duration:340,delay:i*45,fill:'backwards',easing:'ease-out'});
  b.onclick=()=>{if(locked||b.dataset.gone)return;if(waiting()){notYet(b);return}
   if(kind!==treat){miss(b,[`Teddy wants ${name}.`]);return}
   b.dataset.gone=1;const k=++eaten,slot=slots[k-1];flyTo(b,mouth,em(treat),()=>{munch();bear.classList.add('chomp');setTimeout(()=>bear.classList.remove('chomp'),200)});
   bear.style.setProperty('--fat',1+k/n*.16);slot.innerHTML=em(treat);slot.classList.add('full');wobble(slot,.25);note(k-1,n>8?196:392);b.remove();sayNum([`${k}.`]);
   if(k===n){locked=true;later(()=>success(bear,['Yummy!'],2800),1200)}};
  field.append(b)})}

/* Apple Pop Classic — the original V3.3 game, left exactly as it was */
function classicCount(){let n=1+Math.floor(Math.random()*[10,15,20][level]),list=el('gameChoices');list.classList.add('countGrid');showPrompt('Tap each apple',['Tap each apple.']);for(let i=0;i<n;i++){let b=document.createElement('button');b.className='gameChoice';b.innerHTML=apple();b.setAttribute('aria-label','Apple '+(i+1));b.onclick=()=>{if(locked||counted.has(i))return;counted.add(i);b.classList.add('counted');b.disabled=true;b.textContent=String(counted.size);reward(b);sound('count');locked=true;speak(`${counted.size}.`);if(counted.size===n){later(()=>success(b),1150)}else later(()=>{locked=false},650)};list.append(b)}}

/* Drawing Pad — pens, a rainbow color, and picture stamps */
const CB_PAGES=['cb_santa','cb_tree','cb_snowman','cb_reindeer','cb_gift','cb_stocking','cb_cane','cb_ornament','cb_o01','cb_o02','cb_o03','cb_o04','cb_o05','cb_o06','cb_o07','cb_o08','cb_o09','cb_o10','cb_o11','cb_o12','cb_o13','cb_o14','cb_o15','cb_o16','cb_o17','cb_o18','cb_o19','cb_o20','cb_ornament','cb_x1','cb_x2'];
const TOOL_SVG={
 Pen:'<rect x="13" y="6" width="14" height="88" rx="5" fill="currentColor"/><rect x="13" y="6" width="14" height="16" rx="5" fill="#0003"/><path d="M13 92H27L20 118Z" fill="#F2D2A0"/><path d="M17.6 109 20 118 22.4 109Z" fill="currentColor"/>',
 Marker:'<rect x="8" y="4" width="24" height="82" rx="7" fill="currentColor"/><rect x="8" y="4" width="24" height="20" rx="7" fill="#0003"/><rect x="8" y="60" width="24" height="8" fill="#fff6"/><rect x="13" y="86" width="14" height="14" fill="#3A3A44"/><path d="M14 100H26L23 116Q20 120 17 116Z" fill="currentColor"/>',
 Crayon:'<rect x="9" y="6" width="22" height="86" rx="4" fill="currentColor"/><rect x="9" y="28" width="22" height="46" fill="#fff5"/><path d="M9 34H31M9 68H31" stroke="#0005" stroke-width="2.5"/><path d="M9 92H31L24 114Q20 121 16 114Z" fill="currentColor"/><path d="M9 92H31L29.5 97H10.5Z" fill="#0002"/>',
 Brush:'<rect x="15" y="2" width="10" height="72" rx="5" fill="#C98A4B"/><rect x="15" y="2" width="4" height="72" rx="2" fill="#fff3"/><rect x="12" y="70" width="16" height="18" rx="2" fill="#B8BEC8"/><path d="M12 76H28M12 82H28" stroke="#0003" stroke-width="1.5"/><path d="M12 88Q8 104 20 120Q32 104 28 88Z" fill="currentColor"/><path d="M16 92Q15 104 20 114" stroke="#fff5" stroke-width="2" fill="none" stroke-linecap="round"/>',
 Fill:'<path d="M5 64H35L31 114Q30.500 118 27 118H13Q9.500 118 9 114Z" fill="currentColor" stroke="#3B2415" stroke-width="3" stroke-linejoin="round"/><ellipse cx="20" cy="64" rx="15" ry="5" fill="#fff" stroke="#3B2415" stroke-width="3"/><path d="M6 64Q20 22 34 64" fill="none" stroke="#3B2415" stroke-width="3" stroke-linecap="round"/><path d="M20 80Q27 91 20 99Q13 91 20 80Z" fill="#fff9"/>',
 Eraser:'<rect x="8" y="58" width="24" height="60" rx="7" fill="#FF9DB5"/><rect x="8" y="30" width="24" height="52" rx="3" fill="#4C8DF0"/><rect x="8" y="46" width="24" height="8" fill="#fff5"/>'};
const toolSvg=(n,col)=>`<svg viewBox="0 0 40 122" style="color:${col}" aria-hidden="true">${TOOL_SVG[n]}</svg>`;
const hex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixHex=(a,b,t=.5)=>'#'+hex3(a).map((v,i)=>Math.round(v*(1-t)+hex3(b)[i]*t).toString(16).padStart(2,'0')).join('');
/* paint mixes like real paint: yellow + blue = green, red + yellow = orange */
const paintMix=(a,b)=>'#'+hex3(a).map((v,i)=>Math.min(255,Math.round(v*hex3(b)[i]/255*1.5+20)).toString(16).padStart(2,'0')).join('');
function drawing(){
 const list=el('gameChoices');list.className='drawingArea';el('gamePrompt').textContent='';el('gameFeedback').textContent='';el('gameProgress').textContent='';
 const tools=div('drawTools'),palette=div('drawPalette'),stampRow=div('drawStamps'),wrap=div('drawWrap'),hand=div('drawHand'),cup=document.createElement('button'),canvas=document.createElement('canvas'),lines=document.createElement('canvas'),pages=div('drawPages');
 canvas.className='drawCanvas';canvas.setAttribute('aria-label','Drawing canvas');cup.className='drawCup';cup.setAttribute('aria-label','Wash the brush');cup.hidden=true;
 lines.className='drawLines';lines.setAttribute('aria-hidden','true');wrap.append(canvas,lines,cup,hand,pages);list.append(tools,wrap,palette,stampRow);
 const CLEAN='#EFE6D2';let W=720,H=Math.max(480,Math.round(720*(wrap.clientHeight||480)/(wrap.clientWidth||360)));canvas.width=W;canvas.height=H;lines.width=W;lines.height=H;
 const c=canvas.getContext('2d');let mask=null,pageKey=null;let pen='Crayon',color='#e93b68',brush=CLEAN,water='#BFE6F7',stampCh=STAMPS[0],hue=0,pointer=null,last=null,history=[],inCup=false;c.fillStyle='white';c.fillRect(0,0,W,H);
 const ink=()=>pen==='Brush'?brush:color==='rainbow'?`hsl(${hue},92%,55%)`:color;
 function showCup(){cup.innerHTML=`<svg viewBox="0 0 70 80" aria-hidden="true"><path d="M8 14H62L56 72Q55 77 50 77H20Q15 77 14 72Z" fill="#ffffffcc" stroke="#7FB6D6" stroke-width="3"/><path d="M11.500 30H58.500L55 70Q54.500 74 50 74H20Q15.500 74 15 70Z" fill="${water}"/><path d="M11.500 30Q23 24 35 30T58.500 30" fill="none" stroke="#fff9" stroke-width="3"/></svg>`;cup.hidden=pen!=='Brush'}
 function showHand(){hand.innerHTML=pen==='Stamp'?em(stampCh):toolSvg(pen,pen==='Eraser'?'#FF9DB5':ink());hand.classList.toggle('stamp',pen==='Stamp');icons()}
 function icons(){for(const n in toolBtn)if(n!=='Stamp')toolBtn[n].innerHTML=toolSvg(n,n==='Eraser'?'#FF9DB5':n==='Brush'?brush:color==='rainbow'?'#e93b68':color)}
 function snapshot(){const s=document.createElement('canvas');s.width=W;s.height=H;s.getContext('2d').drawImage(canvas,0,0);history.push(s);if(history.length>8)history.shift();undo.disabled=false}
 function select(group,b){for(const x of group.children)x.classList.toggle('selected',x===b)}
 const mk=(label,fn)=>{const b=document.createElement('button');b.setAttribute('aria-label',label);b.onclick=()=>{sound('tap');fn(b)};return b};
 const toolBtn={};function setTool(name){pen=name;for(const n in toolBtn)toolBtn[n].classList.toggle('selected',n===name);stampRow.hidden=name!=='Stamp';palette.hidden=name==='Stamp';showCup();showHand()}
 for(const name of ['Crayon','Marker','Pen','Brush','Fill','Stamp','Eraser']){const b=mk(name,()=>setTool(name));toolBtn[name]=b;tools.append(b)}toolBtn.Stamp.innerHTML=em('star');toolBtn.Fill.hidden=true;
 const undo=mk('Undo',()=>{if(pointer!==null||!history.length)return;c.globalAlpha=1;c.drawImage(history.pop(),0,0);undo.disabled=!history.length});undo.className='act';undo.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 10 6 18l8 8M7 18h17a9 9 0 0 1 0 18h-6" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';undo.disabled=true;
 const fresh=mk('New page',()=>{if(pointer!==null)return;if(!confirm(mask?'Start this page over?':'Start a new blank drawing?'))return;snapshot();c.fillStyle='white';c.fillRect(0,0,W,H)});fresh.className='act';fresh.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4h15l8 8v24H9Z" fill="#fff" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><path d="M24 4v8h8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/></svg>';
 const book=mk('Pages',()=>openPages());book.className='act';book.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 8Q14 5 20 10Q26 5 35 8V32Q26 29 20 34Q14 29 5 32Z" fill="#fff" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><path d="M20 10V34" stroke="currentColor" stroke-width="3"/></svg>';
 tools.append(undo,fresh,book);
 for(const k of ['#e93b68','#ff8c26','#ffd323','#36bc65','#20b9e2','#345bd9','#a54de0','#f68dc3','#875432','#222222','#ffffff','rainbow']){const b=mk(k==='rainbow'?'Rainbow':'Color '+k,()=>{color=k;select(palette,b);
   if(pen==='Brush'){const dip=k==='rainbow'?'#e93b68':k;brush=brush===CLEAN||brush===dip?dip:paintMix(brush,dip);tone(300,{to:200,d:.12,g:.05})}   /* a dirty brush blends the colours */
   else if(pen==='Eraser')setTool('Crayon');showHand()});
  if(k==='rainbow')b.className='rainbow';else b.style.background=k;b.classList.toggle('selected',k===color);palette.append(b)}
 for(const s of STAMPS){const b=mk('Stamp '+s,()=>{stampCh=s;select(stampRow,b);showHand()});b.innerHTML=em(s);b.classList.toggle('selected',s===stampCh);stampRow.append(b)}stampRow.hidden=true;
 /* dunk the brush in the water to wash the colour off */
 function rinse(){if(pen!=='Brush')return;if(brush!==CLEAN)water=mixHex(water,brush,.4);brush=CLEAN;tone(900,{to:500,d:.18,g:.06});tone(700,{to:1100,d:.14,g:.05,t:.12});showCup();showHand();if(!calm())cup.animate([{rotate:'0deg'},{rotate:'-8deg'},{rotate:'7deg'},{rotate:'0deg'}],{duration:350})}
 cup.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();rinse()});cup.addEventListener('click',e=>{if(e.detail===0)rinse()});
 /* coloring pages: black line art sits on top of the colour layer; Fill floods one area up to the lines */
 function openPages(){pages.hidden=false;hand.classList.remove('on')}
 function buildPages(){const free=document.createElement('button');free.setAttribute('aria-label','Free draw');free.className='free';free.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 40Q16 10 26 34T44 22 52 42" fill="none" stroke="#e93b68" stroke-width="7" stroke-linecap="round"/><path d="M10 50Q24 42 34 50T52 48" fill="none" stroke="#20b9e2" stroke-width="7" stroke-linecap="round"/></svg>';
  free.onclick=()=>{sound('tap');setPage(null)};pages.append(free);
  for(const k of CB_PAGES){const b=document.createElement('button');b.setAttribute('aria-label','Coloring page');b.innerHTML=`<img src="img/${k}.webp" alt="" draggable="false">`;b.onclick=()=>{sound('tap');setPage(k)};pages.append(b)}}
 async function setPage(key){pages.hidden=true;pageKey=key;history=[];undo.disabled=true;c.globalAlpha=1;c.fillStyle='white';c.fillRect(0,0,W,H);const lc=lines.getContext('2d');lc.clearRect(0,0,W,H);mask=null;
  if(key){const im=await loadImg(`img/${key}.webp`);if(im&&canvas.isConnected&&pageKey===key){const m=16,k=Math.min((W-2*m)/im.width,(H-2*m)/im.height),w=im.width*k,h=im.height*k;lc.drawImage(im,(W-w)/2,(H-h)/2,w,h);const d=lc.getImageData(0,0,W,H).data;mask=new Uint8Array(W*H);for(let i=0;i<W*H;i++)mask[i]=d[i*4+3]}}
  toolBtn.Fill.hidden=!mask;if(pen==='Fill')setTool('Crayon')}
 const rgbOf=css=>{const t=document.createElement('canvas');t.width=t.height=1;const x=t.getContext('2d');x.fillStyle=css;x.fillRect(0,0,1,1);return x.getImageData(0,0,1,1).data};
 function doFill(p){if(!mask)return;const B=150;let sx=Math.round(p.x),sy=Math.round(p.y);if(sx<0||sy<0||sx>=W||sy>=H)return;const bar=i=>mask[i]>B;
  if(bar(sy*W+sx)){let f=false;for(let r=1;r<=10&&!f;r++)for(let dy=-r;dy<=r&&!f;dy++)for(let dx=-r;dx<=r;dx++){const nx=sx+dx,ny=sy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(!bar(ny*W+nx)){sx=nx;sy=ny;f=true;break}}if(!f)return}
  const N=W*H;let reg=new Uint8Array(N);const st=[sy*W+sx];reg[st[0]]=1;
  while(st.length){const i=st.pop(),x=i%W;if(x>0&&!reg[i-1]&&!bar(i-1)){reg[i-1]=1;st.push(i-1)}if(x<W-1&&!reg[i+1]&&!bar(i+1)){reg[i+1]=1;st.push(i+1)}if(i>=W&&!reg[i-W]&&!bar(i-W)){reg[i-W]=1;st.push(i-W)}if(i<N-W&&!reg[i+W]&&!bar(i+W)){reg[i+W]=1;st.push(i+W)}}
  for(let pass=0;pass<3;pass++){const nx=reg.slice();for(let i=W+1;i<N-W-1;i++)if(!reg[i]&&mask[i]>0&&(reg[i-1]|reg[i+1]|reg[i-W]|reg[i+W]))nx[i]=1;reg=nx}   /* tuck the colour under the lines */
  if(color==='rainbow')hue=(hue+57)%360;const rgb=rgbOf(color==='rainbow'?`hsl(${hue},92%,55%)`:color),fc=document.createElement('canvas');fc.width=W;fc.height=H;const fx=fc.getContext('2d'),id=fx.createImageData(W,H),o=id.data;
  let x0=W,x1=0,y0=H,y1=0;for(let i=0;i<N;i++)if(reg[i]){const k=i*4;o[k]=rgb[0];o[k+1]=rgb[1];o[k+2]=rgb[2];o[k+3]=255;const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}fx.putImageData(id,0,0);
  const R=Math.max(Math.hypot(x0-sx,y0-sy),Math.hypot(x1-sx,y0-sy),Math.hypot(x0-sx,y1-sy),Math.hypot(x1-sx,y1-sy))+4;popSnd();tone(680,{to:920,d:.12,g:.05,type:'sine',t:.05});
  if(calm()){c.globalAlpha=1;c.drawImage(fc,0,0);return}
  const t0=performance.now();(function step(now){const k=Math.max(0,Math.min(1,(now-t0)/340));c.save();c.beginPath();c.arc(sx,sy,R*(1-(1-k)*(1-k)),0,7);c.clip();c.globalAlpha=1;c.drawImage(fc,0,0);c.restore();if(k<1&&canvas.isConnected)requestAnimationFrame(step)})(t0)}
 function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,cx:e.clientX-r.left,cy:e.clientY-r.top,gx:e.clientX,gy:e.clientY}}
 function hold(p){hand.style.translate=`${p.cx}px ${p.cy}px`;hand.classList.add('on')}
 const end=()=>{if(pointer===null)return;try{canvas.releasePointerCapture(pointer)}catch{}pointer=null;last=null;inCup=false;hand.classList.remove('on')};
 function stamp(p){const im=STAMP_IMG[stampCh];c.globalAlpha=1;if(im&&im.complete&&im.naturalWidth)c.drawImage(im,p.x-56,p.y-56,112,112);sound('tap')}
 function line(a,b){if(color==='rainbow'&&pen!=='Brush')hue=(hue+5)%360;c.globalAlpha=pen==='Crayon'?.6:pen==='Brush'?.88:1;c.lineWidth={Pen:7,Marker:24,Crayon:16,Brush:34,Eraser:44}[pen]||12;c.strokeStyle=pen==='Eraser'?'white':ink();c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x+.01,b.y+.01);c.stroke();c.globalAlpha=1}
 function overCup(p){if(cup.hidden)return false;const r=cup.getBoundingClientRect();return p.gx>r.left&&p.gx<r.right&&p.gy>r.top&&p.gy<r.bottom}
 canvas.onpointerdown=e=>{if(pointer!==null)end();if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();if(pen==='Fill'){snapshot();doFill(point(e));return}snapshot();pointer=e.pointerId;try{canvas.setPointerCapture(pointer)}catch{}last=point(e);hold(last);if(pen==='Stamp')stamp(last);else if(!(pen==='Brush'&&brush===CLEAN))line(last,last)};
 canvas.onpointermove=e=>{if(e.pointerId!==pointer)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){end();return}let p=point(e);hold(p);
  if(overCup(p)){if(!inCup){inCup=true;rinse()}last=p;return}inCup=false;
  if(pen==='Stamp'){let d=Math.hypot(p.x-last.x,p.y-last.y);while(d>=112){last={x:last.x+(p.x-last.x)*112/d,y:last.y+(p.y-last.y)*112/d};stamp(last);d=Math.hypot(p.x-last.x,p.y-last.y)}}
  else{if(!(pen==='Brush'&&brush===CLEAN))line(last,p);last=p;if(color==='rainbow'&&pen!=='Brush'&&pen!=='Eraser')hand.firstChild.style.color=ink()}};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)end()};
 const stop=()=>{if(!canvas.isConnected){for(const t of ['pointerup','pointercancel','mouseup','blur'])removeEventListener(t,stop);return}end()};for(const t of ['pointerup','pointercancel','mouseup','blur'])addEventListener(t,stop);
 buildPages();setPage(null);setTool('Crayon');openPages()}

/* ---------- Splash: find the colour, the number, or both — the right balloon bursts in a huge paint splat ---------- */
const SPL={red:'#F0323C',blue:'#2F8CFF',yellow:'#FFD21F',green:'#3CC24A',purple:'#9B51E0',orange:'#FF8A1F',pink:'#FF5FA8'};
const tint=(key,hex,cls='')=>`<span class="tint ${cls}" style="--c:${hex};--m:url(img/${key}.webp)"><img src="img/${key}.webp" alt="" draggable="false"></span>`;
function splatSvg(hex){const N=11,P=[];for(let i=0;i<N*2;i++){const a=Math.PI*i/N,r=i%2?34+Math.random()*12:58+Math.random()*38;P.push([Math.cos(a)*r,Math.sin(a)*r])}
 const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],f=v=>v.toFixed(1);let m=mid(P[P.length-1],P[0]),d=`M${f(m[0])} ${f(m[1])}`;for(let i=0;i<P.length;i++){const q=mid(P[i],P[(i+1)%P.length]);d+=`Q${f(P[i][0])} ${f(P[i][1])} ${f(q[0])} ${f(q[1])}`}
 let drops='';for(let i=0;i<7;i++){const a=Math.random()*6.28,r=92+Math.random()*14;drops+=`<circle cx="${f(Math.cos(a)*r)}" cy="${f(Math.sin(a)*r)}" r="${f(3+Math.random()*6)}"/>`}
 return `<svg class="splatV" viewBox="-112 -112 224 224" aria-hidden="true"><g fill="${hex}" stroke="#00000030" stroke-width="2.500" vector-effect="non-scaling-stroke"><path d="${d}Z"/>${drops}</g><path d="M-30 -34Q-8 -52 18 -40" fill="none" stroke="#ffffff88" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="-28" r="5" fill="#ffffff88"/></svg>`}
const splatSnd=()=>{noise(.35,{f:1400,fto:180,g:.3});tone(320,{to:70,d:.28,g:.2});noise(.12,{t:.06,type:'bandpass',f:2400,g:.12});for(let i=0;i<5;i++)tone(500+Math.random()*500,{to:200,d:.09,g:.05,t:.12+i*.05})};
const popSnd=()=>{noise(.09,{type:'bandpass',f:1700,g:.3});tone(900,{to:200,d:.08,g:.12})};
let splWall=[];
function splash(){const host=el('gameChoices'),n=[3,4,6][level],max=[5,5,10][level],names=Object.keys(SPL);host.className='findScene splScene';
 let kind=gmode;if(kind==='mix')kind=pick(level?['color','num','both']:['color','color','num']);if(!['color','num','both'].includes(kind))kind='color';
 const wall=div('splWall');host.append(wall);splWall.slice(-10).forEach(w=>wall.insertAdjacentHTML('beforeend',`<i style="left:${w.x}%;top:${w.y}%;width:${w.s}px;rotate:${w.r}deg">${w.svg}</i>`));
 const card=document.createElement('button'),grid=div('gameChoices splGrid');card.className='askCard splAsk';card.setAttribute('aria-label','Hear it again');card.onclick=()=>speak(lastPrompt,true);host.append(card,grid);
 /* every balloon gets a colour and a number; in a "both" round some share the colour or the number so she has to check both */
 const cs=shuffle(names),ns=shuffle(Array.from({length:max},(_,i)=>i+1));let items=Array.from({length:n},(_,i)=>({c:cs[i%cs.length],k:ns[i%ns.length]}));
 if(kind==='both'&&n>=3){items[1]={c:items[0].c,k:items[1].k};items[2]={c:items[2].c,k:items[0].k}}
 const t=items[0];items=shuffle(items);el('gamePrompt').className='gamePrompt';el('gamePrompt').textContent='';
 if(kind==='color'){card.innerHTML=splatSvg(SPL[t.c]);ask('',[`Can you find the color ${t.c}?`])}
 else if(kind==='num'){card.innerHTML=`<b>${t.k}</b>`;ask('',[`Can you find number ${t.k}?`])}
 else{card.innerHTML=splatSvg(SPL[t.c])+`<b class="on">${t.k}</b>`;ask('',[`Can you find the color ${t.c}?`,`Can you find number ${t.k}?`])}
 const ok=it=>kind==='color'?it.c===t.c:kind==='num'?it.k===t.k:it===t;
 items.forEach((it,i)=>{const b=document.createElement('button');b.className='splBalloon';b.setAttribute('aria-label',`${it.c} ${it.k}`);b.innerHTML=tint('wballoon',SPL[it.c])+`<b>${it.k}</b>`;b.style.animationDelay=`-${(i*.7).toFixed(1)}s`;
  if(!calm())b.animate([{scale:'0'},{scale:'1.15',offset:.7},{scale:'1'}],{duration:380,delay:i*70,fill:'backwards',easing:'ease-out'});
  b.onclick=()=>{if(locked)return;if(!ok(it)){if(!calm())b.animate([{rotate:'0deg'},{rotate:'-10deg'},{rotate:'9deg'},{rotate:'0deg'}],{duration:300});miss(b,lastPrompt);return}
   locked=true;const r=b.getBoundingClientRect(),hr=host.getBoundingClientRect(),hex=SPL[it.c];popSnd();splatSnd();b.style.visibility='hidden';
   /* the splat: starts on the balloon, slams out to cover the screen, then settles on the wall */
   const gs=el('gameScreen').getBoundingClientRect(),sv=splatSvg(hex),big=div('splBig',sv);big.style.left=r.left+r.width/2-gs.left+'px';big.style.top=r.top+r.height/2-gs.top+'px';el('gameScreen').append(big);
   if(calm())big.remove();else big.animate([{scale:'.05',opacity:1},{scale:'1',opacity:1,offset:.2,easing:'cubic-bezier(.2,1.4,.4,1)'},{scale:'1.03',opacity:1,offset:.65},{scale:'1.06',opacity:0}],{duration:1500}).onfinish=()=>big.remove();
   if(!calm())for(let k=0;k<34;k++){const a=Math.random()*Math.PI*2,v=250+Math.random()*650;rfAdd({kind:'spark',x:r.left+r.width/2,y:r.top+r.height/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-200,g:1300,drag:.8,life:1.2,size:5+Math.random()*7,color:hex})}
   const w={c:it.c,x:((r.left+r.width/2-hr.left)/hr.width*100).toFixed(1),y:((r.top+r.height/2-hr.top)/hr.height*100).toFixed(1),s:150+rand(90),r:rand(360),svg:sv};splWall.push(w);if(splWall.length>14)splWall.shift();
   wall.insertAdjacentHTML('beforeend',`<i style="left:${w.x}%;top:${w.y}%;width:${w.s}px;rotate:${w.r}deg">${sv}</i>`);
   success(card,null,2300)};
  grid.append(b)})}

/* ---------- Peekaboo Barn: two paintings of the same barn (shut / open). Tapping a door swaps in its open piece. ---------- */
const BARN_DOORS=[ /* r: pieces of the open painting to show, h: the dark hole the animal sits in, big: fits a cow */
 {r:[[185,140,755,432],[258,432,682,485]],h:[300,190,640,425],big:1},
 {r:[[40,433,262,595]],h:[108,462,200,565]},
 {r:[[680,433,900,595]],h:[742,462,832,565]},
 {r:[[38,630,356,862]],h:[125,665,270,785],big:1},
 {r:[[368,790,616,975]],h:[440,825,545,935]},
 {r:[[32,884,269,1045]],h:[100,920,200,1010]},
 {r:[[630,634,925,1032]],h:[665,672,808,825],big:1},
 {r:[[85,1055,752,1570]],h:[250,1115,590,1440],big:1},
 {r:[[754,1358,920,1502]],h:[775,1385,848,1470]}];
const BARN_SND={cow:()=>tone(150,{to:105,d:.8,g:.14,type:'sawtooth'}),horse:()=>{tone(950,{to:420,d:.55,g:.1,type:'sawtooth'});tone(700,{to:380,d:.3,g:.07,type:'sawtooth',t:.5})},sheep:()=>{for(let i=0;i<5;i++)tone(430-i*8,{d:.1,g:.1,type:'sawtooth',t:i*.1})},
 pig:()=>{tone(230,{to:150,d:.13,g:.13,type:'square'});tone(230,{to:150,d:.13,g:.13,type:'square',t:.2})},dog:()=>{tone(320,{to:190,d:.12,g:.14,type:'square'});tone(320,{to:190,d:.12,g:.14,type:'square',t:.22})},
 cat:()=>tone(520,{to:820,d:.25,g:.1,type:'triangle'})||tone(820,{to:480,d:.3,g:.1,type:'triangle',t:.25}),hen:()=>{for(let i=0;i<4;i++)tone(760,{to:560,d:.07,g:.1,type:'square',t:i*.12})},
 duck:()=>{tone(520,{to:360,d:.12,g:.13,type:'square'});tone(520,{to:360,d:.12,g:.13,type:'square',t:.2})},bunny:()=>squeak(),mouse:()=>squeak()};
const creak=()=>{if(sfx('creak',{g:.5}))return;tone(180,{to:320,d:.22,g:.06,type:'sawtooth'});thunk()};
function barn(){const host=el('gameChoices'),S=session,n=[3,4,6][level],peek=gmode==='peek';host.className='barnHost';el('gamePrompt').textContent='';
 const st=div('barnStage',`<img class="barnBg" src="img/bg_barn.webp" alt="" draggable="false">`),whoB=document.createElement('button');whoB.className='barnWho';whoB.setAttribute('aria-label','Hear it again');whoB.onclick=()=>speak(lastPrompt,true);host.append(st);document.querySelector('.gameTop').append(whoB);let told=false;
 const fit=()=>{const k=Math.max((host.clientWidth||390)/941,((host.clientHeight||690)-0)/1672*.86);st.style.transform=`translate(${((host.clientWidth||390)-941*k)/2}px,${((host.clientHeight||690)-1672*k)}px) scale(${k})`};fit();setTimeout(fit,60);
 /* hide the animals: cows and horses only behind the big doors */
 const slots=shuffle(BARN_DOORS.map((d,i)=>i)),who={},bigA=['cow','horse'],anyA=shuffle(['sheep','pig','dog','cat','hen','duck','bunny','mouse']);let left=n;
 const bigs=shuffle(slots.filter(i=>BARN_DOORS[i].big)),nb=Math.min(2,1+rand(2));shuffle(bigA).slice(0,nb).forEach((a,i)=>{who[bigs[i]]=a});
 for(const i of slots){if(Object.keys(who).length>=n)break;if(who[i]===undefined)who[i]=anyA.pop()}
 const goal=pick(Object.values(who));if(!peek){whoB.innerHTML=pic(goal);ask('',[`Can you find the ${goal}?`])}else{whoB.hidden=true;ask('Who is in the barn?')}
 BARN_DOORS.forEach((d,i)=>{const g=div('barnDoor'),[hx,hy,hx2,hy2]=d.h;let x0=1e4,y0=1e4,x1=0,y1=0;
  d.r.forEach(([a,b,c,e])=>{const p=div('barnOpen');p.style.cssText=`left:${a}px;top:${b}px;width:${c-a}px;height:${e-b}px;background-position:-${a}px -${b}px`;g.append(p);x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,e)});
  const hole=div('barnHole',who[i]?pic(who[i]):'');hole.style.cssText=`left:${hx}px;top:${hy}px;width:${hx2-hx}px;height:${hy2-hy}px`;g.append(hole);
  const b=document.createElement('button');b.className='barnTap';b.setAttribute('aria-label','Door');b.style.cssText=`left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px`;g.append(b);st.append(g);
  const shut=()=>{if(S===session){g.classList.remove('open');thunk()}};
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(locked||g.classList.contains('open'))return;g.classList.add('open');creak();const a=who[i],im=hole.firstChild;
   if(!a){sfx('knock',{g:.5})||tone(300,{to:220,d:.2,g:.06});if(!told){told=true;speak(['Nobody there.'])}after(shut,1000);return}
   if(!calm())im.animate([{translate:'0 100%'},{translate:'0 -8%',offset:.7},{translate:'0 0'}],{duration:420,easing:'ease-out'});after(()=>{if(S===session)animalSnd(a)},200);
   if(peek){speak([`The ${a}.`]);rfBurst(hole,'star',10,['#FFD23F','#fff']);if(--left===0){locked=true;after(()=>{if(S===session)success(hole,null,2600)},1300)}return}
   if(a===goal){rfBurst(hole,'star',18,['#FFD23F','#fff','#FF8FB8']);if(!calm())im.animate([{scale:'1'},{scale:'1.25'},{scale:'1'}],{duration:500,delay:420});success(hole,[`You found the ${a}!`],3000)}
   else{streak=0;setTimeout(uhoh,500);speak([`No, that's the ${a}!`],true);after(shut,1900)}})})}

/* ---------- Bath Time: a muddy animal in the tub or a muddy truck in the car wash.
   Water washes the mud off where it lands, soap goes on, the sponge scrubs the last dirt away, then a rinse. ---------- */
const WASH_A=['pig','dog','elephant','hippo','bear','cow','horse','sheep','monkey','lion','bunny','cat','duck','panda','tiger','zebra'],
 WASH_V={v_excavator:'excavator',v_dump:'dump truck',v_garbage:'garbage truck',v_bulldozer:'bulldozer',v_mixer:'cement mixer',v_fire:'fire truck',v_tractor:'tractor',v_bus:'school bus',v_tow:'tow truck',v_crane:'crane',v_monster:'monster truck',v_race:'race car',v_police:'police car',v_ambulance:'ambulance',v_pickup:'pickup truck',v_train:'train'};
const WASH_SAY=WASH_LINES;
const loadImg=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
function vroom(who,g=.6){if(who==='v_train')return sfx('train',{g})||tone(90,{to:140,d:.7,g:.1,type:'sawtooth'});const siren=who==='v_fire'||who==='v_police'||who==='v_ambulance',small=who==='v_race'||who==='v_police'||who==='v_pickup';
 const e=sfx('engine',{g,rate:small?1.35:who==='v_monster'?.7:.9})||tone(90,{to:140,d:.7,g:.1,type:'sawtooth'});if(siren)sfx('siren',{g:g*.6});else setTimeout(()=>sfx('horn',{g:g*.7,rate:small?1.2:.85}),700);return e}
let washLast='';
function wash(){const host=el('gameChoices'),S=session,amount=[9,13,18][level];host.className='washHost';el('gamePrompt').textContent='';
 const pool=gmode==='animals'?WASH_A:gmode==='trucks'?Object.keys(WASH_V):(rounds%2?WASH_A:Object.keys(WASH_V));let who;do{who=pick(pool)}while(who===washLast);washLast=who;const truck=who.startsWith('v_'),name=truck?WASH_V[who]:who;
 el('gameScreen').dataset.scene=truck?'car':'bath';
 /* a 941x1672 stage that covers the screen, so the tub and the car wash floor are always in the same place */
 const st=div('washStage',`<img class="washBg" src="img/${truck?'bg_carwash':'bg_bubbles'}.webp" alt="" draggable="false"><div class="washSubj ${truck?'truck':'animal'}">${pic(who)}<canvas class="wFilm" width="400" height="400"></canvas><canvas class="wMud" width="400" height="400"></canvas><canvas class="wSoap" width="400" height="400"></canvas><canvas class="wFoam" width="400" height="400"></canvas></div>${truck?'':'<img class="washTub" src="img/bg_bubbles.webp" alt="" draggable="false">'}`),
  tray=div('washTray'),tool=div('washTool'),subj=st.querySelector('.washSubj');host.append(st,tool,tray);
 let k=1,ox=0,oy=0;const fit=()=>{const w=host.clientWidth||390,h=host.clientHeight||760;k=Math.max(w/941,h/1672);ox=(w-941*k)/2;oy=(h-1672*k)/2;st.style.transform=`translate(${ox}px,${oy}px) scale(${k})`};fit();setTimeout(fit,60);
 const TOOLS=[truck?'h_hose':'h_shower','h_spray','h_sponge',truck?'h_hose':'h_shower'];TOOLS.forEach(t=>tray.insertAdjacentHTML('beforeend',`<i>${pic(t)}</i>`));
 const cv=n=>subj.querySelector(n).getContext('2d'),film=cv('.wFilm'),mud=cv('.wMud'),soap=cv('.wSoap'),foam=cv('.wFoam'),G=14,C=400/G,body=new Set();let step=-1,busy=true,done=new Set(),down=false,px=0,py=0,loopSnd=null,lastFx=0,mudIm=null,foamIm=null,tick=0;
 const stopSnd=()=>{if(loopSnd){loopSnd.stop();loopSnd=null}};
 const go=()=>{step++;done=new Set();if(step>=4){finish();return}[...tray.children].forEach((c,i)=>{c.className=i<step?'done':i===step?'on':''});tool.innerHTML=pic(TOOLS[step]);tool.className='washTool t-'+TOOLS[step];speak([WASH_SAY[step]],true);lastPrompt=[WASH_SAY[step]];busy=false};
 const finish=()=>{busy=true;stopSnd();[...tray.children].forEach(c=>c.className='done');tool.classList.remove('on');subj.classList.add('clean');twinkle(14);bell();rfBurst(subj,'star',30,['#fff','#BFE9FF','#FFD23F'],560);
  success(subj,['All clean!'],3400);setTimeout(()=>{if(S!==session||!subj.isConnected)return;truck?vroom(who,.5):animalSnd(who);if(!calm())subj.animate([{translate:'0 0'},{translate:'-30px 0',offset:.2},{translate:'1300px 0'}],{duration:1100,easing:'ease-in',fill:'forwards'})},2100)};
 /* everything the tool does at one spot (canvas coordinates) */
 const erase=(c,x,y,r)=>{c.globalCompositeOperation='destination-out';const g=c.createRadialGradient(x,y,r*.3,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalCompositeOperation='source-over'};
 const mark=(x,y,r)=>{for(const id of body){const cx=(id%G+.5)*C,cy=(Math.floor(id/G)+.5)*C;if(Math.hypot(cx-x,cy-y)<r)done.add(id)}};
 const act=()=>{if(busy||!down||S!==session)return;const r=subj.getBoundingClientRect(),x=(px-r.left)/r.width*400,y=(py-r.top)/r.height*400,on=body.has(Math.floor(y/C)*G+Math.floor(x/C)),now=Date.now();tick++;
  if(step===0||step===3){ /* water */
   const tr=tool.getBoundingClientRect(),nx=truck?tr.left+tr.width*.5+Math.cos(parseFloat(tool.style.rotate)-.42)*tr.width*.3:tr.left+tr.width*.72,ny=truck?tr.top+tr.height*.5+Math.sin(parseFloat(tool.style.rotate)-.42)*tr.width*.3:tr.top+tr.height*.3;
   if(!calm())for(let i=0;i<5;i++){const t=.16+Math.random()*.05,jx=(Math.random()-.5)*26,jy=(Math.random()-.5)*26;rfAdd({kind:'spark',x:nx,y:ny,vx:(px+jx-nx)/t,vy:(py+jy-ny)/t,g:0,drag:0,life:t,size:6,color:i%2?'#8FD6FF':'#E3F6FF'})}
   if(!calm()&&tick%2===0)for(let i=0;i<3;i++)rfAdd({kind:'spark',x:px,y:py,vx:(Math.random()-.5)*260,vy:-Math.random()*220,g:900,drag:.6,life:.45,size:4,color:'#CFEFFF'});
   if(step===0){erase(mud,x,y,58);if(!calm()&&on&&tick%3===0)rfAdd({kind:'spark',x:px,y:py,vx:(Math.random()-.5)*120,vy:60,g:900,drag:.3,life:.6,size:6,color:'#8A5A2B'})}else{erase(foam,x,y,62);erase(soap,x,y,62)}mark(x,y,52)}
  else if(step===1){ /* soap */
   if(now-lastFx>90){lastFx=now;noise(.09,{type:'highpass',f:3200,g:.06});if(on&&foamIm)for(let i=0;i<2;i++){const sz=70+Math.random()*50,fx=x+(Math.random()-.5)*50,fy=y+(Math.random()-.5)*50;soap.save();soap.translate(fx,fy);soap.rotate(Math.random()*6);soap.globalAlpha=.95;soap.drawImage(foamIm,-sz/2,-sz/2,sz,sz);soap.restore()}
    if(!calm())for(let i=0;i<3;i++)rfAdd({kind:'spark',x:px+(Math.random()-.5)*30,y:py+(Math.random()-.5)*30,vx:(Math.random()-.5)*80,vy:-40,g:-40,drag:1,life:.6,size:6+Math.random()*5,color:'#FF9CCB'})}
   if(on)mark(x,y,50)}
  else{ /* sponge */
   erase(film,x,y,60);erase(soap,x,y,64);if(on){for(let i=0;i<4;i++){const bx=x+(Math.random()-.5)*80,by=y+(Math.random()-.5)*80,br=8+Math.random()*15;foam.fillStyle='#fff';foam.strokeStyle='#BFE3F7';foam.lineWidth=2;foam.beginPath();foam.arc(bx,by,br,0,7);foam.fill();foam.stroke();foam.fillStyle='#E4F4FF';foam.beginPath();foam.arc(bx-br*.3,by-br*.3,br*.3,0,7);foam.fill()}}if(tick%5===0)tone(900+rand(700),{to:1500+rand(700),d:.06,g:.05});
   if(!calm()&&now-lastFx>80){lastFx=now;for(let i=0;i<2;i++)rfAdd({kind:'bub',x:px+(Math.random()-.5)*70,y:py+(Math.random()-.5)*50,vx:(Math.random()-.5)*160,vy:-90-Math.random()*150,g:-40,drag:1.1,life:1+Math.random()*.6,size:7+Math.random()*11,color:'#fff'})}
   mark(x,y,52)}
  if(done.size>=body.size*.88){busy=true;stopSnd();ding();for(const c of step===0?[mud]:step===3?[foam,soap]:step===2?[film,soap]:[]){const cvs=c.canvas;cvs.style.transition='opacity .4s';cvs.style.opacity=0;setTimeout(()=>{c.clearRect(0,0,400,400);cvs.style.transition='';cvs.style.opacity=''},420)}after(()=>{if(S===session)go()},650)}};
 const place=e=>{px=e.clientX;py=e.clientY;const hr=host.getBoundingClientRect(),x=px-hr.left,y=py-hr.top,t=TOOLS[step];
  if(t==='h_hose'){const bx=hr.width*.16,by=hr.height-170;tool.style.left=bx+'px';tool.style.top=by+'px';tool.style.rotate=(Math.atan2(y-by,x-bx)+.42)+'rad'}
  else if(t==='h_shower'){tool.style.left=x-70+'px';tool.style.top=y-170+'px';tool.style.rotate='.5rad'}
  else if(t==='h_spray'){tool.style.left=x-78+'px';tool.style.top=y+10+'px';tool.style.rotate='0rad'}
  else{tool.style.left=x+'px';tool.style.top=y+'px';tool.style.rotate=(Math.sin(Date.now()/90)*.25)+'rad'}};
 host.addEventListener('pointerdown',e=>{if(busy||e.target.closest('button'))return;e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}down=true;place(e);tool.classList.add('on');stopSnd();loopSnd=(step===0||step===3)?sfx('shower',{g:.45,loop:true}):step===2?sfx('scrub',{g:.5,loop:true}):null;act()});
 host.addEventListener('pointermove',e=>{if(down){place(e);act()}});
 const up=()=>{down=false;stopSnd();if(TOOLS[step]!=='h_hose')tool.classList.remove('on')};host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
 const hold=setInterval(()=>{if(S!==session||!host.isConnected||!host.classList.contains('washHost')){clearInterval(hold);stopSnd();return}act()},70);
 /* it arrives dirty: mud splats and a brown film, both cut to the shape of the body */
 Promise.all([loadImg(`img/${who}.webp`),loadImg('img/mud.webp'),loadImg('img/foam.webp')]).then(([im,m,f])=>{if(S!==session||!im)return;mudIm=m;if(f){foamIm=document.createElement('canvas');foamIm.width=foamIm.height=200;const fc=foamIm.getContext('2d');fc.drawImage(f,0,0,200,200);fc.globalCompositeOperation='multiply';fc.fillStyle='#FF8CC6';fc.fillRect(0,0,200,200);fc.globalCompositeOperation='destination-in';fc.drawImage(f,0,0,200,200)}
  const t=document.createElement('canvas');t.width=t.height=G*4;const tc=t.getContext('2d',{willReadFrequently:true});tc.drawImage(im,0,0,G*4,G*4);const d=tc.getImageData(0,0,G*4,G*4).data;
  for(let cy=0;cy<G;cy++)for(let cx=0;cx<G;cx++){let a=0;for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++)a+=d[((cy*4+yy)*G*4+cx*4+xx)*4+3]>80;if(a>=9)body.add(cy*G+cx)}
  const cells=shuffle([...body]);
  /* keep the mud off the white sticker border: shrink the body shape inwards and cut every layer to that */
  const inner=document.createElement('canvas');inner.width=inner.height=400;const ic=inner.getContext('2d');ic.drawImage(im,0,0,400,400);ic.globalCompositeOperation='destination-in';for(let a=0;a<8;a++)ic.drawImage(im,Math.cos(a*Math.PI/4)*15,Math.sin(a*Math.PI/4)*15,400,400);
  if(m)for(let i=0;i<amount;i++){const id=cells[i%cells.length],sz=80+Math.random()*60,x=(id%G+.5)*C,y=(Math.floor(id/G)+.5)*C,r=Math.random()*6;
   for(const [c,al,k] of [[mud,1,1],[film,.3,.92]]){c.save();c.translate(x,y);c.rotate(r);c.globalAlpha=al;c.drawImage(m,-sz*k/2,-sz*k/2,sz*k,sz*k);c.restore()}}
  for(const c of [mud,film]){c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(inner,0,0);c.globalCompositeOperation='source-over'}
  if(!calm())subj.animate([{translate:'-1300px 0'},{translate:'24px 0',offset:.85},{translate:'0 0'}],{duration:1200,easing:'ease-out'});truck?vroom(who):setTimeout(()=>animalSnd(who),500);
  speak([`Uh oh! The ${name} is all muddy!`],true);after(()=>{if(S===session)go()},2300)})}

/* ---------- Birthday Cake: free decorating. Pick a frosting, pour sprinkles, pipe cream, put toppings and candles
   exactly where she touches, light the candles, blow them out. ---------- */
const CAKE_ITEMS=['candle','sprinkles','cream','cherry','strawberry','blueberries','orange','cookie','lollipop','flower','star','heart'],CAKE_FROST=['#FFFFFF','#FFB3D1','#8B5A3C','#9AD4FF','#FFE27A','#C9A6FF'];
function cake(){const host=el('gameChoices'),S=session;host.className='cakeHost';el('gamePrompt').textContent='';
 const st=div('cakeStage',`<img class="washBg" src="img/bg_kitchen.webp" alt="" draggable="false"><div class="cakeBody" style="display:none"><canvas class="cakePlate" width="680" height="680"></canvas><canvas class="cakeDeco cakeFrostCv" width="680" height="680"></canvas><canvas class="cakeDeco" width="500" height="500"></canvas></div>`),
  ui=div('cakeUI',`<div class="cakeSw"></div><div class="cakeTray"></div>`),hand=div('cakeHand'),mk=(cls,label,p)=>{const b=document.createElement('button');b.className=cls;b.setAttribute('aria-label',label);b.innerHTML=pic(p);return b},
  light=mk('cakeLight','Light the candles','match'),eatBtn=mk('cakeLight cakeEat','Eat the cake','cake');light.hidden=true;eatBtn.hidden=true;ui.hidden=true;
 const friend=pick(['dog','cat','bunny','bear','monkey','pig','elephant','hippo']),feedBtn=mk('cakeLight cakeFeed','Feed a friend','cake');feedBtn.innerHTML=em(friend);feedBtn.hidden=true;let feedAnimal=null,friendEl=null;
 host.append(st,ui,light,eatBtn,feedBtn,hand);const body=st.querySelector('.cakeBody'),decoCv=body.querySelector('.cakeDeco'),deco=decoCv.getContext('2d'),fcv=body.querySelector('.cakeFrostCv'),F=fcv.getContext('2d'),tray=ui.querySelector('.cakeTray'),sw=ui.querySelector('.cakeSw');
 let k=1;const fit=()=>{const w=host.clientWidth||390,h=host.clientHeight||760;k=Math.max(w/941,h/1672);st.style.transform=`translate(${(w-941*k)/2}px,${(h-1672*k)/2}px) scale(${k})`};fit();setTimeout(fit,60);
 let sel='candle',phase='bake',base=null,candles=[],lit=0,down=false,carry=null,lastX=0,lastY=0,lastT=0,alpha=null,creamIm=null,cakeIm=null,maskIm=null,frostCol=null,E=null,ecv=null,cells=null,total=0,lastBite=0;
 Promise.all([loadImg('img/t_plaincake.webp'),loadImg('img/t_cream.webp'),loadImg('img/t_cakemask.webp')]).then(([im,cr,mk2])=>{if(S!==session||!im)return;cakeIm=im;creamIm=cr;maskIm=mk2;const t=document.createElement('canvas');t.width=t.height=100;const c=t.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,100,100);alpha=c.getImageData(0,0,100,100).data});
 /* is this screen point on the cake (not the plate)? -> position inside the cake box, 0..1 */
 const at=(cx,cy)=>{const r=body.getBoundingClientRect(),u=(cx-r.left)/r.width,v=(cy-r.top)/r.height;if(u<0||u>=1||v<0||v>=1||!alpha)return null;return alpha[(Math.floor(v*100)*100+Math.floor(u*100))*4+3]>90&&v<.79?{u,v}:null};
 /* the flat top of the cake is an ellipse: things stand up on it, and lie flat against the side below it */
 const TOP=[.5,.455,.4,.125],onTop=p=>((p.u-TOP[0])/TOP[2])**2+((p.v-TOP[1])/TOP[3])**2<=1,
  toTop=p=>{const dx=(p.u-TOP[0])/TOP[2],dy=(p.v-TOP[1])/TOP[3],d=Math.hypot(dx,dy);return d<=.8?p:{u:TOP[0]+dx/d*.8*TOP[2],v:TOP[1]+dy/d*.8*TOP[3]}};
 /* the frosted cake is painted on a canvas: FT is the whole frosted cake in the chosen colour, MC is where she has spread it so far */
 const mkCv=()=>{const c=document.createElement('canvas');c.width=c.height=680;return c},FT=mkCv(),ft=FT.getContext('2d'),MC=mkCv(),mc=MC.getContext('2d');let fCells=null,fTotal=0,fx=0,fy=0,lastF=0;
 const buildFT=()=>{if(!cakeIm)return;ft.globalCompositeOperation='source-over';ft.clearRect(0,0,680,680);ft.drawImage(cakeIm,0,0,680,680);
  if(frostCol&&maskIm){const t=mkCv(),tc=t.getContext('2d');tc.fillStyle=frostCol;tc.fillRect(0,0,680,680);tc.globalCompositeOperation='destination-in';tc.drawImage(maskIm,0,0,680,680);ft.globalCompositeOperation='multiply';ft.drawImage(t,0,0);ft.globalCompositeOperation='destination-in';ft.drawImage(cakeIm,0,0,680,680);ft.globalCompositeOperation='source-over'}},
  paintF=()=>{F.globalCompositeOperation='source-over';F.clearRect(0,0,680,680);F.drawImage(FT,0,0);if(phase==='frost'){F.globalCompositeOperation='destination-in';F.drawImage(MC,0,0);F.globalCompositeOperation='source-over'}};
 const rub=(e,start)=>{const r=body.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*680,y=(e.clientY-r.top)/r.height*680;showHand(e.clientX,e.clientY,true);if(start){fx=x;fy=y}
  mc.globalCompositeOperation='source-over';mc.strokeStyle='#000';mc.lineWidth=110;mc.lineCap='round';mc.beginPath();mc.moveTo(fx,fy);mc.lineTo(x+.01,y);mc.stroke();mc.globalCompositeOperation='destination-in';mc.drawImage(cakeIm,0,0,680,680);fx=x;fy=y;paintF();
  let hit=false;for(const id of [...fCells])if(Math.hypot((id%17)*40+20-x,Math.floor(id/17)*40+20-y)<62){fCells.delete(id);hit=true}
  const now=Date.now();if(hit&&now-lastF>110){lastF=now;noise(.1,{f:420+rand(200),fto:260,g:.07});if(!calm())rfAdd({kind:'spark',x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*120,vy:-60-Math.random()*80,g:500,drag:.6,life:.5,size:7,color:frostCol||'#fff'})}
  if(fCells.size<=fTotal*.07){phase='deco';down=false;hand.classList.remove('on');base?.remove();paintF();tray.hidden=false;sw.classList.remove('big');eatBtn.hidden=false;feedBtn.hidden=false;hand.innerHTML=pic('t_'+sel);ding();twinkle(8);if(!calm())rfBurst(body,'star',22,[frostCol||'#fff','#fff','#FFD23F']);after(()=>{if(S===session)say("Let's decorate the cake!")},500)}};
 CAKE_FROST.forEach((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Frosting');b.classList.toggle('selected',i===0);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(phase!=='deco'&&phase!=='frost')return;[...sw.children].forEach(x=>x.classList.toggle('selected',x===b));frostCol=i>0?c:null;buildFT();paintF();noise(.25,{f:500,fto:1400,g:.08,a:.1});wobble(body,.04)});sw.append(b)});
 CAKE_ITEMS.forEach(key=>{const b=document.createElement('button');b.dataset.k=key;b.innerHTML=pic(key==='sprinkles'?'shaker':key==='cream'?'creamcan':'t_'+key);b.setAttribute('aria-label',key);b.classList.toggle('selected',key===sel);tray.append(b)});
 const HANDPIC={sprinkles:'shaker',cream:'creamcan'},pickTool=key=>{sel=key;[...tray.children].forEach(x=>x.classList.toggle('selected',x.dataset.k===key));hand.innerHTML=pic(HANDPIC[key]||'t_'+key);sound('tap')};hand.innerHTML=pic('t_'+sel);
 const showHand=(x,y,on)=>{const r=host.getBoundingClientRect();hand.style.left=x-r.left+'px';hand.style.top=y-r.top+'px';hand.classList.toggle('on',on);hand.classList.toggle('pour',sel==='sprinkles'||sel==='cream')};
 const place=p=>{const isC=sel==='candle';if(isC&&candles.length>=10){uhoh();return}const top=isC||onTop(p);if(top)p=toTop(p);
  const d=document.createElement(isC?'button':'div'),sc=top?.84+(p.v-.34)/.23*.3:1;d.className=isC?'cakeCandle':'cakeTop '+(top?'top':'side');d.innerHTML=isC?pic('t_candle')+'<i class="flame"></i>':pic('t_'+sel);
  d.style.cssText=`left:${p.u*100}%;top:${p.v*100}%;z-index:${Math.round(p.v*100)+(top?30:5)};--s:${sc.toFixed(2)}`;if(!top)d.style.rotate=((Math.random()-.5)*24)+'deg';body.append(d);
  if(!calm())d.animate([{translate:`-50% ${top?-190:-130}%`},{offset:.8,translate:`-50% ${top?-86:-46}%`},{}],{duration:260,easing:'ease-in'});thunk();tone(520,{d:.08,g:.08,type:'triangle',t:.2});
  if(isC){candles.push(d);hud(candles.length);sayNum([`${candles.length}.`]);light.hidden=false;d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();blow(d)})}};
 const pour=(x,y)=>{const now=Date.now(),p=at(x,y);
  if(sel==='sprinkles'){if(now-lastT<45)return;lastT=now;tone(2600+rand(1400),{d:.03,g:.02,type:'square'});
   for(let i=0;i<4;i++){const jx=(Math.random()-.5)*46,jy=(Math.random()-.5)*30,q=at(x+jx,y+jy),col=RCOL[rand(8)],t=.24+Math.random()*.08;
    if(!calm())rfAdd({kind:'conf',x:x+jx*.5,y:y-90,vx:jx*.5/t,vy:(90+jy)/t,g:q?0:1400,drag:0,life:q?t:1,size:7,color:col});
    if(q)setTimeout(()=>{if(S!==session||phase==='eat')return;deco.save();deco.translate(q.u*500,q.v*500);if(onTop(q))deco.scale(1,.55);deco.rotate(Math.random()*3.2);deco.fillStyle=col;deco.strokeStyle='#0003';deco.lineWidth=1;deco.beginPath();deco.roundRect(-7,-2.6,14,5.2,2.6);deco.fill();deco.stroke();deco.restore()},calm()?0:t*1000)}}
  else if(sel==='cream'){if(!p||!creamIm||Math.hypot(x-lastX,y-lastY)<18)return;lastX=x;lastY=y;noise(.12,{f:700,fto:300,g:.09});const sz=(onTop(p)?50+(p.v-.34)*60:46)+Math.random()*8;deco.save();deco.translate(p.u*500,p.v*500);deco.rotate((Math.random()-.5)*.3);deco.fillStyle='#6b3d1438';deco.beginPath();deco.ellipse(0,0,sz*.42,sz*.13,0,0,7);deco.fill();deco.drawImage(creamIm,-sz/2,-sz*.93,sz,sz);deco.restore()}};
 /* eating: everything on the cake is flattened into one picture, and every tap takes a bite out of it */
 const startEat=(feed)=>{if(phase==='eat'||phase==='lit'||phase==='over'||!cakeIm)return;phase='eat';feedAnimal=feed||null;ui.hidden=true;light.hidden=true;eatBtn.hidden=true;feedBtn.hidden=true;hand.classList.remove('on');down=false;
  ecv=document.createElement('canvas');ecv.className='cakeDeco cakeEatCv';ecv.width=ecv.height=680;E=ecv.getContext('2d',{willReadFrequently:true});E.drawImage(fcv,0,0);
  E.drawImage(decoCv,0,0,680,680);const br=body.getBoundingClientRect(),f=680/br.width;
  [...body.querySelectorAll('.cakeTop,.cakeCandle')].sort((a,b)=>a.style.zIndex-b.style.zIndex).forEach(d=>{d.getAnimations().forEach(a=>a.finish());const im=d.querySelector('img'),r=im.getBoundingClientRect();try{E.drawImage(im,(r.left-br.left)*f,(r.top-br.top)*f,r.width*f,r.height*f)}catch{}d.remove()});candles=[];
  /* the empty plate that is left behind */
  const P=body.querySelector('.cakePlate').getContext('2d');P.fillStyle='#F0B90A';P.strokeStyle='#B56F27';P.lineWidth=5;P.beginPath();P.ellipse(340,590,330,72,0,0,7);P.fill();P.stroke();P.fillStyle='#FFD437';P.beginPath();P.ellipse(340,582,308,60,0,0,7);P.fill();P.fillStyle='#F7C81C';P.beginPath();P.ellipse(340,584,205,36,0,0,7);P.fill();
  const d=E.getImageData(0,0,680,680).data;cells=new Set();for(let y=0;y<17;y++)for(let x=0;x<17;x++){const cx=x*40+20,cy=y*40+20;if(cy<680*.8&&d[(cy*680+cx)*4+3]>128)cells.add(y*17+x)}total=cells.size;
  /* the art's own plate goes, the drawn one shows instead, so bites never take the plate */
  body.append(ecv);fcv.style.display='none';decoCv.style.display='none';hud(0);if(feedAnimal){friendEl=div('cakeFriend',em(feedAnimal));host.append(friendEl);if(!calm())friendEl.animate([{transform:'translateX(120px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'});animalSnd(feedAnimal,.5);speak([`Feed the ${feedAnimal}! Tap the cake.`],true);lastPrompt=[`Feed the ${feedAnimal}!`]}else{speak(['Yummy! Tap the cake to eat it!'],true);lastPrompt=['Tap the cake to eat it!']}};
 const bite=(cx,cy)=>{if(phase!=='eat'||!E)return;const now=Date.now();if(now-lastBite<200)return;const r=body.getBoundingClientRect();let x=(cx-r.left)/r.width*680,y=(cy-r.top)/r.height*680,best=null,bd=1e9;
  for(const id of cells){const dd=Math.hypot((id%17)*40+20-x,Math.floor(id/17)*40+20-y);if(dd<bd){bd=dd;best=id}}if(best===null||bd>170)return;if(bd>60){x=(best%17)*40+20;y=Math.floor(best/17)*40+20}lastBite=now;
  const R=84;E.globalCompositeOperation='destination-out';E.beginPath();E.arc(x,y,R,0,7);E.fill();E.globalCompositeOperation='source-atop';E.strokeStyle='#E2B873';E.lineWidth=7;E.beginPath();E.arc(x,y,R+4,0,7);E.stroke();E.globalCompositeOperation='source-over';
  for(const id of [...cells])if(Math.hypot((id%17)*40+20-x,Math.floor(id/17)*40+20-y)<R+12)cells.delete(id);
  chew();wobble(body,.03);if(feedAnimal&&friendEl)wobble(friendEl,.1);if(!calm()){const sx=r.left+x/680*r.width,sy=r.top+y/680*r.height;let tx=0,ty=0,aim=false;if(feedAnimal&&friendEl){const fr=friendEl.getBoundingClientRect();tx=fr.left+fr.width/2;ty=fr.top+fr.height/2;aim=true}for(let i=0;i<9;i++){const vx=aim?(tx-sx)*1.7+(Math.random()-.5)*120:(Math.random()-.5)*340,vy=aim?(ty-sy)*1.7-Math.random()*80:-120-Math.random()*220;rfAdd({kind:'conf',x:sx,y:sy,vx,vy,g:aim?260:1300,drag:.4,life:.8,size:5+Math.random()*4,color:['#F6DDB0','#FFF4DC','#E9C27C',frostCol||'#fff'][i%4]})}}
  if(cells.size<=total*.1){phase='over';ecv.style.transition='opacity .35s';ecv.style.opacity=0;const P=body.querySelector('.cakePlate').getContext('2d');for(let i=0;i<16;i++){const a=Math.random()*6.283,q=Math.sqrt(Math.random());P.fillStyle=['#F6DDB0','#E9C27C','#fff'][i%3];P.beginPath();P.ellipse(340+Math.cos(a)*q*230,582+Math.sin(a)*q*38,3+Math.random()*5,2+Math.random()*3,Math.random()*3,0,7);P.fill()}
   after(()=>{if(S!==session)return;if(feedAnimal&&friendEl){animalSnd(feedAnimal);if(!calm()){friendEl.animate([{transform:'translateY(0)'},{transform:'translateY(-28px)'},{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:800,easing:'ease-out'});fxConfetti(90)}success(friendEl,['Yum yum!','Thank you!'],3600)}else{sfx('giggle',{g:.6});if(!calm())fxConfetti(90);success(body,['All gone!','Yummy!'],3600)}},450)}};
 host.addEventListener('pointerdown',e=>{if(S!==session||e.target.closest('.cakeLight,.cakeSw'))return;
  if(phase==='blown'&&at(e.clientX,e.clientY))startEat();
  if(phase==='eat'){e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}down=true;bite(e.clientX,e.clientY);return}
  if(phase==='mix'){e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}down=true;mx=e.clientX;my=e.clientY;showHand(mx,my,true);return}
  if(phase==='frost'&&fCells){e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}down=true;rub(e,true);return}
  if(phase==='lit'){let best=null,bd=1e9;for(const c of candles){if(!c.classList.contains('lit'))continue;const r=c.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bd){bd=d;best=c}}if(best)blow(best);return}
  if(phase!=='deco')return;const tb=e.target.closest('[data-k]');e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}
  if(tb)pickTool(tb.dataset.k);down=true;lastX=lastY=-999;const pouring=sel==='sprinkles'||sel==='cream';carry=!pouring;showHand(e.clientX,e.clientY,true);if(pouring&&!tb)pour(e.clientX,e.clientY)});
 host.addEventListener('pointermove',e=>{if(!down)return;if(phase==='eat'){bite(e.clientX,e.clientY);return}if(phase==='mix'){stir(e);return}if(phase==='frost'){rub(e);return}if(phase!=='deco')return;showHand(e.clientX,e.clientY,true);if(!carry)pour(e.clientX,e.clientY)});
 host.addEventListener('pointerup',e=>{if(!down)return;down=false;hand.classList.remove('on');if(phase==='deco'&&carry&&!e.target.closest?.('.cakeTray')){const p=at(e.clientX,e.clientY);if(p)place(p);else if(!document.elementFromPoint(e.clientX,e.clientY)?.closest('.cakeTray'))tone(300,{to:180,d:.15,g:.05})}carry=null});
 host.addEventListener('pointercancel',()=>{down=false;carry=null;hand.classList.remove('on')});
 const blow=c=>{if(phase!=='lit'||!c.classList.contains('lit'))return;c.classList.remove('lit');c.style.pointerEvents='none';noise(.25,{type:'bandpass',f:700,fto:2200,g:.12,a:.08});const r=c.getBoundingClientRect();if(!calm())for(let i=0;i<5;i++)rfAdd({kind:'spark',x:r.left+r.width/2,y:r.top+8,vx:(Math.random()-.5)*50,vy:-80-Math.random()*60,g:-40,drag:1.2,life:.9,size:6,color:'#D8D8DE'});
  if(--lit===0){phase='blown';after(()=>{if(S!==session)return;if(!calm()){fxConfetti(140);pops(8)}sfx('clap',{g:.6})||cheer();stars();eatBtn.hidden=false;feedBtn.hidden=false;eatBtn.classList.add('go');speak(['Hooray!','Now eat the cake!'],true);lastPrompt=['Now eat the cake!']},350)}};
 light.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(phase!=='deco'||!candles.length)return;phase='lit';lit=candles.length;light.hidden=true;eatBtn.hidden=true;ui.hidden=true;candles.forEach((c,i)=>setTimeout(()=>{if(S===session){c.classList.add('lit');tone(900+i*60,{d:.12,g:.07})}},i*140));
  setTimeout(()=>{if(S!==session)return;[0,0,2,0,5,4].forEach((n,i)=>setTimeout(()=>note(n,392),i*230));speak(['Happy birthday!','Blow out the candles.'],true);lastPrompt=['Blow out the candles.']},candles.length*140+200)});
 eatBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(phase==='deco'||phase==='blown')startEat()});
 feedBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(phase==='deco'||phase==='blown')startEat(friend)});
 /* baking comes first: everything in the bowl, mix, pour into the pan, bake, take it out, then frost it at the party */
 new Image().src='img/bg_party.webp';const bake=div('bakeLayer');st.append(bake);const bgIm=st.querySelector('.washBg'),say=t=>{speak([t],true);lastPrompt=[t]},ok=()=>S===session&&host.isConnected,wait=ms=>new Promise(r=>setTimeout(r,ms)),
  B=(key,x,y,w)=>{const d=div('bkIt',pic(key));d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${w}px`;bake.append(d);return d},
  mv=(d,x,y,o={})=>d.animate([{translate:`${x}px ${y}px`,rotate:o.rot||'0deg',scale:o.scale||'1'}],{duration:o.ms||480,easing:'ease-in-out',fill:'forwards'}).finished,
  tapOn=(d,fn)=>d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()}),
  steam=d=>{if(calm())return;const r=d.getBoundingClientRect();for(let i=0;i<10;i++)rfAdd({kind:'spark',x:r.left+r.width*(.25+Math.random()*.5),y:r.top+r.height*.3,vx:(Math.random()-.5)*40,vy:-70-Math.random()*70,g:-30,drag:1,life:1+Math.random()*.5,size:9+Math.random()*8,color:'#ffffffaa'})};
 const bowl=B('bk_bowl',290,1050,360),fill=div('bkFill'),batter=div('bkBatter',pic('bk_batter'));bowl.append(fill,batter);let added=0,mixD=0,mx=0,my=0,lastS=0,pan=null,mitt=null;
 [['bk_flour','Flour','#fff'],['bk_sugar','Sugar','#fff'],['bk_egg','Egg','#FFC93C'],['bk_milk','Milk','#fff'],['bk_butter','Butter','#FFE27A']].forEach(([key,name,col],i)=>{const d=B(key,84+i*150,1430,176);d.classList.add('tap');d.style.animationDelay=i*.14+'s';
  tapOn(d,async()=>{if(phase!=='bake'||d.dataset.used)return;d.dataset.used=1;d.classList.remove('tap');d.style.zIndex=5;sound('tap');speak([name+'!'],true);
   await mv(d,470-88-(84+i*150),910-1430,{rot:key==='bk_egg'?'0deg':'-115deg',ms:420});if(!ok())return;if(key==='bk_egg'){thunk();noise(.06,{type:'highpass',f:2500,g:.1})}else sfx('pour',{g:.45})||noise(.3,{f:900,fto:400,g:.06});
   if(!calm()){const a=d.getBoundingClientRect(),b=bowl.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height*.6;for(let j=0;j<18;j++){const t=.25+Math.random()*.3;rfAdd({kind:'spark',x:x+(Math.random()-.5)*30,y,vx:(b.left+b.width/2-x)/t+(Math.random()-.5)*50,vy:(b.top+b.height*.4-y)/t,g:0,drag:0,life:t,size:5+Math.random()*5,color:col})}}
   await wait(430);if(!ok())return;d.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});setTimeout(()=>d.remove(),220);wobble(bowl,.05);thunk();fill.style.setProperty('--f',(.45+ ++added*.11).toFixed(2));
   if(added===5){phase='mix';hand.innerHTML=pic('whisk');bowl.classList.add('tap');say('Now mix it all up!')}})});
 const stir=e=>{showHand(e.clientX,e.clientY,true);const r=bowl.getBoundingClientRect(),d=Math.hypot(e.clientX-mx,e.clientY-my);mx=e.clientX;my=e.clientY;if(mx<r.left-30||mx>r.right+30||my<r.top-70||my>r.bottom+30)return;
  mixD+=d/k;const p=Math.min(1,mixD/3200),now=Date.now();batter.style.opacity=p;bowl.style.rotate=(Math.sin(mixD/70)*4)+'deg';if(now-lastS>130){lastS=now;noise(.09,{f:500+rand(300),fto:900,g:.06});tone(300+rand(120),{d:.05,g:.03,type:'triangle'})}
  if(p>=1){phase='pour';down=false;hand.classList.remove('on');bowl.style.rotate='';bowl.classList.remove('tap');fill.remove();ding();if(!calm())rfBurst(bowl,'star',14,['#fff','#FFE27A']);toPour()}};
 const panTap=async()=>{
  if(phase==='oven'){phase='baking';pan.classList.remove('tap');whoosh();await mv(pan,-690,-585,{scale:'.74',ms:600});if(!ok())return;const glow=div('bkGlow');bake.append(glow);
   for(let i=0;i<5;i++){await wait(520);if(!ok())return;tone(1500,{d:.04,g:.06,type:'square'});tone(1100,{d:.04,g:.05,type:'square',t:.26})}
   glow.remove();bell();pan.innerHTML=pic('pan_baked');steam(pan);phase='out';pan.classList.add('tap');mitt=B('mitt',640,600,170);mitt.classList.add('tap');tapOn(mitt,panTap);say('Ding! Take it out.')}
  else if(phase==='out'){phase='served';pan.classList.remove('tap');mitt.classList.remove('tap');whoosh();mv(mitt,-40,560,{ms:600});await mv(pan,-690,-40,{scale:'1.12',ms:600});if(!ok())return;steam(pan);thunk();await wait(650);if(!ok())return;
   const cover=div('bkFade');st.append(cover);twinkle(8);await cover.animate([{opacity:0},{opacity:1}],{duration:320,fill:'forwards'}).finished;if(!ok())return;
   bake.remove();bgIm.src='img/bg_party.webp';body.style.display='';base=document.createElement('img');base.className='pix cakeBase';base.src='img/t_basecake.webp';base.draggable=false;body.prepend(base);
   await wait(160);cover.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'}).onfinish=()=>cover.remove();phase='frost';ui.hidden=false;tray.hidden=true;sw.classList.add('big');hand.innerHTML=pic('piping');buildFT();mc.clearRect(0,0,680,680);paintF();fCells=new Set();for(let y=0;y<17;y++)for(let x=0;x<17;x++){const u=(x*40+20)/680,v=(y*40+20)/680;if(v<.82&&alpha&&alpha[(Math.floor(v*100)*100+Math.floor(u*100))*4+3]>128)fCells.add(y*17+x)}fTotal=fCells.size;say('Spread the frosting all over the cake!')}};
 const toPour=async()=>{pan=B('pan',1000,1150,320);tapOn(pan,panTap);mv(bowl,-170,0);await mv(pan,-420,0);if(!ok())return;say('Pour it in the pan.');bowl.classList.add('tap');
  /* the bowl tips over the pan, pivoting on its lip, and the batter runs out in a thick ribbon that fills the pan */
  const go=async()=>{if(phase!=='pour')return;phase='pouring';bowl.classList.remove('tap');whoosh();bowl.getAnimations().forEach(a=>a.cancel());bowl.style.translate='-170px 0px';
   const cv=document.createElement('canvas');cv.className='bkPourCv';cv.width=360;cv.height=380;bake.append(cv);const g=cv.getContext('2d'),fillIm=div('bkPanFill',pic('pan_batter'));pan.append(fillIm);
   const LX=735,LY=1035,LAND=1268,D=1700,T0=performance.now(),rad=d=>d*Math.PI/180,lip=th=>[151*Math.cos(th)+36*Math.sin(th),151*Math.sin(th)-36*Math.cos(th)];let snd=sfx('pour',{g:.5,loop:true}),lastG=0;
   await new Promise(done=>{const step=now=>{if(!ok()){done();return}const t=now-T0,a=Math.min(1,t/450),e=a<.5?2*a*a:1-2*(1-a)*(1-a),p=Math.max(0,Math.min(1,(t-450)/D)),th=rad(e*52+p*50),[lx,ly]=lip(th),tx=-170+(LX-470-lx+170)*e,ty=(LY-1230-ly)*e;
     bowl.style.translate=`${tx}px ${ty}px`;bowl.style.rotate=th+'rad';g.clearRect(0,0,360,380);
     if(t>450){const tt=(t-450)/1000,ox=LX-560,oy=LY-960,flow=Math.min(1,tt/.18)*Math.min(1,Math.max(0,(D/1000-tt)/.25)),head=Math.min(LAND-960,oy+1500*tt*tt),tail=tt>D/1000?oy+1500*(tt-D/1000)**2:oy,wT=44*Math.max(.25,flow),wB=20*Math.max(.3,flow);
      if(tail<head){const N=18,Lp=[],Rp=[];for(let k=0;k<=N;k++){const q=k/N,y=tail+(head-tail)*q,fr=(y-oy)/(LAND-960-oy),w=(wT+(wB-wT)*Math.min(1,fr*1.6))/2,x=ox+Math.sin(y*.035-tt*10)*4*fr+Math.sin(tt*5)*2;Lp.push([x-w,y]);Rp.push([x+w,y])}
       const gr=g.createLinearGradient(ox-24,0,ox+24,0);gr.addColorStop(0,'#E4C063');gr.addColorStop(.35,'#FBE9A9');gr.addColorStop(.6,'#F5DA8A');gr.addColorStop(1,'#DDB556');g.fillStyle=gr;g.strokeStyle='#C99A3A';g.lineWidth=2.5;g.lineJoin='round';
       g.beginPath();g.moveTo(...Lp[0]);Lp.forEach(q=>g.lineTo(...q));g.quadraticCurveTo(ox,head+16,...Rp[N]);Rp.reverse().forEach(q=>g.lineTo(...q));g.quadraticCurveTo(ox,tail-(tt>D/1000?14:0),...Lp[0]);g.closePath();g.fill();g.stroke();
       g.strokeStyle='#fff8';g.lineWidth=4;g.lineCap='round';g.beginPath();Lp.forEach((q,k)=>k?g.lineTo(q[0]+7,q[1]):g.moveTo(q[0]+7,q[1]));g.stroke();
       if(head>=LAND-962){g.fillStyle='#F5DA8A';g.strokeStyle='#C99A3A';g.lineWidth=2.5;g.beginPath();g.ellipse(ox,LAND-958,28+18*Math.sin(tt*9)**2,9,0,0,7);g.fill();g.stroke()}}
      const fl=Math.max(0,Math.min(1,(tt-.3)/(D/1000-.2)));fillIm.style.clipPath=`circle(${(fl*78).toFixed(1)}% at 50% 42%)`;batter.style.opacity=1-fl;if(now-lastG>260&&flow>.5){lastG=now;tone(170+rand(60),{to:110,d:.12,g:.07,type:'sine'})}
      if(tt>D/1000+.45){done();return}}
     requestAnimationFrame(step)};requestAnimationFrame(step)});
   snd?.stop?.();if(!ok())return;cv.remove();pan.innerHTML=pic('pan_batter');thunk();wobble(pan,.06);
   mv(bowl,-900,-250,{ms:500}).then(()=>bowl.remove());await mv(pan,-690,0);if(!ok())return;phase='oven';pan.classList.add('tap');say('Put it in the oven.')};
  tapOn(bowl,go);pan.addEventListener('pointerdown',()=>go())};
 say("Let's bake a cake! Put everything in the bowl.")}

/* ---------- Just for fun: four tap toys with no right or wrong ---------- */
const NET_SVG='<svg viewBox="0 0 120 200" aria-hidden="true"><path d="M60 96V196" stroke="#B9773A" stroke-width="10" stroke-linecap="round"/><path d="M60 96V196" stroke="#E0A060" stroke-width="4" stroke-linecap="round"/><path d="M12 50Q18 110 60 118Q102 110 108 50Z" fill="#ffffff66" stroke="#fff" stroke-width="2.5"/><path d="M26 56Q32 98 60 106M44 56Q46 96 60 110M76 56Q74 96 60 110M94 56Q88 98 60 106M16 70H104M22 88H98" fill="none" stroke="#ffffffcc" stroke-width="1.6"/><ellipse cx="60" cy="50" rx="50" ry="18" fill="#ffffff22" stroke="#3F7FE8" stroke-width="8"/></svg>',
 JAR_SVG='<svg viewBox="0 0 100 130" aria-hidden="true"><rect x="22" y="4" width="56" height="16" rx="5" fill="#E8453C" stroke="#8C1F19" stroke-width="3"/><path d="M26 20h48v10q14 6 14 22v58q0 14-14 14H26q-14 0-14-14V52q0-16 14-22Z" fill="#DDF4FF99" stroke="#fff" stroke-width="4"/><path d="M24 50v54" stroke="#ffffffcc" stroke-width="5" stroke-linecap="round"/></svg>';
function toy(){const host=el('gameChoices'),S=session,kind=game;host.className='toyHost toy-'+kind;el('gamePrompt').textContent='';lastPrompt=[];let n=0;hud(0);
 const W=()=>host.clientWidth||360,H=()=>host.clientHeight||600,alive=()=>S===session&&host.isConnected&&host.classList.contains('toy-'+kind);
 if(kind==='boom'){ /* touch where it should burst: the rocket flies straight there from the launcher. Ten kinds of burst, and a grand finale. */
  const gs=()=>el('gameScreen').getBoundingClientRect(),aim=div('fwAim'),fin=document.createElement('button');fin.className='fwFinale';fin.setAttribute('aria-label','Grand finale');fin.innerHTML=pic('fireworks');host.append(aim,fin);let type=0,busy=false;
  const launch=(tx,ty,fw)=>{const r=gs(),x0=r.left+r.width/2,y0=r.bottom-20,d=Math.hypot(tx-x0,ty-y0)||1,v=Math.max(650,d/.55);whoosh();rfAdd({kind:'rocket',x:x0,y:y0,vx:(tx-x0)/d*v,vy:(ty-y0)/d*v,g:0,drag:0,life:3,ty,fw,color:RCOL[rand(8)]})};
  const show=e=>{const r=host.getBoundingClientRect(),g=gs(),x0=g.left+g.width/2-r.left,y0=g.bottom-20-r.top,x=e.clientX-r.left,y=e.clientY-r.top,d=Math.hypot(x-x0,y-y0);aim.style.cssText=`left:${x0}px;top:${y0}px;width:${d}px;rotate:${Math.atan2(y-y0,x-x0)}rad;opacity:1`};
  host.addEventListener('pointerdown',e=>{if(!alive()||e.target.closest('.fwFinale'))return;e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}show(e)});
  host.addEventListener('pointermove',e=>{if(aim.style.opacity==='1')show(e)});
  host.addEventListener('pointerup',e=>{if(aim.style.opacity!=='1')return;aim.style.opacity=0;const g=gs();launch(e.clientX,Math.min(e.clientY,g.bottom-120),type++%10);hud(++n);if(n%15===0)finale()});
  host.addEventListener('pointercancel',()=>{aim.style.opacity=0});
  function finale(){if(busy||!alive())return;busy=true;fin.classList.add('go');const g=gs();for(let i=0;i<26;i++)setTimeout(()=>{if(alive())launch(g.left+g.width*(.1+Math.random()*.8),g.top+g.height*(.12+Math.random()*.4),i%10)},i*230+(i>18?-(i-18)*120:0));
   setTimeout(()=>{if(!alive())return;for(let k=0;k<6;k++)launch(g.left+g.width*(.1+k*.16),g.top+g.height*.25,9);tada(.4);cheer(.6);sfx('clap',{g:.5,t:.5})},26*230-700);setTimeout(()=>{busy=false;fin.classList.remove('go');if(alive())stars()},26*230+1800)}
  fin.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();finale()});return}
 /* bug garden: swing the net over a bug to catch it; it goes in the jar. Ten in the jar and they all fly free. */
 const net=div('bugNet',pic('net')),jar=div('bugJar',pic('jar')+'<b>0</b><span></span>');host.append(jar,net);const bugs=new Set(),inJar=[];
 const BUG_SND={butterfly:()=>twinkle(6),bee:()=>sfx('bee',{g:.6})||tone(190,{to:230,d:.4,g:.09,type:'sawtooth'}),ladybug:()=>boing(),bird:()=>tweet(),caterpillar:()=>squeak(),snail:()=>tone(300,{to:160,d:.35,g:.09,type:'triangle'}),frog:()=>animalSnd('frog')};
 const spawn=()=>{if(!alive())return false;if(bugs.size>=7)return true;const k=pick(['butterfly','butterfly','bee','ladybug','bird','caterpillar','snail','frog']),slow=k==='snail'||k==='caterpillar'||k==='frog',sz=slow?66:74,b=div('toyBit bug',pic(k));
  const o={k,b,slow,x:Math.random()<.5?-80:W()+10,y:0,gone:false,sz};o.y=slow?H()*(.7+Math.random()*.18):H()*(.1+Math.random()*.5);b.style.cssText=`left:0;top:0;width:${sz}px;height:${sz}px;transform:translate(${o.x}px,${o.y}px)`;host.append(b);bugs.add(o);
  const go=()=>{if(!alive()||o.gone)return;let nx,ny,d;do{nx=10+rand(Math.max(1,W()-sz-20));ny=slow?H()*(.68+Math.random()*.2):H()*(.06+Math.random()*.56);d=Math.hypot(nx-o.x,ny-o.y)}while(d<110);
   const ms=d/(slow?(k==='frog'?70:24):95)*1000;b.firstChild.style.scale=nx<o.x?'-1 1':'1 1';const x0=o.x,y0=o.y,t0=performance.now(),arc=slow?(k==='frog'?60:0):30+rand(40);
   const step=now=>{if(!alive()||o.gone)return;const t=Math.min(1,(now-t0)/ms),e=t<.5?2*t*t:1-2*(1-t)*(1-t);o.x=x0+(nx-x0)*e;o.y=y0+(ny-y0)*e-Math.sin(t*Math.PI)*arc+(slow?0:Math.sin(now/130)*5);b.style.transform=`translate(${o.x}px,${o.y}px)`;t<1?requestAnimationFrame(step):setTimeout(go,slow?300:150+rand(500))};requestAnimationFrame(step)};
  go();return true};
 const release=()=>{const jr=jar.getBoundingClientRect();fanfare();twinkle(14,.2);sfx('bird',{g:.4});inJar.splice(0).forEach((k,i)=>{const d=div('starFly',pic(k));document.body.append(d);const a=-Math.PI/2+(Math.random()-.5)*2.2,v=260+rand(320);
   d.animate([{transform:`translate(${jr.left}px,${jr.top}px) scale(.3)`,opacity:1},{transform:`translate(${jr.left+Math.cos(a)*v}px,${jr.top+Math.sin(a)*v}px) scale(1.1)`,opacity:1,offset:.7},{transform:`translate(${jr.left+Math.cos(a)*v*1.5}px,${jr.top+Math.sin(a)*v*1.6}px) scale(1)`,opacity:0}],{duration:1500,delay:i*90,fill:'backwards',easing:'ease-out'}).onfinish=()=>d.remove()});
  jar.querySelector('span').replaceChildren();jar.querySelector('b').textContent='0';stars()};
 let netOn=false,nx=0,ny=0,lastW=0;
 const grab=rad=>{const r=host.getBoundingClientRect();let got=0;for(const o of bugs){if(o.gone||Math.hypot(o.x+o.sz/2-nx,o.y+o.sz/2-ny)>rad)continue;o.gone=true;bugs.delete(o);got++;setTimeout(()=>{if(alive())(BUG_SND[o.k]||boing)()},120+got*120);
   const jr=jar.getBoundingClientRect(),tx=jr.left-r.left+8,ty=jr.top-r.top+30;o.b.animate([{transform:`translate(${o.x}px,${o.y}px) scale(1)`},{transform:`translate(${o.x}px,${o.y-30}px) scale(1.25) rotate(20deg)`,offset:.3},{transform:`translate(${tx}px,${ty}px) scale(.3) rotate(360deg)`}],{duration:700,easing:'ease-in'}).onfinish=()=>{o.b.remove();if(!alive())return;inJar.push(o.k);hud(++n);thunk();
    jar.querySelector('b').textContent=inJar.length;const m=div('',pic(o.k));m.style.cssText=`left:${8+rand(46)}%;top:${30+rand(46)}%`;jar.querySelector('span').append(m);wobble(jar,.1);if(inJar.length>=10)setTimeout(()=>{if(alive())release()},500)}}
  if(got)wobble(net,.08);return got};
 const netAt=e=>{const r=host.getBoundingClientRect();nx=e.clientX-r.left;ny=e.clientY-r.top;net.style.left=nx+'px';net.style.top=ny+'px'};
 host.addEventListener('pointerdown',e=>{if(!alive())return;e.preventDefault();try{host.setPointerCapture(e.pointerId)}catch{}netOn=true;netAt(e);net.classList.add('on');whoosh();if(!calm())net.animate([{rotate:'-40deg'},{rotate:'6deg',offset:.6},{rotate:'0deg'}],{duration:260,easing:'ease-out'});if(!grab(100))tone(500,{to:300,d:.12,g:.04})});
 host.addEventListener('pointermove',e=>{if(!netOn||!alive())return;const ox=nx,oy=ny;netAt(e);const now=Date.now();if(now-lastW>350&&Math.hypot(nx-ox,ny-oy)>14){lastW=now;whoosh()}grab(84)});
 const netUp=()=>{netOn=false;net.classList.remove('on')};host.addEventListener('pointerup',netUp);host.addEventListener('pointercancel',netUp);
 const sit=setInterval(()=>{if(!alive()){clearInterval(sit);return}if(netOn)grab(80)},90);
 for(let i=0;i<4;i++)setTimeout(spawn,i*400);const loop=setInterval(()=>{if(spawn()===false)clearInterval(loop)},1400)}

/* ---------- Apple Tree: the fruit, the animal and the sky change every round ---------- */
const SKIES=['day','night'];
const MOON='<svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="32" fill="#FFD86B"/><circle cx="24" cy="24" r="6" fill="#F2C44E"/><circle cx="48" cy="46" r="8" fill="#F2C44E"/><circle cx="26" cy="50" r="4" fill="#F2C44E"/><path d="M22 36q4 4 8 0M42 36q4 4 8 0M30 44q6 5 12 0" fill="none" stroke="#7A5A12" stroke-width="2.6" stroke-linecap="round"/></svg>';
const SUN='<svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72"><g stroke="#FFC93C" stroke-width="5" stroke-linecap="round"><path d="M36 2v8M36 62v8M2 36h8M62 36h8M12 12l6 6M54 54l6 6M60 12l-6 6M18 54l-6 6"/></g><circle cx="36" cy="36" r="22" fill="#FFD93B"/><path d="M26 34q4 4 8 0M38 34q4 4 8 0M29 42q7 6 14 0" fill="none" stroke="#8A5A00" stroke-width="2.6" stroke-linecap="round"/></svg>';
const TREE_HTML=`<img class="tBg" src="img/bg_tree_day.webp" alt="" draggable="false"><img class="tBg tBgN" src="img/bg_tree_night.webp" alt="" draggable="false"><img class="tMoonPic" src="img/moon.webp" alt="" draggable="false"><svg class="tStars" width="390" height="470" aria-hidden="true"></svg>
<button class="tMoon" aria-label="Sky"></button>
<button class="tBird" aria-label="Bird">${em('bird')}</button>
<svg class="tHill" width="390" height="200" aria-hidden="true"><path d="M0 40Q195 -12 390 40V200H0Z"/><path d="M0 120Q195 86 390 120V200H0Z"/></svg>
<svg class="tTrunk" width="90" height="190" aria-hidden="true"><path d="M14 190Q34 100 8 0H82Q56 100 76 190Z" fill="#7A4B2C"/><path d="M40 60q6 40 0 90" fill="none" stroke="#5E381F" stroke-width="5" stroke-linecap="round"/></svg>
<svg class="tCanopy" viewBox="0 0 350 320" aria-hidden="true"><g fill="#2F8F6B"><ellipse cx="175" cy="160" rx="172" ry="150"/><circle cx="72" cy="82" r="72"/><circle cx="278" cy="82" r="72"/><circle cx="70" cy="238" r="70"/><circle cx="280" cy="238" r="70"/></g><g fill="#3AA57C"><circle cx="96" cy="96" r="58"/><circle cx="252" cy="88" r="62"/><circle cx="176" cy="210" r="76"/><circle cx="72" cy="226" r="42"/><circle cx="290" cy="220" r="44"/></g><g fill="#2A7F5F"><circle cx="176" cy="76" r="10"/><circle cx="118" cy="182" r="8"/><circle cx="246" cy="170" r="9"/><circle cx="40" cy="150" r="7"/><circle cx="312" cy="146" r="7"/></g></svg>
<svg class="tBack" width="128" height="100" aria-hidden="true"><ellipse cx="64" cy="24" rx="60" ry="15" fill="#7A4B2C"/></svg>
<img class="tFront" src="img/basket.webp" alt="" draggable="false"><img class="tFront tLip" src="img/basket.webp" alt="" draggable="false">
<button class="tBasket" aria-label="Basket"></button>
<button class="tHog" aria-label="Animal friend"></button>
<div class="tTrack" aria-hidden="true"></div><div class="tBig" aria-hidden="true"></div>`;
const SLOTS12=[],SLOTS20=[],PILE=[];
for(const y of[68,150,232])for(const x of[60,137,213,290])SLOTS12.push([x,y]);
for(const y of[54,122,190,258])for(const x of[50,112,175,238,300])SLOTS20.push([x,y]);
for(let r=0;r<6;r++)for(const x of(r%2?[40,64,88]:[28,52,76,100]))PILE.push([21+x,527-r*13]);
let T=null,hintT=0;
function tAdd(cls,x,y){let d=div(cls);d.style.left=x+'px';d.style.top=y+'px';T.st.append(d);return d}
function tBurst(x,y,n,cols=['#FFD86B','#fff','#E8505B','#8FE0A4','#9FB4FF']){if(calm())return;for(let i=0;i<n;i++){let d=tAdd('tBit',x,y),a=Math.PI*2*i/n+Math.random()*.5,r=50+Math.random()*70;d.style.background=cols[i%cols.length];d.animate([{transform:'translate(0,0) scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-20}px) scale(1.1) rotate(160deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.15}px,${Math.sin(a)*r+50}px) scale(.4) rotate(300deg)`,opacity:0}],{duration:900+Math.random()*300,easing:'ease-out'}).onfinish=()=>d.remove()}}
function tNum(x,y,n){let d=tAdd('tNum',x,y);d.textContent=n;d.animate([{transform:'translateY(0) scale(.4)',opacity:0},{transform:'translateY(-26px) scale(1.2)',opacity:1,offset:.25},{transform:'translateY(-70px) scale(1)',opacity:0}],{duration:950,easing:'ease-out'}).onfinish=()=>d.remove()}
function tChip(n){let cs=T.st.querySelector('.tTrack').children;for(let i=0;i<cs.length;i++){cs[i].classList.toggle('lit',i<n);cs[i].classList.toggle('now',i===n-1)}}
function treeFit(){if(!T||!T.st.isConnected)return;let h=T.st.parentNode,w=h.clientWidth,hh=h.clientHeight;T.K=Math.min(w/390,hh/670)||1;T.st.style.transform=`translate(${(w-390*T.K)/2}px,${(hh-670*T.K)/2}px) scale(${T.K})`}
addEventListener('resize',treeFit);
const hop=(e,h=26)=>e.animate([{transform:'translateY(0)'},{transform:`translateY(-${h}px)`},{transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
function treeBuild(host){host.replaceChildren();host.className='treeHost';let st=div('treeStage',TREE_HTML);host.append(st);T={st,K:1,pile:[],count:0,total:0,landed:0,left:0,phase:'',lastN:0,fruit:null,friend:null};
 let h='';for(let i=0;i<30;i++)h+=`<circle cx="${8+rand(374)}" cy="${rand(440)}" r="${1+Math.random()*1.6}" fill="#fff" style="animation-delay:-${(Math.random()*3).toFixed(2)}s"/>`;st.querySelector('.tStars').innerHTML=h;
 for(let i=0;i<6;i++){let f=tAdd('tFly',20+rand(350),380+rand(190));f.style.animationDuration=(7+rand(6))+'s';f.style.animationDelay=(-rand(8))+'s'}
 const tap=(sel,fn)=>{let e=st.querySelector(sel);e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();fn(e)});e.addEventListener('click',ev=>{if(ev.detail===0)fn(e)})};
 tap('.tMoon',e=>{bell();e.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(180deg) scale(1.25)'},{transform:'rotate(360deg) scale(1)'}],{duration:800,easing:'ease-in-out'});tBurst(58,44,8,['#FFD86B','#fff'])});
 tap('.tBird',e=>{tweet();e.firstChild.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-30px) rotate(-20deg)'},{transform:'translateY(0) rotate(0)'}],{duration:500,easing:'ease-out'})});
 tap('.tHog',e=>{if(T.phase==='feed')treeFeed();else{squeak();hop(e)}});
 tap('.tBasket',()=>{if(T.phase==='feed')treeFeed();else{thunk();wobble(st.querySelector('.tFront'))}});
 st.addEventListener('pointerdown',e=>{if(!T.phase)return;let r=st.getBoundingClientRect(),x=(e.clientX-r.left)/T.K,y=(e.clientY-r.top)/T.K;
  if(e.target.closest('.tCanopy')){rustle();for(let i=0;i<2;i++){let d=tAdd('tLeaf',x+i*14,y-i*8),dx=(Math.random()-.5)*70;d.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,150px) rotate(${dx>0?260:-260}deg)`,opacity:0}],{duration:1300,easing:'ease-in'}).onfinish=()=>d.remove()}st.querySelector('.tCanopy').animate([{transform:'rotate(0)'},{transform:'rotate(-1.6deg)'},{transform:'rotate(1.6deg)'},{transform:'rotate(0)'}],{duration:320})}
  else{tone(1200+rand(600),{d:.12,g:.035});tBurst(x,y,5,['#fff','#FFD86B'])}});
 treeFit()}
function treeHint(){clearTimeout(hintT);let s=session;hintT=setTimeout(()=>{if(s!==session||game!=='tree'||!T)return;
  if(T.phase==='pick'){let left=[...T.st.querySelectorAll('.tApple:not(.off)')];if(left.length){let b=pick(left);b.classList.add('hint');setTimeout(()=>b.classList.remove('hint'),1500)}}
  else if(T.phase==='feed'){hop(T.st.querySelector('.tHog'),22);wobble(T.st.querySelector('.tFront'))}
  else return;treeHint()},4500)}
function treeRound(){const host=el('gameChoices');if(!T||!T.st.isConnected||T.st.parentNode!==host)treeBuild(host);const st=T.st;
 st.querySelectorAll('.tApple,.tNum,.tBit,.tLeaf').forEach(e=>e.remove());T.pile=[];T.count=T.landed=T.left=0;T.phase='pick';
 const [lo,hi]=[[1,5],[4,10],[8,20]][level];let n;do{n=lo+rand(hi-lo+1)}while(n===T.lastN);T.total=T.lastN=n;
 /* something new every round */
 let fruit;do{fruit=rounds?pick(FRUITS):FRUITS[0]}while(T.fruit&&fruit.name===T.fruit.name);T.fruit=fruit;
 let friend;do{friend=rounds?pick(FRIENDS):FRIENDS[0]}while(friend===T.friend);T.friend=friend;
 const sky=SKIES[rounds%SKIES.length];el('gameScreen').dataset.sky=sky;st.querySelector('.tMoon').innerHTML=sky==='day'?SUN:MOON;
 const hog=st.querySelector('.tHog');hog.innerHTML=em(friend[0]);hog.setAttribute('aria-label',friend[1]);if(rounds&&!calm())hog.animate([{transform:'translateX(140px)'},{transform:'translateX(0)'}],{duration:700,easing:'ease-out'});
 const dense=n>10,size=dense?50:68,j=dense?5:9,gold=rounds>=2&&Math.random()<.35?rand(n):-1,art=fruitSvg(fruit);
 shuffle(dense?SLOTS20:SLOTS12).slice(0,n).forEach((p,i)=>{let b=document.createElement('button');b.className='tApple'+(i===gold?' gold':'');b.innerHTML=art;b.setAttribute('aria-label',i===gold?'Golden one':fruit.name);
  b.style.cssText=`color:${fruit.color};left:${20+p[0]+(Math.random()*2-1)*j-size/2}px;top:${60+p[1]+(Math.random()*2-1)*j-size/2}px;width:${size}px;height:${size}px;animation-delay:-${(Math.random()*2.8).toFixed(2)}s`;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();treePick(b)});b.addEventListener('click',e=>{if(e.detail===0)treePick(b)});st.append(b);
  b.animate([{scale:'0'},{scale:'1.2',offset:.7},{scale:'1'}],{duration:380,delay:i*70,fill:'backwards',easing:'ease-out'})});
 let t=st.querySelector('.tTrack');t.replaceChildren();const per=dense?10:n,w=Math.min(52,Math.floor((358-6*(per-1))/per));
 for(let i=1;i<=n;i++){let c=div('tChipEl');c.textContent=i;c.style.cssText=`width:${w}px;height:${dense?26:52}px;font-size:${dense?15:Math.min(28,w*.62)}px;border-radius:${dense?9:16}px`;t.append(c)}
 tChip(0);hud(0);lastPrompt=[`Pick the ${fruit.name}.`];speak(lastPrompt);treeHint()}
function treePick(b){if(!T||T.phase!=='pick'||b.classList.contains('off'))return;if(waiting()){notYet(b.firstChild);return}const S=session,n=++T.count,size=b.offsetWidth,x=parseFloat(b.style.left),y=parseFloat(b.style.top),slot=PILE[n-1],k=40/size,dx=slot[0]-(x+size/2),dy=slot[1]-(y+size/2),rot=rand(50)-25;
 b.classList.remove('hint');b.classList.add('off');note(n-1,T.total>10?196:392);if(b.classList.contains('gold')){bell();tBurst(x+size/2,y+size/2,10,['#FFD86B','#fff'])}
 tNum(x+size/2,y-10,n);hud(n);tChip(n);sayNum([`${n}.`]);if(n===T.total){T.phase='fall';clearTimeout(hintT)}else treeHint();
 const a=b.animate([{transform:'translate(0,0) scale(1)',easing:'ease-out'},{transform:'translate(0,-18px) scale(1.22)',offset:.2,easing:'cubic-bezier(.5,0,1,.7)'},{transform:`translate(${dx}px,${dy}px) scale(${k}) rotate(${rot}deg)`}],{duration:620,fill:'forwards'});
 a.onfinish=()=>{if(S!==session||!b.isConnected)return;b.style.left=(slot[0]-20)+'px';b.style.top=(slot[1]-20)+'px';b.style.width=b.style.height='40px';b.style.transform=`rotate(${rot}deg)`;a.cancel();thunk();wobble(T.st.querySelector('.tFront'));T.pile[n-1]=b;if(++T.landed===T.total)treeFull()}}
function treeFull(){const st=T.st,n=T.total;fanfare();tBurst(86,495,16);
 if(!calm()){let b=st.querySelector('.tBig');b.textContent=n;b.animate([{opacity:0,transform:'scale(.2) rotate(-12deg)'},{opacity:1,transform:'scale(1.15) rotate(4deg)',offset:.25},{opacity:1,transform:'scale(1) rotate(0)',offset:.4},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0,transform:'scale(1.4)'}],{duration:1500,easing:'ease-out'})}
 if(gmode==='updown'){after(()=>{T.phase='feed';T.left=n;lastPrompt=[`Feed the ${T.friend[1]}.`];speak(lastPrompt);treeHint()},1500);return}
 const step=n>10?110:170;after(()=>{T.pile.forEach((b,i)=>after(()=>treeFly(b),i*step));after(()=>{speak(praiseLine());treeEnd()},n*step+560)},1500)}
function treeFly(b,done){const x=parseFloat(b.style.left)+20,y=parseFloat(b.style.top)+20,dx=290-x,dy=545-y,S=session;b.style.zIndex=9;b.style.transform='';
 b.animate([{transform:'translate(0,0)'},{transform:`translate(${dx/2}px,${Math.min(dy,0)-90}px) rotate(180deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.3) rotate(360deg)`}],{duration:460,fill:'forwards'}).onfinish=()=>{b.remove();if(S!==session||!T)return;munch();wobble(T.st.querySelector('.tHog'),.1);done&&done()}}
function treeFeed(){if(!T||T.phase!=='feed'||!T.left)return;if(waiting()){notYet(T.st.querySelector('.tHog').firstChild);return}const r=--T.left,b=T.pile[r];hud(r);tChip(r);note(r,T.total>10?196:392);tNum(314,460,r);
 if(r)sayNum([`${r}.`]);else{T.phase='done';clearTimeout(hintT);speak(['All gone!',praiseLine()])}
 treeFly(b,r?null:treeEnd);if(r)treeHint()}
function treeEnd(){squeak();tBurst(314,510,14);stars();T.phase='done';T.st.querySelector('.tHog').animate([{transform:'translateY(0)'},{transform:'translateY(-34px) rotate(-8deg)'},{transform:'translateY(0)'},{transform:'translateY(-18px) rotate(6deg)'},{transform:'translateY(0)'}],{duration:800,easing:'ease-out'});later(newRound,gmode==='updown'?2800:1900)}

/* ---------- Shopping: seven aisles to browse, a cart that fills up, and a checkout ---------- */
let SH=null;
function shopBuild(host){host.replaceChildren();host.className='shopHost';
 host.innerHTML=`<button class="askCard shopAsk" aria-label="Hear it again" hidden></button>
 <div class="aisleSign"><button class="prevA" aria-label="Previous aisle">‹</button><span></span><button class="nextA" aria-label="Next aisle">›</button></div><div class="shelf"></div>
 <div class="shopBottom"><div class="cart"><svg class="cartBack" viewBox="0 0 220 190" aria-hidden="true"><path d="M24 54 174 42 158 120H42Z" fill="#DCE3EA" stroke="#3B2F2F" stroke-width="4" stroke-linejoin="round"/><path d="M56 52 64 118M88 49 92 118M120 47 120 118M150 45 146 118M30 76H168M35 98H162" fill="none" stroke="#B9C3CE" stroke-width="3" stroke-linecap="round"/></svg><div class="cartPile"></div><svg class="cartFront" viewBox="0 0 220 190" aria-hidden="true"><path d="M158 120 150 146H52L42 120" fill="none" stroke="#3B2F2F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M158 120 150 146H52L42 120" fill="none" stroke="#F4F6F9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 146 56 158M146 146 150 158" fill="none" stroke="#3B2F2F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 146 56 158M146 146 150 158" fill="none" stroke="#F4F6F9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 54 174 42 158 120H42Z" fill="#ffffff2e"/><path d="M56 52 64 118M88 49 92 118M120 47 120 118M150 45 146 118M30 76H168M35 98H162" fill="none" stroke="#3B2F2F" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 52 64 118M88 49 92 118M120 47 120 118M150 45 146 118M30 76H168M35 98H162" fill="none" stroke="#F4F6F9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 54 174 42 158 120H42Z" fill="none" stroke="#3B2F2F" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 54 174 42 158 120H42Z" fill="none" stroke="#F4F6F9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M174 42 186 30" fill="none" stroke="#3B2F2F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M174 42 186 30" fill="none" stroke="#F4F6F9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M180 30 208 24" stroke="#3B2F2F" stroke-width="15" stroke-linecap="round"/><path d="M180 30 208 24" stroke="#E8453C" stroke-width="9" stroke-linecap="round"/><path d="M184 27 200 23.500" stroke="#ffffff88" stroke-width="2.500" stroke-linecap="round"/><circle cx="56" cy="166" r="13" fill="#4A4A55" stroke="#3B2F2F" stroke-width="4"/><circle cx="56" cy="166" r="5" fill="#C9D0D8"/><circle cx="150" cy="166" r="13" fill="#4A4A55" stroke="#3B2F2F" stroke-width="4"/><circle cx="150" cy="166" r="5" fill="#C9D0D8"/></svg><div class="cartBadge">0</div></div>
 <button class="payBtn" aria-label="Check out" disabled>${em('grocerybag')}</button></div>`;
 SH={host,aisle:SH?SH.aisle:0,n:0,list:[],at:0,dir:1};
 const go=d=>{if(locked)return;SH.dir=d;sound('tap');shopAisle((SH.aisle+d+AISLES.length)%AISLES.length,true)};
 host.querySelector('.prevA').onclick=()=>go(-1);host.querySelector('.nextA').onclick=()=>go(1);
 host.querySelector('.shopAsk').onclick=()=>speak(lastPrompt,true);
 host.querySelector('.payBtn').onclick=()=>{if(!locked&&SH.n)shopCheckout()};
 /* swipe the shelf left or right to walk to the next aisle */
 const shelf=host.querySelector('.shelf');let x0=0,y0=0,on=false;
 shelf.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;on=true});
 shelf.addEventListener('pointerup',e=>{if(!on)return;on=false;const dx=e.clientX-x0,dy=e.clientY-y0;if(gmode!=='free'||Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4||locked)return;SH.swiped=Date.now();go(dx<0?1:-1)});
 shelf.addEventListener('pointercancel',()=>{on=false})}
/* when the food she needs is in another aisle, the arrow pointing the short way there pulses */
function shopNeed(){const f=SH.list[SH.at],d=gmode==='list'&&f?(f.aisle-SH.aisle+AISLES.length)%AISLES.length:0,h=SH.host;
 h.querySelector('.nextA').classList.toggle('need',d>0&&d<=AISLES.length/2);h.querySelector('.prevA').classList.toggle('need',d>AISLES.length/2)}
function shopAisle(i,say){SH.aisle=i;const a=AISLES[i],shelf=SH.host.querySelector('.shelf');shelf.style.setProperty('--tint',a[2]);shelf.replaceChildren();
 const sign=SH.host.querySelector('.aisleSign');sign.style.setProperty('--tint',a[2]);sign.querySelector('span').textContent=a[0];
 ALLFOOD.filter(f=>f.aisle===i).forEach(f=>{let b=document.createElement('button');b.className='food';b.innerHTML=em(f.e);b.setAttribute('aria-label',f.name);b.onclick=()=>shopTap(b,f);shelf.append(b)});
 if(!calm())shelf.animate([{opacity:.3,transform:`translateX(${SH.dir<0?-24:24}px)`},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 if(say&&gmode==='free')speak(a[0]+'.');shopNeed()}
function shopAsk(){const f=SH.list[SH.at],card=SH.host.querySelector('.shopAsk');card.hidden=false;card.style.visibility='';card.innerHTML=em(f.e)+`<span>${f.name}</span>`;wobble(card,.06);shopNeed();ask('',[`Can you find the ${f.name.toLowerCase()}?`])}
/* one aisle's worth of things to find */
function shopLoad(){SH.list=shuffle(ALLFOOD.filter(f=>f.aisle===SH.aisle)).slice(0,[5,5,6][level]);SH.at=0;shopAsk()}
function shopRound(){const host=el('gameChoices');if(!SH||SH.host!==host||!host.querySelector('.shelf'))shopBuild(host);
 const free=gmode==='free',pay=host.querySelector('.payBtn'),P=el('gamePrompt'),card=host.querySelector('.shopAsk');host.classList.toggle('list',!free);
 host.querySelector('.cartPile').replaceChildren();host.querySelector('.cart').classList.remove('away');host.querySelector('.cartBadge').textContent='0';
 SH.n=0;SH.at=0;SH.list=[];SH.dir=1;SH.aislesDone=0;SH.trip=[2,3,3][level];pay.disabled=true;pay.classList.remove('go');card.hidden=true;P.className='gamePrompt';P.textContent='';
 if(free){SH.goal=[6,12,20][level];P.textContent='Fill the cart';shopAisle(SH.aisle,false);ask('Fill up the cart.')}
 else{shopAisle(SH.aisle,false);shopLoad()}}
function shopTap(b,f){if(locked||Date.now()-(SH.swiped||0)<350)return;const free=gmode==='free',host=SH.host;
 if(!free&&f!==SH.list[SH.at]){miss(b,[`Can you find the ${SH.list[SH.at].name.toLowerCase()}?`]);return}
 el('gameFeedback').textContent='';misses=0;const n=++SH.n,it=div('cartItem',em(f.e)),pay=host.querySelector('.payBtn');it.style.visibility='hidden';host.querySelector('.cartPile').append(it);
 note(n-1,n>10?196:392);wobble(b,.12);if(free)speak(f.say);
 flyTo(b.querySelector('.em'),it,em(f.e),()=>{it.style.visibility='';thunk();wobble(host.querySelector('.cart'),.04)});
 const badge=host.querySelector('.cartBadge');badge.textContent=n;wobble(badge,.3);
 if(free){pay.disabled=false;if(n>=SH.goal)pay.classList.add('go');if(n>=20){locked=true;later(shopCheckout,1100)}return}
 if(++SH.at<SH.list.length){later(shopAsk,850);return}
 /* this aisle is done: walk to the next one, or check out at the end of the trip */
 if(++SH.aislesDone>=SH.trip){locked=true;host.querySelector('.shopAsk').style.visibility='hidden';later(shopCheckout,1200);return}
 locked=true;later(()=>{locked=false;SH.dir=1;shopAisle((SH.aisle+1)%AISLES.length,true);shopLoad()},1000)}
function shopCheckout(){locked=true;clearTimeout(timer);const host=SH.host,pay=host.querySelector('.payBtn'),items=[...host.querySelector('.cartPile').children],n=items.length,step=n>10?170:260;
 pay.classList.remove('go');host.classList.add('co');speak(['Time to check out!']);hud(0);
 items.forEach((it,i)=>after(()=>{flyTo(it,pay,it.innerHTML);it.style.visibility='hidden';beep();hud(i+1);wobble(pay,.12);host.querySelector('.cartBadge').textContent=n-i-1},1300+i*step));
 later(()=>{sound('correct');speak([`${n}.`,praiseLine()]);reward(pay);stars();el('gameFeedback').textContent='Great job!';
  later(()=>{host.querySelector('.cart').classList.add('away');later(()=>{host.classList.remove('co');if(gmode==='list')SH.aisle=(SH.aisle+1)%AISLES.length;newRound()},700)},2400)},1300+n*step+300)}

/* ---------- Grocery Store: free-roam shopping like a real grocery app. Tap Add, the food flies to the cart and is named; check out with a card swipe and bagged groceries. ---------- */
const CARD_SVG='<svg class="coCardImg" viewBox="0 0 150 96" aria-hidden="true"><rect x="2" y="2" width="146" height="92" rx="12" fill="#3E67C8"/><rect x="2" y="2" width="146" height="92" rx="12" fill="url(#cardg)"/><defs><linearGradient id="cardg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5B8DEF"/><stop offset="1" stop-color="#2E4FA8"/></linearGradient></defs><rect x="16" y="30" width="26" height="20" rx="4" fill="#F4CE6A"/><path d="M16 40h26M29 30v20" stroke="#B9923A" stroke-width="2"/><rect x="16" y="62" width="80" height="7" rx="3.5" fill="#ffffffcc"/><rect x="16" y="73" width="52" height="6" rx="3" fill="#ffffff88"/></svg>';
const foodPrice=k=>{let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;return (0.49+(h%650)/100).toFixed(2)};
let STORE=null;
function store(){const host=el('gameChoices'),S=session;host.className='storeHost';
 el('gamePrompt').textContent='';el('gameFeedback').textContent='';el('gameProgress').textContent='';
 host.innerHTML=`<div class="storeTabs" role="tablist"></div><div class="storeList"></div>`+
  `<div class="storeBar"><button class="storeCart" aria-label="Cart"><img class="pix" src="img/cart.webp" alt="" draggable="false"><b class="storeCount">0</b></button><span class="storeTotal">$0.00</span><button class="storePay" disabled>Check out</button></div>`;
 const tabs=host.querySelector('.storeTabs'),listEl=host.querySelector('.storeList'),cart=host.querySelector('.storeCart'),countEl=host.querySelector('.storeCount'),totalEl=host.querySelector('.storeTotal'),pay=host.querySelector('.storePay');
 STORE={aisle:0,items:[],total:0};
 const sync=()=>{countEl.textContent=STORE.items.length;totalEl.textContent='$'+STORE.total.toFixed(2);pay.disabled=!STORE.items.length;cart.classList.toggle('has',!!STORE.items.length)};
 const showAisle=i=>{STORE.aisle=i;[...tabs.children].forEach((t,j)=>t.classList.toggle('on',j===i));listEl.scrollTop=0;listEl.replaceChildren();
  AISLES[i][3].forEach(([key,name])=>{const row=div('storeItem');
   row.innerHTML=`<div class="siPhoto">${pic(key)}</div><div class="siInfo"><b>$${foodPrice(key)}</b><span>${name}</span><small>1 ea</small></div><button class="siAdd" aria-label="Add ${name}">Add to cart</button>`;
   const ph=row.querySelector('.siPhoto');
   const add=()=>{if(locked)return;const price=parseFloat(foodPrice(key));STORE.items.push({key,name,price});STORE.total+=price;sync();speak([name+'.'],true);sound('tap');
    flyTo(ph,cart,pic(key),()=>{if(S===session){ding();}});
    if(!calm()){cart.animate([{scale:'1'},{scale:'1.28'},{scale:'1'}],{duration:320,easing:'ease-out'});const a=row.querySelector('.siAdd');a.classList.add('added');setTimeout(()=>a.classList.remove('added'),360)}};
   row.querySelector('.siAdd').onclick=add;ph.onclick=add;listEl.append(row)});
  if(!calm())listEl.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})};
 AISLES.forEach((a,i)=>{const t=document.createElement('button');t.className='storeTab';t.setAttribute('role','tab');t.innerHTML=`${pic(a[1])}<span>${a[0]}</span>`;t.onclick=()=>{if(locked)return;sound('tap');showAisle(i)};tabs.append(t)});
 cart.onclick=()=>{if(STORE.items.length)speak([STORE.items.length+'.'],true)};
 pay.onclick=()=>{if(STORE.items.length&&!locked)storeCheckout()};
 showAisle(0);sync();
 lastPrompt=['Fill up your cart!'];speak(lastPrompt)}
function storeCheckout(){const S=session,host=el('gameChoices'),items=STORE.items.slice();locked=true;
 const ov=div('storeCheckout');host.append(ov);
 ov.innerHTML=`<div class="coPay"><h3>Ready to check out?</h3><div class="coReader"><div class="coCardWrap">${CARD_SVG}</div><div class="coMachine"><div class="coSlot"></div><b class="coOk">✓</b></div></div><p class="coHint">Swipe your card to pay</p></div>`;
 speak(['Ready to check out?'],true);lastPrompt=['Ready to check out?'];
 const wrap=ov.querySelector('.coCardWrap'),ok=ov.querySelector('.coOk'),machine=ov.querySelector('.coMachine');
 const doSwipe=()=>{if(ov.dataset.done)return;ov.dataset.done=1;
  const run=()=>{beep();if(!calm())machine.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:400});
   ok.classList.add('on');tone(880,{d:.1,g:.08});tone(1320,{d:.16,g:.07,t:.1});
   after(()=>{if(S===session)storeBags(ov,items)},700)};
  if(calm()){run();return}
  wrap.animate([{transform:'translateX(-120px) rotate(-6deg)'},{transform:'translateX(0) rotate(0)'},{transform:'translateX(120px) rotate(6deg)',opacity:.2}],{duration:1100,easing:'ease-in-out'}).onfinish=run};
 wrap.onclick=doSwipe;after(doSwipe,1100)}
function storeBags(ov,items){const S=session;ov.querySelector('.coPay').remove();
 let keys=[...new Set(items.map(i=>i.key))].slice(0,6),bagN=keys.length>3?2:1,groups=[[],[]];
 keys.forEach((k,i)=>groups[bagN===2?i%2:0].push(k));
 let bags='';for(let b=0;b<bagN;b++){const mine=groups[b];
  const pk=mine.map((k,i)=>`<span class="bagFood" style="--i:${i};--n:${mine.length}">${pic(k)}</span>`).join('');
  bags+=`<div class="coBag"><div class="bagTops">${pk}</div><svg class="bagSack" viewBox="0 0 120 152" aria-hidden="true"><path d="M12 44H108V140Q108 149 99 149H21Q12 149 12 140Z" fill="#E0AE6A"/><path d="M12 44H108V60H12Z" fill="#C8924E"/><rect x="10" y="38" width="100" height="12" rx="3" fill="#CF9A54"/><path d="M40 76H80V104H40Z" fill="#CC9450" opacity=".45"/><path d="M12 60H108" stroke="#B57F3E" stroke-width="2"/><circle cx="42" cy="118" r="5" fill="#8A5E2E"/><circle cx="78" cy="118" r="5" fill="#8A5E2E"/><path d="M50 130Q60 138 70 130" stroke="#8A5E2E" stroke-width="4" fill="none" stroke-linecap="round"/></svg></div>`}
 const got=Math.min(items.length,10);
 const done=div('coDone',`<div class="coBags">${bags}</div><h3>All done!</h3><div class="coStarPrize">${pic('star')}<b>+${got}</b></div>`);ov.append(done);
 speak(['All done!',praiseLine()],true);lastPrompt=['All done!'];
 bank.stars+=got;saveBank();chipSync(true);
 const bagEls=[...ov.querySelectorAll('.coBag')];
 if(calm()){speak(['All done!'],true)}
 else{fxConfetti(180);pops(10);
  bagEls.forEach((bg,i)=>{bg.animate([{transform:'translateY(70px) scale(.5)',opacity:0},{transform:'translateY(-10px) scale(1.12,.9)',opacity:1,offset:.6},{transform:'translateY(4px) scale(.96,1.06)',offset:.8},{transform:'translateY(0) scale(1)'}],{duration:620,delay:i*150,easing:'ease-out',fill:'backwards'});
   after(()=>{if(S!==session)return;thunk();bg.classList.add('bagRock');bg.style.setProperty('--d',(i*.3)+'s');
    bg.querySelectorAll('.bagFood').forEach((f,j)=>{f.animate([{transform:'translateX(-50%) translateY(34px) scale(.2)',opacity:0},{transform:'translateX(-50%) translateY(-10px) scale(1.15)',opacity:1,offset:.6},{transform:'translateX(-50%) translateY(0) scale(1)'}],{duration:440,delay:j*140,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'});
     after(()=>{if(S!==session)return;note([0,4,7,12][(i*2+j)%4]||0,523);rfBurst(f,'star',9,['#FFD23F','#FF7BAC','#5BD0F0','#8FE04A','#fff'],320)},j*140+320)})},i*150+500)});
  // register ka-ching + happy chime
  cheer();after(()=>{bell();note(7,392);note(12,392)},200);after(()=>{tone(880,{d:.1,g:.07});tone(1320,{d:.18,g:.06,t:.1})},650);
  const badge=done.querySelector('.coStarPrize');badge.animate([{transform:'scale(0) rotate(-20deg)',opacity:0},{transform:'scale(1.25) rotate(6deg)',offset:.6},{transform:'scale(1) rotate(0)'}],{duration:500,delay:700,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'});
  after(()=>{if(S===session)twinkle(6)},1000)}
 later(()=>{if(S!==session)return;ov.animate([{opacity:1},{opacity:0}],{duration:400}).onfinish=()=>{ov.remove();locked=false;if(STORE){STORE.items=[];STORE.total=0;const h=el('gameChoices');if(h.querySelector('.storeCount')){h.querySelector('.storeCount').textContent='0';h.querySelector('.storeTotal').textContent='$0.00';h.querySelector('.storePay').disabled=true;h.querySelector('.storeCart').classList.remove('has')}}}},4200)}

/* ---------- Pizza: build it on the table (sauce + cheese come from the bowls on the table, toppings on page 2), slide it into the brick oven on a peel, then cut and eat it (or feed your friends) at the counter. ---------- */
const PZ_TOP=[['pepperoni','tp_pepperoni'],['sausage','tp_sausage'],['pepper','pz_peppers'],['mushroom','pz_mushroom'],['onion','tp_onion'],['ham','tp_ham'],['olive','tp_olive'],['bacon','tp_bacon'],['pineapple','tp_pineapple'],['basil','tp_basil'],['jalapeno','tp_jalapeno'],['tomato','tp_tomato']];
const PZ_P2L=PZ_TOP.slice(0,6);
const PZ_P2R=PZ_TOP.slice(6);
/* end of a maker game: a big replay button, and it starts over by itself after 10 seconds */
function replayBtn(host,go){const S0=session;const b=document.createElement('button');b.className='gameReplay';b.setAttribute('aria-label','Play again');b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 24a14 14 0 1 1-4.1-9.9" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M36 6v10H26" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 let t=0,used=false;const fire=()=>{if(session!==S0||used)return;used=true;clearTimeout(t);b.remove();sound('tap');go()};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fire()});
 setTimeout(()=>{if(session===S0&&!used){host.append(b);if(!calm())b.animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1.15)',offset:.7},{transform:'translate(-50%,-50%) scale(1)'}],{duration:450,easing:'ease-out'})}},1800);
 t=setTimeout(fire,10000)}
function pizzaAgain(){session++;silence();pizza()}
/* where a point of a 941x1672 object-fit:cover background lands on screen */
function coverPt(img,ix,iy,px=.5,py=.5,ih=1672){const r=img.getBoundingClientRect(),s=Math.max(r.width/941,r.height/ih);return{x:r.left+(r.width-941*s)*px+ix*s,y:r.top+(r.height-ih*s)*py+iy*s,s}}
function pizza(){
 const host=el('gameChoices'),S=session;host.className='pzHost';el('gamePrompt').textContent='';el('gameFeedback').textContent='';el('gameProgress').textContent='';
 host.innerHTML=`<img class="pzBg" src="img/pz_table2.webp" alt="" draggable="false">`+
  `<button class="pzSpot pzSauceSpot" aria-label="Sauce"></button><button class="pzSpot pzCheeseSpot" aria-label="Cheese"></button>`+
  `<div class="pzRail left"></div><div class="pzRail right"></div>`+
  `<div class="pzWrap"><div class="pzPizza"><div class="pzPeel"><i></i></div>${Array.from({length:16},(_,i)=>`<i class="pzSide${i===15?" pzBottom":""}" style="transform:translateZ(-${i+1}px)"></i>`).join("")}<img class="pzBase" src="img/pz_dough.webp" alt="" draggable="false"><canvas class="pzSauce" width="520" height="520"></canvas><canvas class="pzCheese" width="520" height="520"></canvas><div class="pzTops"></div></div></div>`+
  `<button class="pzNav pzBack" aria-label="Go back" hidden>‹</button><button class="pzNav pzNext" aria-label="Next" hidden>›</button>`+
  `<div class="pzFriends"></div>`;
 const q=s=>host.querySelector(s);
 const bg=q('.pzBg'),railL=q('.pzRail.left'),railR=q('.pzRail.right'),wrap=q('.pzWrap'),pizza=q('.pzPizza'),peel=q('.pzPeel'),base=q('.pzBase'),sauceCv=q('.pzSauce'),sc=sauceCv.getContext('2d'),cheeseCv=q('.pzCheese'),cc=cheeseCv.getContext('2d'),topsEl=q('.pzTops'),back=q('.pzBack'),next=q('.pzNext'),friendsEl=q('.pzFriends'),sauceSpot=q('.pzSauceSpot'),cheeseSpot=q('.pzCheeseSpot');
 let phase='build',pg=1,held=null,tool=null,toolEl=null,sauceN=0,cheeseN=0,slices=[],lastPt=null,sprT=0,ptr=null;
 /* canvas units: the dough fills the whole 520 box; sauce/cheese stay inside the crust, toppings stay fully on the sauce */
 const CX=260,CY=260,DR=256,SR=214,TR=180,inside=(x,y,r=SR)=>Math.hypot(x-CX,y-CY)<=r;
 sc.save();sc.beginPath();sc.arc(CX,CY,SR,0,7);sc.clip();
 cc.save();cc.beginPath();cc.arc(CX,CY,SR+4,0,7);cc.clip();
 const say=t=>{speak([t],true);lastPrompt=[t]};
 const toCanvas=e=>{const r=pizza.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*520,y:(e.clientY-r.top)/r.height*520}};
 const onPizza=e=>{const c=toCanvas(e);return inside(c.x,c.y,DR)};
 /* ----- the sauce and cheese bowls painted on the table are the buttons ----- */
 bg.style.objectPosition='50% 100%';
 function placeSpots(){if(!bg.isConnected)return;const hr=host.getBoundingClientRect();
  /* sauce bowl: x 712-941, y 1928-2159; cheese bowl: x 0-150, y 1918-2130 (941x2159 table picture). Fixed boxes, measured against their own containing block */
  const put=(b,x0,y0,x1,y1,cx,cy,r)=>{b.style.left=b.style.top='0px';const o=b.getBoundingClientRect();
   const a=coverPt(bg,x0,y0,.5,1,2159),z=coverPt(bg,x1,y1,.5,1,2159),c=coverPt(bg,cx,cy,.5,1,2159),pad=18;
   const L=Math.max(0,a.x-pad),T=a.y-pad,R=Math.min(innerWidth,z.x+pad),B=Math.min(innerHeight,z.y+pad);
   b.style.left=(L-o.left)+'px';b.style.top=(T-o.top)+'px';b.style.width=(R-L)+'px';b.style.height=(B-T)+'px';
   b.style.setProperty('--gx',(c.x-L)+'px');b.style.setProperty('--gy',(c.y-T)+'px');b.style.setProperty('--gr',(r*c.s)+'px')};
  put(sauceSpot,705,1922,941,2159,852,2068,140);put(cheeseSpot,0,1912,165,2159,35,2025,125)}
 requestAnimationFrame(placeSpots);addEventListener('resize',placeSpots);bg.addEventListener('load',placeSpots);
 /* ----- sauce: smear with the spoon along the finger's path ----- */
 function smear(a,b){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6));
  for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
   const g=sc.createRadialGradient(x,y,6,x,y,34);g.addColorStop(0,'#D9351F');g.addColorStop(.75,'#C82B18');g.addColorStop(1,'#C82B1800');sc.fillStyle=g;sc.beginPath();sc.arc(x,y,34,0,7);sc.fill();
   if(Math.random()<.18){sc.fillStyle='#A81E0E66';sc.beginPath();sc.arc(x+(Math.random()-.5)*40,y+(Math.random()-.5)*40,2+Math.random()*3,0,7);sc.fill()}
   if(Math.random()<.12){sc.fillStyle='#ff9a8240';sc.beginPath();sc.arc(x+(Math.random()-.5)*30,y+(Math.random()-.5)*30,4,0,7);sc.fill()}}
  sauceN+=n}
 /* ----- cheese: shreds keep falling for as long as the finger is down ----- */
 function sprinkle(x,y){for(let i=0;i<4;i++){const ox=x+(Math.random()-.5)*54,oy=y+(Math.random()-.5)*54;if(!inside(ox,oy,SR+4))continue;
   cc.save();cc.translate(ox,oy);cc.rotate(Math.random()*6.28);const w=5+Math.random()*3,h=13+Math.random()*10;
   cc.fillStyle='#E2CE95';cc.beginPath();if(cc.roundRect)cc.roundRect(-w/2-1,-h/2-1,w+2,h+2,w);else cc.rect(-w/2-1,-h/2-1,w+2,h+2);cc.fill();
   cc.fillStyle=Math.random()<.5?'#FFFDF2':'#FBF0CF';cc.beginPath();if(cc.roundRect)cc.roundRect(-w/2,-h/2,w,h,w/2);else cc.rect(-w/2,-h/2,w,h);cc.fill();cc.restore();cheeseN++}
  if(!calm()&&Math.random()<.5){const f=div('pzFall');const r=pizza.getBoundingClientRect(),hr=host.getBoundingClientRect();f.style.left=(r.left-hr.left+x/520*r.width+(Math.random()-.5)*20)+'px';f.style.top=(r.top-hr.top+y/520*r.height-40)+'px';f.style.rotate=(Math.random()*180)+'deg';host.append(f);f.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(40px)',opacity:.2}],{duration:220,easing:'ease-in'}).onfinish=()=>f.remove()}}
 /* ----- tool in hand (spoon or cheese pinch) follows the finger ----- */
 function pickTool(t,e){if(phase!=='build'||pg!==1)return;tool=t;toolEl&&toolEl.remove();
  toolEl=div(t==='sauce'?'pzToolSpoon':'pzToolCheese',t==='sauce'?`${pic('mac_spoon')}<i></i>`:pic('pz_mozz'));host.append(toolEl);
  sauceSpot.classList.toggle('on',t==='sauce');cheeseSpot.classList.toggle('on',t==='cheese');
  sound('tap');if(t==='sauce'){noise(.25,{type:'lowpass',f:500,g:.05});say('Spoon on the sauce!')}else{noise(.2,{type:'highpass',f:3000,g:.03});say('Sprinkle the cheese!')}
  moveTool(e.clientX,e.clientY);ptr={id:e.pointerId,x:e.clientX,y:e.clientY};lastPt=null}
 function moveTool(x,y){if(!toolEl)return;toolEl.style.left=x+'px';toolEl.style.top=y+'px'}
 function toolStart(e){if(phase!=='build'||pg!==1||!onPizza(e))return;if(!tool){say('Tap the sauce bowl to get the spoon!');sauceSpot.classList.add('hint');return}e.preventDefault();ptr={id:e.pointerId,x:e.clientX,y:e.clientY};lastPt=null;moveTool(e.clientX,e.clientY);work()}
 function work(){if(!ptr||!tool)return;const c=toCanvas({clientX:ptr.x,clientY:ptr.y});
  if(tool==='sauce'){if(inside(c.x,c.y,DR)){if(lastPt)smear(lastPt,c);else smear(c,c);lastPt=c}else lastPt=null;toolEl&&toolEl.classList.toggle('dip',!!lastPt)}
  else{if(inside(c.x,c.y,DR+20))sprinkle(c.x,c.y)}
  pg1Ready()}
 sauceSpot.addEventListener('pointerdown',e=>{e.preventDefault();pickTool('sauce',e)});
 cheeseSpot.addEventListener('pointerdown',e=>{e.preventDefault();pickTool('cheese',e)});
 pizza.addEventListener('pointerdown',toolStart);
 /* the cheese keeps falling while she holds still */
 sprT=setInterval(()=>{if(S!==session){clearInterval(sprT);return}if(ptr&&tool==='cheese'&&phase==='build'&&pg===1)work()},45);
 /* ----- drag a topping from the tray onto the pizza ----- */
 function makeRail(rail,list){list.forEach(([id,key])=>{const b=document.createElement('button');b.className='pzIng';b.setAttribute('aria-label',id);b.innerHTML=pic(key);
   b.addEventListener('pointerdown',e=>{if(phase!=='build'||held)return;e.preventDefault();grab(id,key,e)});rail.append(b)})}
 function grab(name,key,e){const ghost=div('pzHeld');ghost.innerHTML=pic(key);host.append(ghost);held={ghost,name,key};moveHeld(e);sound('tap');say(name+'.')}
 function moveHeld(e){if(!held)return;held.ghost.style.left=e.clientX+'px';held.ghost.style.top=e.clientY+'px';held.ghost.classList.toggle('over',onPizza(e))}
 function placeTop(c,name,key){let {x,y}=c;const d=Math.hypot(x-CX,y-CY);if(d>TR){x=CX+(x-CX)*TR/d;y=CY+(y-CY)*TR/d}
  const s=document.createElement('span');s.className='pzTop';s.style.left=(x/520*100)+'%';s.style.top=(y/520*100)+'%';s.style.rotate=(Math.random()*40-20)+'deg';s.innerHTML=pic(key);topsEl.append(s);
  if(!calm())s.animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1.15)',offset:.7},{transform:'translate(-50%,-50%) scale(1)'}],{duration:300,easing:'cubic-bezier(.2,1.5,.4,1)'});thunk()}
 function dropHeld(e){if(!held)return;if(onPizza(e))placeTop(toCanvas(e),held.name,held.key);held.ghost.remove();held=null}
 addEventListener('pointermove',e=>{if(S!==session)return;if(held){moveHeld(e);return}
  if(toolEl&&phase==='build'){moveTool(e.clientX,e.clientY);if(ptr&&(ptr.id===e.pointerId)){ptr.x=e.clientX;ptr.y=e.clientY;work()}}});
 const up=e=>{if(S!==session)return;if(held){dropHeld(e);return}ptr=null;lastPt=null;toolEl&&toolEl.classList.remove('dip')};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 /* ----- two pages: 1) sauce + cheese from the bowls  2) toppings ----- */
 function dropTool(){tool=null;ptr=null;toolEl&&toolEl.remove();toolEl=null;sauceSpot.classList.remove('on');cheeseSpot.classList.remove('on')}
 function pg1Ready(){if(pg===1&&sauceN>60&&cheeseN>40)next.classList.add('pulse')}
 function showPage(n){pg=n;held=null;dropTool();railL.replaceChildren();railR.replaceChildren();next.classList.remove('pulse');host.classList.toggle('pg2',n===2);
  sauceSpot.hidden=cheeseSpot.hidden=n!==1;
  const want=n===2?'img/pz_table_clean.webp':'img/pz_table2.webp';if(!bg.src.endsWith(want)){bg.onerror=()=>{bg.onerror=null;bg.src='img/pz_table2.webp'};bg.src=want}
  if(n===1){back.hidden=true;next.hidden=false;sauceSpot.classList.add('hint');say('Tap the sauce, then spread it with the spoon!');pg1Ready()}
  else{makeRail(railL,PZ_P2L);makeRail(railR,PZ_P2R);back.hidden=false;next.hidden=false;next.classList.add('pulse');say('Add as many toppings as you want!')}}
 sauceSpot.addEventListener('pointerdown',()=>{sauceSpot.classList.remove('hint');if(sauceN<1)cheeseSpot.classList.remove('hint')});
 cheeseSpot.addEventListener('pointerdown',()=>cheeseSpot.classList.remove('hint'));
 /* after some sauce, point at the cheese */
 const cheeseHint=setInterval(()=>{if(S!==session||phase!=='build'){clearInterval(cheeseHint);return}if(pg===1&&sauceN>60&&cheeseN<1&&tool==='sauce'&&!ptr){cheeseSpot.classList.add('hint');clearInterval(cheeseHint)}},400);
 back.onclick=()=>{if(phase!=='build'||pg!==2)return;sound('tap');showPage(1)};
 next.onclick=()=>{if(phase!=='build')return;next.classList.remove('pulse');sound('tap');if(pg===1)showPage(2);else bake()};
 showPage(1);
 /* ----- bake: onto the peel, slide into the brick oven, bake, peel it back out ----- */
 const OV={x:470,y:902,w:330};
 function ovenXform(ix,iy,iw,tilt){const p=coverPt(bg,ix,iy),r=pizza.getBoundingClientRect(),w=r.width,cx=r.left+w/2,cy=r.top+r.height/2;
  return `translate(${(p.x-cx).toFixed(1)}px,${(p.y-cy).toFixed(1)}px) scale(${(iw*p.s/w).toFixed(3)}) rotateX(${tilt}deg)`}
 function bake(){if(phase!=='build')return;phase='oven';held=null;dropTool();railL.hidden=railR.hidden=true;back.hidden=next.hidden=true;sauceSpot.hidden=cheeseSpot.hidden=true;wrap.style.transition='none';host.classList.remove('pg2');void wrap.offsetHeight;wrap.style.transition='';sound('tap');
  pizza.classList.add('tilt');pizza.style.transform='none';bg.style.objectPosition='50% 50%';bg.src='img/pz_oven.webp';say('Into the oven!');
  const go=()=>{if(S!==session)return;
   const T0='translate(0,0) scale(1) rotateX(0deg)',T1=ovenXform(470,1220,430,62),T2=ovenXform(OV.x,OV.y,OV.w,70);
   const quick=calm();
   peel.classList.add('on');
   const a1=pizza.animate([{transform:T0},{transform:T1}],{duration:quick?1:700,fill:'forwards',easing:'ease-in-out'});
   a1.onfinish=()=>{if(S!==session)return;noise(.9,{type:'bandpass',f:300,fto:900,g:.05});
    const a2=pizza.animate([{transform:T1},{transform:T2}],{duration:quick?1:1000,fill:'forwards',easing:'cubic-bezier(.45,0,.35,1)'});
    a2.onfinish=()=>{if(S!==session)return;
     /* peel slides back out, the pizza stays on the oven floor */
     const pa=peel.animate([{transform:'translateZ(-16px) translateY(0)',opacity:1},{transform:'translateZ(-16px) translateY(70%)',opacity:0}],{duration:quick?1:550,fill:'forwards',easing:'ease-in'});
     pa.onfinish=()=>{peel.classList.remove('on');peel.getAnimations().forEach(x=>x.cancel())};
     cook(T2)}}};
  requestAnimationFrame(()=>requestAnimationFrame(go))}
 function cook(T2){pizza.classList.add('baking');let crack=0;const cr=setInterval(()=>{if(S!==session||phase!=='oven'){clearInterval(cr);return}noise(.06,{type:'highpass',f:2500+rand(2000),g:.025});if(++crack>40)clearInterval(cr)},90);
  noise(3.2,{type:'lowpass',f:220,fto:150,g:.05});
  after(()=>{melt();pizza.classList.add('baked')},500);
  after(()=>{clearInterval(cr);ding();twinkle(6);say('Yum, it smells so good!');
   peel.classList.add('on');peel.animate([{transform:'translateZ(-16px) translateY(70%)',opacity:0},{transform:'translateZ(-16px) translateY(0)',opacity:1}],{duration:calm()?1:450,fill:'forwards',easing:'ease-out'}).onfinish=()=>{if(S!==session)return;
    pizza.classList.remove('baking');
    const out=pizza.animate([{transform:T2},{transform:'translate(0,0) scale(1) rotateX(0deg)'}],{duration:calm()?1:1000,fill:'forwards',easing:'cubic-bezier(.45,0,.35,1)'});
    out.onfinish=()=>{if(S!==session)return;peel.classList.remove('on');peel.getAnimations().forEach(x=>x.cancel());out.commitStyles?.();out.cancel();pizza.style.transform='none';toCounter()}}},3600)}
 /* her own sauce, cheese and toppings bake: crust goes golden, cheese melts together and browns in spots */
 const BAKE={base:'sepia(.55) saturate(1.35) hue-rotate(-10deg) brightness(.95)',sauce:'brightness(.85) saturate(1.15)',top:'brightness(.93) saturate(1.2)'};
 function melt(){const tmp=document.createElement('canvas');tmp.width=tmp.height=520;tmp.getContext('2d').drawImage(cheeseCv,0,0);
  const m=document.createElement('canvas');m.width=m.height=520;const M=m.getContext('2d');
  M.save();M.beginPath();M.arc(CX,CY,SR+2,0,7);M.clip();
  M.filter='blur(7px)';for(let k=0;k<4;k++)M.drawImage(tmp,0,0);M.filter='none';
  M.globalCompositeOperation='source-in';let gr=M.createRadialGradient(CX-60,CY-70,20,CX,CY,SR);gr.addColorStop(0,'#FFF1C4');gr.addColorStop(.6,'#F8DF98');gr.addColorStop(1,'#EFC870');M.fillStyle=gr;M.fillRect(0,0,520,520);
  M.globalCompositeOperation='source-atop';
  for(let k=0;k<60;k++){const x=CX+(Math.random()-.5)*2*SR,y=CY+(Math.random()-.5)*2*SR,r=5+Math.random()*15,g2=M.createRadialGradient(x,y,1,x,y,r);g2.addColorStop(0,Math.random()<.45?'#C27A22d0':'#E3A646b0');g2.addColorStop(1,'#E3A64600');M.fillStyle=g2;M.beginPath();M.arc(x,y,r,0,7);M.fill()}
  for(let k=0;k<40;k++){const x=CX+(Math.random()-.5)*2*SR,y=CY+(Math.random()-.5)*2*SR;M.fillStyle='#FFF8DD99';M.beginPath();M.ellipse(x,y,6+Math.random()*8,3+Math.random()*4,Math.random()*3,0,7);M.fill()}
  M.globalAlpha=.28;M.drawImage(tmp,0,0);M.restore();
  const fresh=cheeseCv.cloneNode();fresh.getContext('2d').drawImage(m,0,0);fresh.style.opacity=0;fresh.style.transition='opacity 2.2s';cheeseCv.after(fresh);requestAnimationFrame(()=>requestAnimationFrame(()=>{fresh.style.opacity=1}));
  setTimeout(()=>{cc.clearRect(0,0,520,520);cc.drawImage(m,0,0);fresh.remove()},2300);
  base.style.transition=sauceCv.style.transition='filter 2.4s';base.style.filter=BAKE.base+' drop-shadow(0 8px 10px #0005)';sauceCv.style.filter=BAKE.sauce;
  pizza.querySelectorAll('.pzSide').forEach(e=>{e.style.transition='filter 2.4s';e.style.filter='brightness(.82) saturate(1.25)'});
  topsEl.style.transition='filter 2.4s';topsEl.style.filter=BAKE.top}
 /* ----- counter: cut into slices, eat or feed ----- */
 function toCounter(){phase='cut';bg.style.objectPosition='50% 50%';
  const pals=['dog','cat','bunny','bear','monkey','pig'];for(let i=0;i<2;i++){const a=pals.splice(Math.floor(Math.random()*pals.length),1)[0],f=div('pzFriend '+(i?'r':'l'));f.dataset.animal=a;f.innerHTML=em(a);friendsEl.append(f)}
  /* counter picture (from behind the counter): stool seats at x 265 / 670, y ~800; countertop y 955-1435. Pizza lies on the counter, seen at an angle; friends sit on the stools */
  const place=()=>{if(S!==session)return;const hr=host.getBoundingClientRect();
   [...friendsEl.children].forEach((f,i)=>{const p=coverPt(bg,i?670:265,835),w=330*p.s;f.style.cssText=`left:${p.x-hr.left-w/2}px;top:${p.y-hr.top-w*.92}px;width:${w}px;height:${w}px;bottom:auto;max-width:none`});
   const r=pizza.getBoundingClientRect(),cur=pizza.style.transform;pizza.style.transition='none';pizza.style.transform='none';const r0=pizza.getBoundingClientRect();pizza.style.transform=cur;void pizza.offsetWidth;
   const p=coverPt(bg,470,1200);CT.k=640*p.s/r0.width;pizza.style.transition='transform .6s ease';pizza.style.transform=`translate(${p.x-(r0.left+r0.width/2)}px,${p.y-(r0.top+r0.height/2)}px) scale(${CT.k}) rotateX(${CT.t}deg)`};
  bg.onerror=()=>{bg.onerror=null;bg.src='img/pz_counter.webp';CT.t=0};bg.onload=()=>{bg.onload=null;place()};bg.src='img/pz_counter2.webp';addEventListener('resize',()=>{if(phase==='cut'||phase==='eat')place()});
  say('Tap the pizza to cut it!');pizza.style.cursor='pointer';
  pizza.addEventListener('pointerdown',cutTap)}
 function cutTap(e){if(phase!=='cut')return;phase='eat';pizza.removeEventListener('pointerdown',cutTap);pizza.querySelectorAll('.pzSide').forEach(e=>e.remove());pizza.classList.add('cutDone');
  const flat=document.createElement('canvas');flat.width=flat.height=520;const F=flat.getContext('2d');F.save();F.beginPath();F.arc(CX,CY,DR,0,7);F.clip();
  F.filter=BAKE.base;try{F.drawImage(base,0,0,520,520)}catch{}F.filter=BAKE.sauce;F.drawImage(sauceCv,0,0);F.filter='none';F.drawImage(cheeseCv,0,0);F.filter=BAKE.top;
  const pr=pizza.getBoundingClientRect();
  [...topsEl.children].forEach(t=>{const im=t.querySelector('img');const cx=parseFloat(t.style.left)/100*520,cy=parseFloat(t.style.top)/100*520,w=.15*520;F.save();F.translate(cx,cy);F.rotate((parseFloat(t.style.rotate)||0)*Math.PI/180);try{F.drawImage(im,-w/2,-w/2,w,w)}catch{}F.restore()});F.restore();
  const url=flat.toDataURL();base.style.visibility='hidden';topsEl.replaceChildren();sauceCv.remove();cheeseCv.remove();
  const N=6;slices=[];for(let k=0;k<N;k++){const sl=div('pzSlice');sl.style.backgroundImage=`url(${url})`;
   let pts='50% 50%';for(let j=0;j<=4;j++){const a=((k+j/4)/N)*6.2832-1.5708;pts+=`,${(50+50*Math.cos(a)).toFixed(1)}% ${(50+50*Math.sin(a)).toFixed(1)}%`}
   sl.style.clipPath=`polygon(${pts})`;sl.dataset.k=k;pizza.append(sl);slices.push(sl);
   const mid=((k+.5)/N)*6.2832-1.5708;sl._dx=Math.cos(mid);sl._dy=Math.sin(mid);
   sl.addEventListener('pointerdown',ev=>sliceGrab(ev,sl))}
  thunk();tone(300,{to:150,d:.12,g:.05});if(!calm())slices.forEach(s=>s.animate([{transform:'scale(1)'},{transform:`translate(${s._dx*5}px,${s._dy*5}px) scale(.96)`}],{duration:300,fill:'forwards'}));
  say('Eat a slice, or drag one to a friend!')}
 let drag=null;const CT={k:1,t:46};const loc=(dx,dy)=>[dx/CT.k,dy/(CT.k*Math.cos(CT.t*Math.PI/180))];
 function sliceGrab(e,sl){if(phase!=='eat'||sl.dataset.gone)return;e.preventDefault();e.stopPropagation();drag={sl,sx:e.clientX,sy:e.clientY,moved:false};sl.style.zIndex=20;wrap.style.zIndex=6;try{sl.setPointerCapture(e.pointerId)}catch{}}
 addEventListener('pointermove',e=>{if(S!==session||!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.hypot(dx,dy)>6)drag.moved=true;drag.sl.getAnimations().forEach(a=>a.cancel());const [lx,ly]=loc(dx,dy);drag.sl.style.transform=`translate(${lx}px,${ly}px) scale(1.04)`});
 function sliceUp(e){if(S!==session||!drag)return;setTimeout(()=>{wrap.style.zIndex=''},500);const sl=drag.sl,fr=animalAt(e.clientX,e.clientY);const moved=drag.moved;drag=null;
  if(fr){feed(sl,fr)}else{eatSlice(sl,moved)}}
 addEventListener('pointerup',sliceUp);
 function animalAt(x,y){for(const f of friendsEl.children){const r=f.getBoundingClientRect();if(x>=r.left-20&&x<=r.right+20&&y>=r.top-20&&y<=r.bottom+30)return f}return null}
 function eatSlice(sl,moved){if(sl.dataset.gone)return;sl.dataset.gone=1;chew();if(!calm())sl.animate([{transform:sl.style.transform||'none',opacity:1},{transform:`translate(${loc(0,innerHeight*.35)[0]}px,${loc(0,innerHeight*.35)[1]}px) scale(1.3)`,opacity:0}],{duration:480,easing:'ease-in'});setTimeout(()=>sl.remove(),400);done()}
 function feed(sl,fr){if(sl.dataset.gone)return;sl.dataset.gone=1;const a=fr.dataset.animal;animalSnd(a);chew();
  const fr2=fr.getBoundingClientRect(),pr=pizza.getBoundingClientRect();
  if(!calm()){const [fx,fy]=loc(fr2.left+fr2.width/2-(pr.left+pr.width/2),fr2.top+fr2.height*.55-(pr.top+pr.height/2));sl.animate([{transform:sl.style.transform||'none',opacity:1},{transform:`translate(${fx}px,${fy}px) scale(.35)`,opacity:0}],{duration:480,easing:'ease-in'});
   fr.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-10px) scale(1.12) rotate(-5deg)'},{transform:'translateY(0) scale(1.08) rotate(5deg)'},{transform:'translateY(0) scale(1)'}],{duration:600})}
  setTimeout(()=>sl.remove(),400);done()}
 function done(){if(slices.some(s=>!s.dataset.gone))return;phase='over';if(!calm()){fxConfetti(120);pops(8)}sfx('clap',{g:.5})||cheer();stars();
  friendsEl.querySelectorAll('.pzFriend').forEach((f,i)=>{if(!calm())f.animate([{transform:'translateY(0)'},{transform:'translateY(-22px)'},{transform:'translateY(0)'}],{duration:700,delay:i*140})});
  say(praiseLine());replayBtn(host,pizzaAgain)}
 }

/* ---------- Mac n Cheese: kitchen → sink (fill) → stove (boil, salt, noodles, stir) → sink (drain) → stove (milk, cheese, mix) → table (scoop, eat or feed two friends) → back to the start. ‹ › arrows between steps; a finished step moves on by itself after a few seconds. ---------- */
const MAC_STEPS=['start','water','boil','salt','pasta','stir','strain','milk','cheese','mix','scoop','eat'];
/* sink + stove pictures were made taller (tiles added on top, E rows) so the whole width fits a phone */
const MAC_SCENES={kitchen:{src:'mac_kitchen',ih:1672,E:0,ax:0},sink:{src:'mac_sink',ih:2052,E:380,ax:.5},stove:{src:'mac_stove',ih:2052,E:380,ax:.5},table:{src:'mac_table',ih:1672,E:0,ax:.5}};
const MAC_AT={start:'kitchen',water:'sink',boil:'stove',salt:'stove',pasta:'stove',stir:'stove',strain:'sink',milk:'stove',cheese:'stove',mix:'stove',scoop:'table',eat:'table'};
const MAC_BURNERS=[[267,885],[267,530],[671,530],[671,885]],MAC_KNOBS=[[209,1156],[383,1156],[556,1156],[729,1156]];
const MAC_POT={water:[400,860,400],strain:[222,880,320],stove:[267,885,390]};
const MAC_PALS=['dog','cat','bunny','bear','monkey','pig','elephant','hippo'];
const MAC_DRAIN=[470,930];
function macncheese(){
 const host=el('gameChoices'),S=session;host.className='macHost';el('gamePrompt').textContent='';el('gameFeedback').textContent='';el('gameProgress').textContent='';
 host.innerHTML=`<div class="mcScene"><img class="mcBg" alt="" draggable="false"><div class="mcLay"></div></div>`+
  `<button class="pzNav pzBack" aria-label="Go back">‹</button><button class="pzNav pzNext" aria-label="Next step">›</button>`;
 const scene=host.querySelector('.mcScene'),bgI=host.querySelector('.mcBg'),lay=host.querySelector('.mcLay'),back=host.querySelector('.pzBack'),next=host.querySelector('.pzNext');
 const say=t=>{speak([t],true);lastPrompt=[t]};
 const mk=(cls,html,parent=lay)=>{const d=div(cls,html);parent.append(d);return d};
 const at=(e,x,y,w,h)=>{e.style.left=(x/9.41)+'%';e.style.top=(y/16.72)+'%';if(w!=null)e.style.width=(w/9.41)+'%';if(h!=null)e.style.height=(h/16.72)+'%'};
 /* ---------- scene fitting: the background and everything on it scale together ---------- */
 let sceneName='';
 function layout(){const sc=MAC_SCENES[sceneName];if(!sc||!scene.isConnected)return;const r=scene.getBoundingClientRect(),W=r.width,H=r.height;
  const s=Math.max(W/941,H/sc.ih),iw=941*s,ih=sc.ih*s,l=(W-iw)*sc.ax,t=H-ih;
  bgI.style.cssText=`left:${l}px;top:${t}px;width:${iw}px;height:${ih}px`;
  lay.style.cssText=`left:${l}px;top:${t+sc.E*s}px;width:${iw}px;height:${1672*s}px`}
 addEventListener('resize',()=>{if(S===session)layout()});
 function showScene(n,apply){if(n===sceneName){apply&&apply();return}const go=()=>{sceneName=n;bgI.src=`img/${MAC_SCENES[n].src}.webp`;scene.dataset.scene=n;apply&&apply();layout()};
  if(calm()||!sceneName){go();return}
  scene.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>{if(S!==session)return;go();scene.animate([{opacity:0},{opacity:1}],{duration:260,fill:'forwards'})}}
 /* ---------- objects ---------- */
 const kPot=mk('mcSpot mcAt kPot');at(kPot,105,745,260,240);
 const faucet=mk('mcSpot mcAt mcFaucet');at(faucet,470,420,340,420);
 const stream=mk('mcStream');at(stream,357,535,30,240);
 const drain=mk('mcDrain mcAt');at(drain,MAC_DRAIN[0],MAC_DRAIN[1],230,230);
 const outflow=mk('mcOutflow');
 const fall=mk('mcPour',`<svg viewBox="330 780 210 220" aria-hidden="true"><path class="w" d="M379 826 Q404 880 379 938 C410 946 440 952 466 958 Q486 930 474 904 C448 888 418 862 379 826 Z"/><path class="f" d="M392 850 C420 875 445 895 468 922"/><path class="f" d="M392 905 C420 915 445 925 468 940"/><path class="f" d="M394 878 C422 893 446 908 470 930"/><circle class="s" cx="470" cy="930" r="30"/></svg>`);at(fall,330,780,210,220);
 const knobs=MAC_KNOBS.map(([x,y],i)=>{const k=mk('mcKnob mcAt','<i></i>');at(k,x,y,90,90);return k});
 const flames=MAC_BURNERS.map(([x,y])=>{const f=mk('mcFlame mcAt',Array.from({length:16},(_,i)=>`<i style="--a:${i*22.5}deg"></i>`).join(''));at(f,x,y,210,210);return f});
 const pot=mk('mcPot mcAt',`<svg viewBox="-30 0 260 200" aria-hidden="true"><g stroke="#2B2230" stroke-width="5"><rect x="-27" y="84" width="44" height="32" rx="14" fill="#E2373D"/><rect x="183" y="84" width="44" height="32" rx="14" fill="#E2373D"/><circle cx="100" cy="100" r="96" fill="#E2373D"/><circle cx="100" cy="100" r="84" fill="#C3C8D2"/></g><path d="M30 52 A88 88 0 0 1 98 13" fill="none" stroke="#FF8D92" stroke-width="5" stroke-linecap="round"/></svg><canvas width="360" height="360"></canvas>`);
 const cv=pot.querySelector('canvas'),g=cv.getContext('2d');
 /* table scene: front-view red pot full of mac, the red bowl, two friends on the chairs */
 const tPot=mk('mcTPot mcAt',`<img src="img/mac_potred.webp" alt="" draggable="false"><div class="mcPotClip"><img class="mcPotFill" src="img/mac_fill.webp" alt="" draggable="false"></div><img src="img/mac_potfront.webp" alt="" draggable="false">`);
 const potFill=tPot.querySelector('.mcPotFill');at(tPot,250,1268,300);
 const bowl=mk('mcBowl mcAt',`<img src="img/bk_bowl.webp" alt="" draggable="false"><div class="mcFillClip"><img class="mcFill" src="img/mac_fill.webp" alt="" draggable="false"></div><img src="img/mac_bowlfront.webp" alt="" draggable="false">`);
 const fillI=bowl.querySelector('.mcFill');
 let pals=[];
 const seats=[290,648].map(x=>{const s=mk('mcSeat','<img alt="" draggable="false">');at(s,x-175,860,350,298);return s});
 function pickPals(){pals=[...MAC_PALS].sort(()=>Math.random()-.5).slice(0,2);seats.forEach((s,i)=>{s.dataset.animal=pals[i];s.querySelector('img').src=`img/${pals[i]}.webp`})}
 pickPals();
 /* tools stand on the counter behind the stove */
 const TOOLS={salt:{html:pic('salt'),w:165},pasta:{html:`<img src="img/bk_bowl.webp" alt="" draggable="false"><img class="mcDry" src="img/mac_dry.webp" alt="" draggable="false">`,w:190},stir:{html:pic('mac_spoon'),w:125},mix:{html:pic('mac_spoon'),w:125},milk:{html:pic('milk'),w:185},cheese:{html:pic('mac_shred'),w:195}};
 const TOOL_HOME=[730,322];
 const toolEl=mk('mcTool mcAt');
 const milkStream=mk('mcMilkStream','',host);
 /* ---------- state ---------- */
 const st={water:0,tap:false,burn:[false,false,false,false],heat:0,boil:false,salt:0,nood:[],cooked:0,spin:0,stirA:0,milk:0,milkAt:[180,180],shreds:[],melt:0,mixA:0,fill:0,potLeft:1,bites:0,bubbles:[],ripples:[],grains:[],drain:0,draining:false};
 let phase='',idx=0,tapSnd=null,autoT=0,doneFlag=false;
 const PR={start:"Let's make mac and cheese! Tap the pot.",water:'Turn on the water!',boil:'Turn on the stove!',salt:'Shake in some salt!',pasta:'Pour in the noodles!',stir:'Stir the noodles!',strain:'Pour out the water!',milk:'Pour in the milk!',cheese:'Sprinkle in the cheese!',mix:'Mix it all up!',scoop:'Scoop it into the bowl!',eat:'Feed your friends, or take a bite!'};
 const I=n=>MAC_STEPS.indexOf(n);
 /* step finished: pulse the arrow and move on by itself after 6 seconds */
 function stepDone(){doneFlag=true;next.classList.add('pulse');armAuto()}
 function armAuto(){clearTimeout(autoT);if(!doneFlag||phase==='eat'||phase==='over')return;const ph=phase;autoT=setTimeout(()=>{if(S===session&&phase===ph&&!held)goNext()},6000)}
 /* noodles live in pot-canvas units: centre 180,180, inside radius ~160 */
 function addNoodle(px,py){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*142;let tx=180+Math.cos(a)*r,ty=180+Math.sin(a)*r;tx=tx*.85+px*.15;ty=ty*.85+py*.15;st.nood.push({x:px,y:py,tx,ty,a:Math.random()*6.283,va:(Math.random()-.5)*.03,w:.9+Math.random()*.25})}
 function fillNoodles(n=80){while(st.nood.length<n){addNoodle(180,180);const k=st.nood[st.nood.length-1];k.x=k.tx;k.y=k.ty}}
 function addShred(px,py,spread=30){const a=Math.random()*6.283,r=Math.random()*spread;st.shreds.push({x:Math.max(30,Math.min(330,px+Math.cos(a)*r)),y:Math.max(30,Math.min(330,py+Math.sin(a)*r)),a:Math.random()*6.283,l:14+Math.random()*10})}
 /* sync state when jumping with the arrows: earlier steps done, this step and later ones fresh */
 function sync(i){
  st.water=(i>I('water')&&i<=I('strain'))?1:0;st.tap=false;stopTap();
  const on=i>I('boil')&&i<I('strain');st.burn=[on,false,false,false];st.heat=on?8:0;st.boil=on;
  if(i<=I('pasta'))st.nood=[];else fillNoodles();
  st.cooked=i>I('stir')?1:0;st.stirA=0;
  st.milk=i>I('milk')?1:0;st.milkAt=[180,180];
  if(i<=I('cheese'))st.shreds=[];else if(st.shreds.length<50){for(let k=0;k<70;k++)addShred(40+Math.random()*280,40+Math.random()*280,0)}
  st.melt=i>I('mix')?1:0;st.mixA=0;
  st.fill=i>I('scoop')?1:0;st.potLeft=i>I('scoop')?0:1;st.bites=0;st.salt=0;st.grains=[];st.draining=false;st.drain=0;st.scooping=false;st.pastaDone=st.cookDone=st.mixDone=st.milkDone=false;
  doneFlag=false;clearTimeout(autoT);milkStream.classList.remove('on')}
 function setPhase(ph){phase=ph;idx=I(ph);back.hidden=idx<=0;next.hidden=ph==='eat';next.classList.remove('pulse');sync(idx);
  const T=TOOLS[ph];toolEl.hidden=true;held=null;
  showScene(MAC_AT[ph],()=>{if(phase!==ph)return;scene.dataset.step=ph;
   const pp=MAC_AT[ph]==='sink'?(ph==='strain'?MAC_POT.strain:MAC_POT.water):MAC_POT.stove;at(pot,pp[0],pp[1],pp[2]*1.3,pp[2]);pot.style.transform='';pot.getAnimations().forEach(a=>a.cancel());
   pot.classList.toggle('hot',st.heat>0);outflow.classList.remove('on');fall.classList.remove('on');drain.classList.remove('on');
   knobs.forEach((k,i)=>{k.classList.toggle('on',st.burn[i]);k.classList.toggle('hint',ph==='boil'&&i===0)});flames.forEach((f,i)=>f.classList.toggle('on',st.burn[i]));
   faucet.classList.toggle('hint',ph==='water');kPot.classList.toggle('hint',ph==='start');pot.classList.toggle('hint',ph==='strain');
   toolEl.hidden=!T;if(T){toolEl.innerHTML=T.html;toolEl.dataset.k=ph;homeTool(true);toolEl.classList.add('hint')}
   /* table */
   tPot.style.transition='';tPot.style.opacity=st.potLeft?1:0;setPotFill();setFill(st.fill);
   if(ph==='eat')at(bowl,470,1290,250);else at(bowl,700,1282,230);
   tPot.classList.toggle('hint',ph==='scoop');seats.forEach(s=>s.classList.toggle('hint',ph==='eat'))});
  say(PR[ph]||'')}
 const setFill=f=>{fillI.style.transform=`translateY(${((1-f)*46).toFixed(1)}%)`};
 const setPotFill=()=>{potFill.style.transform=`translateY(${((1-st.potLeft)*44).toFixed(1)}%)`};
 /* ---------- drawing the pot from above ---------- */
 const lerp=(a,b,t)=>a+(b-a)*t,mixC=(c1,c2,t)=>`rgb(${c1.map((v,i)=>Math.round(lerp(v,c2[i],t))).join(',')})`;
 let lastT=performance.now(),steamT=0;
 function frame(now){if(S!==session)return;requestAnimationFrame(frame);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  /* faucet running: slow fill */
  if(st.tap){st.water=Math.min(1,st.water+dt*.16);if(Math.random()<.6)st.ripples.push({x:146+Math.random()*12,y:72+Math.random()*10,r:3,l:1});if(st.water>=1){st.tap=false;stopTap();faucet.classList.remove('on');ding();say('The pot is full!');stepDone()}}
  /* heating up: a few tiny bubbles, then more, then a rolling boil (about 7 seconds) */
  if(st.burn[0]&&st.water>.3&&!st.boil){st.heat+=dt;if(st.heat>7){st.boil=true;say("It's boiling!");if(phase==='boil')stepDone()}}
  if(st.draining){st.drain=Math.min(1,st.drain+dt*.5);st.water=Math.max(0,1-st.drain)}
  steamT-=dt;const steamy=(st.burn[0]&&st.water>.3&&st.heat>3)||st.draining;
  if(steamy&&steamT<=0&&!calm()&&sceneName!=='table'){steamT=st.draining?.07:(st.boil?.3:.8);puff()}
  draw(dt)}
 function surface(C,r,cx,cy,col,edge){C.fillStyle=col;C.beginPath();C.arc(cx,cy,r,0,7);C.fill();C.strokeStyle=edge;C.lineWidth=5;C.beginPath();C.arc(cx,cy,r-2,0,7);C.stroke()}
 function draw(dt){const C=g;C.clearRect(0,0,360,360);C.save();C.beginPath();C.arc(180,180,178,0,7);C.clip();
  /* steel bottom */
  let gr=C.createRadialGradient(150,140,20,180,180,190);gr.addColorStop(0,'#E4E7ED');gr.addColorStop(1,'#A5ACBA');C.fillStyle=gr;C.fillRect(0,0,360,360);
  C.strokeStyle='#ffffff55';C.lineWidth=2;[60,110,150].forEach(r=>{C.beginPath();C.arc(180,180,r,0,7);C.stroke()});
  /* milk / cheese sauce spreading out from where it was poured */
  if(st.milk>0||st.melt>0){const m=Math.max(st.milk,st.melt),r=40+140*Math.min(1,m*1.15),cx=lerp(st.milkAt[0],180,Math.min(1,m*1.3)),cy=lerp(st.milkAt[1],180,Math.min(1,m*1.3));
   surface(C,r,cx,cy,mixC([250,244,226],[240,150,32],st.melt),st.melt>.5?'#ffd27a':'#ffffff')}
  /* water: the surface grows to the walls as the pot fills; while draining it slides to the pouring side */
  const wr=st.water>0?50+130*st.water:0,dx=st.draining?70*Math.min(1,st.drain*2):0,dy=0;
  if(st.water>0){const a=.3+.35*st.water;surface(C,wr,180+dx,180+dy,`rgba(64,160,232,${a})`,'rgba(255,255,255,.75)')}
  /* noodles */
  const base=st.melt>0?mixC([251,230,160],[247,164,38],st.melt):mixC([243,211,104],[251,230,160],st.cooked),edge=st.melt>0?mixC([150,105,30],[176,98,14],st.melt):'#8E6418';
  const roll=st.boil&&st.water>.3;
  st.nood.forEach(n=>{n.x+=(n.tx-n.x)*Math.min(1,dt*5);n.y+=(n.ty-n.y)*Math.min(1,dt*5);if(roll){n.a+=n.va;n.tx+=(Math.random()-.5)*.6;n.ty+=(Math.random()-.5)*.6;const d=Math.hypot(n.tx-180,n.ty-180);if(d>150){n.tx=180+(n.tx-180)*150/d;n.ty=180+(n.ty-180)*150/d}}
   const c=Math.cos(st.spin),s=Math.sin(st.spin),x=180+(n.x-180)*c-(n.y-180)*s,y=180+(n.x-180)*s+(n.y-180)*c;
   C.save();C.translate(x,y);C.rotate(n.a+st.spin);const k=n.w*(1+.16*st.cooked);C.scale(k,k);C.lineCap='round';
   C.beginPath();C.arc(0,0,13,.2,3.35);C.strokeStyle=edge;C.lineWidth=15;C.stroke();C.strokeStyle=base;C.lineWidth=10.5;C.stroke();
   C.beginPath();C.arc(0,0,14.5,1.1,2.3);C.strokeStyle='#ffffff99';C.lineWidth=2.6;C.stroke();C.restore()});
  /* water over them */
  if(st.water>0){C.fillStyle=`rgba(80,170,240,${.08+.1*st.water})`;C.beginPath();C.arc(180+dx,180+dy,wr,0,7);C.fill()}
  /* cheese shreds melting */
  if(st.shreds.length&&st.melt<1){C.globalAlpha=1-st.melt;st.shreds.forEach(h=>{const c=Math.cos(st.spin),s=Math.sin(st.spin),x=180+(h.x-180)*c-(h.y-180)*s,y=180+(h.x-180)*s+(h.y-180)*c;C.save();C.translate(x,y);C.rotate(h.a+st.spin);C.fillStyle='#B86E0E';C.beginPath();C.roundRect?C.roundRect(-3.5,-h.l/2-1,7,h.l+2,3.5):C.rect(-3.5,-h.l/2-1,7,h.l+2);C.fill();C.fillStyle='#FFB52E';C.beginPath();C.roundRect?C.roundRect(-2.5,-h.l/2,5,h.l,2.5):C.rect(-2.5,-h.l/2,5,h.l);C.fill();C.restore()});C.globalAlpha=1}
  /* bubbles: a few while heating, lots at the boil */
  if(st.burn[0]&&st.water>.3){const rate=st.boil?3:st.heat>4?.6:st.heat>1.5?.2:0;let n=rate;while(n>0){if(Math.random()<n)st.bubbles.push({x:180+(Math.random()-.5)*2*wr*.9,y:180+(Math.random()-.5)*2*wr*.9,r:1.5,m:st.boil?5+Math.random()*9:2+Math.random()*4,l:1});n-=1}}
  st.bubbles=st.bubbles.filter(b=>{if(Math.hypot(b.x-180,b.y-180)>wr-6)return false;b.r+=(b.m-b.r)*.15;b.l-=dt*1.6;C.strokeStyle=`rgba(255,255,255,${Math.max(0,b.l)*.9})`;C.lineWidth=2.5;C.beginPath();C.arc(b.x,b.y,b.r,0,7);C.stroke();return b.l>0});
  /* ripples where water or milk lands */
  st.ripples=st.ripples.filter(r=>{r.r+=dt*70;r.l-=dt*1.8;C.strokeStyle=`rgba(255,255,255,${Math.max(0,r.l)*.85})`;C.lineWidth=3;C.beginPath();C.ellipse(r.x,r.y,r.r,r.r*.85,0,0,7);C.stroke();return r.l>0});
  /* salt grains dissolving */
  st.grains=st.grains.filter(q=>{q.l-=dt*.9;C.fillStyle=`rgba(120,130,150,${Math.max(0,q.l)*.6})`;C.fillRect(q.x-3,q.y-3,6,6);C.fillStyle=`rgba(255,255,255,${Math.max(0,q.l)})`;C.fillRect(q.x-2,q.y-2,4,4);return q.l>0});
  C.restore();
  gr=C.createRadialGradient(180,180,140,180,180,182);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#0005');C.fillStyle=gr;C.beginPath();C.arc(180,180,180,0,7);C.fill()}
 function puff(){const p=mk('mcSteamPuff');const pr=pot.getBoundingClientRect(),lr=lay.getBoundingClientRect();const x=pr.left+pr.width/2-lr.left+(Math.random()-.5)*pr.height*.6,y=pr.top+pr.height/2-lr.top+(Math.random()-.5)*pr.height*.5;
  p.style.left=x+'px';p.style.top=y+'px';const sz=pr.height*(.25+Math.random()*.2);p.style.width=p.style.height=sz+'px';
  p.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{opacity:.75,offset:.25},{transform:`translate(${-50+(Math.random()-.5)*60}%,-${120+Math.random()*80}%) scale(1.7)`,opacity:0}],{duration:1600+Math.random()*700,easing:'ease-out'}).onfinish=()=>p.remove()}
 requestAnimationFrame(frame);
 /* ---------- helpers ---------- */
 const potPt=(x,y)=>{const r=cv.getBoundingClientRect();return{x:(x-r.left)/r.width*360,y:(y-r.top)/r.height*360}};
 const inPot=(x,y)=>{const p=potPt(x,y);return Math.hypot(p.x-180,p.y-180)<185};
 const potCenter=()=>{const r=cv.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,R:r.width/2}};
 /* something falling from the hand into the pot: a little piece drops onto the spot under the finger */
 function drop(cls,fx,fy,spread=14,fall=46){const d=div(cls);d.style.left=(fx+(Math.random()-.5)*spread)+'px';d.style.top=(fy-fall)+'px';d.style.rotate=(Math.random()*180)+'deg';host.append(d);
  const tx=(Math.random()-.5)*spread*1.6,ty=fall+(Math.random()-.5)*spread;
  d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${tx}px,${ty}px) scale(.7)`,opacity:.9}],{duration:260+Math.random()*120,easing:'ease-in'}).onfinish=()=>d.remove();return{x:fx+tx,y:fy-fall+ty}}
 /* ---------- kitchen ---------- */
 kPot.addEventListener('pointerdown',e=>{if(phase!=='start')return;e.preventDefault();sound('tap');whoosh();setPhase('water')});
 /* ---------- sink: the faucet ---------- */
 function stopTap(){if(tapSnd){try{tapSnd.stop()}catch{}tapSnd=null}stream.classList.remove('on')}
 function setTap(on){if(phase!=='water')return;if(on&&st.water>=1){say('The pot is full!');return}st.tap=on;faucet.classList.toggle('on',on);faucet.classList.remove('hint');
  if(on){stream.classList.add('on');sound('tap');tapSnd=sfx('shower',{loop:true,g:.35})||sfx('pour',{loop:true,g:.4});noise(.15,{f:900,g:.03})}else{stopTap();thunk()}}
 faucet.addEventListener('pointerdown',e=>{e.preventDefault();setTap(!st.tap)});
 pot.addEventListener('pointerdown',e=>{
  if(phase==='water'){e.preventDefault();setTap(!st.tap)}
  else if(phase==='strain'){e.preventDefault();drainPot()}
  else if(TOOLS[phase]&&!toolEl.hidden){e.preventDefault();grabTool(e,true)}});
 /* ---------- stove: knobs and flames ---------- */
 knobs.forEach((k,i)=>k.addEventListener('pointerdown',e=>{e.preventDefault();if(MAC_AT[phase]!=='stove')return;st.burn[i]=!st.burn[i];k.classList.toggle('on',st.burn[i]);k.classList.remove('hint');flames[i].classList.toggle('on',st.burn[i]);
  if(st.burn[i]){tone(1800,{d:.04,g:.05});tone(1500,{d:.04,g:.05,t:.06});noise(.5,{type:'bandpass',f:700,fto:300,g:.07,a:.05})}else tone(900,{d:.05,g:.05});
  if(i===0){if(!st.burn[0]){st.heat=0;st.boil=false}pot.classList.toggle('hot',st.burn[0]);if(phase==='boil'&&st.burn[0])say('Now wait for the bubbles!')}}));
 /* ---------- tools: drag over the pot, or just tap and it does it by itself ---------- */
 let held=null;
 const isSpoon=()=>phase==='stir'||phase==='mix';
 function homeTool(instant){toolReady=false;toolEl.classList.remove('lift');toolEl.style.rotate='';const T=TOOLS[toolEl.dataset.k];if(!T)return;milkStream.classList.remove('on');
  if(!instant&&!calm()){toolEl.style.transition='left .35s ease,top .35s ease';setTimeout(()=>{toolEl.style.transition=''},380)}
  at(toolEl,TOOL_HOME[0],TOOL_HOME[1],T.w)}
 function placeToolAt(x,y){const lr=lay.getBoundingClientRect();toolEl.style.left=((x-lr.left)/lr.width*100)+'%';toolEl.style.top=((y-lr.top)/lr.height*100)+'%'}
 function grabTool(e,fromPot){if(!TOOLS[phase]||held)return;held={sx:e.clientX,sy:e.clientY,t:performance.now(),moved:!!fromPot,auto:false,x:e.clientX,y:e.clientY,last:null,shake:0};
  toolEl.classList.add('lift');toolEl.classList.remove('hint');sound('tap');placeToolAt(e.clientX,e.clientY);aim(e.clientX,e.clientY)}
 host.addEventListener('pointerdown',e=>{if(!TOOLS[phase]||toolEl.hidden||held)return;const r=toolEl.getBoundingClientRect(),p=26;
  if(e.clientX>r.left-p&&e.clientX<r.right+p&&e.clientY>r.top-p&&e.clientY<r.bottom+p){e.preventDefault();e.stopPropagation();toolReady=false;grabTool(e,false)}},true);
 let toolReady=false;
 addEventListener('pointermove',e=>{if(S!==session||!held)return;held.x=e.clientX;held.y=e.clientY;if(Math.hypot(e.clientX-held.sx,e.clientY-held.sy)>8)held.moved=true;placeToolAt(e.clientX,e.clientY);aim(e.clientX,e.clientY)});
 const toolUp=e=>{if(S!==session||!held)return;const quick=!held.moved&&performance.now()-held.t<450;held=null;milkStream.classList.remove('on');
  if(quick&&!toolReady){toolReady=true;const c=potCenter();toolEl.classList.add('lift');toolEl.style.rotate=isSpoon()?'152deg':'0deg';toolEl.style.transition=calm()?'':'left .3s ease,top .3s ease';placeToolAt(c.x+c.R*.75,c.y-c.R*.85);setTimeout(()=>{toolEl.style.transition=''},320);pot.classList.add('hint');say(isSpoon()?'Now stir it around the pot!':'Now touch the pot!');return}
  toolReady=false;pot.classList.toggle('hint',phase==='strain');homeTool()};
 addEventListener('pointerup',toolUp);addEventListener('pointercancel',toolUp);
 /* how the tool sits in her hand: the spoon's bowl is in the pot with the handle toward her; pourers tip over the pot */
 function aim(x,y){const over=inPot(x,y);
  if(isSpoon()){const c=potCenter(),k=Math.max(-1,Math.min(1,(x-c.x)/c.R));toolEl.style.rotate=(152+k*14)+'deg';return}
  const tilt={salt:165,pasta:-65,milk:118,cheese:0}[phase]||0;held&&(held.shake^=1);
  toolEl.style.rotate=over?(phase==='salt'?(tilt+(held&&held.shake?12:-12)):tilt)+'deg':'0deg';
  if(phase==='milk'){milkStream.classList.toggle('on',over);if(over){milkStream.style.left=(x-10)+'px';milkStream.style.top=(y-44)+'px'}}}
 /* every 50ms while it's held over the pot (pressing and holding keeps it going even without moving) */
 const useIv=setInterval(()=>{if(S!==session){clearInterval(useIv);return}if(!held)return;aim(held.x,held.y);useTick(held.x,held.y)},50);
 function useTick(x,y){if(!inPot(x,y)){if(held)held.last=null;return}const p=potPt(x,y);armAuto();
  if(phase==='salt'){for(let i=0;i<5;i++){const q=drop('mcGrain',x,y,22,48);const pp=potPt(q.x,q.y);setTimeout(()=>st.grains.push({x:pp.x,y:pp.y,l:1}),300)}st.salt++;if(st.salt%3===0)noise(.06,{type:'highpass',f:5000,g:.04});if(st.salt===22){say('Just a little salt!');stepDone()}}
  else if(phase==='pasta'){if(st.nood.length<80){for(let i=0;i<3;i++){addNoodle(p.x,p.y);if(i<2)drop('mcNoodleFall',x,y,18,50)}if(st.nood.length%8===0)tone(700+rand(400),{d:.04,g:.04});toolEl.querySelector('.mcDry').style.transform=`scale(${Math.max(0,1-st.nood.length/80)})`}
   if(st.nood.length>=80&&!st.pastaDone){st.pastaDone=true;noise(.4,{f:600,g:.04});stepDone()}}
  else if(isSpoon()){const a=Math.atan2(p.y-180,p.x-180);if(held&&held.last!=null){let d=a-held.last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;st.spin+=d*.22;const ad=Math.abs(d);
     if(phase==='stir'){st.stirA+=ad;st.cooked=Math.min(1,st.stirA/(Math.PI*2*2.5));if(st.cooked>=1&&!st.cookDone){st.cookDone=true;say('The noodles are soft!');stepDone()}}
     else{st.mixA+=ad;st.melt=Math.min(1,st.mixA/(Math.PI*2*2.5));if(st.melt>=1&&!st.mixDone){st.mixDone=true;ding();twinkle(6);say('So cheesy!');stepDone()}}
     if(Math.random()<.2)noise(.07,{f:250,fto:400,g:.03})}
   if(held)held.last=a}
  else if(phase==='milk'){if(st.milk===0)st.milkAt=[p.x,p.y];st.milk=Math.min(1,st.milk+.022);if(Math.random()<.5)st.ripples.push({x:p.x,y:p.y,r:3,l:1});if(Math.random()<.3)noise(.12,{f:500,g:.03});if(st.milk>=1&&!st.milkDone){st.milkDone=true;stepDone()}}
  else if(phase==='cheese'){if(st.shreds.length<120){for(let i=0;i<2;i++){const q=drop('mcShredFall',x,y,22,44);const pp=potPt(q.x,q.y);setTimeout(()=>addShred(pp.x,pp.y,6),280)}if(st.shreds.length===56){say('Lots of cheese!');stepDone()}}}}
 /* ---------- sink: tip the pot and pour the water down the drain; the noodles stay in ---------- */
 function drainPot(){if(st.draining||st.water<=0)return;st.draining=true;pot.classList.remove('hint');sound('tap');sfx('pour',{g:.6})||noise(2,{f:400,fto:200,g:.05});
  if(!calm())pot.animate([{transform:'perspective(900px) translateX(0) rotateY(0deg)'},{transform:'perspective(900px) translateX(8%) rotateY(38deg)'}],{duration:600,fill:'forwards',easing:'ease-out'});
  after(()=>{fall.classList.add('on');outflow.classList.add('on');drain.classList.add('on');splash()},450);
  after(()=>{sfx('pour',{g:.5})},1900);
  after(()=>{st.draining=false;st.water=0;fall.classList.remove('on');outflow.classList.remove('on');drain.classList.remove('on');pot.getAnimations().forEach(a=>a.cancel());
   fall.classList.remove('on');if(!calm())pot.animate([{transform:'perspective(900px) translateX(8%) rotateY(38deg)'},{transform:'perspective(900px) translateX(0) rotateY(0deg)'}],{duration:400,easing:'ease-out'});
   say('All the water is gone!');stepDone()},2600)}
 function splash(){if(calm())return;let n=0;const id=setInterval(()=>{if(S!==session||!st.draining||++n>40){clearInterval(id);return}
  const d=mk('mcDrop');const a=Math.random()*6.283,r=40+Math.random()*50;at(d,MAC_DRAIN[0],MAC_DRAIN[1],12,12);d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r*.4}px),calc(-50% + ${Math.sin(a)*r*.4}px)) scale(.4)`,opacity:0}],{duration:380,easing:'ease-out'}).onfinish=()=>d.remove()},50)}
 /* ---------- table: scoop into the bowl ---------- */
 tPot.addEventListener('pointerdown',e=>{if(phase!=='scoop'||st.fill>=1)return;e.preventDefault();scoop()});
 function spoonful(){const s=div('mcSpoonful',`${pic('mac_spoon')}<i></i>`);host.append(s);return s}
 function scoop(){if(st.scooping)return;st.scooping=true;tPot.classList.remove('hint');sound('tap');armAuto();
  const a=tPot.getBoundingClientRect(),b=bowl.getBoundingClientRect(),s=spoonful();
  const p0={x:a.left+a.width*.47,y:a.top+a.height*.12},p1={x:b.left+b.width*.5,y:b.top+b.height*.32};
  const done=()=>{s.remove();st.scooping=false;st.fill=Math.min(1,st.fill+.25);st.potLeft=Math.max(0,1-st.fill);setFill(st.fill);setPotFill();thunk();wobble(bowl,.04);
   if(st.fill>=1){tPot.style.transition='opacity .5s';tPot.style.opacity=0;say('Yum! Ready to eat!');stepDone()}};
  if(calm()){done();return}
  s.animate([{left:p0.x+'px',top:p0.y+'px',transform:'rotate(-20deg)'},{left:(p0.x+p1.x)/2+'px',top:Math.min(p0.y,p1.y)-90+'px',transform:'rotate(0deg)',offset:.5},{left:p1.x+'px',top:p1.y+'px',transform:'rotate(25deg)'}],{duration:700,easing:'ease-in-out',fill:'forwards'}).onfinish=done}
 /* ---------- table: feed a friend (tap them, or drag a spoonful to them) or take a bite (tap the bowl) ---------- */
 let spoonDrag=null;const busy=new Set();
 const seatAt=(x,y)=>seats.find(s=>{const r=s.getBoundingClientRect();return x>r.left&&x<r.right&&y>r.top-20&&y<r.bottom+50});
 /* where each friend's mouth is (the animal pictures have the mouth a little below the middle) */
 const mouthOf=seat=>{const r=seat.querySelector('img').getBoundingClientRect(),sr=seat.getBoundingClientRect();return{x:r.left+r.width*.5,y:Math.min(sr.bottom-8,r.top+r.height*.56)}};
 const bowlTop=()=>{const b=bowl.getBoundingClientRect();return{x:b.left+b.width*.5,y:b.top+b.height*.3}};
 const moveSpoon=(s,to,ms,arc=0)=>{const x0=parseFloat(s.style.left),y0=parseFloat(s.style.top);s.style.left=to.x+'px';s.style.top=to.y+'px';
  return calm()?Promise.resolve():s.animate([{left:x0+'px',top:y0+'px'},{left:(x0+to.x)/2+'px',top:(Math.min(y0,to.y)-arc)+'px',offset:.5},{left:to.x+'px',top:to.y+'px'}],{duration:ms,easing:'ease-in-out'}).finished.catch(()=>{})};
 const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));
 function crumbs(x,y,n=4){if(calm())return;for(let k=0;k<n;k++){const c=div('mcCrumb');c.style.left=(x+(Math.random()-.5)*26)+'px';c.style.top=(y+6)+'px';host.append(c);c.animate([{transform:'translate(-50%,0) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${(Math.random()-.5)*40}px),${50+Math.random()*40}px) rotate(${Math.random()*300}deg) scale(.8)`,opacity:0}],{duration:600+Math.random()*300,easing:'cubic-bezier(.3,0,.8,1)'}).onfinish=()=>c.remove()}}
 bowl.addEventListener('pointerdown',e=>{if(phase!=='eat')return;e.preventDefault();const s=spoonful();s.style.left=e.clientX+'px';s.style.top=(e.clientY-24)+'px';spoonDrag={s,sx:e.clientX,sy:e.clientY,moved:false};sound('tap');noise(.12,{f:400,g:.03})});
 addEventListener('pointermove',e=>{if(S!==session||!spoonDrag)return;if(Math.hypot(e.clientX-spoonDrag.sx,e.clientY-spoonDrag.sy)>10)spoonDrag.moved=true;spoonDrag.s.style.left=e.clientX+'px';spoonDrag.s.style.top=(e.clientY-24)+'px';const t=seatAt(e.clientX,e.clientY);
  seats.forEach(s=>{const on=s===t;if(on&&!s.classList.contains('over')&&!calm())s.querySelector('img').animate([{transform:'none'},{transform:'translateY(4%) scale(1.06)'}],{duration:200,fill:'forwards'});else if(!on&&s.classList.contains('over'))s.querySelector('img').getAnimations().forEach(a=>a.cancel());s.classList.toggle('over',on)})});
 const eatUp=e=>{if(S!==session||!spoonDrag)return;const d=spoonDrag;spoonDrag=null;const seat=seatAt(e.clientX,e.clientY);seats.forEach(s=>{s.classList.remove('over');s.querySelector('img').getAnimations().forEach(a=>a.cancel())});
  if(d.moved&&seat)feedSeat(seat,d.s);else if(!d.moved)selfBite(d.s);else moveSpoon(d.s,bowlTop(),300).then(()=>d.s.remove())};
 addEventListener('pointerup',eatUp);addEventListener('pointercancel',eatUp);
 /* tapping a friend: a spoonful comes up out of the bowl and goes to them */
 host.addEventListener('pointerdown',e=>{if(phase!=='eat'||spoonDrag)return;const seat=seatAt(e.clientX,e.clientY);if(!seat||bowl.contains(e.target))return;e.preventDefault();
  const s=spoonful(),b=bowlTop();s.style.left=b.x+'px';s.style.top=b.y+'px';noise(.12,{f:400,g:.03});feedSeat(seat,s)});
 function bite(){st.bites++;setFill(Math.max(0,1-st.bites/8));if(st.bites>=8)finish()}
 async function selfBite(s){sound('tap');await moveSpoon(s,{x:innerWidth/2,y:innerHeight-40},380,30);s.classList.add('bitten');chew();bite();await wait(250);chew();await moveSpoon(s,bowlTop(),380,40);s.remove()}
 async function feedSeat(seat,s){if(phase!=='eat'||busy.has(seat)){s.remove();return}busy.add(seat);seat.classList.remove('hint');const img=seat.querySelector('img'),a=seat.dataset.animal;
  /* spoon goes to the mouth and the friend leans in for it */
  const m=mouthOf(seat);if(!calm())img.animate([{transform:'none'},{transform:'translateY(5%) scale(1.07)'}],{duration:300,fill:'forwards',easing:'ease-out'});
  await moveSpoon(s,{x:m.x,y:m.y},420,50);
  /* chomp: the mac comes off the spoon */
  s.classList.add('bitten');chew();crumbs(m.x,m.y);bite();
  img.getAnimations().forEach(x=>x.cancel());
  if(!calm())img.animate([{transform:'translateY(5%) scale(1.07)'},{transform:'translateY(3%) scale(1.09,.95)'},{transform:'translateY(3%) scale(1.05,1.04)'},{transform:'translateY(3%) scale(1.09,.95)'},{transform:'translateY(3%) scale(1.05,1.04)'},{transform:'translateY(3%) scale(1.08,.96)'},{transform:'none'}],{duration:1100,easing:'ease-in-out'});
  setTimeout(chew,380);setTimeout(chew,760);
  moveSpoon(s,bowlTop(),450,40).then(()=>s.animate([{opacity:1},{opacity:0}],{duration:200}).finished).then(()=>s.remove());
  await wait(1100);animalSnd(a);
  if(!calm()){img.animate([{transform:'none'},{transform:'translateY(-7%) rotate(-5deg)'},{transform:'translateY(0) rotate(5deg)'},{transform:'none'}],{duration:600});
   const h=mk('mcHeart','♥');const r=seat.getBoundingClientRect(),lr=lay.getBoundingClientRect();h.style.left=(r.left+r.width/2-lr.left)+'px';h.style.top=(r.top+r.height*.2-lr.top)+'px';h.animate([{transform:'translate(-50%,0) scale(.4)',opacity:0},{transform:'translate(-50%,-30px) scale(1.2)',opacity:1,offset:.4},{transform:'translate(-50%,-70px) scale(1)',opacity:0}],{duration:900}).onfinish=()=>h.remove()}
  busy.delete(seat)}
 function finish(){if(phase==='over')return;phase='over';next.hidden=true;back.hidden=true;clearTimeout(autoT);
  if(!calm()){fxConfetti(120);pops(8);seats.forEach((s,i)=>s.querySelector('img').animate([{transform:'translateY(0)'},{transform:'translateY(-12%)'},{transform:'translateY(0)'}],{duration:700,delay:i*150+1200}))}
  setTimeout(()=>{if(phase==='over'){sfx('clap',{g:.5})||cheer();stars();say(praiseLine())}},900);
  replayBtn(host,()=>{pickPals();setPhase('start')})}
 /* ---------- nav ---------- */
 function goNext(){held=null;if(idx<MAC_STEPS.length-1)setPhase(MAC_STEPS[idx+1])}
 back.onclick=()=>{if(idx>0){sound('tap');held=null;setPhase(MAC_STEPS[idx-1])}};
 next.onclick=()=>{sound('tap');goNext()};
 setPhase('start')}

/* ---------- Christmas Tree: hang ornaments anywhere, then light the star ---------- */
const X_TIERS=[[70,210,8,95],[160,330,35,135],[280,470,55,170]],X_SLOTS=[40,102,164,226,288,350],X_GREENS=[['#1F7A4D','#258A57','#2C9A62'],['#1C6E72','#22808A','#2A949C'],['#2E7D4F','#3F9A62','#58B77C']];
let X=null;
const xInside=(x,y,m=12)=>X_TIERS.some(([a,b,h1,h2])=>y>=a+m&&y<=b-4&&Math.abs(x-195)<=h1+(h2-h1)*(y-a)/(b-a)-m);
function xmasFit(){if(!X||!X.st.isConnected)return;const h=X.st.parentNode,w=h.clientWidth,hh=h.clientHeight;X.K=Math.min(w/390,hh/670)||1;X.st.style.transform=`translate(${(w-390*X.K)/2}px,${(hh-670*X.K)/2}px) scale(${X.K})`}
addEventListener('resize',xmasFit);
function xPos(o,x,y){o.x=x;o.y=y;o.el.style.left=x+'px';o.el.style.top=y+'px'}
function xSpot(){for(let t=0;t<60;t++){const [a,b,h1,h2]=X_TIERS[rand(3)],y=a+26+Math.random()*(b-a-44),hw=h1+(h2-h1)*(y-a)/(b-a)-26,x=195+(Math.random()*2-1)*Math.max(0,hw);
  if(xInside(x,y)&&X.orns.every(o=>!o.hung||Math.hypot(o.x-x,o.y-y)>(t<40?44:30)))return [x,y]}return [195,300]}
function xFill(slot){const d=pick(ORNS),o={say:d.say,slot,hung:false,x:0,y:0,el:document.createElement('button')};o.el.className='xOrn';o.el.innerHTML=pic(d.pic);o.el.setAttribute('aria-label',d.say);
 X.st.append(o.el);X.orns.push(o);xPos(o,X_SLOTS[slot],606);if(!calm())o.el.animate([{scale:'0'},{scale:'1.2',offset:.7},{scale:'1'}],{duration:300,easing:'ease-out'});
 let sx=0,sy=0,ox=0,oy=0,moved=false,down=false;
 o.el.addEventListener('pointerdown',e=>{if(X.phase!=='play')return;e.preventDefault();e.stopPropagation();down=true;moved=false;sx=e.clientX;sy=e.clientY;ox=o.x;oy=o.y;try{o.el.setPointerCapture(e.pointerId)}catch{}o.el.classList.add('lift')});
 o.el.addEventListener('pointermove',e=>{if(!down)return;const dx=(e.clientX-sx)/X.K,dy=(e.clientY-sy)/X.K;if(Math.hypot(dx,dy)>8)moved=true;if(moved)xPos(o,ox+dx,oy+dy)});
 const up=()=>{if(!down)return;down=false;o.el.classList.remove('lift');
  if(!moved){if(o.hung){tone(1500+rand(700),{d:.5,g:.06});speak(o.say);if(!calm())o.el.animate([{rotate:'0deg'},{rotate:'-18deg'},{rotate:'14deg'},{rotate:'0deg'}],{duration:500})}else{const [x,y]=xSpot();xGlide(o,x,y,()=>xHang(o))}return}
  if(xInside(o.x,o.y)){if(o.hung)thunk();else xHang(o)}else xGlide(o,ox,oy)};
 o.el.addEventListener('pointerup',up);o.el.addEventListener('pointercancel',up);o.el.addEventListener('click',e=>{if(e.detail===0&&!o.hung&&X.phase==='play'){const [x,y]=xSpot();xGlide(o,x,y,()=>xHang(o))}})}
function xGlide(o,x,y,done){const S=session;o.el.style.transition=calm()?'':'left .4s ease-out,top .4s ease-out';xPos(o,x,y);setTimeout(()=>{o.el.style.transition='';if(S===session&&done)done()},calm()?0:420)}
function xHang(o){if(o.hung||X.phase!=='play')return;o.hung=true;o.el.classList.add('hung');const n=++X.count;hud(n);note(n-1,n>10?196:392);tone(1600+rand(500),{d:.4,g:.05});speak(o.say);xFill(o.slot);
}
function xmasBuild(host){host.replaceChildren();host.className='treeHost';const st=div('treeStage xmas',`<img class="xBg" src="img/bg_xmas.webp" alt="" draggable="false"><img class="xBg xBgN" src="img/bg_xmas_night.webp" alt="" draggable="false"><svg class="xSky" width="390" height="500" aria-hidden="true"></svg>
<svg class="xTree" viewBox="0 0 390 520" width="390" height="520" aria-hidden="true"><rect x="175" y="460" width="40" height="52" rx="6" fill="#7A4B2C"/><path class="g0" d="M195 280 365 470H25Z"/><path class="g1" d="M195 160 330 330H60Z"/><path class="g2" d="M195 70 290 210H100Z"/><g fill="none" stroke="#F4E3A1" stroke-width="3" stroke-linecap="round"><path d="M122 186Q195 228 268 184"/><path d="M86 300Q195 356 304 296"/><path d="M52 434Q195 502 338 430"/></g><g class="bulbs"></g></svg>
<button class="xStar" aria-label="Star: light the tree">${pic('topstar')}</button>
<div class="xBox" aria-hidden="true"></div><div class="xGifts" aria-hidden="true"></div>`);
 host.append(st);X={st,K:1,orns:[],count:0,goal:10,phase:''};
 let s='';for(let i=0;i<26;i++)s+=`<circle cx="${8+rand(374)}" cy="${rand(470)}" r="${1+Math.random()*1.6}" fill="#fff" style="animation-delay:-${(Math.random()*3).toFixed(2)}s"/>`;st.querySelector('.xSky').innerHTML=s;
 const cols=['#E8453C','#FFC93C','#3F7FE8','#FF8FB8','#5DB85A'];let b='',k=0;for(const [x0,y0,cx,cy,x1,y1] of [[122,186,195,228,268,184],[86,300,195,356,304,296],[52,434,195,502,338,430]])for(let t=.1;t<.95;t+=.2){const u=1-t;b+=`<circle cx="${(u*u*x0+2*u*t*cx+t*t*x1).toFixed(1)}" cy="${(u*u*y0+2*u*t*cy+t*t*y1+5).toFixed(1)}" r="6" style="--c:${cols[k%5]};animation-delay:-${(k++%3)*.3}s"/>`}st.querySelector('.bulbs').innerHTML=b;
 const star=st.querySelector('.xStar'),go=()=>{if(X.phase!=='play')return;xSnow()};
 star.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();go()});star.addEventListener('click',e=>{if(e.detail===0)go()});
 st.addEventListener('pointerdown',e=>{if(X.phase!=='play')return;const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/X.K,y=(e.clientY-r.top)/X.K;if(xInside(x,y,0)){rustle();if(!calm())st.querySelector('.xTree').animate([{transform:'rotate(0)'},{transform:'rotate(-1.2deg)'},{transform:'rotate(1.2deg)'},{transform:'rotate(0)'}],{duration:300})}});
 xmasFit()}
const X_TOYS=[['teddy','Teddy bear!'],['balloon','Balloon!'],['yoyo','Yo-yo!'],['kite','Kite!'],['van','Van!'],['xylophone','Xylophone!'],['bunny','Bunny!'],['dog','Puppy!'],['cat','Kitty!'],['cookie','Cookie!'],['lollipop','Lollipop!'],['cupcake','Cupcake!'],['hat','Hat!'],['candy','Candy!'],['duck','Duck!'],['penguin','Penguin!'],['chocolate','Chocolate!'],['gingerbread','Gingerbread man!'],['donut','Donut!'],['trophy','Trophy!']];
function xmasRound(){const host=el('gameChoices');if(!X||!X.st.isConnected||X.st.parentNode!==host)xmasBuild(host);const st=X.st;
 st.querySelectorAll('.xOrn,.xFlake').forEach(e=>e.remove());st.classList.remove('lit');st.querySelector('.xStar').classList.remove('lit','ready');
 X.orns=[];X.count=0;X.phase='play';X.snowing=0;
 for(let i=0;i<6;i++)xFill(i);xGifts();hud(0);ask('Decorate the tree.')}
/* tap the star any time: the lights come on and it snows */
function xSnow(){const st=X.st,star=st.querySelector('.xStar'),first=!st.classList.contains('lit');st.classList.add('lit');star.classList.add('lit');bell();
 if(first){fanfare();speak(['Merry Christmas!'],true)}
 if(!calm()&&X.snowing<60)for(let i=0;i<26;i++){const f=div('xFlake');X.snowing++;f.style.cssText=`left:${rand(390)}px;animation-duration:${3+Math.random()*3}s;animation-delay:-${Math.random()*3}s;width:${5+rand(6)}px`;st.append(f);
  const S=session;setTimeout(()=>{if(S===session&&f.isConnected){f.remove();X.snowing--}},12000+rand(3000))}
 if(!calm())star.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:700,easing:'ease-out'})}
/* presents under the tree: tap one to open it and see what is inside */
const TOY_SND={teddy:()=>squeak(),balloon:()=>{tone(300,{to:900,d:.5,g:.08});setTimeout(popSnd,520)},yoyo:()=>{tone(400,{to:800,d:.25,g:.09,type:'triangle'});tone(800,{to:400,d:.25,g:.09,type:'triangle',t:.25})},kite:()=>whoosh(),
 van:()=>sfx('horn',{g:.6})||tone(330,{d:.3,g:.12,type:'square'}),xylophone:()=>[0,2,4,5,7].forEach((k,i)=>setTimeout(()=>note(k,523),i*90)),bunny:()=>boing(),dog:()=>animalSnd('dog'),cat:()=>animalSnd('cat'),duck:()=>animalSnd('duck'),penguin:()=>animalSnd('penguin'),
 cookie:()=>chew(),chocolate:()=>chew(),donut:()=>chew(),lollipop:()=>twinkle(8),cupcake:()=>ding(),candy:()=>twinkle(6),hat:()=>tada(),gingerbread:()=>sfx('giggle',{g:.6})||boing(),trophy:()=>fanfare()};
function xGifts(){const st=X.st,box=st.querySelector('.xGifts'),n=[6,9,12][level],toys=shuffle([...X_TOYS]).slice(0,n);box.replaceChildren();X.left=n;
 const rows=n<=6?[n]:[Math.ceil(n/2),Math.floor(n/2)];let k=0;
 rows.forEach((m,r)=>{for(let i=0;i<m;i++,k++){const toy=toys[k],d=document.createElement('button');d.className='xGift';d.setAttribute('aria-label','Present');
   const hue=[0,205,270,120,40,300][k%6];d.innerHTML=`<i style="filter:hue-rotate(${hue}deg)">${pic('gift')}</i>`;
   d.style.left=(195+(i-(m-1)/2)*(m>5?60:66)-29)+'px';d.style.top=(rows.length>1?(r?516:474):498)+'px';d.style.zIndex=3+r;
   if(!calm())d.animate([{scale:'0'},{scale:'1.2',offset:.7},{scale:'1'}],{duration:400,delay:200+k*90,fill:'backwards',easing:'ease-out'});
   const openIt=()=>{if(X.phase!=='play'||d.classList.contains('open')||d.classList.contains('busy'))return;d.classList.add('busy');tone(500,{to:900,d:.25,g:.07});
    const pop=()=>{d.classList.remove('busy');d.classList.add('open');d.innerHTML=`<i style="filter:hue-rotate(${hue}deg)">${pic('box')}</i><b>${pic(toy[0])}</b>`;popSnd();reward(d);speak([toy[1]]);setTimeout(()=>{if(X&&X.phase==='play')(TOY_SND[toy[0]]||ding)()},350);
     if(!calm()){const bx=parseFloat(d.style.left)+29,by=parseFloat(d.style.top),tx=195-bx,ty=300-by;d.style.zIndex=30;rfBurst(d,'star',14,['#FFD23F','#fff','#FF8FB8']);d.querySelector('b').animate([{translate:'0 30px',scale:'.2',rotate:'0deg'},{translate:`${tx}px ${ty}px`,scale:'4.2',rotate:'-8deg',offset:.22,easing:'ease-out'},{translate:`${tx}px ${ty-14}px`,scale:'4.5',rotate:'8deg',offset:.5},{translate:`${tx}px ${ty}px`,scale:'4.2',rotate:'-6deg',offset:.78,easing:'ease-in'},{translate:'0 0',scale:'1',rotate:'0deg'}],{duration:1900}).onfinish=()=>{d.style.zIndex=''}}
     if(--X.left===0)after(()=>{if(X.phase!=='play')return;fanfare();stars();speak([praiseLine()]);after(()=>{if(X&&X.phase==='play')xGifts()},3200)},1500)};
    if(calm())pop();else d.animate([{rotate:'0deg'},{rotate:'-10deg'},{rotate:'10deg'},{rotate:'-8deg'},{rotate:'8deg'},{rotate:'0deg',scale:'1.15'}],{duration:480}).onfinish=pop};
   d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openIt()});d.addEventListener('click',e=>{if(e.detail===0)openIt()});box.append(d)}})}

/* ---------- Feed the Zoo: each animal wants one food; feed it, counting, until it is full ---------- */
let zooOrder=[];
const ZOO_HOME={};Object.entries({savanna:'lion elephant giraffe zebra hippo kangaroo crocodile flamingo',ice:'penguin',farm:'pig cow horse sheep dog cat',pond:'duck frog turtle',forest:'bear bunny fox squirrel mouse raccoon'}).forEach(([h,l])=>l.split(' ').forEach(a=>ZOO_HOME[a]=h));
function zoo(){const host=el('gameChoices');host.className='zooHost';if(!zooOrder.length)zooOrder=shuffle(ZOO);const z=zooOrder.shift();el('gameScreen').dataset.pen=ZOO_HOME[z[0]]||'jungle';const [lo,hi]=[[3,5],[5,8],[8,12]][level],n=lo+rand(hi-lo+1);let fed=0,swapping=false;
 const menu=[],bag=[];let mlast=null;for(let i=0;i<n;i++){if(!bag.length){let b=shuffle(z[1].slice());if(b[0]===mlast&&b.length>1)b.push(b.shift());bag.push(...b)}const f=bag.shift();menu.push(f);mlast=f}
 host.innerHTML=`<div class="pen" style="--pen:${z[2]}"><div class="zooWant"></div><button class="zooAnimal" aria-label="${z[0]}">${em(z[0])}</button></div><div class="zooPlates${n>10?' dense':''}">${'<i></i>'.repeat(n)}</div><div class="zooTray"></div>`;
 const pen=host.querySelector('.pen'),animal=host.querySelector('.zooAnimal'),want=host.querySelector('.zooWant'),plates=host.querySelector('.zooPlates').children,tray=host.querySelector('.zooTray');
 if(!calm())pen.animate([{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'});
 el('gamePrompt').className='gamePrompt';el('gamePrompt').textContent='';
 animal.onclick=()=>{if(locked)return;animalSnd(z[0]);if(!calm())animal.animate([{transform:'translateY(0)'},{transform:'translateY(-22px)'},{transform:'translateY(0)'}],{duration:380,easing:'ease-out'});speak(lastPrompt)};
 /* show what the animal wants next and lay out four foods to choose from */
 const serve=()=>{swapping=false;const w=menu[fed];want.innerHTML=em(w);wobble(want,.15);tray.replaceChildren();
  shuffle([w,...shuffle(ALLFOOD.map(f=>f.e).filter(k=>k!==w)).slice(0,3)]).forEach(f=>{let b=document.createElement('button');b.className='zooFood';b.innerHTML=em(f);b.setAttribute('aria-label',FOODBY[f].name);
   b.onclick=()=>{if(locked||swapping)return;
    if(f!==w){streak=0;uhoh();if(!calm()){animal.animate([{transform:'rotate(0)'},{transform:'rotate(-9deg)'},{transform:'rotate(9deg)'},{transform:'rotate(0)'}],{duration:320});b.animate([{translate:'0 0'},{translate:'-9px 0'},{translate:'9px 0'},{translate:'0 0'}],{duration:280})}if(++misses>=2){misses=0;speak([zooWants(z,w)])}return}
    misses=0;const k=++fed;wobble(b,.12);swapping=true;
    flyTo(b.querySelector('.em'),animal,em(f),()=>{chew();if(!calm())animal.animate([{transform:'scale(1,1)'},{transform:'scale(1.08,.9)'},{transform:'scale(.96,1.06)'},{transform:'scale(1.08,.9)'},{transform:'scale(.96,1.06)'},{transform:'scale(1,1)'}],{duration:520})});
    plates[k-1].innerHTML=em(f);plates[k-1].classList.add('full');
    if(k===n){want.innerHTML='';want.classList.add('done');locked=true;later(()=>{if(!calm())animal.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-34px) rotate(-10deg)'},{transform:'translateY(0) rotate(0)'},{transform:'translateY(-20px) rotate(8deg)'},{transform:'translateY(0) rotate(0)'}],{duration:900,easing:'ease-out'});animalSnd(z[0]);success(animal,['Yum yum! All full!'],3000)},900);return}
    lastPrompt=[zooWants(z,menu[k])];after(()=>{serve();speak(lastPrompt)},850)};
   tray.append(b)})};
 lastPrompt=[zooSay(z),zooWants(z,menu[0])];speak(lastPrompt);lastPrompt=[zooWants(z,menu[0])];after(()=>animalSnd(z[0],.5),500);serve()}

/* ---------- shell: options, open, leave ---------- */
function controls(){const G=GAMES[game],l=el('gameLevels'),m=el('gameModes');l.replaceChildren();m.replaceChildren();el('gameRepeat').hidden=game==='draw';el('gameGear').hidden=!(G.levels||G.modes);
 (G.modes||[]).forEach(([s,v])=>{let b=button(s,()=>setOpt({mode:v}));b.classList.toggle('selected',v===gmode);m.append(b)});
 (G.levels||[]).forEach((s,i)=>{let b=button(s,()=>setOpt({level:i}));b.classList.toggle('selected',i===level);l.append(b)})}
function setOpt(o){if('level' in o)level=o.level;if('mode' in o)gmode=o.mode;opts[game]={level,mode:gmode};saveOpts();session++;clearTimeout(timer);clearTimeout(hintT);silence();gate=0;lastInstr='';rounds=0;resetScene();controls();newRound()}
function open(g){if(mode==='announcing'||building)return;silence();FX.unlock();sound('tap');SND_ALL.forEach(sfxLoad);session++;game=g;const G=GAMES[g],o=opts[g]||{};
 level=Number.isInteger(o.level)&&G.levels&&o.level<G.levels.length?o.level:(G.level||0);gmode=G.modes?(G.modes.some(m=>m[1]===o.mode)?o.mode:(G.mode||G.modes[0][1])):'find';
 rounds=0;streak=0;target='';lastInstr='';misses=0;roundKind='';gate=0;delete el('gameScreen').dataset.sky;el('gameMenu').hidden=true;el('gameScreen').hidden=false;el('gameOpts').hidden=true;el('gameTitle').textContent=G.name;el('gameScreen').dataset.game=g;el('gameProgress').textContent='';document.body.classList.add('inGame');resetScene();controls();newRound()}
function leave(){if(building)cancelBuild=true;session++;clearTimeout(timer);clearTimeout(hintT);silence();game='';if(T)T.phase='';if(X)X.phase='';if(standalone){FX.stop();standalone=false}el('gameMenu').hidden=false;el('gameScreen').hidden=true;el('gameOpts').hidden=true;document.body.classList.remove('inGame');document.querySelectorAll('.flyer,.gameSpark,.barnWho,.splBig').forEach(e=>e.remove())}
function interrupt(){leave()}
el('gameBack').onclick=leave;el('gameRepeat').onclick=()=>speak(lastPrompt,true);
{let h=0;const g=el('gameGear'),end=()=>{clearTimeout(h);g.classList.remove('hold')},show=()=>{end();el('gameOpts').hidden=false};
 g.addEventListener('pointerdown',e=>{e.preventDefault();g.classList.add('hold');h=setTimeout(show,700)});for(const ev of['pointerup','pointerleave','pointercancel'])g.addEventListener(ev,end);
 g.addEventListener('click',e=>{if(e.detail===0)show()});g.addEventListener('contextmenu',e=>e.preventDefault());
 el('gameOptsDone').onclick=()=>{el('gameOpts').hidden=true};el('gameOpts').addEventListener('click',e=>{if(e.target===el('gameOpts'))el('gameOpts').hidden=true})}
new MutationObserver(()=>{if(el('effect').hidden)standalone=false}).observe(el('effect'),{attributes:true,attributeFilter:['hidden']});

el('bedTile').onclick=()=>{sound('tap');tab('timers')};el('gearTile').onclick=()=>{const d=document.querySelector('.gameAudioPanel');d.hidden=!d.hidden;d.open=true;if(!d.hidden){refresh();if(!unlocked){try{const pw=localStorage.getItem('rya-unlock');if(pw){el('password').value=pw;loadVoices().then(refresh)}}catch{}}d.scrollIntoView({behavior:'smooth'})}};
/* ---------- voice pack generation ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function clip(text,v){for(let attempt=0;;attempt++){try{let r=await request('generate',{text:spokenText(text),voice:v}),blob=await r.blob();if(!blob.type.startsWith('audio/'))throw Error('No audio received');return await blobData(blob)}
  catch(e){/* retry only for busy / network hiccups, never for account or voice errors */if(attempt>=3||cancelBuild||!/429|unavailable|Load failed|Failed to fetch|NetworkError|timed? ?out/i.test(e.message))throw e;el('gameAudioStatus').textContent=`Busy, retrying "${text}"…`;await wait(2000*(attempt+1))}}}
function explain(msg){return /payment_required|Free users/i.test(msg)?'This voice needs a paid ElevenLabs plan. Pick a default voice (listed first) or upgrade ElevenLabs, then try again.':msg}
function lockUI(on){el('gameTestVoice').disabled=el('gameGenerate').disabled=el('gameVoice').disabled=el('packGame').disabled=on}
el('gameGenerate').onclick=async()=>{if(building||active())return;await ready;if(!packDB)return;if(!unlocked||!el('gameVoice').value){el('gameAudioStatus').textContent='Unlock voice generation in Messages first.';return}
 let v=el('gameVoice').value,g=packFor(),w=tWords();building=true;if(!g){try{await loadPack(v)}catch(e){building=false;el('gameAudioStatus').textContent=e.message;return}}
 let missing=w.filter(t=>!tHas(t));if(!missing.length){building=false;el('gameAudioStatus').textContent=`All ${w.length} clips are saved on this device.`;return}
 if(active()||el('playtime').hidden){building=false;return}
 let chars=missing.reduce((n,t)=>n+t.length,0);if(!confirm(`Generate ${missing.length} clips (${chars} text characters)${g?' for '+GAMES[g].name:''}? ElevenLabs credits will be used once.`)){building=false;return}
 if(!g)localStorage.setItem('rya-game-voice',v);cancelBuild=false;lockUI(true);el('gameStop').disabled=false;let lock=null;try{lock=await navigator.wakeLock?.request('screen')}catch{}
 /* first pull any of these lines that were already made with this voice from the ElevenLabs history (free), then make only what's left */
 try{let got=0;try{el('gameAudioStatus').textContent='Checking ElevenLabs history for clips already made…';const want=new Map(missing.map(t=>[spokenText(t),t]));let after='';
   for(let page=0;page<40&&want.size&&!cancelBuild;page++){const r=await request('history',{voice:v,after});const j=await r.json();
    for(const h of j.items||[]){const t=want.get(h.text);if(!t)continue;want.delete(h.text);try{const ar=await request('historyAudio',{id:h.id});const a=await blobData(await ar.blob());await tSave(g,v,t,a);got++;progress()}catch{}}
    if(!j.more||!j.last)break;after=j.last}}catch(e){el('gameAudioStatus').textContent='History check skipped ('+e.message+').'}
  missing=missing.filter(t=>!tHas(t));
  for(let text of missing){if(cancelBuild||active())break;let a=await clip(text,v);await tSave(g,v,text,a);progress()}if(w.every(tHas))el('gameAudioStatus').textContent=`Voice pack ready: all ${w.length} clips saved on this device.`}
 catch(e){el('gameAudioStatus').textContent=`Stopped: ${explain(e.message)} Saved ${w.filter(tHas).length} of ${w.length} clips; press Prepare voice pack to resume.`}
 finally{building=false;lockUI(false);el('gameStop').disabled=true;try{lock?.release()}catch{}}};
el('gameTestVoice').onclick=async()=>{if(building||active())return;await ready;let v=el('gameVoice').value;if(!packDB||!unlocked||!v){el('gameAudioStatus').textContent='Unlock and choose a voice first.';return}
 if(!confirm('Test one clip? Only missing audio uses credits.'))return;building=true;cancelBuild=false;lockUI(true);
 try{await loadPack(v);let text=pack[0];if(!cache.has(text)){let a=await clip(text,v);await saveClip(v+'|'+text,a);cache.set(text,a)}localStorage.setItem('rya-game-voice',v);progress();el('gameAudioStatus').textContent+=' Voice test passed.';speak(text)}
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
  try{if(f.size>40e6)throw Error('File is too big.');const r=await split(f,p.length);for(let i=0;i<p.length;i++){let a=await blobData(r.clips[i]);await saveClip('g:'+g+'|'+p[i],a);gpacks[g].set(p[i],a)}
   progress();el('partStatus').textContent=`Saved ${p.length} clips. Tap each line below to check it says the right thing.`+(r.shaky?' The pauses were uneven, so check these carefully.':'')}
  catch(e){el('partStatus').textContent='Not saved: '+(e&&e.message||'could not read that audio file.')}};
 el('packRemove').onclick=async()=>{const g=packFor();if(!g||building||!packDB)return;if(!confirm(`Remove the ${GAMES[g].name} voice pack? The game goes back to the default voice.`))return;for(const t of GAME_WORDS[g])await erase('g:'+g+'|'+t);gpacks[g]=new Map();progress()};
 el('packExport').onclick=async()=>{try{await ready;const clips=await readGameClips(true);if(!Object.keys(clips).length){el('gameAudioStatus').textContent='No voice clips to export yet.';return}let url=URL.createObjectURL(new Blob([JSON.stringify({v:2,voice,clips})],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='rya-voice-packs-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){el('gameAudioStatus').textContent='Export failed: '+e.message}};
 el('packImport').onclick=()=>el('packImportFile').click();
 el('packImportFile').onchange=async()=>{const f=el('packImportFile').files[0];el('packImportFile').value='';if(!f||building)return;try{await ready;const j=JSON.parse(await f.text()),ok=k=>{let i=k.indexOf('|'),t=k.slice(i+1);if(i<1)return false;if(k.startsWith('g:')){let g=k.slice(2,i);return !!GAME_WORDS[g]&&GAME_WORDS[g].includes(t)}return /^[a-zA-Z0-9_-]{1,80}$/.test(k.slice(0,i))&&pack.includes(t)};
   if(!j||typeof j.clips!=='object')throw Error('Not a voice pack file.');let n=0;for(const [k,v] of Object.entries(j.clips)){if(ok(k)&&typeof v==='string'&&/^data:audio\//.test(v)){await saveClip(k,v);n++}}await loadGamePacks();let dv=typeof j.voice==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(j.voice)?j.voice:voice;if(dv){await loadPack(dv);try{localStorage.setItem('rya-game-voice',dv)}catch{}}progress();el('gameAudioStatus').textContent=`Imported ${n} clips. `+el('gameAudioStatus').textContent}catch(e){el('gameAudioStatus').textContent='Import failed: '+e.message}};
 window.WebPack={draw};draw()}
return {leave,interrupt,refresh,get words(){return pack},get building(){return building}};
})();
