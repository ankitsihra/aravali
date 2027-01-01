// Fly the Aravalli: a 3D relief map drawn from open elevation data. No libraries, no outside services.
(()=>{
const root=document.getElementById('map3d');if(!root)return;
const hi=document.documentElement.lang==='hi',$=q=>root.querySelector(q);
const stage=$('.stage'),gc=$('.gl'),ov=$('.ov'),pins=$('.pins'),msg=$('.wait'),panel=$('.panel'),steps=[...root.querySelectorAll('.step')];
const calm=matchMedia('(prefers-reduced-motion:reduce)'),N=1024;
const W=71.75,E=78.05,S=23.57,T=29.08,SX=6.28,SY=6.12,ZS=1.2e-4; // 1 unit = 100 km, heights stretched about 12 times
const X=lon=>(lon-W)/(E-W)*SX,Y=lat=>(lat-S)/(T-S)*SY;
// how many separate hills in our own count are at least 20,21,...100 m above the land around them
const COUNT=[3997,3996,3975,3909,3815,3704,3593,3470,3356,3263,3152,3060,2968,2872,2785,2715,2632,2537,2459,2383,2322,2274,2191,2125,2059,1991,1930,1868,1830,1776,1730,1685,1645,1609,1569,1533,1501,1465,1432,1388,1356,1336,1301,1271,1244,1223,1199,1168,1142,1115,1092,1073,1049,1026,1007,989,967,950,934,923,906,879,862,849,835,811,795,781,762,750,740,728,714,704,693,680,668,657,650,642,631];
const words=hi?{of:(a,b)=>`क़रीब ${b} में से <b>${a}</b> पहाड़ियाँ बचीं`,m:'मीटर',load:'ज़मीन तैयार हो रही है…',fail:'आपके ब्राउज़र में 3D नक़्शा नहीं चल पाया। नीचे की बातें फिर भी पढ़ सकते हैं।',
 sand:'यह बूँद किसी समंदर तक नहीं पहुँचती। उत्तर की ओर बहते-बहते रेत में खो जाती है।',lake:'यह बूँद सांभर झील में रुक गई। यहाँ का पानी समंदर नहीं जाता, नमक बन जाता है।',
 bay:r=>r+'यमुना, गंगा और फिर बंगाल की खाड़ी।',arab:r=>r+'अरब सागर।',two:'दोनों बूँदें क़रीब पंद्रह किलोमीटर की दूरी पर गिरीं। एक लूणी के साथ पश्चिम गई, कच्छ के रण की ओर। दूसरी बनास के साथ पूरब गई, बंगाल की खाड़ी की ओर।',falling:'बूँद चल पड़ी…',out:'यह जगह नक़्शे के किनारे पर है। थोड़ा भीतर छूकर देखिए।',more:'पूरा पढ़िए'}
:{of:(a,b)=>`<b>${a}</b> of about ${b} hills still count`,m:'m',load:'Raising the land…',fail:'The 3D map could not start in this browser. You can still read the stops below.',
 sand:'This drop reaches no sea. It runs north and is lost in the sand.',lake:'This drop ends in Sambhar lake. Water here does not reach the sea. It turns to salt.',
 bay:r=>r+'the Yamuna, the Ganga, and then the Bay of Bengal.',arab:r=>r+'the Arabian Sea.',two:'The two drops fell about fifteen kilometres apart. One went west with the Luni, towards the Rann of Kutch. The other went east with the Banas, towards the Bay of Bengal.',falling:'The drop is on its way…',out:'That is the edge of the map. Try a little further in.',more:'Read the full story'};
const num=n=>n.toLocaleString('en-IN');

// camera: target lon/lat, distance, compass bearing, tilt
const wide=()=>stage.clientWidth>820;
const shots=()=>wide()?[
 [74.95,26.35,6.1*Math.max(1,1.85*innerHeight/innerWidth),-40,44],[73.0,24.15,1.6,8,30],[72.78,24.62,1.45,48,30],[73.62,25.2,1.7,22,36],[74.75,26.5,2.1,35,36],[76.35,27.3,1.75,20,38],[76.95,28.15,1.35,12,36],[74.75,26.3,6.5,-40,50]]
:[[75.15,26.2,8.7,40,46],[73.0,24.1,2.3,10,34],[72.78,24.62,2,40,34],[73.62,25.2,2.3,30,40],[74.75,26.5,2.8,35,40],[76.35,27.3,2.4,25,42],[76.95,28.2,2,12,40],[75.2,26.35,8.6,40,48]];
let cam=null,goal=null,free=false,cur=0,ready=false,line=0,lineOn=0,lineGoal=0,tab='line',running=false,dirty=true,drops=[],H,HM,flow,gl,prog,U,count=0,GN;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const height=(x,y)=>{const c=clamp(x/SX*N-.5,0,N-1.001),r=clamp((1-y/SY)*N-.5,0,N-1.001),i=c|0,j=r|0,u=c-i,v=r-j,k=j*N+i;return((H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+N]*(1-u)+H[k+N+1]*u)*v)*ZS};
let V=null;
function view(){const b=cam[3]*Math.PI/180,p=cam[4]*Math.PI/180,sb=Math.sin(b),cb=Math.cos(b),sp=Math.sin(p),cp=Math.cos(p);
 const t=[X(cam[0]),Y(cam[1]),.05],f=[sb*cp,cb*cp,-sp],r=[cb,-sb,0],u=[sb*sp,cb*sp,cp],e=t.map((v,i)=>v-f[i]*cam[2]);
 const w=stage.clientWidth,h=stage.clientHeight,as=w/h,fl=1.9,big=wide();
 return V={e,f,r,u,w,h,a:fl/as,b:fl,sx:big?.36:0,sy:big?0:.47,big}}
const proj=(x,y,z)=>{const d=[x-V.e[0],y-V.e[1],z-V.e[2]],q=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],c=q(V.f);return[(q(V.r)*V.a/c+V.sx+1)/2*V.w,(1-q(V.u)*V.b/c-V.sy)/2*V.h,c]};
const pick=(px,py)=>{const nx=(px/V.w*2-1-V.sx)/V.a,ny=(1-py/V.h*2-V.sy)/V.b,d=V.f.map((v,i)=>v+V.r[i]*nx+V.u[i]*ny);let s=.1;
 for(let i=0;i<900;i++){const x=V.e[0]+d[0]*s,y=V.e[1]+d[1]*s,z=V.e[2]+d[2]*s;if(z<0)return[x,y];if(x>0&&x<SX&&y>0&&y<SY&&z<height(x,y))return[x,y];s+=.004+s*.004}return null};

const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 g;layout(location=1)in float h;uniform vec3 e,f,r,u;uniform vec4 k;out vec2 v;out float q;
void main(){v=g;vec3 p=vec3(g.x*${SX},(1.-g.y)*${SY},h),d=p-e;float c=dot(d,f);q=c;gl_Position=vec4(dot(d,r)*k.x+k.z*c,dot(d,u)*k.y+k.w*c,c*1.002-.06,c);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;in float q;uniform sampler2D t;uniform float line,on,far;out vec4 o;
void main(){float fr=smoothstep(1.5,3.6,far);vec4 a=texture(t,v,-1.2);vec2 n=(a.xy-.5)*2.;float sl=length(n),lit=dot(normalize(vec3(n*2.6,1.)),normalize(vec3(-.5,-.42,.62)));
 float hl=a.w*256.,isH=smoothstep(8.,22.,hl),el=a.z;
 vec3 deep=vec3(.115,.04,.09),plum=vec3(.27,.085,.19),rose=vec3(.66,.18,.25),oran=vec3(.93,.46,.24),gold=vec3(1.,.86,.56);
 vec3 c=mix(deep,plum,smoothstep(.03,.42,el)*.9+.1)*(.6+.65*max(lit,0.));
 float s=mix(smoothstep(.04,.95,sl)*.74,clamp(smoothstep(.03,.5,sl)*.75+smoothstep(20.,200.,hl)*.38,0.,1.),fr);vec3 glow=mix(mix(plum,rose,smoothstep(0.,.3,s)),mix(oran,gold,smoothstep(.45,.95,s)),smoothstep(.2,.62,s));
 c=mix(c,rose*(.4+.45*max(lit,0.)),s*.5*(1.-isH));
 vec3 h1=glow*mix(.4+.75*max(lit,0.),.66+.66*max(lit,0.),fr)+gold*pow(s,3.)*mix(.06,.2,fr);
 float live=smoothstep(line-1.5,line+1.5,hl);
 vec3 dead=mix(vec3(.24,.21,.27),vec3(.58,.55,.64),s)*(.62+.5*max(lit,0.))*mix(.9,1.5,fr);
 h1=mix(h1,mix(dead,h1*1.12+gold*.06,live),on);
 c=mix(c,h1,isH);
 vec2 m=min(v,1.-v);float edge=smoothstep(0.,.09,min(m.x,m.y));vec3 bg=vec3(.114,.039,.09);
 c=mix(bg,c,edge*(1.-smoothstep(far*1.05,far*2.3,q)*.85));o=vec4(c,1.);}`;

const gunzip=async u=>new Uint8Array(await new Response((await fetch(u).then(r=>{if(!r.ok)throw r.status;return r})).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function start(){
 try{
  msg.textContent=words.load;
  gl=gc.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw 'no webgl';
  const d=await gunzip('terrain.bin?v=1'),n=N*N;H=new Float32Array(n);HM=d.subarray(2*n,3*n);
  const I=new Int32Array(n);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const p=j?(i?I[k-1]+I[k-N]-I[k-N-1]:I[k-N]):(i?I[k-1]:0);I[k]=(p+d[k]+d[k+n]*256)&65535;H[k]=I[k]*2}
  const tx=new Uint8Array(n*4),s=.0036;
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const l=i?k-1:k,r=i<N-1?k+1:k,u=j?k-N:k,b=j<N-1?k+N:k;
   tx[k*4]=clamp(127.5-(H[r]-H[l])*s*127.5,0,255);tx[k*4+1]=clamp(127.5+(H[b]-H[u])*s*-127.5*-1,0,255);tx[k*4+2]=clamp(H[k]/4.5,0,255);tx[k*4+3]=HM[k]*2>255?255:HM[k]*2}
  prog=gl.createProgram();for(const[t,src]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);gl.attachShader(prog,o)}
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw gl.getProgramInfoLog(prog);gl.useProgram(prog);
  U=x=>U[x]??=gl.getUniformLocation(prog,x);
  GN=wide()?720:420;const M=GN+1,vb=new Float32Array(M*M*3),ib=new Uint32Array(GN*GN*6);
  for(let j=0,o=0;j<M;j++)for(let i=0;i<M;i++){const x=i/GN,y=j/GN;vb[o++]=x;vb[o++]=y;vb[o++]=height(x*SX,(1-y)*SY)}
  for(let j=0,o=0;j<GN;j++)for(let i=0;i<GN;i++){const a=j*M+i;ib.set([a,a+M,a+1,a+1,a+M,a+M+1],o);o+=6}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,12,8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);count=ib.length;
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,tx);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
  gl.enable(gl.DEPTH_TEST);ready=true;msg.hidden=true;root.classList.add('on');size();scroll();cam=[...goal];kick();
 }catch(x){console.warn('map',x);msg.textContent=words.fail;root.classList.add('flat')}
}
gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;root.classList.add('flat');msg.hidden=false;msg.textContent=words.fail});
function size(){const r=Math.min(devicePixelRatio||1,wide()?2:1.75);for(const c of[gc,ov]){c.width=stage.clientWidth*r;c.height=stage.clientHeight*r}gl?.viewport(0,0,gc.width,gc.height);size.r=r;dirty=true}
const kick=()=>{dirty=true;if(!running&&ready){running=true;requestAnimationFrame(frame)}};
let last=0;
function frame(now){
 if(!ready||!stage.clientHeight){running=false;return}
 const dt=Math.min(50,now-last||16);last=now;const k=calm.matches?1:1-Math.exp(-dt/(free?170:130));let move=0;
 for(let i=0;i<5;i++){let d=goal[i]-cam[i];if(i===3)d=((d+540)%360)-180;cam[i]+=d*k;move+=Math.abs(d)*(i===2?1:i>2?.05:1)}
 const lk=calm.matches?1:1-Math.exp(-dt/220);line+=(lineGoal-line)*lk;const wantOn=free0()&&tab==='line'?1:0;lineOn+=(wantOn-lineOn)*lk;
 if(Math.abs(lineGoal-line)>.05||Math.abs(wantOn-lineOn)>.004)move+=1;
 draw();let busy=false;for(const d of drops){if(d.t<d.p.length-1){d.t=calm.matches?d.p.length-1:Math.min(d.p.length-1,d.t+dt*(d.p.length/5200+.03));busy=true;if(d.t>=d.p.length-1)landed()}}
 if(move>.002||busy){requestAnimationFrame(frame)}else running=false}
const free0=()=>cur===steps.length-1;
const river=(c,w,d)=>{c.beginPath();let on=false;const m=Math.floor(d.t);for(let i=0;i<=m;i++){const a=d.p[i],s=proj(a[0],a[1],a[2]);if(s[2]<.1){on=false;continue}on?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]);on=true}c.lineWidth=w;c.stroke()};
function draw(){view();gl.clearColor(.114,.039,.09,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(const n of['e','f','r','u'])gl.uniform3fv(U(n),V[n]);gl.uniform4f(U('k'),V.a,V.b,V.sx,V.sy);gl.uniform1f(U('line'),line);gl.uniform1f(U('on'),lineOn);gl.uniform1f(U('far'),cam[2]);
 gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
 const c=ov.getContext('2d');c.setTransform(size.r,0,0,size.r,0,0);c.clearRect(0,0,V.w,V.h);c.lineJoin=c.lineCap='round';
 for(const d of drops){c.globalAlpha=.28;c.strokeStyle=d.c;river(c,9,d);c.globalAlpha=1;river(c,2.6,d);const a=d.p[Math.floor(d.t)],s=proj(...a);c.fillStyle='#fff';c.beginPath();c.arc(s[0],s[1],5,0,7);c.fill()}
 place()}

// names and places
const NAMES=[['Mount Abu','माउंट आबू',72.776,24.65],['Udaipur','उदयपुर',73.68,24.58],['Kumbhalgarh','कुंभलगढ़',73.58,25.149],['Ajmer','अजमेर',74.64,26.45],['Jaipur','जयपुर',75.8,26.92],['Sariska','सरिस्का',76.437,27.317],['Delhi','दिल्ली',77.2,28.62],['Idar','ईडर',73.0,23.84],['Thar desert','थार का रेगिस्तान',72.9,27.2,'i'],['The Vindhya, another range','विंध्य, एक अलग पर्वत',76.3,24.85,'i']];
const labels=NAMES.map(n=>{const e=document.createElement('span');e.textContent=hi?n[1]:n[0];if(n[4])e.className='i';pins.append(e);return{e,x:X(n[2]),y:Y(n[3])}});
const fix={'case-badkhal':[77.3,28.42],'case-sariska-mines':[76.35,27.23],'case-bhatti':[77.19,28.4]}; // keep neighbouring dots apart
const dots=[...document.querySelectorAll('.sanc details[data-x]')].map(d=>{const kind=d.getAttribute('name')==='case'?'mine':'park',ll=fix[d.id]||[72.71+(d.dataset.x-15.3)/15.87,28.38-(d.dataset.y-12.7)/18.15];
 const b=document.createElement('button');b.type='button';b.className=kind;b.hidden=true;const nm=d.querySelector('h3').textContent;b.setAttribute('aria-label',nm);pins.append(b);
 const o={e:b,x:X(ll[0]),y:Y(ll[1]),ll,kind,nm};b.onclick=()=>{dots.forEach(q=>q.e.setAttribute('aria-pressed',q===o));const s=d.querySelector('small');
  const box=$('.found');box.replaceChildren();const h=document.createElement('h3');h.textContent=nm;const p=document.createElement('p');p.textContent=s?s.innerHTML.split('<br>').map(t=>t.replace(/<[^>]+>/g,'')).join(' · '):'';const a=document.createElement('a');a.href='#'+d.id;a.textContent=words.more;box.append(h,p,a);
  goal=[ll[0],ll[1],Math.min(goal[2],wide()?2.6:3.4),goal[3],46];kick()};return o});
function place(){const put=(o,dy)=>{const z=height(o.x,o.y),s=proj(o.x,o.y,z),off=s[2]<.1||s[0]<-60||s[0]>V.w+60||s[1]<0||s[1]>V.h+20;o.e.style.visibility=off?'hidden':'';if(!off)o.e.style.transform=`translate(${s[0].toFixed(1)}px,${(s[1]+dy).toFixed(1)}px)`};
 labels.forEach(o=>put(o,0));const seen=[];labels.forEach(o=>{if(o.e.style.visibility)return;const t=o.e.style.transform.match(/-?[\d.]+/g).map(Number),w=o.w??=o.e.offsetWidth;if(seen.some(q=>t[0]<q[0]+q[2]+8&&q[0]<t[0]+w+8&&Math.abs(t[1]-q[1])<22))o.e.style.visibility='hidden';else seen.push([...t,w])});dots.forEach(o=>{if(!o.e.hidden)put(o,0)})}
const showDots=()=>{const on=free0()&&tab==='places';dots.forEach(o=>o.e.hidden=!on||!$(`[data-k=${o.kind}]`).checked);pins.classList.toggle('busy',on)};
root.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{showDots();kick()});

// scrolling through the stops
let swept=false;
function scroll(){const h=stage.clientHeight||1,tops=steps.map(s=>s.getBoundingClientRect()),y=stage.getBoundingClientRect().top;
 let f=0;for(let i=0;i<steps.length;i++){const c=(y-tops[i].top)/tops[i].height;if(c>=0)f=i+Math.min(1,c)}
 const n=steps.length-1;let i=Math.min(n,Math.floor(f)),u=i===n?0:clamp((f-i-.3)/.7,0,1);u=u*u*(3-2*u);
 const was=cur;cur=Math.min(n,Math.round(f+.02));const ex=f>=n-.45;if(ex)cur=n;else if(cur===n)cur=n-1;
 if(cur===n&&was===n&&free)return;
 if(cur!==n)free=false;
 const s=shots(),a=s[i],b=s[Math.min(n,i+1)];goal=calm.matches?[...s[cur]]:a.map((v,k)=>k===2?Math.exp(Math.log(v)*(1-u)+Math.log(b[k])*u)+Math.sin(u*Math.PI)*(i>0&&i<n-1?.5:0):v+(b[k]-v)*u);
 root.classList.toggle('play',cur===n);if(was!==cur)showDots();
 if(cur===n&&!swept&&ready){swept=true;sweep()}
 kick()}
const range=$('#line'),out=$('.count');
function setLine(v){lineGoal=v;range.value=v;out.innerHTML=words.of(num(COUNT[v-20]),num(Math.round(COUNT[0]/100)*100));$('.metre').textContent=v+' '+words.m;range.setAttribute('aria-valuetext',v+' '+words.m+', '+out.textContent);kick()}
let sw=0;function sweep(){if(calm.matches){setLine(100);return}const t0=performance.now();const go=n=>{const p=clamp((n-t0-900)/3800,0,1);setLine(Math.round(20+80*p));if(p<1)sw=requestAnimationFrame(go)};sw=requestAnimationFrame(go)}
range.oninput=()=>{cancelAnimationFrame(sw);setLine(+range.value)};setLine(20);
root.querySelectorAll('[role=tab]').forEach((b,i,all)=>{b.onclick=()=>{tab=b.dataset.t;all.forEach(o=>{const on=o===b;o.setAttribute('aria-selected',on);o.tabIndex=on?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!on});if(tab!=='rain')drops=[];free=free0();showDots();if(tab==='rain')getFlow();kick()};
 b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const o=all[(i+d+all.length)%all.length];o.focus();o.click()}}});

// raindrop: follow the slope, cell by cell, to the edge of the map
const DR=[[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1]];
const getFlow=async()=>{if(!flow){const d=await gunzip('flow.bin?v=1');flow=new Uint8Array(N*N);for(let i=0;i<d.length;i++){flow[2*i]=d[i]>>4;flow[2*i+1]=d[i]&15}}return flow};
const GATE=hi?[['बनास, ',26.0,75.55,.16],['लूणी, ',25.84,72.4,.12],['साबरमती, ',23.68,72.84,.14],['माही, ',23.66,74.1,.14],['चंबल, ',26.4,77.45,.16]]
 :[['the Banas, ',26.0,75.55,.16],['the Luni, ',25.84,72.4,.12],['the Sabarmati, ',23.68,72.84,.14],['the Mahi, ',23.66,74.1,.14],['the Chambal, ',26.4,77.45,.16]];
function trace(x,y,c){let i=Math.floor(x/SX*N),j=Math.floor((1-y/SY)*N);if(i<4||j<4||i>N-5||j>N-5)return null;const p=[],seen=new Set();let end='';
 for(let n=0;n<4000;n++){const lon=W+(i+.5)/N*(E-W),lat=T-(j+.5)/N*(T-S);const px=(i+.5)/N*SX,py=(1-(j+.5)/N)*SY;p.push([px,py,height(px,py)+.006]);
  GATE.forEach((g,q)=>{if(Math.abs(lat-g[1])<g[3]&&Math.abs(lon-g[2])<g[3])seen.add(q)});
  if(lat>26.87&&lat<27.01&&lon>74.93&&lon<75.2){end='lake';break}
  const d=flow[j*N+i];if(d>7){end=i>N-3?'bay':j<3||(i<3&&lat>27)?'sand':'arab';break}j+=DR[d][0];i+=DR[d][1]}
 const q=p.map((a,k)=>{const r=p.slice(Math.max(0,k-2),k+3);return[0,1,2].map(m=>r.reduce((s,v)=>s+v[m],0)/r.length)});
 return{p:q,t:0,c,end,via:[...seen].map(k=>GATE[k][0]).join('')}}
const say=t=>{$('.fate').textContent=t};let both=false;
function landed(){if(drops.some(d=>d.t<d.p.length-1))return;if(both){say(words.two);return}const d=drops[0];let r=d.end==='sand'||d.end==='lake'?words[d.end]:words[d.end](d.via);say(r[0].toUpperCase()+r.slice(1))}
async function drop(x,y){await getFlow();const d=trace(x,y,'#9fdcff');both=false;if(!d){drops=[];say(words.out);kick();return}drops=[d];say(words.falling);free=true;goal=[...goal];if(goal[2]<4.5)goal=[goal[0],goal[1],wide()?5.2:7,goal[3],54];kick()}
$('.pair').onclick=async()=>{await getFlow();both=true;drops=[trace(X(73.5),Y(25.16),'#ffd68c'),trace(X(73.65),Y(25.14),'#9fdcff')];say(words.falling);free=true;goal=wide()?[...shots().at(-1)]:[74.9,25.45,7.6,38,50];kick()};

// moving the map by hand, only on the last stop
const grab=new Map();let moved=0,two=null;
const pan=(dx,dy)=>{const k=cam[2]/(V.h*.95),b=cam[3]*Math.PI/180,u=-dx*k,v=dy*k/Math.sin(Math.max(.5,cam[4]*Math.PI/180));goal=[clamp(goal[0]+(u*Math.cos(b)+v*Math.sin(b))/SX*(E-W),72,77.8),clamp(goal[1]+(-u*Math.sin(b)+v*Math.cos(b))/SY*(T-S),23.7,28.9),...goal.slice(2)];free=true;kick()};
const zoom=f=>{goal=[goal[0],goal[1],clamp(goal[2]*f,1.1,9),goal[3],goal[4]];free=true;kick()},turn=d=>{goal=[...goal];goal[3]+=d;free=true;kick()};
ov.onpointerdown=e=>{if(!free0()||!ready)return;grab.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(e.pointerType==='mouse')ov.setPointerCapture(e.pointerId)};
ov.onpointermove=e=>{const g=grab.get(e.pointerId);if(!g)return;const dx=e.clientX-g[0],dy=e.clientY-g[1];g[0]=e.clientX;g[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(grab.size>1||two)return;if(moved>5){if(e.pointerType==='mouse'&&!e.shiftKey)pan(dx,dy);else turn(dx*.3)}};
ov.onpointerup=e=>{if(grab.has(e.pointerId)&&moved<8&&!two&&tab==='rain'){const r=stage.getBoundingClientRect(),p=pick(e.clientX-r.left,e.clientY-r.top);if(p&&p[0]>0&&p[0]<SX&&p[1]>0&&p[1]<SY)drop(...p);else say(words.out)}grab.delete(e.pointerId)};
ov.onpointercancel=e=>grab.delete(e.pointerId);
const pinch=e=>{const[a,b]=e.touches;return[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)]};
ov.addEventListener('touchstart',e=>{if(e.touches.length===2&&free0()){two=pinch(e);e.preventDefault()}},{passive:false});
ov.addEventListener('touchmove',e=>{if(e.touches.length===2&&two){e.preventDefault();const n=pinch(e);pan(n[0]-two[0],n[1]-two[1]);if(n[2]>10)zoom(two[2]/n[2]);two=n}},{passive:false});
ov.addEventListener('touchend',e=>{if(!e.touches.length)setTimeout(()=>two=null,60)});
ov.addEventListener('wheel',e=>{if(e.ctrlKey&&free0()){e.preventDefault();zoom(Math.exp(e.deltaY*.01))}},{passive:false});
$('[data-z=in]').onclick=()=>zoom(.7);$('[data-z=out]').onclick=()=>zoom(1.43);$('[data-z=turn]').onclick=()=>turn(45);$('[data-z=home]').onclick=()=>{goal=[...shots().at(-1)];free=false;kick()};

const fit=()=>{root.style.setProperty('--hh',document.querySelector('header').offsetHeight+'px');if(ready&&stage.clientHeight){size();scroll();kick()}};
new ResizeObserver(fit).observe(stage);addEventListener('scroll',()=>{if(ready&&stage.clientHeight)scroll()},{passive:true});
let begun=false;new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!begun){begun=true;fit();start()}}).observe(stage);
})();
