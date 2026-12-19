/* 무한 우주 ② 화성 — 모델·연출 부품 (2026-11-09, STAGE 2 '붉은 모래 언덕')
   ── 화성 친구(makeMartian) ── 기획서 주민 키 비교 그림(wonderloop-studio/infinite-space/character-lineup-v2)대로:
     원더룹의 외계인 탈처럼 큰 동그란 머리 + 바깥 끝이 살짝 올라간 검은 아몬드 눈(눈 안 작은 흰 별빛) + 가늘고 마른 몸·팔다리 + 동그란 손.
     삐삐 키 0.7(약 0.97m, 밝은 살구 #E8946A, 작은 'o' 입), 둥둥 키 1.3(약 1.79m, 진한 녹슨 주황 #C2633F, 길쭉한 몸, 눈꺼풀이 살짝 내려온 느긋한 눈, 웃는 입).
     로우폴리 + 크레용 결(storybook sbMat), 정점 색 덩어리 셋(머리·몸 · 왼팔 · 오른팔 — 그리기 3번). 팔은 어깨를 축으로 돈다(부르기·손 흔들기).
     원더룹 키 1.38m = 1 기준. 대기 동작: 고개 살랑·몸 들썩, 걸을 때 통통(다리는 몸과 한 덩어리 — 동화책 인형처럼 몸 전체가 콩콩).
   ── 먼지 회오리(makeWhirl) ── 아래가 좁고 위가 넓은 꼬인 깔때기 두 겹(한 덩어리, 반투명 결이 위로 돌며 흐름 — 셰이더, 둥근 땅 휘어짐 포함) — 그리기 1번.
     setBase(x,y,z)·setHeight(h)로 밑동 자리와 키를 바꿈(협곡 위를 건널 때는 협곡 바닥부터 원더룹 발밑까지 길게).
   ── 카세트(makeCassette) ── 원더룹이 늘 배낭에 넣고 다니는 녹음되는 카세트(시리즈 상징 소지품): 크림 몸통 + 화성 주황 띠 + 창 안 릴 둘(돌아감) + 빨간 녹음 불.
     오른손 held 뼈에 쥠(원점 = 쥐는 자리), userData.carry로 팔을 앞으로 내밀어 듦(07). rec(on)·run(on)으로 불·릴.
   ── 파란 노을 유리 조각(makeGlass) ── 노을빛 하늘색(#7FB6E8) 반투명 결정 조각.
   ── 뒤죽박죽 말풍선(jumbleBubble) ── 협곡 건너 부르는 소리가 엇갈려 도착할 때: 머리 위 HTML 말풍선의 글자가 계속 섞이고 흔들림(안내 표시 — ui.hint). */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sbMat} from '../../game/storybook.js';
import {bentY} from '../../game/bend.js';
import {radialTex} from '../../game/glowtex.js';
const LOWFX=(()=>{try{const q=new URLSearchParams(location.search),t=q.get('quality');return t?t==='mobile':(!q.has('shot')&&matchMedia('(pointer:coarse)').matches);}catch(e){return false;}})();
const PI=Math.PI;
const NOWRAP=(()=>{try{return new URLSearchParams(location.search).has('nowrap');}catch(e){return false;}})();
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
/* 정점 색 덩어리: [geometry(이미 자리 잡은 것), 색] 목록 → 메시 하나 */
function lump(list,cast=true,uvK=1){const gs=list.map(([geo,c])=>{let g=geo.index?geo.toNonIndexed():geo;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const n=g.attributes.position.count,cc=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++){cc[i*3]=C.r;cc[i*3+1]=C.g;cc[i*3+2]=C.b;}g.setAttribute('color',new THREE.BufferAttribute(cc,3));return g;});
  const m=sbMat('#ffffff');m.vertexColors=true;const mg=mergeGeometries(gs);{const u=mg.attributes.uv;if(u)for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*uvK,u.getY(i)*uvK);} /* uvK: 색연필 결을 촘촘히(작은 몸에서도 결이 보이게) */
  const me=new THREE.Mesh(mg,m);me.castShadow=cast;me.receiveShadow=true;return me;}
const M4=(pos=[0,0,0],rot=[0,0,0],s=[1,1,1])=>new THREE.Matrix4().compose(new THREE.Vector3(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),new THREE.Vector3(...s));
const sph=(r,w=12,h=9)=>new THREE.SphereGeometry(r,w,h);
/* 공 겉면 한 점(머리 가운데 기준, 위아래 각 el·좌우 각 az)에 붙는 무늬: 모양을 겉면 방향으로 세우고 roll만큼 돌림 */
function onHead(geo,R,c,el,az,roll,out=0,sc=[1,1,1]){const n=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),roll));
  const m=new THREE.Matrix4().compose(n.clone().multiplyScalar(R+out).add(new THREE.Vector3(...c)),q,new THREE.Vector3(...sc));return geo.applyMatrix4(m);}
/* 머리 겉면에 그림처럼 붙는 얼굴 무늬(2026-11-25 — 눈·별빛·볼·입이 머리에서 떠 보이던 것. 원인: ① 머리 공은 앞뒤 0.96·위아래 0.97로 눌렀는데 무늬는 누르기 전 반지름 R 자리에 놓여 앞쪽에서 4%(삐삐 1cm) 떠 있었고
   ② 무늬가 겉면에 세운 납작한 타원 공(평평한 판에 가까움)이라 둥근 머리에서 가장자리가 더 뜨고 ③ 별빛은 3cm나 밖에 있었다):
   타원 무늬의 점마다 실제 머리 타원체(반지름 RAD) 겉면으로 옮기고 eps(반지름 대비)만큼만 띄움 — 법선도 머리 겉면 법선. 같은 덩어리에 합쳐 그리기 수 그대로. (el·az·roll·크기는 예전 onHead와 같은 뜻) */
function wrap2D(R,RAD,c,el,az,roll,pts,idx,eps,uvs){const n=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),roll)),e1=new THREE.Vector3(1,0,0).applyQuaternion(q),e2=new THREE.Vector3(0,1,0).applyQuaternion(q);
  const pos=[],nor=[],uv=[],v=new THREE.Vector3();pts.forEach(([x,y],i)=>{v.copy(n).addScaledVector(e1,x/R).addScaledVector(e2,y/R).normalize();pos.push(c[0]+v.x*RAD[0]*(1+eps),c[1]+v.y*RAD[1]*(1+eps),c[2]+v.z*RAD[2]*(1+eps));
    const nx=v.x/RAD[0],ny=v.y/RAD[1],nz=v.z/RAD[2],l=Math.hypot(nx,ny,nz);nor.push(nx/l,ny/l,nz/l);uv.push(uvs?uvs[i][0]:.5,uvs?uvs[i][1]:.5);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;}
/* 타원 무늬(눈·별빛·볼·입): 가운데 + 고리 nr겹 */
function faceDecal(R,RAD,c,el,az,roll,a,b,eps,nr=4,na=22){const pts=[[0,0]],uv=[[.5,.5]],idx=[];
  for(let k=1;k<=nr;k++)for(let j=0;j<na;j++){const t=j/na*PI*2,r=k/nr;pts.push([Math.cos(t)*a*r,Math.sin(t)*b*r]);uv.push([.5+Math.cos(t)*r*.5,.5+Math.sin(t)*r*.5]);}
  for(let j=0;j<na;j++)idx.push(0,1+j,1+(j+1)%na);
  for(let k=1;k<nr;k++)for(let j=0;j<na;j++){const A=1+(k-1)*na+j,B=1+(k-1)*na+(j+1)%na,C=1+k*na+j,D=1+k*na+(j+1)%na;idx.push(A,C,D,A,D,B);}
  return wrap2D(R,RAD,c,el,az,roll,pts,idx,eps,uv);}
/* 반 고리 무늬(웃는 입·감은 눈 — 예전 반쪽 도넛 자리): 타원 반 바퀴(위쪽 반 — roll PI면 아래로 둥근 웃는 입)를 따라가는 띠, 두께 = 반지름의 w배, 끝은 둥글게 가늘어짐 */
function faceArc(R,RAD,c,el,az,roll,a,b,w,eps,n=18){const pts=[],idx=[];for(let i=0;i<=n;i++){const t=i/n*PI,k=w*Math.sqrt(Math.max(.04,Math.sin(Math.min(1,Math.min(i,n-i)/2.2)*PI/2)));pts.push([Math.cos(t)*a*(1-k),Math.sin(t)*b*(1-k)],[Math.cos(t)*a*(1+k),Math.sin(t)*b*(1+k)]);}
  for(let i=0;i<n;i++){const A=i*2,B=A+1,C=A+2,D=A+3;idx.push(A,B,D,A,D,C);}return wrap2D(R,RAD,c,el,az,roll,pts,idx,eps);}
/* 화성 친구 하나 — wrap:true면 얼굴을 머리 겉면에 붙임(faceDecal) + 머리 면을 더 매끈하게 */
export function makeMartian({skin,height,headR,torso,legs,armLen,lids=false,mouth='o',name='martian',wrap=false}){
  const root=new THREE.Group();root.name=name;const body=new THREE.Group();root.add(body);
  const dark='#2a2230',skinD=new THREE.Color(skin).multiplyScalar(.82).getStyle(),cheek='#f0a08e';
  const hc=[0,height-headR*.98,0],R=headR;
  const L=[];
  /* 머리: 아래가 살짝 갸름한 공(외계인 탈처럼) */
  L.push([sph(R,wrap?32:16,wrap?22:12).applyMatrix4(M4(hc,[0,0,0],[1,.97,.96])),skin]);
  if(wrap){const RAD=[R,R*.97,R*.96],D=(el,az,roll,a,b,eps,col,nr,na)=>L.push([faceDecal(R,RAD,hc,el,az,roll,a,b,eps,nr,na),col]);
    for(const s of [-1,1]){const el=.08,az=s*.43,roll=s*.42;
      D(el,az,roll,R*.34,R*.155,.008,dark,5,28);
      D(el+.06,az-s*.08,0,R*.055,R*.055,.016,'#ffffff',2,12);D(el-.05,az+s*.07,0,R*.022,R*.022,.016,'#ffffff',1,8);
      if(lids)D(el+.085,az,roll,R*.37,R*.12,.024,skinD,4,24);
      D(-.2,s*.6,0,R*.1,R*.06,.008,cheek,3,16);}
    if(mouth==='o')D(-.3,0,0,R*.06,R*.085,.008,'#7a2f2a',3,16);else L.push([faceArc(R,RAD,hc,-.27,0,PI,R*.13,R*.09,.2,.008),'#6a2a24']);} /* 둥둥: 웃는 입(아래로 둥근 띠) */
  else{
  /* 아몬드 눈: 납작한 타원 공을 겉면에 세워 바깥 끝이 올라가게(roll), 눈 안 흰 별빛 */
  for(const s of [-1,1]){const el=.08,az=s*.43,roll=s*.42;
    L.push([onHead(sph(1,14,8),R,hc,el,az,roll,-.006,[R*.34,R*.155,R*.05]),dark]);
    L.push([onHead(sph(1,8,6),R,hc,el+.06,az-s*.08,0,.03,[R*.055,R*.055,R*.03]),'#ffffff']);
    L.push([onHead(sph(1,6,5),R,hc,el-.05,az+s*.07,0,.03,[R*.022,R*.022,R*.02]),'#ffffff']);
    if(lids)L.push([onHead(sph(1,14,8),R,hc,el+.085,az,roll,.004,[R*.37,R*.12,R*.06]),skinD]); /* 둥둥: 눈꺼풀이 위 절반을 덮어 느긋한 눈 */
    L.push([onHead(sph(1,8,6),R,hc,-.2,s*.6,0,0,[R*.1,R*.06,R*.03]),cheek]);}
  if(mouth==='o')L.push([onHead(sph(1,8,6),R,hc,-.3,0,0,0,[R*.06,R*.085,R*.03]),'#7a2f2a']);
  else L.push([onHead(new THREE.TorusGeometry(1,.16,5,12,PI),R,hc,-.27,0,PI,0,[R*.13,R*.09,R*.06]),'#6a2a24']);} /* 둥둥: 웃는 입(아래로 둥근 반 고리) */
  /* 목·몸통(가늘고 마른 — 위가 조금 넓은 원통)·다리(가는 둘) */
  /* 2026-11-10 두 번째: 도톰하게 바꾼 몸보다 원래 가는 몸이 더 낫다는 사용자 확인 → 원래 모습 그대로(다시 바꾸지 않기) */
  const tTop=hc[1]-R*.82,tBot=legs;
  L.push([new THREE.CylinderGeometry(torso*.62,torso*.62,R*.4,8).applyMatrix4(M4([0,tTop+R*.12,0])),skin]);
  L.push([new THREE.CylinderGeometry(torso,torso*.82,tTop-tBot,10).applyMatrix4(M4([0,(tTop+tBot)/2,0])),skin]);
  L.push([sph(torso*.86,10,7).applyMatrix4(M4([0,tBot,0])),skin]);
  for(const s of [-1,1]){L.push([new THREE.CylinderGeometry(torso*.36,torso*.3,legs,6).applyMatrix4(M4([s*torso*.48,legs/2,0],[0,0,s*.12])),skinD]);
    L.push([sph(torso*.46,8,6).applyMatrix4(M4([s*torso*.62,torso*.2,torso*.18],[0,0,0],[1,.6,1.5])),skinD]);}
  const bodyMesh=lump(L);bodyMesh.name=name+'-body';body.add(bodyMesh);
  /* 팔: 어깨를 축으로(아래로 늘어진 가는 원통 + 동그란 손) */
  const arms=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*torso*.95,tTop-.02,0);bodyMesh.add(g); /* 팔은 몸 덩어리에(2026-11-14 — 올려다보거나 부를 때 몸만 발을 축으로 젖혀지고 팔은 제자리에 남아 어깨에서 떨어져 보였다) */
    const me=lump([[new THREE.CylinderGeometry(torso*.3,torso*.26,armLen,6).applyMatrix4(M4([0,-armLen/2,0])),skin],[sph(torso*.5,8,6).applyMatrix4(M4([0,-armLen,0])),skin]]);g.add(me);
    g.rotation.z=s*.32;g.userData.s=s;return g;});
  const st={mode:'idle',t:Math.random()*5,walk:0,head:0};
  /* mode: … waveUp 올려다보며 손 흔들기 ·
     idle 서서 살랑 · walk 걷기(콩콩) · call 두 손을 입가로 모아 부르기 · wave 한 손 흔들기 · talk 고개 끄덕 · give 두 손 내밀기 · spin 회오리에 실려 빙글 · sit 나란히 앉아 노을 보기 */
  function tick(dt,t,mode){st.t+=dt;const m=mode||st.mode,T=st.t;let ax=[0,0],az=[.32,.32],bob=0,tilt=0,nod=0;
    if(m==='walk'){st.walk+=dt*9;bob=Math.abs(Math.sin(st.walk))*.07;tilt=Math.sin(st.walk)*.08;ax=[Math.sin(st.walk)*.5,-Math.sin(st.walk)*.5];}
    else if(m==='call'){const k=.5+.5*Math.sin(T*6);ax=[-1.9,-1.9];az=[-.55,-.55];nod=-.12-.06*k;bob=.02*k;}
    else if(m==='waveUp'){ax=[0,-2.6+Math.sin(T*8)*.35];az=[.32,.5+Math.sin(T*8)*.25];nod=-.42;bob=Math.abs(Math.sin(T*4))*.03;} /* 하늘로 올라가는 원더룹을 올려다보며 손 흔들기(2026-11-13) */
    else if(m==='wave'){ax=[0,-2.6+Math.sin(T*8)*.35];az=[.32,.5+Math.sin(T*8)*.25];bob=Math.abs(Math.sin(T*4))*.03;}
    else if(m==='talk'){nod=Math.sin(T*7)*.06;ax=[Math.sin(T*3)*.25,-.4+Math.sin(T*3.4)*.25];}
    else if(m==='spin'){az=[1.3,1.3];bob=Math.sin(T*5)*.05;}
    else if(m==='give'){ax=[-1.25,-1.25];az=[-.06,-.06];nod=.05+Math.sin(T*5)*.03;bob=Math.abs(Math.sin(T*3))*.012;} /* 두 손을 앞으로 모아 내밀기(물건 건네기 — give 자리에 물건) */
    else if(m==='hop'){bob=Math.abs(Math.sin(T*6))*.16;ax=[-2.4,-2.4];az=[.4,.4];}
    else {bob=Math.sin(T*1.6)*.012;tilt=Math.sin(T*.7)*.04;nod=Math.sin(T*.9)*.03;}
    body.position.y+=(bob-body.position.y)*Math.min(1,dt*14);body.rotation.z+=(tilt-body.rotation.z)*Math.min(1,dt*8);
    arms.forEach((a,i)=>{const s=a.userData.s;a.rotation.x+=(ax[i]-a.rotation.x)*Math.min(1,dt*9);a.rotation.z+=(s*az[i]-a.rotation.z)*Math.min(1,dt*9);});
    bodyMesh.rotation.x+=(nod-bodyMesh.rotation.x)*Math.min(1,dt*8);}
  return {root,body,arms,st,tick,height,headY:hc[1],give:[0,tTop-.02-armLen*Math.cos(1.25)+torso*.25,armLen*Math.sin(1.25)+torso*.6], /* 내민 두 손 위(몸 기준 자리) */
    set mode(v){st.mode=v;},get mode(){return st.mode;},
    dispose(){root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}};}
export const makePipi=()=>makeMartian({name:'pipi',skin:'#E8946A',height:.966,headR:.25,torso:.075,legs:.2,armLen:.27,mouth:'o',wrap:!NOWRAP}); /* 2026-11-25: 삐삐부터 얼굴을 겉면에 붙임(?nowrap = 예전 모습 — 비교용) */
export const makeDungdung=()=>makeMartian({name:'dungdung',skin:'#C2633F',height:1.79,headR:.34,torso:.1,legs:.22,armLen:.66,lids:true,mouth:'smile',wrap:!NOWRAP});
/* ── 먼지 회오리 ── */
export function makeWhirl(root,{radius=1.9,height=6,seed=0,big=false,rainbow=false}={}){ /* rainbow(2026-12-19 목성 오로라 바람길): 모양·움직임은 그대로, 색만 무지개빛 파스텔 */
  const RS=20,HS=14,pos=[],uv=[],idx=[];
  for(const layer of [0,1]){const o=pos.length/3,rk=layer?.62:1;
    for(let j=0;j<=HS;j++){const v=j/HS;for(let i=0;i<=RS;i++){const u=i/RS,a=u*PI*2+v*2.2*(layer?-1:1),r=(.18+radius*Math.pow(v,1.35))*rk;pos.push(Math.cos(a)*r,v,Math.sin(a)*r);uv.push(u,v);}}
    for(let j=0;j<HS;j++)for(let i=0;i<RS;i++){const a=o+j*(RS+1)+i,b=a+1,c=a+RS+1,d=c+1;idx.push(a,c,b,b,c,d);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);if(big&&LOWFX)geo.setDrawRange(0,HS*RS*6); /* 휴대폰 큰 회오리는 바깥 겹 하나만(2026-11-14 버벅거림 — 안에 타면 화면 전체를 겹겹이 덮었다) */
  const U={uT:{value:0},uH:{value:height},uA:{value:big?.6:.55},uSeed:{value:seed},uHole:{value:new THREE.Vector4(0,0,0,1)},uRim:{value:0}}; /* uHole (화면 x, y, 반지름 y, 가로세로비) — 안에 탄 원더룹 둘레 먼지를 옅게 · uRim 1이면 정면으로 보이는 면은 옅고 바깥 가장자리만 진하게(2026-11-13) */
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'#include <common>\nuniform float uH;varying vec2 vU;varying vec3 vN;varying vec3 vV;varying vec2 vS;void main(){vU=uv;vec3 p=position;p.y*=uH;vec4 w=modelMatrix*vec4(p,1.);vN=mat3(modelMatrix)*vec3(position.x,0.,position.z);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*(wlBend.x>0.?viewMatrix*wlBent(w):viewMatrix*w);vS=gl_Position.xy/gl_Position.w;}',
    /* 크레용 결처럼 비스듬한 먼지 자락이 위로 돌며 흐름(살구·크림·테라코타), 위·아래 끝은 옅게 */
    /* 2026-11-10: 크림빛 반투명 자락이 하얀 연기 줄기처럼 보였다 → 모래색(살구·테라코타·짙은 흙빛)의 또렷한 먼지 띠가 비스듬히 감기며 빠르게 돌고, 띠 사이는 비침. 밝은 크림은 띠 가장자리에만 조금 */
    fragmentShader:'uniform float uT;uniform float uA;uniform float uSeed;uniform vec4 uHole;uniform float uRim;varying vec2 vU;varying vec3 vN;varying vec3 vV;varying vec2 vS;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
      'void main(){float v=vU.y;float sw=vU.x*5.+v*2.6-uT*.55+uSeed;vec2 q=vec2(sw*1.6,v*7.-uT*1.3);float s='+(LOWFX?'n(q)*.62+n(q*2.7+5.)*.38;':'n(q)*.55+n(q*2.7+5.)*.3+n(q*6.+11.)*.15;')+ /* 휴대폰: 잡음 두 겹(2026-11-14 버벅거림 — 회오리 속에서 화면 전체를 여러 겹 덮는 셰이더) */
      'float band=smoothstep(.3,.5,s)*(.7+.3*smoothstep(.2,.8,fract(sw*.5+s*.6)));float edge=smoothstep(0.,.1,v)*(1.-smoothstep(.7,1.,v));float al=band*edge*uA;float fr=1.-abs(dot(normalize(vN+vec3(1e-5)),normalize(vV)));al*=mix(1.,mix(.38,1.,smoothstep(.25,.85,fr)),uRim);'+
      'if(uHole.z>0.){float dh=length(vec2((vS.x-uHole.x)*uHole.w,vS.y-uHole.y));al*=mix(.08,1.,smoothstep(uHole.z*.6,uHole.z*1.35,dh));}'+
      (rainbow?'vec3 hc=clamp(abs(mod(fract(sw*.11+v*.42+uSeed*.1)*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);vec3 c=mix(vec3(1.),hc,.62)*mix(.8,1.,smoothstep(.35,.8,s));c=mix(c,vec3(1.,.98,.94),smoothstep(.72,.95,s)*.45);':'vec3 c=mix(vec3(.66,.40,.29),vec3(.87,.63,.46),smoothstep(.35,.8,s));c=mix(c,vec3(.95,.80,.64),smoothstep(.72,.95,s)*.55);')+(LOWFX?'':'c*=.9+.2*n(vec2(vU.x*40.,v*60.-uT*3.));')+'c=pow(c,vec3(2.2));gl_FragColor=vec4(c,al);\n#include <colorspace_fragment>\n}'});
  mat.userData.noStorybook=true;
  const me=new THREE.Mesh(geo,mat);me.frustumCulled=false;me.userData.noMerge=true;me.renderOrder=3;root.add(me);
  /* 날리는 알갱이: 깔때기 겉을 따라 나선으로 올라가며 도는 모래 알갱이(점 묶음 — 자리는 셰이더가 시간으로 계산, 그리기 1) */
  const NG=big?90:54,sd=new Float32Array(NG*3),pp=new Float32Array(NG*3);for(let i=0;i<NG;i++){sd[i*3]=Math.random();sd[i*3+1]=Math.random();sd[i*3+2]=Math.random();}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pp,3));gg.setAttribute('seed',new THREE.BufferAttribute(sd,3));if(LOWFX)gg.setDrawRange(0,Math.round(NG*.7)); /* 휴대폰은 알갱이 70%만(2026-11-10 발열) */
  const gm=new THREE.ShaderMaterial({uniforms:{uT:U.uT,uH:U.uH,uA:U.uA,uR:{value:radius},uS:{value:big?26:20},uHole:U.uHole},transparent:true,depthWrite:false,
    vertexShader:'#include <common>\nattribute vec3 seed;uniform float uT;uniform float uH;uniform float uR;uniform float uS;uniform vec4 uHole;varying float vA;varying float vK;void main(){float v=fract(seed.x+uT*(.16+.14*seed.y));float a=seed.z*6.2832+uT*(3.2-1.6*v)+v*5.;'+
      'float r=(.25+uR*pow(v,1.35))*(.85+.4*seed.y);vec4 w=modelMatrix*vec4(0.,0.,0.,1.);w.xyz+=vec3(cos(a)*r,v*uH,sin(a)*r);vA=smoothstep(0.,.08,v)*(1.-smoothstep(.75,1.,v));vK=seed.y;'+
      'vec4 mv=wlBend.x>0.?viewMatrix*wlBent(w):viewMatrix*w;gl_Position=projectionMatrix*mv;gl_PointSize=uS*(.6+.9*seed.z)*projectionMatrix[1][1]/max(.1,-mv.z);if(uHole.z>0.){vec2 s=gl_Position.xy/gl_Position.w;vA*=mix(.1,1.,smoothstep(uHole.z*.6,uHole.z*1.35,length(vec2((s.x-uHole.x)*uHole.w,s.y-uHole.y))));}}',
    fragmentShader:'uniform float uA;varying float vA;varying float vK;void main(){vec2 d=gl_PointCoord-.5;float k=1.-smoothstep(.2,.5,length(d));'+(rainbow?'vec3 c=pow(mix(vec3(1.),clamp(abs(mod(vK*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.),.55),vec3(2.2));':'vec3 c=pow(mix(vec3(.72,.46,.33),vec3(.95,.78,.6),vK),vec3(2.2));')+'gl_FragColor=vec4(c,k*vA*min(1.,uA*1.7));\n#include <colorspace_fragment>\n}'});
  gm.userData.noStorybook=true;const grains=new THREE.Points(gg,gm);grains.frustumCulled=false;grains.userData.noMerge=true;grains.renderOrder=4;me.add(grains);
  /* 2026-11-10: 너무 진해서 안에 탄 원더룹이 안 보였다 → 평소에도 옅게(.55), 누가 타는 동안(clear(true))은 훨씬 옅게(.16) — 0.4초쯤에 걸쳐 */
  let H=height,A0=U.uA.value,aGoal=A0,aCur=A0,vk=1,vg=1,vis=true;
  return {me,mat,
    setBase(x,y,z){me.position.set(x,y,z);},setHeight(h){H=h;U.uH.value=h;},get height(){return H;},
    tick(dt){U.uT.value+=dt;me.rotation.y-=dt*(big?2.6:3.6);grains.rotation.y=-me.rotation.y;aCur+=(aGoal-aCur)*Math.min(1,dt*6);vk+=Math.max(-dt*.7,Math.min(dt*.7,vg-vk));U.uA.value=aCur*vk;me.visible=vis&&vk>.01;},
    fade(on){vg=on?0:1;},get faded(){return vk<.6;}, /* 서서히 사라지기·다시 나타나기(약 1.4초 — 화산 꼭대기에 데려다준 회오리, 2026-11-17) */
    clear(on){aGoal=on?.16:A0;},
    /* 안에 탄 원더룹 둘레만 옅게(화면 자리 x·y·반지름은 -1~1 좌표, asp = 가로/세로) · 바깥 가장자리 결만 진하게 */
    setHole(x,y,r,asp){U.uHole.value.set(x,y,r,asp);},noHole(){U.uHole.value.z=0;},setRim(k){U.uRim.value=k;},
    show(v){vis=v;me.visible=v&&vk>.01;},dispose(){geo.dispose();mat.dispose();gg.dispose();gm.dispose();me.removeFromParent();}};}
/* ── 카세트 ── */
export function makeCassette(){const g=new THREE.Group();g.name='cassette';const b=new THREE.Group();g.add(b);b.position.set(0,.03,.07);b.rotation.x=-.35;
  const W=.17,H=.11,D=.05;
  const body=lump([[new THREE.BoxGeometry(W,H,D),'#f3e4c4'],[new THREE.BoxGeometry(W*1.002,H*.22,D*1.02).applyMatrix4(M4([0,-H*.3,0])),'#D9704A'],
    [new THREE.BoxGeometry(W*.62,H*.36,.006).applyMatrix4(M4([0,H*.12,D/2+.002])),'#3b2c35'],[new THREE.BoxGeometry(W*.16,H*.12,.02).applyMatrix4(M4([-W*.3,H/2+.006,0])),'#7a4e32'],
    [new THREE.BoxGeometry(W*.12,H*.12,.02).applyMatrix4(M4([-W*.1,H/2+.006,0])),'#7a4e32'],[new THREE.CylinderGeometry(.012,.012,.012,8).applyMatrix4(M4([W*.36,H*.34,D/2],[PI/2,0,0])),'#5a3826']],false);
  b.add(body);
  const reels=[-1,1].map(s=>{const r=lump([[new THREE.CylinderGeometry(.018,.018,.004,10),'#fff6e6'],[new THREE.BoxGeometry(.03,.006,.005),'#5a3826'],[new THREE.BoxGeometry(.006,.03,.005),'#5a3826']],false);
    r.rotation.x=PI/2;r.position.set(s*W*.15,H*.12,D/2+.006);b.add(r);return r;});
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.011,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color('#5a2222')}));lamp.material.userData.noStorybook=true;lamp.position.set(W*.36,H*.34,D/2+.01);b.add(lamp);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({color:new THREE.Color('#ff4a3a'),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,map:dotTex()}));glow.scale.setScalar(.09);lamp.add(glow);
  g.userData.carry={ax:-1.15,az:-.28,ex:-.45};
  const st={rec:false,run:false,t:0};
  return {g,rec(on){st.rec=on;lamp.material.color.set(on?'#ff3b30':'#5a2222');},run(on){st.run=on;},
    tick(dt){st.t+=dt;if(st.run)reels.forEach((r,i)=>{r.rotation.y+=dt*(i?7:6);});glow.material.opacity=st.rec?.55+.35*Math.sin(st.t*7):0;},
    dispose(){g.traverse(o=>{if(o.isMesh||o.isSprite){o.geometry&&o.geometry.dispose();o.material.dispose();}});}};}
let DOT=null;function dotTex(){return DOT||(DOT=radialTex(64,[[0,255,255,255,1],[.35,255,255,255,.6],[1,255,255,255,0]]));} // 화소마다 계산(game/glowtex)
export {dotTex};
/* ── 파란 노을 유리 조각 ── 원점 = 밑 */
export function makeGlass(){const g=new THREE.Group();g.name='bluesunset-glass';
  const geo=new THREE.OctahedronGeometry(.13,0);geo.scale(.8,1.35,.45);geo.rotateZ(.25);geo.translate(0,.17,0);
  const m=sbMat('#7FB6E8',{emissive:'#7FB6E8',ei:.45,opacity:.82,transparent:true});m.depthWrite=true;const me=new THREE.Mesh(geo,m);g.add(me);
  const geo2=new THREE.OctahedronGeometry(.07,0);geo2.scale(.7,1.2,.4);geo2.rotateZ(-.5);geo2.translate(.09,.1,.02);const me2=new THREE.Mesh(geo2,sbMat('#a9d2f4',{emissive:'#a9d2f4',ei:.5,opacity:.8,transparent:true}));g.add(me2);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:new THREE.Color('#9cc8f2'),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(.55);halo.position.y=.17;g.add(halo);
  return g;}
/* 가방·카드 아이콘: 파란 노을 유리 조각 */
let GLI=null;export function glassIcon(){if(GLI)return GLI;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  const gr=g.createRadialGradient(48,50,4,48,50,40);gr.addColorStop(0,'rgba(190,225,255,.9)');gr.addColorStop(1,'rgba(127,182,232,0)');g.fillStyle=gr;g.fillRect(0,0,96,96);
  g.strokeStyle='#3c5f86';g.lineWidth=3;g.lineJoin='round';g.fillStyle='#7FB6E8';g.beginPath();g.moveTo(44,12);g.lineTo(66,40);g.lineTo(56,84);g.lineTo(30,70);g.lineTo(28,34);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(42,22);g.lineTo(52,36);g.lineTo(40,52);g.closePath();g.fill();
  g.fillStyle='#f2b58e';g.beginPath();g.arc(62,66,5,0,7);g.fill();
  return GLI=c.toDataURL();}
/* 카세트 아이콘(대화창 옆·카드) */
let CSI=null;export function cassetteIcon(){if(CSI)return CSI;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.lineWidth=3;g.strokeStyle='#5a3826';
  g.fillStyle='#f3e4c4';g.beginPath();g.roundRect(10,22,76,52,8);g.fill();g.stroke();g.fillStyle='#D9704A';g.fillRect(12,58,72,14);g.fillStyle='#3b2c35';g.beginPath();g.roundRect(24,30,48,20,5);g.fill();
  for(const x of [36,60]){g.fillStyle='#fff6e6';g.beginPath();g.arc(x,40,6,0,7);g.fill();}g.fillStyle='#ff3b30';g.beginPath();g.arc(78,30,4,0,7);g.fill();return CSI=c.toDataURL();}
/* ── 뒤죽박죽 말풍선(협곡 건너 엇갈린 소리) ── 머리 위 HTML, 글자가 계속 섞이고 흔들림. obj 머리 높이 y. hint로 등록(영상에는 안 나옴) */
export function jumbleBubble({camera,obj,y,text,tone='hi',hint}){const el=document.createElement('div');el.className='mars-jumble '+tone;el.setAttribute('aria-hidden','true');
  if(!document.getElementById('marsJumbleCss')){const s=document.createElement('style');s.id='marsJumbleCss';s.textContent=
    '.mars-jumble{position:fixed;left:0;top:0;z-index:30;pointer-events:none;transform:translate(-50%,-100%);background:#fff6e6;color:#4a2a2a;border:2.5px solid #5a3826;border-radius:18px;padding:.32rem .7rem;font-family:"Jua","Gowun Dodum",sans-serif;font-size:clamp(15px,2.6vh,22px);white-space:nowrap;box-shadow:0 3px 0 rgba(90,56,38,.45);opacity:0;transition:opacity .25s}'+
    '.mars-jumble.on{opacity:1}.mars-jumble:after{content:"";position:absolute;left:50%;bottom:-10px;margin-left:-8px;border:8px solid transparent;border-top-color:#5a3826;border-bottom:0}'+
    '.mars-jumble.lo{background:#f6dfcf;font-size:clamp(17px,3vh,26px)}.mars-jumble span{display:inline-block}'+
    '@media (prefers-reduced-motion:reduce){.mars-jumble span{transform:none!important}}';document.head.appendChild(s);}
  (document.querySelector('.wlg')||document.body).appendChild(el);if(hint)hint(el);
  const chars=[...text];let order=chars.map((_,i)=>i),last=0,t=0;const v=new THREE.Vector3();
  function render(){el.innerHTML=order.map(i=>`<span>${chars[i]===' '?'&nbsp;':chars[i]}</span>`).join('');}
  render();requestAnimationFrame(()=>el.classList.add('on'));
  return {tick(dt){t+=dt;if(t-last>.16){last=t;for(let k=0;k<2;k++){const a=Math.floor(Math.random()*order.length),b=Math.floor(Math.random()*order.length);[order[a],order[b]]=[order[b],order[a]];}render();}
      [...el.children].forEach((s,i)=>{s.style.transform=`translate(${Math.sin(t*9+i*1.7)*2.5}px,${Math.sin(t*11+i)*3.5}px) rotate(${Math.sin(t*6+i*2.3)*9}deg)`;});
      obj.getWorldPosition(v);v.y+=y;v.y=bentY(v.x,v.z,v.y);v.project(camera);const vis=v.z<1&&Math.abs(v.x)<1.2&&Math.abs(v.y)<1.2;el.style.display=vis?'':'none';
      el.style.left=((v.x+1)/2*innerWidth)+'px';el.style.top=((1-v.y)/2*innerHeight-6)+'px';},
    remove(){el.classList.remove('on');setTimeout(()=>el.remove(),300);}};}
export {faceDecal,faceArc,NOWRAP,lump,M4,sph};

/* ── 원더룹 깃발(makeFlag, 2026-11-12 — 화성 큰 화산 꼭대기 '깃발 꽂기') ── 나무 깃대 + 크림색 천(노란 별 ✦과 동그란 탈 무늬) — 한 덩어리(그리기 1번):
   깃대·천이 그림 한 장을 같이 쓰고(아래 띠 = 나무색), 천 꼭짓점(10×6)만 매 프레임 물결(tech-lab 목도리처럼 깃대에서 멀수록 크게 출렁) — 가벼운 CPU 계산.
   원점 = 땅에 꽂히는 깃대 밑(밑동 12cm는 땅속). tick(dt,t,카메라 자리): 카메라가 멀면 조금씩 키워(26m부터, 최대 8배) 화성 어디서든 꼭대기에 작게 보이고, 깃대 끝 반짝임(화면 크기 고정 스프라이트 1번)이 은은하게 깜빡인다 */
export function makeFlag(){const g=new THREE.Group();g.name='wl-flag';const H=1.5,CW=.66,CH=.44,NX=9,NY=5,PR=.024;
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;const c=cv.getContext('2d');
  c.fillStyle='#f6ecd8';c.fillRect(0,0,256,192);for(let i=0;i<260;i++){c.strokeStyle=`rgba(${i%3?196:232},${i%3?170:214},${i%3?130:176},.16)`;c.lineWidth=1.2;const x=Math.random()*256,y=Math.random()*192;c.beginPath();c.moveTo(x,y);c.lineTo(x+8+Math.random()*10,y+2-Math.random()*4);c.stroke();}
  c.strokeStyle='#e7c9a0';c.lineWidth=7;c.strokeRect(5,5,246,182);
  /* 동그란 탈(원더룹 탈처럼 둥근 머리 + 얼굴 구멍 + 눈 둘·볼) */
  c.fillStyle='#8fcf9a';c.beginPath();c.arc(96,100,58,0,7);c.fill();c.fillStyle='#f8dcc4';c.beginPath();c.ellipse(96,112,38,34,0,0,7);c.fill();
  c.fillStyle='#4a2a2a';for(const x of [82,110]){c.beginPath();c.arc(x,108,4.6,0,7);c.fill();}c.fillStyle='#f4a3a0';for(const x of [72,120]){c.beginPath();c.ellipse(x,122,6.5,4.5,0,0,7);c.fill();}
  c.strokeStyle='#4a2a2a';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(96,120,7,.25,Math.PI-.25);c.stroke();
  /* 별 ✦ (네 갈래) */
  const star=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.3:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();};
  star(196,64,34,'#f2b63c');star(214,132,15,'#f6cf6e');star(168,146,9,'#f2b63c');
  c.fillStyle='#9a6a44';c.fillRect(0,196,256,60);for(let i=0;i<40;i++){c.fillStyle=`rgba(90,56,38,${.1+Math.random()*.15})`;c.fillRect(Math.random()*256,196+Math.random()*60,26,2);}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const pole=new THREE.CylinderGeometry(PR*.8,PR,H+.12,6).applyMatrix4(M4([0,(H-.12)/2,0])),knob=sph(PR*2,8,6).applyMatrix4(M4([0,H+.01,0]));
  for(const q of [pole,knob]){const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.1+uv.getX(i)*.8,.03+uv.getY(i)*.16);}
  const cloth=new THREE.PlaneGeometry(CW,CH,NX,NY).applyMatrix4(M4([CW/2+PR,H-CH/2-.03,0]));{const uv=cloth.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),.25+uv.getY(i)*.75);}
  const parts=[pole.toNonIndexed(),knob.toNonIndexed(),cloth.toNonIndexed()],n=parts.reduce((a,q)=>a+q.attributes.position.count,0),pos=new Float32Array(n*3),uvs=new Float32Array(n*2);let o=0,c0=0;
  parts.forEach((q,i)=>{if(i===2)c0=o;pos.set(q.attributes.position.array,o*3);uvs.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count;q.dispose();});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uvs,2));geo.computeVertexNormals();
  const rest=pos.slice(c0*3),mat=sbMat('#ffffff',{map:tex});mat.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(geo,mat);mesh.name='wl-flag-mesh';mesh.frustumCulled=false;mesh.castShadow=true;g.add(mesh);
  const sm=new THREE.SpriteMaterial({map:dotTex(),color:0xfff0b8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,sizeAttenuation:false,opacity:0});
  const spark=new THREE.Sprite(sm);spark.position.set(0,H+.06,0);spark.renderOrder=6;g.add(spark);
  let wind=0,T=Math.random()*9;
  function tick(dt,t,cam){T+=dt;wind+=((1)-wind)*Math.min(1,dt*1.5);const d=cam?Math.hypot(cam.x-g.position.x,cam.y-g.position.y,cam.z-g.position.z):0,k=Math.max(1,Math.min(8,d/26)),w=1+Math.min(1.2,Math.max(0,k-1)*.2);g.scale.set(k*w,k,k*w).multiplyScalar(g.userData.pop??1); /* 멀수록 크게(26m부터, 최대 8배)·조금 더 굵게 — 180m 밖에서도 천과 깃대가 읽히게 */
    sm.opacity=Math.max(0,.3+.22*Math.sin(T*2.3)+.14*Math.sin(T*5.1))*Math.min(1,Math.max(.3,d/40));spark.scale.setScalar((.011+.004*Math.sin(T*3.1))/Math.max(1,g.scale.y)); /* 화면에서 늘 작은 점(부모가 커진 만큼 나눔) */
    if(d>140)return; /* 멀리서는 물결을 쉬고 모양만 */
    const P=geo.attributes.position.array;for(let i=0;i<rest.length;i+=3){const x=rest[i],y=rest[i+1],u=Math.max(0,(x-PR)/CW),w=u*wind;
      const z=(Math.sin(u*5.2-T*5.4+y*1.6)*.085+Math.sin(u*9.5-T*8.1+y*3.1)*.03)*w;P[c0*3+i]=x-u*u*.05*wind+Math.cos(u*5.2-T*5.4)*.012*w;P[c0*3+i+1]=y-u*u*.06+Math.sin(u*4-T*3.3)*.02*w;P[c0*3+i+2]=z;}
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();}
  return {root:g,tick,height:H,dispose(){geo.dispose();mat.dispose();tex.dispose();sm.map&&sm.map.dispose();sm.dispose();}};}
