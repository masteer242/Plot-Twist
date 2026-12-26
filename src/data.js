/* ---------- Data: departments, products, plots, rivals ---------- */
// product: [name, cost, usual price, shape, colour]
const XMAS = new Date().getMonth()===11;   // the mall dresses up in December
const TYPES = {
  sport:   {g:'Clothing', n:'Sportswear', fee:250, pop:1.1, p:[['Training tee',8,18,'tee','#2f6fed'],['Running shorts',9,21,'tee','#16a34a'],['Goalie gloves',14,32,'box','#e5e7eb'],['Football shirt',22,49,'tee','#132257'],['Track jacket',26,60,'tee','#111827'],['Trainers',35,78,'shoe','#f8fafc'],['Swim goggles',19,46,'specs','#1d4ed8'],['Gym bag',40,96,'bag','#0b1f4d'],['Running watch',88,205,'watch','#16a34a']]},
  casual:  {g:'Clothing', n:'Casual', fee:180, pop:1.2, p:[['Plain tee',5,13,'tee','#f1f5f9'],['Beanie',5,14,'hat','#1e3a8a'],['Jeans',16,38,'tee','#33548f'],['Hoodie',15,37,'tee','#64748b'],['Canvas shoes',18,43,'shoe','#dc2626'],['Denim jacket',28,64,'tee','#5b86c4'],['Backpack',30,72,'bag','#166534'],['Everyday watch',44,105,'watch','#94a3b8'],['Winter parka',62,148,'tee','#0b1f4d']]},
  designer:{g:'Clothing', n:'Designer', fee:900, pop:.6, p:[['Silk scarf',45,112,'tee','#d97796'],['Leather belt',60,150,'coil','#6b3f22'],['Sunglasses',70,178,'specs','#111111'],['Handbag',140,345,'bag','#b4532a'],['Evening coat',220,525,'tee','#1c1917'],['Gold watch',380,900,'watch','#d4a72c'],['Leather boots',420,990,'shoe','#3b2417'],['Cashmere suit',610,1450,'tee','#1c2f5c'],['Diamond watch',1150,2700,'watch','#e0f2fe']]},
  vintage: {g:'Clothing', n:'Vintage', fee:220, pop:.95, p:[['Faded tee',4,14,'tee','#c98a5b'],['Bucket hat',6,18,'hat','#7c9a5e'],['Cord trousers',12,31,'tee','#8a5a34'],['Retro trainers',24,58,'shoe','#e9d8a6'],['Windbreaker',20,49,'tee','#0f9b8e'],['Varsity jacket',34,82,'tee','#7f1d1d'],['Leather satchel',42,99,'bag','#7a3b1d'],['Round shades',46,112,'specs','#7c2d12'],['Signed football shirt',85,210,'tee','#f8fafc']]},
  cooking: {g:'Equipment', n:'Cookware', fee:280, pop:.9, p:[['Wooden spoons',4,11,'spoon','#c89b6a'],['Mixing bowl',8,20,'bowl','#dbeafe'],['Frying pan',15,35,'pan','#262626'],['Kettle',21,48,'jar','#cbd5e1'],['Saucepan set',38,86,'pan','#b45309'],['Stand mixer',95,215,'mixer','#dc2626'],['Copper pan',62,142,'pan','#c2703d'],['Air fryer',74,168,'mixer','#111827'],['Espresso machine',190,430,'mixer','#cbd5e1']]},
  gear:    {g:'Equipment', n:'Sports gear', fee:300, pop:1, p:[['Football',9,22,'ball','#f8fafc'],['Shin pads',7,17,'box','#0f172a'],['Tennis racket',24,56,'racket','#16a34a'],['Dumbbells',19,44,'dumb','#374151'],['Cricket bat',34,78,'bat','#d6b27c'],['Pop-up goal',52,118,'goal','#ffffff'],['Match football',48,110,'ball','#fde047'],['Kettlebell set',66,150,'dumb','#1d4ed8'],['Table tennis table',175,395,'goal','#1d4ed8']]},
  camping: {g:'Equipment', n:'Camping', fee:300, pop:.8, p:[['Torch',6,16,'bottle','#f59e0b'],['Flask',9,23,'bottle','#166534'],['Camp stove',18,43,'jar','#475569'],['Sleeping bag',25,59,'roll','#1d4ed8'],['Rucksack',36,84,'bag','#3f6212'],['Two-person tent',70,160,'tent','#15803d'],['Head torch set',34,80,'cans','#f59e0b'],['Camp kitchen',90,205,'jar','#0f766e'],['Family tent',185,420,'tent','#1d4ed8']]},
  tech:    {g:'Equipment', n:'Gaming and tech', fee:600, pop:.9, p:[['Phone case',4,15,'box','#22d3ee'],['Video game',24,49,'box','#1d4ed8'],['Controller',28,60,'pad','#111827'],['Headphones',42,95,'cans','#e5e7eb'],['Keyboard',50,112,'keys','#1f2937'],['Games console',240,430,'console','#f8fafc'],['Handheld console',160,300,'pad','#2563eb'],['VR headset',260,480,'specs','#e5e7eb'],['Gaming PC',720,1290,'console','#0b1f4d']]},
  snacks:  {g:'Food', n:'Snacks', fee:120, pop:1.6, food:1, p:[['Crisps',1,2.5,'pouch','#dc2626'],['Chocolate bar',1,2.6,'box','#5b2c12'],['Fizzy drink',1,2.8,'can','#1d4ed8'],['Popcorn',1.5,4.5,'cup','#f8fafc'],['Energy bar',1.5,4,'box','#16a34a'],['Snack hamper',9,24,'bag','#c08a4a'],['Beef jerky',3,8,'pouch','#7f1d1d'],['Party platter',14,36,'bowl','#f59e0b'],['Luxury hamper',32,84,'bag','#0b1f4d']]},
  bakery:  {g:'Food', n:'Bread shop', fee:160, pop:1.45, food:1, p:[['Baguette',1.2,3.4,'baguette','#d99a4e'],['Croissant',1.1,3.2,'bun','#e0a354'],['Sourdough loaf',2,5.6,'loaf','#a8672c'],['Cinnamon roll',1.4,4.4,'bun','#9a5a2a'],['Cupcake',1.4,4.6,'cake','#f2a7bd'],['Celebration cake',11,30,'cake','#fdf2f8'],['Fruit tart',3.2,8.8,'cake','#f97316'],['Pretzel bundle',5,13.5,'bun','#7a4a22'],['Three-tier cake',34,92,'cake','#bfdbfe']]},
  sweets:  {g:'Food', n:'Sweet shop', fee:130, pop:1.5, food:1, p:[['Gummy bears',1,3,'pouch','#22c55e'],['Lollipop',.6,2,'lolly','#e11d48'],['Fudge',1.6,4.8,'box','#a16207'],['Pick and mix',1.8,5.5,'cup','#f472b6'],['Gobstoppers',1.2,3.9,'jar','#38bdf8'],['Giant sweet jar',8,23,'jar','#f43f5e'],['Macaron box',5,14,'box','#a7f3d0'],['Chocolate truffles',9,24,'box','#3b2417'],['Sweet tower',26,70,'jar','#22c55e']]},
  cafe:    {g:'Food', n:'Cafe', fee:260, pop:1.35, food:1, p:[['Iced tea',1.1,3.5,'bottle','#c2410c'],['Coffee',1,3.6,'cup','#7c4a21'],['Smoothie',1.8,5.2,'cup','#ec4899'],['Wrap',2.4,6.4,'roll','#e7c58f'],['Salad box',2.6,7,'bowl','#4d9a3a'],['Bubble tea',1.9,6,'cup','#b99ad6'],['Loaded bagel',3.4,9,'bun','#c08a4a'],['Brunch bowl',5,13,'bowl','#f59e0b'],['Coffee bean sack',13,34,'bag','#5b3a21']]},
  limited: {g:'Limited', n:'Limited edition', fee:6000, pop:.75, p:[['Collector figure',90,235,'pouch','#1d4ed8'],['Gold vinyl',120,310,'coil','#d4a72c'],['Signed football',150,390,'ball','#fde047'],['Numbered trainers',180,470,'shoe','#22c55e'],['Cup final shirt',260,680,'tee','#0b1f4d'],['Artist print',340,880,'box','#ef4444'],['Sealed retro console',430,1100,'console','#94a3b8'],['Moon watch',900,2300,'watch','#e5e7eb'],['Diamond headphones',1300,3300,'cans','#bae6fd']]}
};
// limited goods go in and out of fashion: the going rate changes every day
const hype=(i,day)=>clamp(1+.42*Math.sin(day*1.3+i*2.1)+.28*Math.sin(day*.7+i*4.7),.6,1.75);
const TK = Object.keys(TYPES);
// levels: a shop can reach three levels per mall level; most levels bring a new product
const NEEDLV=[1,1,1,2,3,4,5,6,7], MAXLV=10, MAXMALL=4, NP=9;
const displaysAt=lv=>Math.min(14,5+lv), storeAt=lv=>lv<3?12:lv<6?21:30;
const upFactor=t=>t==='limited'?3:t==='designer'?2.6:t==='tech'?1.6:TYPES[t].food?.6:1;
const upCost=(t,lv)=>Math.round(150*1.68**(lv-1)*upFactor(t)/10)*10, MALLCOST=[0,1500,6000,20000];
const MALLNAME=['','Local mall','Town centre','City mall','Grand arcade'], BOTX=[0,1,2.4,5.5,13];
const binCap=s=>s.lv<4?6:s.lv<7?10:16;              // bigger bins as the shop grows
const stockersAt=lv=>Math.min(4,Math.floor(lv/2));  // stock assistants allowed: 1 at level 2, then 2, 3 and 4 at levels 4, 6 and 8
const FIX = {
  table:{n:'Display table', cost:60, w:1.7, d:.9, h:.85, cap:8, d2:'Holds 8. Cheap and quick to fill.'},
  shelf:{n:'Wall shelf', cost:130, w:2.1, d:.6, h:2, cap:16, d2:'Holds 16. Best along a wall.'},
  lux:  {n:'Showcase', cost:320, w:1.4, d:1.4, h:1.5, cap:12, d2:'Holds 12. Customers accept prices 20% higher.'}
};
const FK = Object.keys(FIX);
const MAXFIX = 14, MAXSHOPS = 3, SLOTS = 4, D = 12, DB = 16, FRONT = 7;
const PLOTS = (()=>{const w=[10,12,14,14,12,10], f=[1.05,1.1,1.3,1.25,1,.85], o=[];
  for(const s of [-1,1]){let x=-36; w.forEach((k,i)=>{o.push({i:o.length,s,w:k,cx:x+k/2,foot:f[i],rent:Math.round(k*f[i]*3.2)}); x+=k;});} return o;})();
const SIGNC = ['#0b1f4d','#0a0a0a','#ffffff','#15803d','#1d4ed8','#c81e3a','#f2b01e','#ec6fa0','#0f9b8e','#7a3b1d'];
const WALLC = ['#ffffff','#dfe8f5','#1c2f5c','#26282c','#dcebdc','#f6dfe4','#f5e8cf','#c9dbe0'];
const FLOORC = ['#c9a272','#8a5f3c','#e6e8ec','#30343c','#20376b','#9fb59b'];
const FONTS = [['Bowlby One','Chunky'],['Pacifico','Script'],['Bebas Neue','Tall'],['Playfair Display','Classy'],['Permanent Marker','Marker']];
const SPRAYC = [['#ff2e63','Hot pink'],['#19b34a','Pitch green'],['#1456ff','Royal blue'],['#0c0c0c','Black'],['#ffffff','White'],['#ffb300','Sunburst']];
const BOTS = [
  {plot:2, name:'Loaf Story', type:'bakery', sign:'#f2b01e', font:3, wall:'#f5e8cf', floor:'#c9a272', base:900, rate:95, rating:4.1},
  {plot:9, name:'Threadbare', type:'casual', sign:'#ffffff', font:2, wall:'#dfe8f5', floor:'#8a5f3c', base:1400, rate:120, rating:3.6},
  {plot:5, name:'Final Whistle', type:'gear', sign:'#15803d', font:0, wall:'#ffffff', floor:'#30343c', base:500, rate:160, rating:4.4}
];
const NAMES = {limited:['One of One','Rare Pair'],sport:['Extra Time','Kit Room'],casual:['Off Duty','Plain Sailing'],designer:['Maison Plot','Velvet Rope'],vintage:['Second Half','Past Tense'],cooking:['Pan Handle','Whisk Business'],gear:['Top Corner','Game On'],camping:['Tent Commandments','Happy Camper'],tech:['Respawn','Press Start'],snacks:['Snack Attack','Crunch Time'],bakery:['Bready or Not','Upper Crust'],sweets:['Sugar Rush','Gob Stop'],cafe:['Common Grounds','Brew Crew']};
const money = v => (v<0?'-':'')+'£'+Math.abs(v).toLocaleString('en-GB',{minimumFractionDigits:Math.abs(v)<100&&v%1?2:0,maximumFractionDigits:Math.abs(v)<100?2:0});
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;};
const uid=()=>Math.random().toString(36).slice(2,8);
const dark=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)<140;};
