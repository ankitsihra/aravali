// An old link such as #cases, from when this was one long page, opens the new page
const was=window.moved&&moved[decodeURIComponent(location.hash.slice(1))];if(was)location.replace(was);

// Places on the opening map: name, x%, y%, one line, link target, link words, label side
{
const places=[
['Mount Abu',15.3,81.5,'The highest ground in the range, and the homeland of the Garasia.','garasia','Read about the Garasia','u'],
['Kotra',22.6,85.4,'Forest country of the Kathodi, who once boiled katha from the khair tree.','kathodi','Read about the Kathodi','l'],
['Zawar',31,85.8,'People here were distilling zinc centuries before Europe learned how.','origins','Read about the old furnaces',''],
['Udaipur',30.9,81.7,'For forty days a year, Bhil villages here give themselves to the Gavari.','bhil','Read about the Bhil',''],
['Molela',32.4,74.1,'A village of potters who make gods for other people’s shrines.','molela','Read about the potters',''],
['Kumbhalgarh',29.1,71.4,'Wolves in the forest, and herders arguing for the right to return to it.','raika','Read about the Raika','l'],
['Ajmer',45.9,47.9,'The middle of the range. The Luni river begins in the hills nearby.','why','Read where the rain goes',''],
['Amber',65.1,38.3,'Meena chiefs held these hills before the Rajput kingdom and its famous fort.','meena','Read about the Meena',''],
['Sariska',74.3,32,'A tiger reserve that lost all its tigers and began again.','wildlife','Read about Sariska',''],
['Mewat',83.4,17.7,'Where Muslim singers keep the Mahabharata.','meo','Read about the Meo',''],
['Mangar Bani',86.1,12.7,'A forest beside Delhi that nobody cuts, because it belongs to a holy man.','gujjar','Read about Mangar and the Gujjar','l']];
const hi=document.documentElement.lang==='hi';
// Hindi wording for the same places, in the same order
const hindi=[
['माउंट आबू','अरावली का सबसे ऊँचा सिरा, और गरासिया लोगों का घर।','गरासिया समाज से मिलिए'],
['कोटड़ा','कथौड़ी समाज का जंगल। कभी यहाँ खैर से कत्था निकलता था।','कथौड़ी समाज से मिलिए'],
['जावर','यूरोप ने बाद में सीखा, जस्ता यहाँ के कारीगर सदियों पहले निकाल रहे थे।','पुरानी भट्ठियों की कहानी'],
['उदयपुर','साल के चालीस दिन यहाँ के भील गाँव गवरी के नाम कर देते हैं।','भील समाज से मिलिए'],
['मोलेला','कुम्हारों का गाँव, जहाँ मिट्टी से देवता गढ़े जाते हैं।','मोलेला चलिए'],
['कुंभलगढ़','जंगल में भेड़िये हैं, और किनारे पर वे राईका जो जंगल में लौटने का हक़ माँग रहे हैं।','राईका समाज से मिलिए'],
['अजमेर','अरावली का बीच। लूणी नदी पास की ही पहाड़ियों से निकलती है।','बारिश का पानी कहाँ जाता है'],
['आमेर','राजपूत राज और मशहूर क़िले से पहले ये पहाड़ मीणा सरदारों के थे।','मीणा समाज से मिलिए'],
['सरिस्का','वह जंगल जिसने अपने सारे बाघ खो दिए, और फिर से शुरुआत की।','सरिस्का की कहानी'],
['मेवात','यहाँ महाभारत मुसलमान जोगी गाते हैं।','मेव समाज से मिलिए'],
['मांगर बणी','दिल्ली से सटा वह जंगल जिस पर कोई कुल्हाड़ी नहीं चलाता। यह बाबा का जंगल है।','मांगर की कहानी']];
const at={"garasia": "people.html#garasia", "kathodi": "people.html#kathodi", "origins": "origins.html", "bhil": "people.html#bhil", "molela": "people.html#molela", "raika": "people.html#raika", "why": "why-it-matters.html", "meena": "people.html#meena", "wildlife": "wildlife.html", "meo": "people.html#meo", "gujjar": "people.html#gujjar"};
const map=document.getElementById('map'),card=document.getElementById('card');
if(map){
places.forEach((p,k)=>{const T=hi?hindi[k]:[p[0],p[3],p[5]];const b=document.createElement('button');b.type='button';b.style.left=p[1]+'%';b.style.top=p[2]+'%';b.className=p[6];
 const s=document.createElement('span');s.textContent=T[0];b.append(s);b.setAttribute('aria-pressed',p[0]==='Mangar Bani');
 b.onclick=()=>{map.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));
  card.querySelector('h2').textContent=T[0];card.querySelector('p').textContent=T[1];const a=card.querySelector('a');a.textContent=T[2];a.href=at[p[4]]};
 map.append(b)});

// Skyline: highest elevation (metres) at 220 steps from Gujarat to Delhi
const sky=[433, 257, 305, 661, 731, 721, 763, 852, 655, 667, 774, 545, 660, 815, 791, 1312, 1283, 1367, 1683, 1552, 1324, 1033, 556, 729, 628, 680, 586, 865, 793, 857, 918, 845, 1099, 836, 973, 960, 1020, 1039, 1034, 1024, 943, 920, 1176, 1242, 1123, 1144, 1102, 1245, 1027, 989, 1039, 1133, 1084, 847, 859, 802, 879, 806, 839, 826, 830, 792, 740, 806, 721, 664, 684, 703, 763, 743, 714, 739, 733, 698, 732, 657, 623, 654, 686, 725, 685, 772, 632, 580, 556, 556, 599, 584, 581, 558, 555, 520, 555, 531, 507, 494, 541, 534, 523, 586, 575, 757, 770, 806, 573, 709, 624, 763, 618, 684, 579, 527, 501, 526, 609, 554, 482, 528, 499, 495, 546, 480, 565, 436, 401, 528, 583, 454, 498, 593, 589, 541, 502, 504, 491, 483, 506, 535, 539, 544, 478, 507, 504, 572, 493, 504, 517, 512, 516, 599, 713, 575, 632, 658, 619, 740, 578, 590, 671, 607, 651, 674, 627, 651, 650, 731, 671, 661, 675, 694, 683, 673, 673, 668, 630, 624, 587, 624, 580, 614, 457, 506, 402, 473, 480, 476, 374, 373, 407, 432, 402, 387, 380, 371, 392, 394, 397, 387, 397, 376, 327, 334, 342, 304, 319, 317, 339, 323, 287, 301, 311, 303, 311, 302, 285, 267, 254, 251, 259, 252];
const svg=document.getElementById('sky');
const draw=()=>{const w=svg.clientWidth,h=230;if(!w)return;const X=i=>i/(sky.length-1)*w,Y=m=>h-m/1900*h;
 const top=sky.indexOf(Math.max(...sky));
 svg.innerHTML='<path fill="#e08a55" d="M0 '+h+sky.map((m,i)=>'L'+X(i).toFixed(1)+' '+Y(m).toFixed(1)).join('')+'L'+w+' '+h+'Z"/><text x="'+(X(top)+12)+'" y="26" fill="#ffd68c" font-size="16">'+(hi?'गुरु शिखर, 1,722 मीटर':'Mount Abu, 1,722 m at Guru Shikhar')+'</text>'};
const ro=new ResizeObserver(draw);ro.observe(svg);
}

// 128 hills, 31 missing, spread evenly
const hills=document.getElementById('hills');if(hills)hills.innerHTML=Array.from({length:128},(_,i)=>{const gone=Math.floor((i+1)*31/128)>Math.floor(i*31/128);const a=8+i*7%9;
 return '<svg viewBox="0 0 52 30"'+(gone?' class="gone"':'')+'><path d="M1 29C10 27 14 '+a+' 23 '+(a-4)+'S34 '+(a+10)+' 39 '+(a+9)+'S46 28 51 29Z"/></svg>'}).join('');

// Barkhara: drag to compare the two satellite views
const cmp=document.getElementById('cmp');if(cmp){const cmpBox=cmp.querySelector('.cmpbox'),cmpIn=cmp.querySelector('input');
const setCmp=v=>{cmpIn.value=v;cmp.style.setProperty('--p',cmpIn.value+'%')};
const dragCmp=e=>{const r=cmpBox.getBoundingClientRect();setCmp((e.clientX-r.left)/r.width*100)};
cmpIn.oninput=()=>setCmp(cmpIn.value);
cmpBox.onpointerdown=e=>{cmpBox.setPointerCapture(e.pointerId);dragCmp(e)};
cmpBox.onpointermove=e=>{if(cmpBox.hasPointerCapture(e.pointerId))dragCmp(e)}}

// Sanctuaries and mining cases: dots open entries, buttons narrow the list
document.querySelectorAll('.sanc').forEach(box=>{
 const map=box.querySelector('.map'),find=box.querySelector('.find'),all=[...box.querySelectorAll('details')];
 const dots=all.map(d=>{const b=document.createElement('button'),s=document.createElement('span');b.type='button';b.style.left=d.dataset.x+'%';b.style.top=d.dataset.y+'%';
  b.className=d.dataset.p??(d.dataset.x>50?'l':'');if(d.dataset.s)b.dataset.s=d.dataset.s;
  s.textContent=d.querySelector('h3').textContent;b.append(s);b.setAttribute('aria-pressed',d.open);
  b.onclick=()=>{if(d.hidden)pick('');d.open=true;d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
  d.ontoggle=()=>{b.setAttribute('aria-pressed',d.open);if(d.open)all.forEach(o=>{if(o!==d)o.open=false})};map.append(b);return b});
 const pick=a=>{find.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===a));
  all.forEach((d,i)=>{const ok=!a||d.dataset.t.split(' ').includes(a);d.hidden=!ok;dots[i].classList.toggle('off',!ok);if(!ok)d.open=false})};
 find.hidden=false;find.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.a)}});

// The menu starts at the current page; a link to one entry opens that entry
const now=document.querySelector('nav [aria-current]');if(now)now.parentNode.scrollLeft=now.offsetLeft-120;
const go=()=>{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
 const g=document.getElementById('lang');g.href=g.getAttribute('href').split('#')[0]+(t?location.hash:'');
 if(t&&t.matches('details')){t.open=true;t.scrollIntoView()}};
addEventListener('hashchange',go);go();
}
