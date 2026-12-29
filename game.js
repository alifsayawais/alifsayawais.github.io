import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=id=>document.getElementById(id), R=Math.random, pick=a=>a[R()*a.length|0], clamp=THREE.MathUtils.clamp;
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x9fd0ee,120,520);scene.background=new THREE.Color(0x9fd0ee);
const cam=new THREE.PerspectiveCamera(62,1,.5,900);
const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight(0xdfefff,0x6b5a3a,1.6),sun=new THREE.DirectionalLight(0xfff0d0,2);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:300});scene.add(hemi,sun,sun.target);

// shared geometry and materials keep it fast
const mats={},M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(.5,.5,1,12),DOME=new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/2),CONE=new THREE.ConeGeometry(.5,1,9);
function mesh(g,c,x,y,z,w,h,d,p=scene,shadow=true){const m=new THREE.Mesh(g,typeof c=='object'?c:M(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=shadow&&h>.6;m.receiveShadow=true;p.add(m);return m}
const box=(...a)=>mesh(BOX,...a);
const solids=[],solid=(x,z,w,d)=>solids.push({x,z,hx:w/2,hz:d/2});
const signMats={};
function sign(text,x,y,z,ry=0,w=8,bg='#0b6b3a'){const k=text+bg;if(!signMats[k]){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=g.fillStyle='#ffe9a8';g.lineWidth=8;g.strokeRect(6,6,500,116);g.font='bold 54px "Noto Nastaliq Urdu","Jameel Noori Nastaleeq",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,66,480);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const f=new THREE.MeshBasicMaterial({map:t}),s=M(0x333333);signMats[k]=[s,s,s,s,f,f]}
 const m=box(signMats[k],x,y,z,w,w/4,.3);m.rotation.y=ry;return m}

// ground and roads
box(0x8a9a52,0,-1,0,1400,2,1400);
const H=[{c:0,w:16},{c:-150,w:10},{c:130,w:10}],V=[{c:-150,w:10},{c:0,w:10},{c:150,w:10}];
for(const r of H){box(0x3b3b40,0,.02,r.c,556,.04,r.w);for(let x=-270;x<=270;x+=12)box(0xf4f4e0,x,.06,r.c,5,.02,.3)}
for(const r of V){box(0x3b3b40,r.c,.03,0,r.w,.04,556);for(let z=-270;z<=270;z+=12)box(0xf4f4e0,r.c,.07,z,.3,.02,5)}
const nearRoad=(x,z,p)=>H.some(r=>Math.abs(z-r.c)<r.w/2+p)||V.some(r=>Math.abs(x-r.c)<r.w/2+p);

// landmarks (inspired layout, not survey accurate)
const places=[];
const place=(name,x,z,info)=>places.push({name,x,z,info,found:false});
const dome=(x,y,z,s,c=0xf5f2e8)=>{mesh(DOME,c,x,y,z,s,s*1.3,s);box(0xf2b705,x,y+s*.75,z,.3,s*.25,.3)};
function wall(x,z,w,d,c,h=4){box(c,x,h/2,z,w,h,d);solid(x,z,w,d)}
// Gurdwara Panja Sahib: walled courtyard, sarovar, domed hall; gate faces south
for(const[x,z,w,d]of[[50,88,60,2],[21,62,2,50],[79,62,2,50],[33,38,26,2],[67,38,26,2]])wall(x,z,w,d,0xf3eee0,5);
box(0xe8e2d2,50,.1,63,56,.1,48);box(0x2f8fb0,50,.2,58,22,.1,16);
wall(50,77,20,14,0xfaf7ee,9);dome(50,9,77,11,0xf2c230);for(const x of[41,59])for(const z of[71,83])dome(x,9,z,3);
for(const x of[42,58]){wall(x,38,4,4,0xfaf7ee,9);dome(x,9,38,4)}
sign('گوردوارہ پنجہ صاحب',50,7.5,37,0,12,'#1d3f8f');place('Gurdwara Panja Sahib',50,28,'Revered Sikh shrine, known for the rock bearing Guru Nanak’s handprint. Visit respectfully.');
// Maqbara Hakiman and fish pond
box(0x2f7f8a,100,.1,48,20,.1,14);wall(100,68,14,14,0xb9775a,8);dome(100,8,68,10,0xc9a58a);
sign('مقبرہ حکیماں',100,3,37,0,8);place('Tomb of Hakims (Maqbara Hakiman)',100,30,'Mughal-era tomb beside a fish pond.');
wall(122,68,10,10,0xc48b68,5);dome(122,5,68,8,0xd9b59a);place('Lala Rukh’s Tomb',122,30,'A Mughal-era tomb and garden linked by tradition to Lala Rukh.');
// Cadet College and Wah Gardens
wall(-80,60,54,16,0xa4432f,10);for(const x of[-100,-80,-60])dome(x,10,60,7);sign('کیڈٹ کالج حسن ابدال',-80,6,51.6,0,18);place('Cadet College Hasan Abdal',-80,24,'Well-known residential college.');
box(0x3f8f3a,-215,.08,65,70,.1,90);box(0x2f8fb0,-215,.16,65,8,.1,80);wall(-215,115,30,8,0xd8c3a0,6);sign('واہ گارڈن',-215,8,115,0,10);place('Wah Gardens',-180,65,'Mughal garden with water channels, near Hassan Abdal.');
// Baba Wali Qandhari hill
const hill=(x,z,r,h,c=0x7c7a4a)=>mesh(CONE,c,x,h/2,z,r*2,h,r*2,scene,false);
hill(75,205,50,48);solids.push({x:75,z:205,hx:36,hz:36});wall(75,205,6,6,0xffffff,52);dome(75,52,205,7,0x1f8a4c);
place('Baba Wali Qandhari Hill',75,155,'The hilltop shrine overlooks the town.');
for(let i=0;i<44;i++){const a=i/44*6.283,d=370+R()*60;hill(Math.cos(a)*d,Math.sin(a)*d,55+R()*40,35+R()*55,pick([0x6f7b46,0x8a7d55,0x5f6f48]))}

const pumps=[{x:-55,z:-24},{x:168,z:45}];
// lots kept clear of random houses and trees: x, z, half width, half depth
const lots=[...pumps.map(p=>[p.x,p.z,17,15]),[-105,-18,16,14],[-75,185,40,32],[-75,-70,32,28],[75,-70,32,28],[-120,32,18,22],[-35,35,20,24]];
const atPump=(x,z)=>lots.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
// Yum Bakery on GT Road
wall(-105,-19,16,10,0xf6e7c8,6);box(0xc0392b,-105,3.4,-13,16,.3,2);sign('یم بیکری  Yum Bakery',-105,5,-13.6,0,14,'#b3261e');for(const i of[-5,-2,1,4])box(pick([0xe9a23b,0xf7c6d0,0x8b5a2b]),-105+i,.8,-13,2,1.6,.8);
place('Yum Bakery',-105,-8,'A local favourite for cakes and bakery treats.');
// railway station and train
box(0x6e655c,-75,.1,202,110,.2,6);for(const z of[200.8,203.2])box(0x333333,-75,.35,z,110,.2,.3);
wall(-75,183,30,10,0xb5533c,7);sign('ریلوے اسٹیشن حسن ابدال',-75,5.5,177.6,0,18);for(let x=-110;x<=-50;x+=15){box(x==-50?0x8b1e1e:0x1f6f4a,x,2.2,202,13,3.2,3.4);solid(x,202,13,3.4)}
place('Hasan Abdal Railway Station',-75,166,'The town’s stop on the main railway line.');
// colleges and schools
function campus(x,z,c,urdu,name){wall(x,z-10,36,12,c,8);for(const d of[-22,22])wall(x+d,z,4,30,c,5);sign(urdu,x,5.5,z-3.6,0,20);box(0xeeeeee,x,5,z+8,.3,10,.3);box(0x0b6b3a,x+1.6,9,z+8,3,2,.1);place(name,x,z+22,'A well-known place of study in town.')}
campus(-75,-70,0xc9704f,'گورنمنٹ کالج حسن ابدال','Government College Hasan Abdal');
campus(75,-70,0xe9e1cc,'پریزنٹیشن کانونٹ سکول','Presentation Convent School');
// mosque
wall(-120,36,20,14,0xf4f1e6,6);dome(-120,6,36,9,0x1f8a4c);for(const d of[-12,12]){wall(-120+d,28,2.5,2.5,0xf4f1e6,16);dome(-120+d,16,28,3,0x1f8a4c)}
sign('جامع مسجد',-120,4,28.6,0,10);place('Jamia Masjid',-120,14,'A neighbourhood mosque with green domes.');
// bus stand
box(0x55524c,-35,.1,38,34,.1,36);for(const d of[-9,0,9]){box(pick([0xd32f2f,0x1565c0,0xf2b705]),-35+d,2,42,4,3,11);box(0x6fa8c9,-35+d,2.7,42,4.1,1,9);solid(-35+d,42,4,11)}
sign('لاری اڈا',-35,5,24,0,12,'#1d3f8f');for(const d of[-6,6])box(0x555555,-35+d,2.5,24,.3,5,.3);
place('Lari Adda (bus stand)',-35,16,'Buses and vans waiting for passengers.');
// bazaar, shops and houses
const names=['کریانہ سٹور','چائے ہوٹل','میڈیکل سٹور','تکہ کباب','موبائل شاپ','درزی خانہ','بیکری','کپڑے کی دکان'];
function shop(x,z,face){const h=5+R()*4;wall(x,z,9,9,pick([0xd9b38c,0xc96f4a,0xe6d3a3,0x9bb8a8]),h);box(pick([0xb3261e,0x1565c0,0x0b6b3a,0xf2b705]),x,3.3,z+face*5.2,9,.2,2);sign(pick(names),x,4.4,z+face*4.7,0,8,pick(['#0b6b3a','#b3261e','#1d3f8f']));for(const i of[-2,0,2])box(pick([0xe67e22,0x2e86c1,0xc0392b]),x+i*1.4,.6,z+face*5.4,1.6,1.2,1)}
for(let x=12;x<=138;x+=11){shop(x,15,-1);if(x>15)shop(x,-15,1)}
sign('حسن ابدال بازار',6,8,11,Math.PI/2,10,'#b3261e');box(0x555555,6,3.5,11,.4,7,.4);place('Hassan Abdal Bazaar',60,6,'Chai, kebabs, cloth and everyday bustle.');
for(let x=-4;x<150;x+=18)for(let i=0;i<9;i++)box(pick([0xff3b30,0xffcc00,0x34c759,0x00a0e0]),x+i,7-Math.sin(i/8*3.14),9.5,.6,.6,.1);
for(let x=-255;x<=255;x+=19)for(let z=-255;z<=255;z+=19){
 if(nearRoad(x,z,9)||atPump(x,z)||R()<.3||(Math.abs(z)<95&&x>-255&&x<150)||(x>15&&x<140&&z>140))continue;
 const h=R()<.6?4:7.5,c=pick([0xe8d5b0,0xcf9d77,0xf1e9da,0xb86b4b,0xbcd0c0]);wall(x,z,11,11,c,h);box(0x9a5a3c,x,h+.5,z,11.4,1,11.4);box(0x4a2f22,x,1.4,z-5.6,2,2.8,.2);for(const i of[-3.5,3.5])box(0x3a6b8a,x+i,2.6,z-5.6,2,1.6,.2);if(R()<.4)mesh(CYL,0x2255aa,x+3,h+2,z+2,2.4,2,2.4)}
for(let i=0;i<420;i++){const x=R()*560-280,z=R()*560-280;if(nearRoad(x,z,4)||atPump(x,z)||solids.some(s=>Math.abs(x-s.x)<s.hx+3&&Math.abs(z-s.z)<s.hz+3)||(x>10&&x<140&&Math.abs(z-60)<35))continue;box(0x6b4a2f,x,1.5,z,.7,3,.7);mesh(CONE,pick([0x2f6b2f,0x3d7d32,0x55702a]),x,5,z,4,5,4);solid(x,z,.8,.8)}
const lampMat=new THREE.MeshBasicMaterial({color:0x777777});
for(let x=-260;x<=260;x+=26){if(V.some(r=>Math.abs(x-r.c)<8))continue;for(const z of[-9.5,9.5]){box(0x555555,x,3.5,z,.25,7,.25);box(lampMat,x,7,z*.9,.6,.3,1.6);solid(x,z,.3,.3)}}
for(const[t,x]of[['جی ٹی روڈ  پشاور ← GT Road',180],['راولپنڈی  GT Road',-180]]){for(const d of[-5,5])box(0x777777,x,3,d*2,.4,6,.4);sign(t,x,7,0,Math.PI/2,21)}
for(const p of pumps){box(0x999999,p.x,.1,p.z,20,.1,16);box(0xd32f2f,p.x,6,p.z,16,.6,10);for(const d of[-6,6]){box(0xeeeeee,p.x+d,3,p.z,.5,6,.5);solid(p.x+d,p.z,.5,.5)}for(const d of[-2,2]){box(0x1b8f4a,p.x+d,1,p.z,1,2,.7);solid(p.x+d,p.z,1,.7)}sign('پٹرول پمپ',p.x,7.2,p.z+5,0,10,'#b3261e')}

// batch the static city: one draw call per shape and material
const batches=new Map();
for(const m of scene.children.filter(o=>o.isMesh)){const k=m.geometry.id+'_'+[m.material].flat().at(-1).uuid+m.castShadow;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(m)}
for(const list of batches.values()){const a=list[0],im=new THREE.InstancedMesh(a.geometry,a.material,list.length);list.forEach((m,i)=>{m.updateMatrix();im.setMatrixAt(i,m.matrix);scene.remove(m)});im.castShadow=a.castShadow;im.receiveShadow=true;scene.add(im)}

// vehicles: forward is +z
const cars=[['Suzuki Mehran',26,11,2.1,1.5,3.3,0xf2f2f2],['Suzuki Alto',31,13,2,1.7,3.4,0xbfc5cc],['Toyota Corolla',45,16,2.2,1.5,4.5,0x20242c],['Honda Civic',50,19,2.2,1.35,4.5,0xb3261e],['Motorcycle',36,20,.7,1,2,0x1e56a0,2],['Rickshaw',19,8,1.8,2,2.8,0x1b8f4a,3]].map(([name,top,acc,w,h,l,color,type=0])=>({name,top,acc,w,h,l,color,type}));
const wheel=(g,x,z,r)=>{const m=mesh(CYL,0x111111,x,r,z,r*2,.3,r*2,g);m.rotation.z=Math.PI/2};
function human(c,p=scene){const g=new THREE.Group();box(c,0,1.15,0,.6,.8,.35,g);box(0xd2a679,0,1.75,0,.38,.4,.38,g);for(const x of[-.15,.15])box(c,x,.4,0,.22,.8,.25,g);p.add(g);return g}
function vehicle(v,color=v.color){const g=new THREE.Group(),{w,h,l,type}=v;
 if(type==2){box(color,0,.8,0,.4,.45,1.3,g);wheel(g,0,.8,.4);wheel(g,0,-.8,.4);box(0x222222,0,1.2,.6,1,.1,.1,g);const r=human(0xe8e4d8,g);r.position.set(0,.25,-.2)}
 else{box(color,0,.8,0,w,h*.45,l,g);box(type==3?0xf2b705:color,0,.8+h*.55,-l*.08,w*.92,.15,l*.6,g);box(0x6fa8c9,0,.8+h*.36,-l*.08,w*.86,h*.36,l*.55,g);
  if(type==3){wheel(g,0,l*.4,.4);for(const x of[-w/2,w/2])wheel(g,x,-l*.3,.4)}else for(const x of[-w/2,w/2])for(const z of[-l*.32,l*.32])wheel(g,x,z,.42);
  for(const x of[-w*.33,w*.33]){box(0xfff6c0,x,.85,l/2+.02,.35,.2,.05,g);box(0xff2222,x,.85,-l/2-.02,.35,.2,.05,g)}}
 scene.add(g);return g}

// traffic: rectangular loops, driving on the left
const loops=[[-150,-150,150,0],[-150,0,150,130],[-150,-150,0,130],[0,-150,150,130]];
const truck={w:2.6,h:3.2,l:7,type:0},traffic=[];
for(let i=0;i<20;i++){const[a,b,c,d]=loops[i%4],rev=i%8>3;let pts=[[a,b],[c,b],[c,d],[a,d]];if(rev)pts.reverse();
 pts=pts.map(([x,z])=>[x+((x==a)==!rev?-1:1)*2.6,z+((z==b)==!rev?-1:1)*2.6]);
 const k=i%5,v=k==4?truck:cars[[0,2,4,5][k]],seg=i/4&3,f=R(),p=pts[seg],q=pts[(seg+1)%4];
 const g=vehicle(v,pick([0xffffff,0x888888,0x2266aa,0xaa3322,0xddaa22]));if(k==4)box(0xe67e22,0,2.6,-1,2.7,1.8,4.6,g);
 traffic.push({g,pts,t:(seg+1)%4,x:p[0]+(q[0]-p[0])*f,z:p[1]+(q[1]-p[1])*f,sp:k==4?8:11+R()*5,r:v.l/2})}
const peds=[];for(let i=0;i<50;i++){const x=R()*140;peds.push({g:human(pick([0xffffff,0x3b5b7a,0x7a3b3b,0x556b2f,0x222222])),x,z:pick([-8.8,8.8,-10,10]),v:(R()<.5?-1:1)*(1+R())})}

// state, input, audio
const P={x:-30,z:-4,h:Math.PI/2,v:0,fuel:100,v_:cars[0],g:null};let cash=0,hour=10,rain=false,paused=true,mission=null,mi=0;
const keys={},map={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right',' ':'brake'};
let toastT;const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,3500)};
let ac,eng,engG,musT,noise;
function tone(f,d,vol,type='triangle'){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function audio(){if(ac){ac.resume();return}ac=new AudioContext();eng=ac.createOscillator();eng.type='sawtooth';engG=ac.createGain();engG.gain.value=0;const lp=ac.createBiquadFilter();lp.frequency.value=400;eng.connect(lp).connect(engG).connect(ac.destination);eng.start();
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.frequency.value=500;g.gain.value=.025;s.connect(f).connect(g).connect(ac.destination);s.start();noise=g;
 setInterval(()=>{if(R()<.35&&!paused){tone(pick([330,392,440]),.18,.025,'square')}},2500)}
const horn=()=>{tone(420,.4,.12,'square');tone(530,.4,.1,'square')};
const music=()=>{if(musT){clearInterval(musT);musT=0;return toast('Music off')}audio();let n=0;const s=[294,311,370,392,440,392,370,311];musT=setInterval(()=>{tone(s[(n*3+(n>>3))%8],.5,.06);if(n%4==0)tone(147,1.2,.05,'sine');n++},300);toast('Music on')};
function choose(v){if(P.g)scene.remove(P.g);P.v_=v;P.g=vehicle(v);P.v=0;$('car').textContent=v.name+' · '+Math.round(v.top*3.6)+' km/h max';$('menu').hidden=true;paused=false;audio()}
for(const v of cars){const b=document.createElement('button');b.textContent=v.name;b.onclick=()=>choose(v);$('list').append(b)}
const menu=()=>{$('menu').hidden=false;paused=true;for(const k in keys)keys[k]=false;if(engG)engG.gain.value=0};
const reset=()=>{const roads=[...H.map(r=>({x:clamp(P.x,-260,260),z:r.c-r.w/4,h:Math.PI/2})),...V.map(r=>({x:r.c-2.5,z:clamp(P.z,-260,260),h:Math.PI}))];const n=roads.sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];Object.assign(P,n,{v:0});if(P.fuel<10){P.fuel=30;toast('Roadside help added some fuel')}};
const startMission=()=>{if(mission){mission=null;return toast('Mission cancelled')}const routes=[['Bazaar delivery',[[60,4],[0,-70],[-55,-24]],75],['Landmark tour',[[50,30],[100,30],[0,130],[-150,60]],100],['GT Road dash',[[-240,0],[0,0],[240,0]],60]];const[name,pts,t]=routes[mi++%3];mission={name,pts,i:0,t};toast(name+': drive through the yellow beacons before time runs out')};
const beacon=mesh(CYL,new THREE.MeshBasicMaterial({color:0xffd000,transparent:true,opacity:.45}),0,8,0,6,16,6,scene,false);
const acts={bMenu:menu,bMis:startMission,bReset:reset,bTime:()=>hour=(hour+4)%24,bRain:()=>{rain=!rain;toast(rain?'Monsoon rain':'Clear skies')},bHorn:horn,bMus:music};
for(const id in acts)$(id).onclick=e=>{if(!paused){audio();acts[id]()}e.target.blur()};
const short={v:'bMenu',m:'bMis',r:'bReset',t:'bTime',y:'bRain',h:'bHorn',n:'bMus'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(map[k]){keys[map[k]]=true;if(!paused)e.preventDefault()}else if(short[k]&&!paused&&!e.repeat)acts[short[k]]()});
addEventListener('keyup',e=>{const k=map[e.key.toLowerCase()];if(k)keys[k]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[k]=false;b.oncontextmenu=e=>e.preventDefault()});

const drops=new THREE.BufferGeometry(),dp=new Float32Array(3000);for(let i=0;i<3000;i++)dp[i]=R()*60-(i%3==1?0:30);
drops.setAttribute('position',new THREE.BufferAttribute(dp,3));const rainP=new THREE.Points(drops,new THREE.PointsMaterial({color:0xcfe6ff,size:.2}));scene.add(rainP);

function drive(dt){const c=P.v_,up=keys.up&&P.fuel>0,dn=keys.down&&(P.fuel>0||P.v>0);
 if(up)P.v+=(P.v<0?35:c.acc*(1-Math.max(0,P.v)/c.top))*dt;
 if(dn)P.v-=(P.v>.5?32:c.acc*.6)*dt;
 if(!up&&!dn)P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),3*dt);
 if(keys.brake)P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),40*dt);
 P.v=clamp(P.v,-9,c.top*(nearRoad(P.x,P.z,1)?1:.55));
 const steer=(keys.left?1:0)-(keys.right?1:0);P.h+=steer*clamp(P.v/8,-1,1)*(2.1-Math.min(Math.abs(P.v),40)/32)*(keys.brake?1.5:1)*dt;
 P.x+=Math.sin(P.h)*P.v*dt;P.z+=Math.cos(P.h)*P.v*dt;P.fuel=Math.max(0,P.fuel-Math.abs(P.v)*dt*.018);
 const r=Math.max(c.w/2,.8),hit=()=>{if(Math.abs(P.v)>8)tone(70,.3,.25,'sawtooth');P.v*=-.25};
 // test nose, middle and tail against buildings
 for(const o of[c.l/2-r,0,r-c.l/2]){const px=P.x+Math.sin(P.h)*o,pz=P.z+Math.cos(P.h)*o;
  for(const s of solids){const dx=px-s.x,dz=pz-s.z,ox=s.hx+r-Math.abs(dx),oz=s.hz+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)P.x+=Math.sign(dx)*ox;else P.z+=Math.sign(dz)*oz;hit();break}}}
 for(const t of traffic){const dx=P.x-t.x,dz=P.z-t.z,d=Math.hypot(dx,dz),m=r+t.r*.8;if(d<m&&d>0){P.x+=dx/d*(m-d);P.z+=dz/d*(m-d);hit()}}
 P.x=clamp(P.x,-285,285);P.z=clamp(P.z,-285,285);P.g.position.set(P.x,0,P.z);P.g.rotation.y=P.h}

function update(dt){drive(dt);
 for(const t of traffic){const[tx,tz]=t.pts[t.t],dx=tx-t.x,dz=tz-t.z,d=Math.hypot(dx,dz);if(d<1){t.t=(t.t+1)%4;continue}
  const ahead=o=>{const ox=o.x-t.x,oz=o.z-t.z,f=(ox*dx+oz*dz)/d;return f>0&&f<t.r+6&&Math.abs(ox*dz-oz*dx)/d<2};
  if(!ahead(P)&&!traffic.some(o=>o!==t&&ahead(o))){const s=Math.min(d,t.sp*dt);t.x+=dx/d*s;t.z+=dz/d*s}
  t.g.position.set(t.x,0,t.z);t.g.rotation.y=Math.atan2(dx,dz)}
 for(const p of peds){if(Math.hypot(P.x-p.x,P.z-p.z)>3)p.x+=p.v*dt;else{p.z+=Math.sign(p.z-P.z||1)*5*dt}if(p.x<-5||p.x>145){p.v*=-1;p.x=clamp(p.x,-5,145)}p.g.position.set(p.x,Math.abs(Math.sin(p.x*4))*.1,p.z);p.g.rotation.y=p.v>0?1.57:-1.57}
 for(const l of places)if(!l.found&&Math.hypot(P.x-l.x,P.z-l.z)<14){l.found=true;cash+=500;toast('Discovered '+l.name+' (+Rs 500). '+l.info);tone(660,.6,.1)}
 if(pumps.some(p=>Math.hypot(P.x-p.x,P.z-p.z)<11)&&Math.abs(P.v)<2&&P.fuel<100){P.fuel=Math.min(100,P.fuel+25*dt);$('goal').textContent='Filling petrol…'}
 else if(mission){const[x,z]=mission.pts[mission.i];mission.t-=dt;$('goal').textContent=`${mission.name} ${mission.i+1}/${mission.pts.length}: ${Math.ceil(mission.t)} s, ${Math.round(Math.hypot(x-P.x,z-P.z))} m`;
  if(Math.hypot(x-P.x,z-P.z)<8){tone(880,.3,.1);if(++mission.i==mission.pts.length){cash+=1000;toast(mission.name+' complete (+Rs 1000)');mission=null}}else if(mission.t<0){toast('Time up. Press Mission to try another');mission=null}}
 else{const n=places.filter(p=>p.found).length;$('goal').textContent=P.fuel<20?'Low fuel: stop at a petrol pump (red squares)':`Places discovered ${n}/${places.length}`}
 beacon.visible=!!mission;if(mission){const[x,z]=mission.pts[mission.i];beacon.position.set(x,8,z)}
 hour=(hour+dt/30)%24;eng.frequency.value=45+Math.abs(P.v)*(P.v_.type?7:4);engG.gain.value=.04+(keys.up?.03:0);noise.gain.value=rain?.12:.025}

const mc=$('map').getContext('2d'),sky=new THREE.Color();
function minimap(){const s=180/600,X=x=>90-x*s,Y=z=>90-z*s,dot=(x,z,c,n)=>{mc.fillStyle=c;mc.fillRect(X(x)-n/2,Y(z)-n/2,n,n)};
 mc.fillStyle='#4d6b3c';mc.fillRect(0,0,180,180);mc.fillStyle='#ccc';for(const r of H)mc.fillRect(0,Y(r.c)-r.w*s/2,180,r.w*s);for(const r of V)mc.fillRect(X(r.c)-r.w*s/2,0,r.w*s,180);
 for(const p of places)dot(p.x,p.z,p.found?'#fff':'#4cf',6);for(const p of pumps)dot(p.x,p.z,'#f33',7);if(mission)dot(...mission.pts[mission.i],'#fd0',9);
 mc.save();mc.translate(X(P.x),Y(P.z));mc.rotate(-P.h);mc.fillStyle='#f2b705';mc.beginPath();mc.moveTo(0,-8);mc.lineTo(5,5);mc.lineTo(-5,5);mc.fill();mc.restore();mc.fillStyle='#fff';mc.fillText('N',87,11)}

choose(cars[0]);paused=true;$('menu').hidden=false;P.g.position.set(P.x,0,P.z);P.g.rotation.y=P.h;
const clock=new THREE.Clock(),look=new THREE.Vector3(),want=new THREE.Vector3();
renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(!paused)update(dt);
 const day=clamp(Math.sin((hour-6)/12*Math.PI)*2+.2,0,1);sky.set(0x0a1230).lerp(new THREE.Color(rain?0x78858f:0x9fd0ee),day);scene.background.copy(sky);scene.fog.color.copy(sky);scene.fog.far=rain?260:520;
 hemi.intensity=.45+day*1.2;sun.intensity=day*(rain?.7:2);sun.position.set(P.x+60,90,P.z+40);sun.target.position.set(P.x,0,P.z);lampMat.color.set(day<.4?0xffe28a:0x777777);
 rainP.visible=rain;if(rain){rainP.position.set(P.x,0,P.z);for(let i=1;i<3000;i+=3){dp[i]-=45*dt;if(dp[i]<0)dp[i]+=60}drops.attributes.position.needsUpdate=true}
 const d=P.v_.type==2?7:10;want.set(P.x-Math.sin(P.h)*d,5,P.z-Math.cos(P.h)*d);cam.position.lerp(want,1-Math.exp(-6*dt));look.lerp(want.set(P.x,1.6,P.z),1-Math.exp(-12*dt));cam.lookAt(look);
 $('spd').textContent=Math.round(Math.abs(P.v)*3.6);$('gear').textContent=P.v>.3?'D':P.v<-.3?'R':'N';$('fuel').value=P.fuel;$('cash').textContent=cash;$('clock').textContent=String(hour|0).padStart(2,'0')+':'+String(hour%1*60|0).padStart(2,'0');
 minimap();renderer.render(scene,cam)});
