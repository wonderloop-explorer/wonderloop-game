/* 원더룹 무한 우주 ④ 붉은 폭풍(목성) — STAGE 4 본편 (2026-12-17 1단계 · 2026-12-18 2단계, 기획 docs/space-stage4-plan.md · 배치 그림 docs/space-stage4-layout.png)
   ─────────────────────────────────────────────────────────────────────────
   큰 틀: 모두 모이기 · 실패·서두름 없음 · 새 주민 없음. 원더룹은 말하지 않는다. 대사는 아래 T(docs/voice/script.csv SPC-S4-…와 글자가 같아야 목소리가 나옴).
   ■ 흐름: ① 도착 띠(보름 할아버지·아기 토끼·발견 카드 1) → ② 첫째 띠(삐삐·둥둥) → ③ 둘째 띠(거꾸리·또생일 — 거꾸로 흐름, 건너면 발견 카드 2)
     → ④ 셋째 띠(토링이 얼음 조각 둘을 띄움 — 얼음 → 얼음 → 둑) → 붉은 폭풍 벽 사이 골짜기 → ⑤ 폭풍의 눈(뭉게 문지기가 눈을 뜸 → 달떡 여덟 번 나누기)
     → ⑥ 햇빛 한 줌(발견 카드 3 → 큰 획득 → 지도 카드 → 완료) → ⑦ 토링의 얼음 배 → 배웅 → 귀환 비행 → 미니어처 → 엔딩 화면. 비밀: 폭풍의 눈 북동쪽 바람길 → 오로라.
   ■ 자리(북쪽 = +z): 도착 띠 z -18~0 → 첫째 띠 0~8(+x로 흐름) → 둑 → 둘째 띠 22~30(-x로) → 둑 → 셋째 띠 44~56 → 둑 56~60 → 폭풍 벽 골짜기 60~84(안으로 갈수록 좁아짐) → 폭풍의 눈(가운데 EC [0,96]).
     붉은 폭풍 = 가운데가 빈 둥근 산 한 덩어리(바깥 비탈 → 꼭대기 테 → 안쪽 벽, 남쪽만 트임). 눈 안에는 여덟 친구가 반지름 6m로 둥글게(SLOT 각도), 가운데에 햇빛 기둥.
   ■ 띠 건너기: 디딤돌(구름 조각 FL · 얼음 ICE — 발판 platforms, 매 프레임 x를 옮김)에 올라서면 구역이 원더룹을 같이 실어 옮김. 걷는 높이는 07의 U.vert.y로 잰다(P.y는 자세에 따라 다름).
     띠에 빠지면 구름이 떠난 둑으로 올려 줌(carry). 첫째 띠: 건너편 2.8m 안이면 둥둥이 잡아 줌 · 둘째 띠: 두 번 놓치면 또생일 우산(구역 glide — 천천히 내려앉아 건너편까지 둥실)
     · 셋째 띠: 놓칠 때마다 얼음이 커지고 느려짐. 얼음 둘째 줄은 첫째 줄보다 한 번 뛰는 동안 흐르는 만큼(v×1.15초) 뒤에 둔다 — 앞으로 뛰면 발밑에 와 있음.
     둥실 뛰기: 구역 정보 gravity .62 · jumpK 1.06(체공 약 1.15초·약 4.3m).
   ■ 달떡 나누기: 친구 옆(같은 원 위 — 옆으로 나란히)에 서서 '달떡 주기'(game/interact, 손에 든 달떡 내밀기) → 대화 카메라는 원 가운데 쪽에서(near EC — 이웃 친구가 앞을 가리지 않음).
   ■ 카메라: 띠 구간에서는 남쪽 뒤 위에서 띠 전체와 양쪽 둑(BCAM — 만지면 플레이어 것), 보는 점을 띠 쪽·디딤돌이 오는 쪽으로(08 lookOff).
   ■ 저장: flags jup:met · jup:b1 · jup:b2 · jup:b3 · jup:cake(여덟 번 다 줌) · jup:sun(햇빛 담음) · clear:space-jupiter · 발견 secret:<세계>:jupstorm·jupbands·jupsun · 비밀 jupaurora · 가방 item:<세계>:sunlight.
     끝낸 뒤 다시 열면: 폭풍의 눈에 모두 모여 있고 가운데 얼음 배 '배 타고 돌아가기'로 엔딩을 다시 본다.
   ■ 배경음 자리(파일이 있으면 그 곡, 없으면 코드 곡): assets/audio/jupiter-bgm.mp3(기본) · jupiter-play.mp3(띠 놀이) · jupiter-ending.mp3(얼음 배가 떠날 때부터 엔딩 화면까지).
   ■ 그리기(구역 것): 땅 1 · 흐르는 띠 1 · 구름 조각 1 · 얼음 1 · 둘레 구름 1 · 붉은 폭풍 1 · 하늘 + 친구(멀면 숨김) + 그림자 무리 1(휴대폰) + 보일 때만: 햇빛 2 · 바람길 1 · 오로라 1 · 얼음 배 1 · 손에 든 것 1 */
import * as THREE from 'three';
import {PI,QUALITY,rng,blobMany} from '../../01-textures.js';
import {radialTex} from '../../game/glowtex.js';
import {makeGeokkuri,makeDdo,makeToring,makeMunge,makeIceBoat,makeUmbrella,UMB_HAND} from './cloudfolk.js';
import * as G from '../../game/index.js';
import {markChar} from '../../game/bend.js';
import {sbMat} from '../../game/storybook.js';
import {RIDE,arrival} from './meteor-ride.js';
import {lump,M4,sph,makePipi,makeDungdung} from './martians.js';
import {makeBobo,makeBunny} from './garden.js';
import {canvasTex} from './skyboard.js';
import SPACE from '../../worlds/infinite-space.js';
const ZID='space-jupiter',WID=SPACE.id;
/* 대사(확정 — script.csv SPC-S4-001~056과 글자가 같음). 2단계 줄도 여기에 미리 둔다 */
const T={land:'목성이에요. 디딜 땅이 없어서 구름 띠 위에 내려요.', /* 001 나레이터 */
  b1:'왔구나, 작은 탐험가! 먼저 와서 기다렸단다.',b2:'내 지도는 이제 한가운데만 비었단다. 지구가 통째로 들어갈 만큼 큰, 저 붉은 폭풍이지.', /* 002·003 보름 할아버지 */
  card1T:'붉은 폭풍은 지구보다 커요',card1:'붉은 폭풍은 지구보다 커요. 아주 오랫동안 불고 있지만, 조금씩 작아지고 있어요.', /* 005 */
  b4:'띠 세 개를 건너면 폭풍 한가운데란다. 친구들이 기다리고 있어.', /* 006 */
  p1:'원더룹! 여기야, 여기!',p2:'구름 조각이 지나갈 때 폴짝 올라타!',d1:'끝에서 내가 잡아 줄게. 팔은 길거든.',p3:'괜찮아! 구름이 다시 데려다줄 거야.',p4:'우리 먼저 갈게. 폭풍 한가운데서 만나!', /* 008~011·013 */
  g1:'녕안! 조심해, 이 띠는 거꾸로 흘러!',dd1:'원더룹! 오는 동안 생일이 또 지났어!',dd2:'내 우산 빌려줄게. 천천히 내려앉을 거야!',g2:"어했잘! 거꾸로 한 '잘했어'야.", /* 014~017 */
  card2T:'줄무늬는 서로 반대로 흘러요',card2:'줄무늬는 서로 반대로 흘러요. 밝은 띠와 어두운 띠는 반대 방향으로 부는 바람이에요.', /* 019 */
  t1:'여긴 구름 조각이 없네. 내가 얼음을 띄워 줄게!',t2:'하나, 둘! 얼음이 지나갈 때 건너와.',t3:'괜찮아, 더 큰 얼음으로 띄울게.',t4:'역시 고리지기 솜씨지? 자, 폭풍 속으로 가자!', /* 020~023 */
  eye:'붉은 폭풍 한가운데는 바람이 잔잔해요.',m1:'드르렁… 음? 떡 냄새?',b6:'다 모였구나. 달에서 찧은 달떡, 다 같이 나눠 먹자꾸나.', /* 024~026 */
  cakeP:'쫀득쫀득해! 화성엔 이런 거 없어!',cakeM:'냠… 드르렁.', /* 027·032 */
  p5:'저기 봐, 햇빛이 내려와! 그 유리 조각에 담아 봐!',b8:'저 빛은 43분 전에 해를 떠났단다. 먼 길을 온 빛이지.', /* 035·037 */
  card3T:'43분 전에 떠난 햇빛',card3:'목성에 닿는 햇빛은 약 43분 전에 해를 떠난 빛이에요. 지구까지는 약 8분이 걸려요.', /* 038 */
  get:'파란 노을 유리에 햇빛 한 줌을 담았어요.',byeB:'지도가 다 채워졌구나. 네 발자국 덕분이란다. 잘 가렴.', /* 039·046 */
  end1:'달, 화성, 금성, 토성, 그리고 목성. 원더룹의 발자국이 별들 사이에 남았어요.',end2:'다음엔 어디로 떠나 볼까요?', /* 047·048 */
  t6:'저 위 바람길 타 봤어? 오로라 뒤편이 보인대.',aurora:'목성의 극지방에는 지구보다 훨씬 강한 오로라가 늘 떠 있어요.', /* 049·050 */
  /* 아래는 글자만(말풍선) */
  t5:'배 준비했어!',byeP:'또 와!',byeG:'가 잘!',byeDd:'또 생일에 와!',noCake:'달떡은 내가 넉넉히 가져왔단다.',noGlass:'유리 조각, 내 걸 줄게!', /* 042~045·051·052 */
  bun:['우리도 왔어!','구름이 푹신푹신해!','떡 가져왔어?']}; /* 053~055 */
const K={met:'jup:met',b1:'jup:b1',b2:'jup:b2',b3:'jup:b3',cake:'jup:cake',sun:'jup:sun',photo:'jup:photo',clear:'clear:'+ZID,storm:'secret:'+WID+':jupstorm',bands:'secret:'+WID+':jupbands',sunCard:'secret:'+WID+':jupsun',aurora:'secret:'+WID+':jupaurora',
  item:'item:'+WID+':sunlight',dal:'item:'+WID+':dalddeok',glass:'item:'+WID+':bluesunset-glass'};
const lerp=(a,b,u)=>a+(b-a)*u,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
/* 띠: z0~z1, dir 흐르는 방향(+1 오른쪽), v 초당 m, r 구름 조각 반지름, gap 조각 사이, col 띠 색 */
const BANDS=[{z0:0,z1:8,dir:1,v:1.15,r:2.1,gap:6.5,col:'#c98a62'},{z0:22,z1:30,dir:-1,v:1.5,r:1.6,gap:6.5,col:'#e9bd94'},{z0:44,z1:56,dir:1,v:1.2,r:1.5,gap:6.5,col:'#c98a62',ice:true}]; /* 셋째 띠는 구름 조각 없이 얼음 두 줄(ICEZ) — 폭 12m */
const XR=13,DEEP=-1.3,FLOW_Y=-.5,NF=4, /* 구름 조각이 다니는 범위 ±XR · 띠 바닥(걷는 높이) · 흐르는 겉면 높이 · 띠마다 조각 수(gap×NF = 2·XR) */
  SPAWN=[0,-12],BOBO=[.7,-6.6],BUNS=[[-2.7,-7.6],[-3.7,-6.1],[-2.0,-5.5]],PIPI=[-1.5,9.9],DUNG=[1.6,10.1],STORM=[0,96],
  GEOK=[-1.6,32.2],DDOP=[1.5,32.5],TORP=[-3.6,58.3],ICEZ=[48.3,52.6], /* 둘째 띠 건너편 거꾸리·또생일 · 셋째 띠 건너편 토링 · 얼음 두 줄 */
  EC=[0,96],ER=12,EO=36,EXK=1.7,EH=17,GAP=.163,RS=8.5,RIN=3.3,HR=4.1, /* 폭풍의 눈 가운데 · 안쪽 벽 반지름(z) · 바깥 발치 반지름 · 가로로 늘린 배율 · 벽 높이 · 남쪽 트인 각(반) · 친구들이 처음 선 원 · 달떡을 내려놓으면 모여드는 안쪽 원 · 그때 원더룹 자리(가운데에서 남쪽으로) */
  SLOT={pipi:-112.5,dung:-67.5,bobo:-22.5,gg:22.5,ddo:67.5,tor:112.5,mun:157.5,bun:-157.5},RSLOT={tor:-120,pipi:-86,dung:-51,bobo:-17,gg:17,ddo:51,mun:86,bun:120},WINDP=[10.5,103], /* 안쪽 원 자리 — 남쪽(원더룹이 서고 햇빛을 담는 쪽)은 비워 둠 */SX=1,PH0=[SX*3.4,96],BOATP=[SX*9.4,96],PFOV=54, /* 기념사진: 모두 SX 쪽(동)을 보고 섬 · 무리 가운데 · 얼음 배가 내려앉는 자리(무리 앞) · 세로 화면에서 넓히는 시야각 */ /* 원 위 자리(북쪽에서 동쪽으로 잰 각도) · 비밀 바람길 */
  BCAM={pitch:[.86,.7],dist:[12.5,11.5],off:[2.2,1.2]}; /* 띠 구간 카메라 [세로, 가로] · off: 보는 점을 띠 쪽(북)·구름이 오는 쪽으로 옮기는 양(m) */
/* 기념사진 자리 [화면 오른쪽(+), 카메라 쪽(+)] — 키 큰 친구는 뒤, 작은 친구는 앞, 원더룹은 가운데 */
const PSLOT={dung:[-.55,-1.55],mun:[1.05,-1.55],bobo:[-1.6,-.55],gg:[1.65,-.55],tor:[-2.55,-.3],pipi:[-1.05,1.0],ddo:[1.0,1.0]},PHERO=[0,.35],PBUN=[[-1.9,.9],[1.75,1.1],[2.4,.5]],photoAt=([s,d])=>[PH0[0]+SX*d,PH0[1]-SX*s];
const inBand=z=>BANDS.find(b=>z>b.z0&&z<b.z1)||null;
const slotAt=(deg,r=RS)=>[EC[0]+Math.sin(deg*PI/180)*r,EC[1]+Math.cos(deg*PI/180)*r],slotOf=id=>slotAt(SLOT[id]),spotOf=id=>slotAt(SLOT[id]+12,8.3); /* 친구 자리 · 그 친구 옆에 원더룹이 서는 자리(같은 원 위 옆) */
/* 걷는 높이: 둑 0 · 띠는 바닥(DEEP)까지 0.6m에 걸쳐 내려감 */
const groundY=(x,z)=>{let y=0;for(const b of BANDS){const k=ss(b.z0,b.z0+.6,z)*ss(b.z1,b.z1-.6,z);if(k>0)y=DEEP*k;}return y;};
const BGM_SONG={name:'목성 붉은 폭풍(임시)',bpm:66,lead:'celesta',noVary:true, /* assets/audio/jupiter-bgm.mp3을 넣으면 그 곡 */
  bars:[41,45,43,48,41,45,46,48].map((r,i)=>({bass:r,pad:[r+24,r+24+[4,3,4,4,4,3,4,4][i],r+31]})),
  mel:[[72,null,null,76,null,null,79,null],[76,null,null,null,72,null,null,null],[74,null,null,79,null,null,83,null],[79,null,null,null,76,null,null,null],
       [72,null,null,76,null,null,81,null],[79,null,null,null,76,null,null,null],[77,null,null,74,null,null,77,null],[76,null,null,null,null,null,null,null]]};
const PLAY_SONG={name:'목성 띠 건너기(임시)',bpm:126,lead:'celesta',noVary:true, /* assets/audio/jupiter-play.mp3을 넣으면 그 곡 */
  bars:[53,53,58,60,53,50,58,60].map((r,i)=>({bass:r,pad:[r+12,r+12+[4,4,4,4,4,3,4,4][i],r+19]})),
  mel:[[77,null,81,null,84,null,81,null],[77,81,84,null,89,null,84,null],[82,null,86,null,89,null,86,null],[84,null,88,91,null,88,84,null],
       [77,null,81,null,84,null,81,null],[77,null,81,86,null,81,77,null],[82,86,89,null,91,null,89,null],[88,null,84,null,89,null,null,null]]};
const END_SONG={name:'목성 돌아가는 길(임시)',bpm:60,lead:'celesta',noVary:true, /* assets/audio/jupiter-ending.mp3을 넣으면 그 곡 */
  bars:[48,45,41,43,48,45,41,43].map((r,i)=>({bass:r,pad:[r+24,r+24+[4,3,4,4,4,3,4,4][i],r+31]})),
  mel:[[79,null,null,76,null,null,72,null],[76,null,null,null,69,null,null,null],[72,null,null,77,null,null,81,null],[79,null,null,null,74,null,null,null],
       [79,null,null,84,null,null,83,null],[81,null,null,null,76,null,null,null],[77,null,null,81,null,null,84,null],[83,null,null,null,84,null,null,null]]};

export function build({root}){const MOB=QUALITY.tier==='mobile',keep=[],R0=rng('space-jupiter:cloud'),RR=(a,b)=>a+R0()*(b-a),F=G.state.flags;
  G.profile.setup({world:WID,cards:SPACE.cards});G.sound.songs({'jupiter-bgm-code':BGM_SONG,'jupiter-play-code':PLAY_SONG,'jupiter-ending-code':END_SONG});
  const add=o=>{root.add(o);keep.push(o);return o;};
  /* 하늘: 크림빛 지평선 → 위로 갈수록 캐러멜 갈색, 같은 크림색 안개(멀리 줄무늬 구름이 겹겹이 옅어짐) */
  const KEY={top:'#c79a78',horizon:'#fdeed8',hemi:'#fff2e0',ground:'#d8ae8a',hemiI:.7,sun:'#fff3dc',sunI:.6,sunDir:[5,-6,-3],fill:.3,fog:'#f8e4cc',fogNear:30,fogFar:210,stars:0};
  const SK=G.sky.sky({parent:root,keys:[KEY,KEY,KEY],t:0,nStars:0});
  /* ── 땅 한 장: 띠마다 색(크림 둑 · 갈색/복숭아 띠), 띠는 아래로 파임. 폭풍 쪽으로 갈수록 붉게 ── */
  {const X0=-72,X1=72,Z0=-40,Z1=138,dx=MOB?3:2.2,nx=Math.round((X1-X0)/dx),zs=[];
    for(let z=Z0;z<=Z1+.01;){zs.push(z);const b=BANDS.find(b=>z>b.z0-1.2&&z<b.z1+1.2);z+=b?.3:(z>60?(MOB?3:2.2):(MOB?1.5:1.1));}
    const nz=zs.length-1,pos=new Float32Array((nx+1)*(nz+1)*3),col=new Float32Array((nx+1)*(nz+1)*3),uv=new Float32Array((nx+1)*(nz+1)*2),idx=[],c=new THREE.Color(),c2=new THREE.Color();
    const CREAM=['#efd9b8','#e6caa2','#f3e2c6'],RED=new THREE.Color('#e39a7a'),TAN=new THREE.Color('#d8b088'),CALM=new THREE.Color('#f8e3d0');
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx,z=zs[j],k=j*(nx+1)+i,w=Math.sin(x*.21+z*.13)*.5+Math.sin(x*.07-z*.31)*.5,far=Math.max(0,Math.abs(x)-15);
      let y=groundY(x,z)+far*far*.004*Math.sin(x*.4+z*.3)+ (far>0?Math.sin(x*.9)*Math.cos(z*.7)*.12*Math.min(1,far/4):0);
      const b=BANDS.find(b=>z>b.z0-.3&&z<b.z1+.3);
      if(b){const kk=ss(b.z0-.3,b.z0+.5,z)*ss(b.z1+.3,b.z1-.5,z);c.set(CREAM[0]).lerp(c2.set(b.col),kk);}
      else{c.set(CREAM[(Math.floor((z+40)/7)+3)%3]).lerp(c2.set(CREAM[1]),.5+.5*w);if(z>56)c.lerp(RED,ss(56,84,z)*.8);const er=Math.hypot(x/EXK,z-EC[1]);if(er<ER+2)c.lerp(CALM,1-ss(ER-3,ER+1.5,er));}
      if(!b&&z<60){const sk=.5+.5*Math.sin(z*1.9+Math.sin(x*.16)*2.2+Math.sin(x*.05)*3);c.lerp(TAN,sk*sk*.2);}c.offsetHSL(0,0,w*.012);pos.set([x,y,z],k*3);col.set([c.r,c.g,c.b],k*3);uv.set([x*.3,z*.3],k*2);}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;idx.push(a,d,b,b,d,e);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const m=sbMat('#ffffff');m.vertexColors=true;const g=new THREE.Mesh(geo,m);g.name='jupiter-ground';g.receiveShadow=true;g.userData.noMerge=true;g.frustumCulled=false;add(g);var ground=g;}
  /* ── 흐르는 띠 겉면(세 띠를 한 덩어리 — 그림이 x로 흘러감, 둘째 띠는 uv를 뒤집어 반대로) ── */
  const flowTex=canvasTex(256,(g,n)=>{g.fillStyle='#ffffff';g.fillRect(0,0,n,n);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<46;i++){const y=R()*n,x=R()*n,w=30+R()*90,h=3+R()*7;g.fillStyle=R()<.5?'rgba(255,250,238,.55)':'rgba(150,96,62,.22)';for(const ox of [-n,0,n]){g.beginPath();g.ellipse(x+ox,y,w,h,0,0,PI*2);g.fill();}}},256);
  flowTex.wrapS=flowTex.wrapT=THREE.RepeatWrapping;
  {const gs=[];for(const b of BANDS){const g=new THREE.PlaneGeometry(88,b.z1-b.z0-.5,44,1);g.rotateX(-PI/2);g.translate(0,FLOW_Y,(b.z0+b.z1)/2);const u=g.attributes.uv,p=g.attributes.position,cc=new Float32Array(p.count*3),C=new THREE.Color(b.col).offsetHSL(0,.02,.05);
      for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/18*b.dir,u.getY(i)*.55+(b.dir>0?0:.37));cc.set([C.r,C.g,C.b],i*3);}g.setAttribute('color',new THREE.BufferAttribute(cc,3));gs.push(g);}
    const pos=[],colr=[],uvs=[],idx=[];let base=0;for(const g of gs){pos.push(...g.attributes.position.array);colr.push(...g.attributes.color.array);uvs.push(...g.attributes.uv.array);for(const i of g.index.array)idx.push(i+base);base+=g.attributes.position.count;g.dispose();}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colr,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new THREE.MeshBasicMaterial({map:flowTex,vertexColors:true});const g=new THREE.Mesh(geo,m);g.name='jupiter-flow';g.userData.noMerge=true;g.frustumCulled=false;add(g);}
  /* ── 구름 조각(발판) — 띠마다 NF개, 인스턴스 하나 ── */
  const puffGeo=(()=>{const L=[[sph(1,12,8).applyMatrix4(M4([0,-.42,0],[0,0,0],[1,.42,1])),'#fff8ec']];for(let i=0;i<7;i++){const a=i/7*PI*2;L.push([sph(.42,8,6).applyMatrix4(M4([Math.cos(a)*.78,-.34,Math.sin(a)*.78],[0,0,0],[1,.6,1])),i%2?'#fbe9d2':'#fff4e2']);}
    const me=lump(L,false,1.4),g=me.geometry;me.material.dispose();return g;})();
  const floatM=sbMat('#ffffff');floatM.vertexColors=true;
  const floats=new THREE.InstancedMesh(puffGeo,floatM,BANDS.filter(b=>!b.ice).length*NF);floats.name='jupiter-floats';floats.frustumCulled=false;floats.userData.noMerge=true;floats.castShadow=true;floats.receiveShadow=true;add(floats);
  const FL=[],platforms=[];BANDS.forEach((b,bi)=>{if(b.ice)return;for(let i=0;i<NF;i++){const f={b,bi,x:-XR+i*b.gap+(bi*2.1)%b.gap,z:(b.z0+b.z1)/2,r:b.r,p:{c:[0,(b.z0+b.z1)/2,b.r],top:.06}};FL.push(f);platforms.push(f.p);}});
  const _m=new THREE.Matrix4();
  function tickFloats(dt,t){FL.forEach((f,i)=>{f.x+=f.b.dir*f.b.v*dt;if(f.x>XR)f.x-=XR*2;if(f.x<-XR)f.x+=XR*2;const e=XR-Math.abs(f.x),s=ss(0,2.2,e),bob=Math.sin(t*1.3+i*1.7)*.03;
      f.s=s;f.act=s>.85;f.p.c[0]=f.x;f.p.c[2]=s>.85?f.r*.92:.001;f.p.top=.06;_m.compose(new THREE.Vector3(f.x,.06+bob-(1-s)*.5,f.z),new THREE.Quaternion(),new THREE.Vector3(f.r*s,f.r*Math.max(.05,s),f.r*s));floats.setMatrixAt(i,_m);});floats.instanceMatrix.needsUpdate=true;}
  /* ── 둘레 구름 덩이(걷는 폭 밖) + 멀리 구름 탑 ── */
  {const Lp=[],CC=['#fdf1dc','#f6dcbc','#f1c8a2','#fbe6cc'];const n=MOB?34:56;
    for(let i=0;i<n;i++){const sx=i%2?1:-1,x=sx*RR(15,34),z=RR(-30,58),r=RR(1.2,3.6);if(inBand(z)||BANDS.some(b=>Math.abs(z-b.z0)<r*1.1||Math.abs(z-b.z1)<r*1.1))continue;
      for(let k=0;k<3;k++)Lp.push([sph(r*RR(.6,1),8,6).applyMatrix4(M4([x+RR(-1,1)*r,r*.3+RR(0,.5)*r,z+RR(-1,1)*r],[0,0,0],[1,.62,1])),CC[(i+k)%4]]);}
    for(let i=0;i<(MOB?7:10);i++){const sx=i%2?1:-1,x=sx*RR(30,42),z=RR(-20,54),h=RR(6,13),r=RR(3,5);for(let k=0;k<4;k++)Lp.push([sph(r*(1-k*.16),8,6).applyMatrix4(M4([x+RR(-1,1),h*k/3.4,z+RR(-1,1)],[0,0,0],[1,.7,1])),CC[(i+k)%4]]);}
    const me=lump(Lp,true,1.6);me.name='jupiter-cloud-puffs';me.frustumCulled=false;me.userData.noMerge=true;add(me);}
  /* ── 붉은 폭풍: 가운데가 빈 둥근 산 한 덩어리 — 바깥 비탈(멀리서는 둥근 지붕) → 꼭대기 테 → 안쪽 벽(폭풍의 눈), 남쪽만 트임(골짜기). 정점 색 소용돌이 줄무늬 × 천천히 도는 구름 결 그림(stormTex — uv를 흘림, 그리기 그대로 1). 벽은 낮고 바깥으로 기울어(깔때기) 위로 하늘이 보임 ── */
  const stormTex=canvasTex(256,(g,n)=>{g.fillStyle='#ffffff';g.fillRect(0,0,n,n);let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<15;i++){const y0=(i+.5)/15*n+R()*6-3,h=5+R()*10,a=R()*6.28,k=1+Math.floor(R()*3),amp=2+R()*5;g.fillStyle=i%3===0?'rgba(255,247,234,.52)':i%3===1?'rgba(150,66,44,.2)':'rgba(255,226,198,.34)';g.beginPath();
      for(let x=0;x<=n;x+=8)g.lineTo(x,y0+Math.sin(x/n*6.2832*k+a)*amp-h/2);for(let x=n;x>=0;x-=8)g.lineTo(x,y0+Math.sin(x/n*6.2832*k+a+.7)*amp+h/2);g.closePath();g.fill();}
    for(let i=0;i<30;i++){const y=R()*n,x=R()*n,w=18+R()*46,h=2+R()*4;g.fillStyle=R()<.6?'rgba(255,250,240,.5)':'rgba(140,60,40,.16)';for(const ox of [-n,0,n]){g.beginPath();g.ellipse(x+ox,y,w,h,0,0,PI*2);g.fill();}}},256);
  stormTex.wrapS=stormTex.wrapT=THREE.RepeatWrapping;
  {const NS=MOB?48:72,PR=[[EO,0],[31,.26],[26,.56],[22,.82],[19.2,.97],[17.6,1],[16.2,.86],[14.6,.6],[13.3,.33],[12.5,.12],[ER,0]],RIM=5,NP=PR.length,pos=[],col=[],uv=[],idx=[],C=['#d8684a','#e88d6c','#c9563e','#f0a685','#dd7758'].map(c=>new THREE.Color(c)),IN=new THREE.Color('#f3bca2'),TOPC=new THREE.Color('#fde0c4'),c=new THREE.Color();
    const hAt=th=>EH*(.6+.4*Math.sqrt(Math.max(0,1-Math.sin(th)**2*.92))),a0=PI+GAP,a1=PI*3-GAP;
    for(let i=0;i<=NS;i++){const th=a0+(a1-a0)*i/NS,h=hAt(th),sn=Math.sin(th),cs=Math.cos(th);PR.forEach(([r,k],jj)=>{pos.push(EC[0]+EXK*r*sn,k*h,EC[1]+r*cs);uv.push(th/(PI*2)*7+(jj>=RIM?k*.22:-k*.12),(jj>=RIM?1-k:k)*(jj>=RIM?1.5:1.1)+(jj>=RIM?.5:0));
        const q=((k*6+th*1.6+Math.sin(th*3+k*5)*.5)%C.length+C.length)%C.length,i0=Math.floor(q),f=q-i0;c.copy(C[i0]).lerp(C[(i0+1)%C.length],ss(.6,1,f));if(jj>=RIM)c.lerp(IN,.34).lerp(TOPC,k*.42);col.push(c.r,c.g,c.b);});}
    for(let i=0;i<NS;i++)for(let jj=0;jj<NP-1;jj++){const a=i*NP+jj,b=a+1,d=a+NP,e=d+1;idx.push(a,d,b,b,d,e);}
    for(const i of [0,NS]){const base=pos.length/3,th=a0+(a1-a0)*i/NS;pos.push(EC[0]+EXK*22*Math.sin(th),0,EC[1]+22*Math.cos(th));uv.push(.5,.2);c.copy(C[2]).lerp(IN,.2);col.push(c.r,c.g,c.b);for(let jj=0;jj<NP-1;jj++)idx.push(base,i*NP+jj,i*NP+jj+1);} /* 골짜기 양옆 벽(잘린 면) */
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=sbMat('#ffffff',{map:stormTex});m.vertexColors=true;m.side=THREE.DoubleSide;const me=new THREE.Mesh(g,m);me.name='jupiter-storm';me.frustumCulled=false;me.userData.noMerge=true;add(me);}
  {const Lh=[],CH=['#fff6e6','#fdebd4','#fff1dc'];for(let i=0;i<10;i++){const a=i/10*PI*2+.3,rr=30+(i%3)*9,x=EC[0]+Math.sin(a)*rr*1.5,z=EC[1]+Math.cos(a)*rr,y=27+(i*7%5)*3.2,r=3.4+(i%4)*1.1;for(let k=0;k<3;k++)Lh.push([sph(r*(1-k*.22),8,6).applyMatrix4(M4([x+(k-1)*r*1.1,y+(k===1?r*.25:0),z+(k%2)*1.2],[0,0,0],[1.5,.5,1])),CH[(i+k)%3]]);}
    const me=lump(Lh,false,1.6);me.name='jupiter-highclouds';me.frustumCulled=false;me.userData.noMerge=true;add(me);} /* 폭풍의 눈 위 하늘에 뜬 높은 구름(뚫린 위쪽이 하늘로 읽히게 — 그리기 1) */
  /* ── 얼음 조각(셋째 띠 — 토링이 띄움): 두 묶음 × 두 줄, 인스턴스 하나 ── */
  const iceGeo=(()=>{const L=[[new THREE.CylinderGeometry(1,.8,.36,7).applyMatrix4(M4([0,-.2,0])),'#b9dcf8'],[new THREE.CylinderGeometry(.66,.92,.08,7).applyMatrix4(M4([.06,0,-.04],[0,.4,0])),'#def0ff']];
    const me=lump(L.map(([q,c])=>[q.index?q.toNonIndexed():q,c]),true,1.4),g=me.geometry;g.computeVertexNormals();me.material.dispose();return g;})();
  const iceM=sbMat('#ffffff');iceM.vertexColors=true;const ices=new THREE.InstancedMesh(iceGeo,iceM,4);ices.name='jupiter-ice';ices.frustumCulled=false;ices.userData.noMerge=true;ices.castShadow=true;add(ices);
  const ICE=[];for(let k=0;k<4;k++){const ln=k&1,f={b:BANDS[2],bi:2,pr:k>>1,ln,x:0,z:ICEZ[ln],r:1.5,s:0,act:false,p:{c:[0,ICEZ[ln],.001],top:.06}};ICE.push(f);platforms.push(f.p);}
  const ALLF=[...FL,...ICE],IX=[-6,7],TH=[0,0],LIVE=[false,false],_v=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3();
  function tickIce(dt,t){for(let pr=0;pr<2;pr++){if(st.iceOn)IX[pr]+=st.iceV*dt;if(IX[pr]>XR){IX[pr]-=XR*2;if(st.iceOn){TH[pr]=.85;LIVE[pr]=true;st.throwT=1;G.sound.sfx('event-whoosh',{gain:.35,pitch:1.5});}}if(TH[pr]>0)TH[pr]-=dt;}
    ICE.forEach((f,i)=>{f.r=st.iceR;f.x=IX[f.pr]-(f.ln?st.iceV*1.15:0);let s=LIVE[f.pr]&&st.iceOn?1-ss(XR-2.2,XR,f.x):0,x=f.x,y=.02+Math.sin(t*1.5+i*2)*.025,z=f.z;const th=TH[f.pr];
      if(th>0&&s>0){const u=1-th/.85,e=u*u*(3-2*u),h=tor.root.position;x=lerp(h.x,f.x,e);z=lerp(h.z,f.z,e);y=lerp(1.3,y,e)+Math.sin(u*PI)*2.6;s*=.35+.65*u;}
      f.s=s;f.act=s>.85&&th<=0;f.p.c[0]=f.x;f.p.c[2]=f.act?f.r*.92:.001;ices.setMatrixAt(i,_m.compose(_v.set(x,y-(1-s)*.4,z),_q.identity(),_s.set(f.r*Math.max(.001,s),Math.max(.001,s),f.r*Math.max(.001,s))));});ices.instanceMatrix.needsUpdate=true;}
  /* ── 햇빛 한 줌: 폭풍의 눈 가운데로 내려오는 빛 기둥 + 바닥 빛(보일 때만 그리기 2) ── */
  const beam=(()=>{const H=34,g=new THREE.CylinderGeometry(.5,1.05,H,20,8,true);g.translate(0,H/2,0);const p=g.attributes.position,cc=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=(ss(0,5,y)*(1-ss(H*.45,H,y))*.5+.04*(1-ss(0,3,y)))*.2;cc.set([1*k,.93*k,.7*k],i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(cc,3));const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    me.position.set(EC[0],0,EC[1]);me.name='jupiter-sunbeam';me.frustumCulled=false;me.userData.noMerge=true;me.visible=false;add(me);return me;})();
  const pool=(()=>{const g=new THREE.CircleGeometry(2.6,28);g.rotateX(-PI/2);const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:radialTex(64,[[0,1,.95,.76,.8],[.55,1,.9,.62,.34],[1,1,.88,.6,0]]),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    me.position.set(EC[0],.06,EC[1]);me.name='jupiter-sunpool';me.userData.noMerge=true;me.visible=false;add(me);return me;})();
  /* ── 비밀 바람길: 빙글 도는 바람 줄기 셋(한 덩어리) + 오로라 띠 셋(한 덩어리 — 바람길 위에 올랐을 때만 보임) ── */
  const swirl=(()=>{const L=[];for(let k=0;k<3;k++)L.push([new THREE.TorusGeometry(1.15-k*.26,.045,5,22,PI*1.35).applyMatrix4(M4([0,.45+k*.7,0],[PI/2,0,k*2.1])),k%2?'#dffcf2':'#ffffff']);
    const me=lump(L,false,1.4);me.name='jupiter-windpath';me.position.set(WINDP[0],0,WINDP[1]);me.userData.noMerge=true;me.frustumCulled=false;me.visible=false;add(me);return me;})();
  const aurora=(()=>{const pos=[],col=[],idx=[],CA=[[.25,.86,.6],[.42,.62,.98],[.96,.45,.78]],ROW=[[0,0,0],[.16,.9,0],[.6,.55,1],[1,0,1]]; /* 보통 섞기 + 정점 알파 — 더하기 섞기는 밝은 크림 하늘에서 안 보였다 */
    for(let k=0;k<3;k++){const N=40,z0=EC[1]+72+k*17,y0=36+k*8,H=32+k*6,base=pos.length/3,A=CA[k],B=CA[(k+1)%3];
      for(let i=0;i<=N;i++){const u=i/N,x=(u-.5)*(190-k*22)+k*14,z=z0+Math.sin(u*9+k*2)*7+Math.sin(u*23+k)*2.2,ed=ss(0,.12,u)*ss(1,.88,u);ROW.forEach(([v,a,mx])=>{pos.push(x,y0+v*H+Math.sin(u*14+k)*2,z);col.push(lerp(A[0],B[0],mx),lerp(A[1],B[1],mx),lerp(A[2],B[2],mx),a*ed);});}
      for(let i=0;i<N;i++)for(let r=0;r<3;r++){const a=base+i*4+r,b=a+1,d=a+4,e=d+1;idx.push(a,d,b,b,d,e);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);
    const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,fog:false}));me.name='jupiter-aurora';me.frustumCulled=false;me.userData.noMerge=true;me.visible=false;add(me);return me;})();
  /* ── 손에 드는 것·선물·얼음 배·우산 ── */
  const cakeObj=new THREE.Mesh(sph(.12,10,8).applyMatrix4(M4([0,.06,0],[0,0,0],[1,.72,1])),sbMat('#fff4e6'));
  const cakeG=(()=>{const Lc=[];[[0,0,.3],[.34,.1,.26],[-.3,.16,.26],[.05,-.34,.25],[.02,.02,.24,.3]].forEach(([x,z,r,y])=>Lc.push([sph(r,10,8).applyMatrix4(M4([x,(y||0)+r*.62,z],[0,0,0],[1,.72,1])),y?'#fffaf0':'#fff1df']));const me=lump(Lc,false,1.4);me.name='jupiter-cake';me.position.set(EC[0],0,EC[1]);me.userData.noMerge=true;me.visible=false;add(me);return me;})(); /* 가운데에 내려놓은 달떡 더미 */
  const glassModel=TH=>{const g=new TH.Group(),a=new TH.Mesh(new TH.OctahedronGeometry(.3,0).scale(.74,1.15,.3),sbMat('#8fc4f2'));a.rotation.z=.3;g.add(a);const b=new TH.Mesh(new TH.SphereGeometry(.1,10,8),new TH.MeshBasicMaterial({color:'#fff1b0'}));b.position.set(.02,.04,.13);g.add(b);return g;};
  const glassHeld=glassModel(THREE);glassHeld.scale.setScalar(.42);glassHeld.position.y=.08;const glassG=new THREE.Group();glassG.add(glassHeld);
  const boatG=new THREE.Group();{const b=makeIceBoat();b.rotation.y=PI/2;boatG.add(b);}boatG.name='jupiter-boat';boatG.userData.noMerge=true;boatG.visible=false;add(boatG); /* 탈것은 진행 방향이 +z(game/ride) — 배의 긴 쪽을 z로 */
  const umbG=new THREE.Group();{const u=makeUmbrella();u.position.set(-UMB_HAND[0],-UMB_HAND[1],-UMB_HAND[2]);umbG.add(u);} /* 또생일 우산(활공 물건 — 원점 = 손잡이) */
  /* ── 친구들 ── */
  const bobo=makeBobo();bobo.root.position.set(BOBO[0],0,BOBO[1]);bobo.root.rotation.y=PI;add(bobo.root);
  /* ── 보름 할아버지의 큰 지도(작별 장면 — 머리 위로 펼치면 한가운데 빈칸에 붉은 폭풍이 그려짐, 2026-12-18): 캔버스 그림 한 장, 보일 때만 그리기 1 ── */
  const MAPW=512,MAPH=352,mapCv=document.createElement('canvas');mapCv.width=MAPW;mapCv.height=MAPH;const mapTex=new THREE.CanvasTexture(mapCv);mapTex.colorSpace=THREE.SRGBColorSpace;
  function mapDraw(k){const g=mapCv.getContext('2d'),w=MAPW,h=MAPH,cx=w/2,cy=h/2+4;g.clearRect(0,0,w,h);g.fillStyle='#f6e7c8';g.fillRect(0,0,w,h);g.strokeStyle='#b98a5a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
    g.strokeStyle='rgba(185,138,90,.35)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(24,40+i*46);g.lineTo(w-24,34+i*46+(i%2)*10);g.stroke();} /* 종이 결 */
    const PL=[[92,92,30,'#c9ccd6','#9a9eaa'],[420,84,26,'#e58a5c','#b9603a'],[96,262,30,'#e9d3ee','#b99cc4'],[416,266,24,'#ecc978','#b88f3c']]; /* 달·화성·금성·토성 */
    g.setLineDash([9,9]);g.strokeStyle='#a8603f';g.lineWidth=4;g.beginPath();g.moveTo(PL[0][0],PL[0][1]);g.quadraticCurveTo(250,40,PL[1][0],PL[1][1]);g.quadraticCurveTo(300,190,PL[2][0],PL[2][1]);g.quadraticCurveTo(260,320,PL[3][0],PL[3][1]);g.quadraticCurveTo(360,200,cx+52,cy+8);g.stroke();g.setLineDash([]);
    PL.forEach(([x,y,r,c,d],i)=>{if(i===3){g.strokeStyle='#d9b25a';g.lineWidth=6;g.beginPath();g.ellipse(x,y,r*1.75,r*.5,-.3,0,PI*2);g.stroke();}g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();g.strokeStyle=d;g.lineWidth=3;g.stroke();
      g.fillStyle='#f08fa0';g.beginPath();g.ellipse(x+r*.9,y+r*.95,6,9,.4,0,PI*2);g.fill();g.beginPath();g.ellipse(x+r*.9+13,y+r*.95-6,6,9,.4,0,PI*2);g.fill();}); /* 다녀온 발자국 */
    const R=74,e=k<=0?0:1-Math.pow(1-Math.min(1,k),3);
    if(e<1){g.globalAlpha=1-e;g.setLineDash([10,10]);g.strokeStyle='#b98a5a';g.lineWidth=4;g.beginPath();g.ellipse(cx,cy,R,R*.72,0,0,PI*2);g.stroke();g.setLineDash([]);g.fillStyle='#b98a5a';g.font='bold 64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',cx,cy+2);g.globalAlpha=1;}
    if(e>0){const r=R*(.25+.75*e);g.save();g.beginPath();g.ellipse(cx,cy,r,r*.72,0,0,PI*2);g.closePath();g.fillStyle='#f3b27c';g.fill();g.clip();
      ['#e98a5a','#e0683f','#d9502f'].forEach((c,i)=>{const q=r*(.78-i*.24);g.fillStyle=c;g.beginPath();g.ellipse(cx+i*3,cy,q,q*.7,0,0,PI*2);g.fill();});
      g.strokeStyle='rgba(255,236,214,.85)';g.lineWidth=4;g.lineCap='round';g.beginPath();for(let a=0;a<PI*5*e;a+=.2){const q=4+a*r*.052,x=cx+Math.cos(a+k*1.5)*q,y=cy+Math.sin(a+k*1.5)*q*.7;a?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();g.restore();
      g.strokeStyle='#a8452c';g.lineWidth=4;g.beginPath();g.ellipse(cx,cy,r,r*.72,0,0,PI*2);g.stroke();
      if(k>.75){const s=Math.min(1,(k-.75)*4);g.fillStyle='#ffd94a';[[cx+R+16,cy-R*.6,13],[cx-R-12,cy+R*.5,10],[cx+R*.5,cy-R*.95,8]].forEach(([x,y,q])=>{const z=q*s;g.beginPath();g.moveTo(x,y-z);g.quadraticCurveTo(x,y,x+z,y);g.quadraticCurveTo(x,y,x,y+z);g.quadraticCurveTo(x,y,x-z,y);g.quadraticCurveTo(x,y,x,y-z);g.fill();});}}
    mapTex.needsUpdate=true;}
  const bigMap=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.03),new THREE.MeshBasicMaterial({map:mapTex,side:THREE.DoubleSide,fog:false}));bigMap.name='jupiter-bigmap';bigMap.position.set(0,2.02,.2);bigMap.rotation.x=-.12;bigMap.visible=false;bigMap.frustumCulled=false;bigMap.userData.noMerge=true;bobo.root.add(bigMap);

  const BUNDEF=[['콩콩','#d8d8e0','#ff9eb3'],['몽실','#e2d3bd','#9bd46b'],['보슬','#cdc6dc','#7fb6e8']];
  const buns=BUNDEF.map(([name,fur,scarf],i)=>{const m=makeBunny(fur,scarf);m.root.position.set(BUNS[i][0],0,BUNS[i][1]);m.root.rotation.y=PI*.85+i*.3;add(m.root);
    G.dialog.npc({id:'jbun-'+i,name:'아기 토끼 '+name,root:m.root,bubbleY:1.02,talkR:1.4,bubbleR:3,onDone:()=>{if(!G.profile.seen('bunnies'))G.profile.found('bunnies',m.root);},variants:[{when:()=>!st.scene&&!st.gathered,lines:[T.bun[i]]},{when:()=>!!st.scene||!!st.gathered,lines:[]}]});return m;});
  const pipi=makePipi(),dung=makeDungdung();pipi.root.position.set(PIPI[0],0,PIPI[1]);dung.root.position.set(DUNG[0],0,DUNG[1]);pipi.root.rotation.y=dung.root.rotation.y=PI;add(pipi.root);add(dung.root);pipi.mode=dung.mode='idle';
  [bobo.root,pipi.root,dung.root,...buns.map(b=>b.root)].forEach(o=>markChar(o));
  G.dialog.npc({id:'jbobo',name:'보름 할아버지',root:bobo.root,bubbleY:1.62,talkR:2.2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jpipi',name:'삐삐',root:pipi.root,bubbleY:1.12,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jdung',name:'둥둥',root:dung.root,bubbleY:2.02,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  const gg=makeGeokkuri(),ddo=makeDdo(),tor=makeToring(),mun=makeMunge();[[gg,GEOK],[ddo,DDOP],[tor,TORP],[mun,slotOf('mun')]].forEach(([m,q])=>{m.root.position.set(q[0],0,q[1]);m.root.rotation.y=PI;m.root.visible=false;add(m.root);markChar(m.root);});
  G.dialog.npc({id:'jgg',name:'거꾸리',root:gg.root,bubbleY:gg.head+.72,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jddo',name:'또생일',root:ddo.root,bubbleY:1.0,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jmun',name:'뭉게 문지기',root:mun.root,bubbleY:2.3,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  const torHint=()=>!!F[K.clear]&&!st.scene&&!st.leaving; /* 끝낸 뒤 다시 와서 말 걸면 비밀 바람길 귀띔(본편에서는 햇빛을 담기 전에 말풍선으로 한 번 — 가까이 선 친구에게 E가 먼저 가서 '햇빛 담기'가 안 눌렸다) */
  G.dialog.npc({id:'jtor',name:'토링',root:tor.root,bubbleY:tor.head+.32,talkR:1.8,bubbleR:4.5,variants:[{when:()=>torHint(),lines:[T.t6]},{when:()=>!torHint(),lines:[]}]});
  /* 친구 표: m 모델 · h 머리 높이(대화 카메라) · on 지금 이 표가 움직임(아니면 1단계 코드가) · eye 폭풍의 눈 자리 · to 걸어갈 곳 · fade 걸어가며 사라짐 · mode 동작 · look 볼 곳(없으면 원더룹) */
  const FR={pipi:{m:pipi,name:'삐삐',h:1.12,r:.3,tk:(md,dt,t)=>pipi.tick(dt,t,md)},dung:{m:dung,name:'둥둥',h:2.02,r:.42,tk:(md,dt,t)=>dung.tick(dt,t,md)},
    bobo:{m:bobo,name:'보름 할아버지',h:1.5,r:.5,tk:(md,dt,t,P)=>bobo.tick(dt,t,md==='walk',md==='wave'?P:null,md==='map')},gg:{m:gg,name:'거꾸리',h:gg.head,r:.36,tk:(md,dt,t)=>gg.tick(dt,t,md)},
    ddo:{m:ddo,name:'또생일',h:ddo.head,r:.3,tk:(md,dt,t)=>ddo.tick(dt,t,md==='wave'?'talk':md)},tor:{m:tor,name:'토링',h:tor.head,r:.4,tk:(md,dt,t)=>tor.tick(dt,t,st.throwT>0?'point':md)},
    mun:{m:mun,name:'뭉게 문지기',h:mun.head,r:.75,still:true,tk:(md,dt,t)=>mun.tick(dt,t,st.munSt)}},FRL=Object.values(FR);
  const KNOWN=[['bobo',bobo],['bunnies',buns[1]],['pipi',pipi],['dungdung',dung],['geokkuri',gg],['ddo',ddo],['munge',mun],['toring',tor]]; /* 세계 설정 cards의 id */
  const blobs=blobMany(10);if(blobs){blobs.frustumCulled=false;add(blobs);}
  const WALLS=[];for(let z=60;z<84;z+=4){const hw=EXK*(EC[1]-z-2)*GAP+.15;WALLS.push({r:[hw,12.6,z,z+4.3]},{r:[-12.6,-hw,z,z+4.3]});} /* 골짜기 양옆 */
  WALLS.push({r:[9,12.6,84,86.4]},{r:[-12.6,-9,84,86.4]},{r:[9,12.6,105.4,108]},{r:[-12.6,-9,105.4,108]});
  /* ── 상태 ── */
  const pend=RIDE.pending||(/[?&]arrive\b/.test(location.search)&&!F[K.met]?{}:null);RIDE.pending=null; /* ?arrive: 시험용 — 주소로 바로 열어도 내려앉는 연출부터 */
  const st={t:0,done:!pend,scene:false,T:{},lastQ:null,fall:0,carry:null,bobo:F[K.met]?'gone':'wait',mart:F[K.b1]?'gone':'wait',on:-1,mus:null,band:-1,miss:[0,0,0],sideZ:-12,iceOn:!!F[K.b3],iceV:1.2,iceR:1.5,throwT:0,munSt:'sleep',sunK:0,knowI:0,sunT:0,gathered:false,umb:false},mark=k=>{if(st.T[k]==null)st.T[k]=+G.clock.t.toFixed(2);};let arr=null;
  if(st.bobo==='gone')bobo.root.visible=false;if(st.mart==='gone')pipi.root.visible=dung.root.visible=false;
  const U0=()=>G.view.camera&&G.mission.hero&&G.mission.hero();
  const say=(who,text,sec,o)=>G.dialog.say(who,text,sec,undefined,o),wait=s=>G.core.wait(s),pk=()=>{const c=G.view.camera;return c&&c.aspect<1.25?Math.min(2,1.25/c.aspect):1;},por=()=>G.view.camera.aspect<1;
  const quest=q=>{if(q!==st.lastQ){st.lastQ=q;G.ui.setQuest(q);}};
  const faceTo=(o,x,z)=>{o.rotation.y=Math.atan2(x-o.position.x,z-o.position.z);};
  const HAS={};['jupiter-bgm','jupiter-play','jupiter-ending'].forEach(async id=>{try{const r=await fetch('assets/audio/'+id+'.mp3?v='+(window.WL_V||''),{method:'HEAD'});HAS[id]=r.ok&&r.headers.get('content-type')!=='text/html';}catch(e){HAS[id]=false;}st.has=(st.has||0)+1;});
  const music=m=>{if(st.mus===m||(st.has||0)<3)return;st.mus=m;const id=m==='play'?'jupiter-play':m==='ending'?'jupiter-ending':'jupiter-bgm';if(HAS[id])G.sound.zoneMusic({id,fade:1.5,out:1.5});else G.sound.bed(id+'-code',{fade:1.2,out:1.5});};
  async function scene(fn){if(st.scene)return;const W=U0();if(!W)return;st.scene=true;const U=W.userData;if(U.stopWalk)U.stopWalk();U.sceneLock=true;G.goal.set(null);quest('');
    try{await fn(W,U);}catch(e){console.error(e);}finally{G.view.hold(null);st.fov=0;U.sceneLock=false;st.scene=false;st.lastQ=null;}}
  const had=k=>!!(G.state.had?G.state.had(k):F[k]),setGlide=on=>{const z=window.wlZone&&window.wlZone.cur;if(z&&z.name==='붉은 폭풍')z.glide=!!on;};
  const turn=(o,x,z,k)=>{const a=Math.atan2(x-o.position.x,z-o.position.z);o.rotation.y+=Math.atan2(Math.sin(a-o.rotation.y),Math.cos(a-o.rotation.y))*Math.min(1,k);};
  const arrive=(...fs)=>G.core.until(()=>fs.every(f=>!f.to));
  /* 폭풍의 눈에 모으기: 원 위 자리에 세움 */
  function placeEye(k){const f=FR[k],q=slotOf(k),r=f.m.root;f.on=true;f.eye=true;f.to=null;f.fade=false;f.after=null;f.mode='idle';f.look=null;r.position.set(q[0],0,q[1]);r.scale.setScalar(1);faceTo(r,EC[0],EC[1]);}
  function gather(skip){['pipi','dung','bobo','gg','ddo','tor','mun'].forEach(k=>{if(k!==skip)placeEye(k);});st.mart='eye';st.bobo='eye';st.gathered=true;
    const c=slotOf('bun');[[-.6,.15],[.55,.3],[0,-.5]].forEach((o,i)=>{BUNS[i]=[c[0]+o[0],c[1]+o[1]];buns[i].root.position.set(BUNS[i][0],0,BUNS[i][1]);});}
  function tickFolk(dt,t,P){for(const f of FRL){if(!f.on)continue;const r=f.m.root,vis=f.eye?P.z>58:true;r.visible=vis;if(!vis)continue;let md=f.mode||'idle';
      if(f.to){const q=r.position,dx=f.to[0]-q.x,dz=f.to[1]-q.z,l=Math.hypot(dx,dz);
        if(l<.08){f.to=null;if(f.fade){f.fade=false;f.on=false;r.visible=false;r.scale.setScalar(1);const a=f.after;f.after=null;if(a)a();continue;}}
        else{const sp=Math.min(l,(f.sp||3.2)*dt);q.x+=dx/l*sp;q.z+=dz/l*sp;r.rotation.y=Math.atan2(dx,dz);md='walk';if(f.fade)r.scale.setScalar(clamp(l/3.5,.05,1));}}
      else if(f.look)turn(r,f.look[0],f.look[1],dt*6);
      else if(!f.still&&!st.scene){const lk=(f.eye&&Math.hypot(P.x-EC[0],P.z-EC[1])>ER?EC:[P.x,P.z]);turn(r,lk[0],lk[1],dt*5);}
      f.tk(md,dt,t,P);}}
  /* 안쪽 원으로 모이기(달떡) · 기념사진 자리로 모이기 — now면 걸어가지 않고 바로 */
  const RINGK=['pipi','dung','bobo','gg','ddo','tor','mun'];
  function moveTo(f,q,now,look){f.on=true;f.eye=true;f.fade=false;f.sp=4.4;f.look=look;if(now){f.to=null;f.m.root.position.set(q[0],0,q[1]);faceTo(f.m.root,look[0],look[1]);}else f.to=q;}
  function ringIn(now){RINGK.forEach(k=>moveTo(FR[k],slotAt(RSLOT[k],RIN),now,EC));const c=slotAt(RSLOT.bun,RIN+.2);st.bunTo=[[-.5,.1],[.45,.25],[0,-.45]].map(o=>[c[0]+o[0],c[1]+o[1]]);st.bunFace=EC;if(now)st.bunTo.forEach((q,i)=>{BUNS[i]=q.slice();});}
  function cluster(now){const lk=[PH0[0]+SX*30,PH0[1]];RINGK.forEach(k=>moveTo(FR[k],photoAt(PSLOT[k]),now,lk));st.bunTo=PBUN.map(photoAt);st.bunFace=lk;if(now)st.bunTo.forEach((q,i)=>{BUNS[i]=q.slice();});st.clustered=true;}
  /* 넓은 구도(세로 화면은 시야각을 넓혀서 — update가 st.fov 쪽으로 부드럽게) */
  const wide=on=>{st.fov=on&&por()?PFOV:0;};
  const ringCam=()=>{const pt=por();return ()=>({at:[EC[0],pt?1.4:1.2,EC[1]+.4],from:[EC[0]+(pt?0:2.2),pt?10.5:5.6,EC[1]-(pt?16.5:11)]});}; /* 남쪽 위에서 원 전체 */
  const upCam=()=>{const pt=por();return ()=>({at:[EC[0],pt?3.9:3.1,EC[1]],from:[EC[0]+(pt?0:1.4),pt?1.7:1.6,EC[1]-(pt?16.5:13)]});}; /* 낮은 데서 올려다봄 — 빛 기둥과 뚫린 하늘 */
  const photoD=()=>{const pt=por(),hh=Math.atan(Math.tan((pt?PFOV:30)*PI/360)*Math.min(G.view.camera.aspect,1.5));return Math.max(8.5,3.15/Math.tan(hh));};
  const photoCam=()=>{const pt=por(),D=photoD();return ()=>({at:[PH0[0],pt?2.3:1.9,PH0[1]],from:[PH0[0]+SX*D,pt?1.5:1.35,PH0[1]]});};
  const pair=(m,h,o)=>{const fn=G.view.pairCam(m.root,h,o||{face:'both'});if(fn)G.view.hold(fn);return fn;};
  async function walkHero(W,x,z,max=6){const U=W.userData;U.sceneLock=false;U.walkTo(x,z);const t0=G.clock.t;await G.core.until(()=>!U.isWalking()||G.clock.t-t0>max);if(U.stopWalk)U.stopWalk();U.sceneLock=true;}
  /* 미션 성공: 카메라 쪽을 보고 웃으며 폴짝(토성과 같은 방식) */
  const frontCam=(W,D0=6.2)=>{const P=W.position,c=G.view.camera.position;let nx=c.x-P.x,nz=c.z-P.z;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const k=pk(),pt=k>1.3,D=(pt?D0+.4:D0)*k;W.rotation.y=Math.atan2(nx,nz);return ()=>({at:[P.x,P.y+(pt?.6:1.0),P.z],from:[P.x+nx*D,P.y+1.5+.25*(k-1),P.z+nz*D]});};
  /* ── ① 도착 띠: 보름 할아버지 ── */
  async function intro(){await scene(async(W,U)=>{mark('intro');const P=W.position;
    await walkHero(W,BOBO[0]-1.9,BOBO[1]-1.3); /* 할아버지 옆 조금 뒤 — 폭풍을 볼 때 둘이 나란히(앞뒤로 서면 탈이 할아버지를 가림) */faceTo(W,BOBO[0],BOBO[1]);faceTo(bobo.root,P.x,P.z);
    pair(bobo,1.5);await say('보름 할아버지',T.b1,2.8,{cam:'both'});
    /* 풍경 보기 줄: 둘이 폭풍 쪽을 봄 — 둘의 뒤에서 멀리 붉은 폭풍 */
    {const mx=(P.x+BOBO[0])/2,mz=(P.z+BOBO[1])/2;faceTo(W,STORM[0],STORM[1]);faceTo(bobo.root,STORM[0],STORM[1]);G.view.hold(()=>({at:[mx,por()?3.4:2.3,mz+30],from:[mx,por()?3.7:2.7,mz-(por()?17:11)]}));
      await wait(.6);await say('보름 할아버지',T.b2,5,{look:{at:STORM,name:'붉은 폭풍'},pin:'top'});}
    if(!F[K.storm]){G.state.setFlag(K.storm,true);G.sound.sfx('card-secret');mark('card1');await G.ui.secret({kicker:'새 발견',title:T.card1T,text:T.card1,vo:T.card1,lines:6,at:'bottom'});}
    faceTo(W,BOBO[0],BOBO[1]);faceTo(bobo.root,P.x,P.z);pair(bobo,1.5);await say('보름 할아버지',T.b4,3.8,{cam:'both'});
    G.state.setFlag(K.met,true);st.bobo='go';st.boboT=0;mark('met');});}
  /* 보름 할아버지가 둥실둥실 앞서감(큰 뛰기 넷 → 멀어지며 사라짐) */
  const BHOP=[[BOBO[0],BOBO[1]],[2.6,-1.4],[3.2,4],[3.4,9.6],[4.2,17],[5,25]];
  function tickBobo(dt,t,P){if(st.bobo==='eye')return;let hop=false;if(st.bobo==='go'){st.boboT+=dt;const D=1.25,n=BHOP.length-1,q=Math.min(n-.0001,st.boboT/D),i=Math.floor(q),u=q-i,a=BHOP[i],b=BHOP[i+1],e=u*u*(3-2*u),x=lerp(a[0],b[0],e),z=lerp(a[1],b[1],e);
      bobo.root.position.set(x,Math.max(0,groundY(x,z))+Math.sin(u*PI)*2.3,z);bobo.root.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);hop=true;if(u<.06&&i!==st.boboI){st.boboI=i;G.sound.sfx('jump',{gain:.5,pitch:.8});}
      const fade=ss(n-1,n,q);bobo.root.scale.setScalar(1-fade*.7);if(st.boboT>=D*n){st.bobo='gone';bobo.root.visible=false;}}
    if(bobo.root.visible){const wv=arr&&!st.done&&st.bobo==='wait';if(wv)bobo.root.rotation.y=Math.atan2(P.x-BOBO[0],P.z-BOBO[1]);bobo.tick(dt,t,hop,wv?P:null);}}
  /* ── ② 첫째 띠: 건너편에서 부름 → 놀이 ── */
  /* 놀이하며 듣는 줄은 머리 위 말풍선으로(대화창이 떠 있으면 점프 누르기가 '대사 넘기기'로 먹혀 띠에 빠졌다) — 목소리 파일이 있으면 작은 목소리로 차례로 */
  const BY={'삐삐':()=>[pipi.root,1.5],'둥둥':()=>[dung.root,2.45],'거꾸리':()=>[gg.root,gg.head+.75],'또생일':()=>[ddo.root,1.3],'토링':()=>[tor.root,tor.head+.55]};
  const bub=(who,text,sec=3.2,after=0)=>G.core.wait(after).then(()=>{const [root,y]=BY[who]();G.float.bubble({root,y,text,who,sec});});
  async function bandIntro0(){await scene(async(W,U)=>{mark('band1');const P=W.position,pt=por();
    /* 건너편 둘과 원더룹이 한 화면에: 가로 화면은 띠 옆(동쪽)에서, 세로 화면은 폭이 좁아 남동쪽 위에서 깊이로 — 모두 카메라 쪽 한 점을 봄 */
    const LK=pt?[P.x+3.2,P.z-3.5]:[7.5,4],cam=pt?()=>({at:[P.x*.6,.6,P.z+7.5],from:[P.x+1.4,8.2,P.z-12.5]}):()=>({at:[0,1,2.6],from:[20,5.6,1.6]});
    G.view.hold(cam);pipi.mode='call';await wait(.4);await say('삐삐',T.p1,2.2,{look:{at:LK,name:'띠 건너편'}});pipi.mode='idle';st.band=0;mark('play');});
    /* 나머지 두 줄은 놀이를 하며 듣는다(조작을 먼저 돌려줌) */
    bub('삐삐',T.p2,3.2);bub('둥둥',T.d1,3.2,3.4);}
  /* 구름이 실어 되돌리기(금성 carryBack과 같은 방식 — 화면 그대로) */
  function carry(W,to,sec=1.2,grab=false){const U=W.userData,P=W.position;if(U.stopWalk)U.stopWalk();U.sceneLock=true;U.riding={y:P.y,carry:false};U.action='서기';U.at=0;G.sound.sfx('cloud-poof',{gain:.9});
    return new Promise(res=>{st.carry={t:0,sec,a:[P.x,P.y,P.z],to,res,W,grab};});}
  function tickCarry(dt){const c=st.carry;if(!c)return;c.t+=dt;const u=Math.min(1,c.t/c.sec),e=u*u*(3-2*u),W=c.W,U=W.userData,x=lerp(c.a[0],c.to[0],e),z=lerp(c.a[2],c.to[1],e),y=lerp(c.a[1],0,e)+Math.sin(u*PI)*(c.grab?1.1:.7);
    W.position.set(x,y,z);if(U.riding)U.riding.y=y;if(u>=1){st.carry=null;W.position.y=0;U.riding=null;G.sound.sfx('land',{gain:.4});if(!st.scene)U.sceneLock=false;c.res();}}
  async function bandDone0(){await scene(async(W,U)=>{mark('b1');st.band=-1;st.goalB=null;U.lookOff=null;G.state.setFlag(K.b1,true);const P=W.position;
    st.mart='come';st.martTo=[[P.x-1.3,P.z+2.1],[P.x+2.4,P.z+2.5]];await cheer(W,U);await G.core.until(()=>st.mart==='near'); /* 폴짝하는 동안 둘이 원더룹 앞으로 */
    faceTo(W,pipi.root.position.x,pipi.root.position.z);pair(pipi,1.12,{face:'both',near:[P.x-9,P.z+1]});pipi.mode='talk';await say('삐삐',T.p4,3,{cam:'both'});pipi.mode='wave';dung.mode='wave';await wait(.5);
    st.mart='leave';st.martT=.6;FR.gg.on=FR.ddo.on=true;mark('done1');});}
  function tickMart(dt,t,P){if(st.mart==='eye')return;const vis=st.mart!=='gone'&&!!F[K.met];pipi.root.visible=dung.root.visible=vis;if(!vis)return;let pm=pipi.mode,dm=dung.mode;
    const step=(m,to,v)=>{const q=m.root.position,dx=to[0]-q.x,dz=to[1]-q.z,l=Math.hypot(dx,dz);if(l<.08)return true;const s=Math.min(l,v*dt);q.x+=dx/l*s;q.z+=dz/l*s;m.root.rotation.y=Math.atan2(dx,dz);return false;};
    if(st.mart==='come'){const a=step(pipi,st.martTo[0],3.2),b=step(dung,st.martTo[1],3.2);pm=a?'idle':'walk';dm=b?'idle':'walk';if(a&&b){st.mart='near';faceTo(pipi.root,P.x,P.z);faceTo(dung.root,P.x,P.z);}}
    else if(st.mart==='leave'){st.martT+=dt;if(st.martT>1){step(pipi,[PIPI[0]+2,24],3);step(dung,[DUNG[0]+2,24],3);pm=dm='walk';const k=1-ss(2.6,4.2,st.martT);pipi.root.scale.setScalar(Math.max(.01,k));dung.root.scale.setScalar(Math.max(.01,k));if(st.martT>4.3){st.mart='gone';pipi.root.visible=dung.root.visible=false;}}}
    else if(st.mart==='wait'&&!st.scene){faceTo(pipi.root,P.x,P.z);faceTo(dung.root,P.x,P.z);
      if(st.band===0){pm=P.z>-3?'hop':'wave';dm=st.on>=0||(P.z>3&&P.z<8.4)?'give':'idle';}else if(F[K.met]&&P.z>-9)pm='wave';}
    pipi.tick(dt,t,pm);dung.tick(dt,t,dm);}
  function tickBuns(dt,t,P){const vis=st.gathered?P.z>58:P.z<12;buns.forEach((b,i)=>{b.root.visible=vis;if(!vis)return;const bt=st.bunTo&&st.bunTo[i];
      if(bt){const dx=bt[0]-BUNS[i][0],dz=bt[1]-BUNS[i][1],l=Math.hypot(dx,dz);if(l>.02){const s=Math.min(l,4.4*dt);BUNS[i][0]+=dx/l*s;BUNS[i][1]+=dz/l*s;}b.root.position.x=BUNS[i][0];b.root.position.z=BUNS[i][1];}
      const hp=Math.abs(Math.sin(t*2.4+i*1.9)),near=Math.hypot(P.x-BUNS[i][0],P.z-BUNS[i][1])<3.2&&!st.scene,fc=st.bunFace||(near?[P.x,P.z]:null);
      b.root.position.y=near&&!st.bunJoy?0:hp*hp*.34;b.squash(near?0:(hp>.9?(hp-.9)/.1*.5:0),t);if(fc){const a=Math.atan2(fc[0]-BUNS[i][0],fc[1]-BUNS[i][1]);b.root.rotation.y+=Math.atan2(Math.sin(a-b.root.rotation.y),Math.cos(a-b.root.rotation.y))*Math.min(1,dt*5);}});}
  /* ── 매 프레임 ── */
  function update(dt,t){const W=U0();if(!W)return;const U=W.userData,P=W.position,V=U.vert,air=!!(V&&V.air);st.t+=dt;mark('start');if(!st.cam0){const C=G.controls.input.cam;if(C&&C.on&&C.ready!==false){st.cam0=true;C.yaw=PI;C.pitch=por()?.36:.3;}} /* 처음엔 원더룹 뒤(남쪽)에서 — 가는 쪽(북)과 멀리 붉은 폭풍이 보이게 */
    flowTex.offset.x-=BANDS[0].v/18*dt;stormTex.offset.x+=dt*.024; /* 폭풍 벽의 구름 결이 천천히 돎 */
    {const cam=G.view.camera,ft=st.fov||30;if(cam&&!st.mini&&Math.abs(cam.fov-ft)>.02){cam.fov+=(ft-cam.fov)*Math.min(1,dt*4);if(Math.abs(cam.fov-ft)<.08)cam.fov=ft;cam.updateProjectionMatrix();}}
    tickFloats(dt,t);tickIce(dt,t);if(st.throwT>0)st.throwT-=dt;
    if(pend&&!arr&&!st.done){W.rotation.y=por()?PI*.78:PI/2; /* 도착: 가로 화면은 동쪽을 보며 내려오고 카메라는 남동쪽에서, 세로 화면은 남쪽에서 깊이로 — 기다리는 보름 할아버지(손 흔듦) 얼굴과 원더룹 얼굴이 함께 */
      arr=arrival({G,root,WL:W,groundY:()=>0,mob:MOB,quick:true,plain:true,downCam:por()?[.42,.36,7.8]:[.62,.3,9],standCam:por()?[.42,.34,8]:[.62,.28,9.5],long:pend.pick?1.3:0,dustCols:[[.99,.93,.82],[.97,.84,.68],[1,.97,.9]],landSfx:'cloud-poof',onDone(){st.done=true;mark('free');}});mark('arrive');}
    if(arr)arr.tick(dt,t);
    tickCarry(dt);tickBobo(dt,t,P);tickMart(dt,t,P);tickBuns(dt,t,P);tickFolk(dt,t,P);tickFx(dt,t,W,P);
    if(blobs){const S=[...FRL.map(f=>[f.m.root,f.r]),...buns.map(b=>[b.root,.3])];S.forEach(([o,r],i)=>{const q=o.position;blobs.set(i,q.x,groundY(q.x,q.z)+.03,q.z,o.visible&&groundY(q.x,q.z)>-.3?r*o.scale.x:0);});}
    const front=G.front.frontShown&&G.front.frontShown();
    /* 목성은 새 친구 없이 다시 만나는 곳 — 여덟 친구는 이미 만난 것으로(카드 없이 기록만). 목성에 바로 들어온 저장에도 '만난 친구 8/8' */
    if(!front&&st.knowI<KNOWN.length){const [id,m]=KNOWN[st.knowI++];if(!G.profile.seen(id)){const v=m.root.visible;m.root.visible=true;try{G.profile.found(id,m.root);}catch(e){}m.root.visible=v;}}
    if(!st.done||front)return;
    music(st.leaving?'ending':st.band>=0?'play':'bgm');
    if(st.getVo&&document.getElementById('wlReveal')){st.getVo=false;G.sound.voice({text:T.get,who:'나레이터'});} /* 큰 획득 창이 뜨는 순간 나레이션 */
    if(st.wind){tickWind(dt,t,W);return;}if(st.leaving)return;
    if(!st.landSaid&&!F[K.met]){st.landSaid=true;st.landT=st.t;G.ui.toast(T.land,4.2,T.land);mark('landSay');}
    tickSteps(dt,t,W,U,P,V,air);
    /* 흐름 */
    const cur=!F[K.b1]?0:!F[K.b2]?1:!F[K.b3]?2:-1;
    if(!F[K.met]){st.quiet=G.sound.voiceBusy()?0:(st.quiet||0)+dt; /* 도착 나레이션이 끝나고 0.6초 뒤(목소리가 없으면 글자 읽을 시간 3.4초 뒤) */
      if(!st.scene&&!st.introGo&&st.t-st.landT>(st.heard?1.2:3.4)&&st.quiet>.6){st.introGo=true;intro();}if(G.sound.voiceBusy())st.heard=true;}
    else if(cur>=0){const b=BANDS[cur];
      if(st.band<0&&!st.scene&&st.bobo!=='go'&&st.introB!==cur){quest(QB0[cur]);G.goal.set({at:[0,b.z0-2.2],y:0,label:GB0[cur],h:2,beam:false});if(P.z>b.z0-5.2&&P.z<b.z0&&!air&&!st.carry){st.introB=cur;[bandIntro0,bandIntro1,bandIntro2][cur]();}}
      if(st.band>=0&&!st.scene)tickBand(dt,t,W,U,P,V,air);}
    else if(!st.scene){
      if(!st.gathered)gather();
      if(!st.eyeSaid&&P.z>80&&!F[K.cake]){st.eyeSaid=true;G.ui.toast(T.eye,4,T.eye);mark('eyeSay');}
      if(!F[K.cake]){if(st.cakeOn){quest('가운데에 달떡을 내려놓아요');G.goal.set({at:[EC[0],EC[1]-1.7],y:0,label:'달떡 자리',h:1.8,beam:false});}
        else{quest('폭풍 한가운데로 가요');G.goal.set({at:[0,85],y:0,label:'폭풍의 눈',h:2.4,beam:false});if(!st.eyeGo&&P.z>85.2&&!air){st.eyeGo=true;eyeIntro();}}}
      else if(!F[K.sun]){if(!st.sunGo){st.sunGo=true;sunScene();}else if(st.sunOn){quest('햇빛을 유리 조각에 담아요');G.goal.set({at:[EC[0],EC[1]-1.9],y:0,label:'햇빛 한 줌',h:2.6,beam:false});}}
      else if(!F[K.photo]){if(!st.photoGo){st.photoGo=true;photoScene();}}
      else if(!F[K.clear]){if(!st.endGo){st.endGo=true;endScene();}}
      else{quest('');G.goal.set(st.boatOn?{at:[BOATP[0]-SX*1.9,BOATP[1]],y:0,label:'얼음 배',h:2,beam:false,path:false}:null);}
      /* 비밀 바람길 */
      st.windCool=Math.max(0,(st.windCool||0)-dt);if(st.gathered&&!st.scene&&!air&&!st.windCool&&Math.hypot(P.x-WINDP[0],P.z-WINDP[1])<1.25)windRide(W);}
    if(st.band<0&&U.lookOff)U.lookOff=null;}
  const QB0=['첫째 띠를 건너요','둘째 띠를 건너요','셋째 띠를 건너요'],GB0=['첫째 띠','둘째 띠','셋째 띠'],QB=['구름 조각을 타고 건너요','거꾸로 흐르는 구름을 타요','얼음 조각을 타고 건너요'],GB=['삐삐·둥둥','거꾸리·또생일','토링'];
  /* 디딤돌(구름 조각·얼음) 위에 서면 같이 실려 감 · 띠에 빠지면 구름이 떠난 둑으로 — 놀이 중이 아니어도 늘 */
  const backZ=b=>st.sideZ<(b.z0+b.z1)/2?b.z0-1.3:b.z1+1.1;
  function tickSteps(dt,t,W,U,P,V,air){const hy=V?V.y:P.y;if(U.riding&&!st.carry)return;
    if(st.umb&&V&&V.air&&V.vy<0&&V.y<.75&&P.z>BANDS[1].z0-.3&&P.z<BANDS[1].z1+.3){V.y=.75;V.vy=0;} /* 또생일 우산: 띠 위에서는 더 가라앉지 않고 건너편까지 둥실(어디서 뛰어도 닿게) */
    if(!air&&!st.carry&&hy>-.1&&!inBand(P.z))st.sideZ=P.z;
    let on=-1;if(!air&&!st.carry)ALLF.forEach((f,i)=>{if(f.act&&Math.hypot(P.x-f.x,P.z-f.z)<f.r*.95&&Math.abs(hy-.06)<.25)on=i;});
    if(on>=0){const f=ALLF[on];P.x+=f.b.dir*(f.b.ice?st.iceV:f.b.v)*dt;if(on!==st.on){G.sound.sfx(f.b.ice?'event-ding':'cloud-poof',{gain:.45,pitch:1.3});mark('onFloat');mark('on'+f.bi+(f.ln||0));}}st.on=on;
    if(st.carry||st.scene)return;const b=inBand(P.z);
    if(on>=0&&XR-Math.abs(ALLF[on].x)<2.4){const bb=ALLF[on].b;st.on=-1;carry(W,[clamp(P.x-bb.dir*7,-6,6),backZ(bb)]);} /* 디딤돌이 띠 끝에 닿음 → 떠난 둑으로 */
    else if(b&&!air&&hy<-.45){const bi=BANDS.indexOf(b),act=st.band===bi;if(act){st.miss[bi]++;st.fall++;mark('fall');}
      if(bi===0&&act&&P.z>b.z1-2.8){dung.mode='give';carry(W,[clamp(P.x,-8,8),b.z1+1.1],1.1,true).then(()=>{dung.mode='idle';});} /* 둥둥이 긴 팔로 잡아 줌 */
      else carry(W,[clamp(P.x-b.dir*1.5,-8,8),backZ(b)]).then(()=>{if(act)missed(bi);});}}
  function missed(bi){if(st.scene||st.band!==bi)return;const m=st.miss[bi];
    if(bi===0){if(m===1)bub('삐삐',T.p3,3);}
    else if(bi===1){if(m>=2&&!st.umb){st.umb=true;const W=U0();bub('또생일',T.dd2,3.4);setGlide(true);if(W&&W.userData.setGlideProp)W.userData.setGlideProp(umbG);G.sound.sfx('event-sparkle',{gain:.6});mark('umb');}}
    else{st.iceR=Math.min(2.25,1.5+.25*m);st.iceV=Math.max(.75,1.2-.15*m);if(m===1)bub('토링',T.t3,3);}}
  function tickBand(dt,t,W,U,P,V,air){const bi=st.band,b=BANDS[bi],hy=V?V.y:P.y;quest(QB[bi]);if(st.goalB!==bi){st.goalB=bi;G.goal.set({at:[0,b.z1+1.4],y:0,label:GB[bi],h:2.2,beam:false,path:false});}
    if(!st.carry&&!air&&P.z>b.z1+.08&&hy>-.1){[bandDone0,bandDone1,bandDone2][bi]();return;} /* 건넘 */
    /* 카메라: 남쪽 뒤 위에서 띠 전체와 양쪽 둑(만지면 플레이어 것) */
    const C=G.controls.input.cam;if(C&&C.on){if(st.bcU==null||st.bcB!==bi){st.bcU=C.user;st.bcB=bi;}if(C.user===st.bcU&&!G.view.req&&!G.view.aim){const k=Math.min(1,dt*2),i=por()?0:1,w=b.z1-b.z0;let dy=PI-C.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));C.yaw+=dy*k;C.pitch+=(BCAM.pitch[i]-C.pitch)*k;C.dist+=(BCAM.dist[i]+(w-8)*.7-C.dist)*k;
        const zk=clamp((b.z1-P.z)/(w+4),0,1);U.lookOff=[-b.dir*BCAM.off[1],(BCAM.off[0]+(w-8)*.3)*zk];}else U.lookOff=null;}}
  /* 띠 건너편을 보는 구도(가로 화면은 띠 옆 동쪽에서, 세로 화면은 남쪽 위에서 깊이로 — 모두 카메라 쪽 한 점 LK를 봄) */
  const bandView=(P,b)=>{const pt=por(),w=b.z1-b.z0,LK=pt?[P.x+3.2,P.z-3.5]:[7.5,b.z0+w/2];G.view.hold(pt?()=>({at:[P.x*.6,.6,P.z+7.5+(w-8)*.5],from:[P.x+1.4,8.2+(w-8)*.5,P.z-12.5]}):()=>({at:[0,1,b.z0+w*.33],from:[20+(w-8)*.6,5.6+(w-8)*.25,b.z0+1.6]}));return {look:{at:LK,name:'띠 건너편'}};};
  const cheer=async(W,U,n=1)=>{const fc=frontCam(W);G.view.hold(fc);await wait(.35);G.sound.sfx('mission-clear');for(let i=0;i<n;i++){G.react.react('hop',{sound:null,face:'기쁨'});await wait(1.2);}if(U.setExpr)U.setExpr('기본');};
  /* ── ③ 둘째 띠: 거꾸리·또생일 ── */
  async function bandIntro1(){await scene(async(W,U)=>{mark('band2');const L=bandView(W.position,BANDS[1]);FR.gg.mode='point';await wait(.4);await say('거꾸리',T.g1,3,L);FR.gg.mode='idle';st.band=1;mark('play2');});
    FR.ddo.mode='talk';bub('또생일',T.dd1,3.2);G.core.wait(3.2).then(()=>{FR.ddo.mode='idle';});}
  async function bandDone1(){await scene(async(W,U)=>{mark('b2');st.band=-1;st.goalB=null;U.lookOff=null;G.state.setFlag(K.b2,true);const P=W.position;
    if(st.umb){st.umb=false;setGlide(false);if(U.setGlideProp)U.setGlideProp(null);}
    FR.gg.to=[P.x-1.4,P.z+2.1];FR.ddo.to=[P.x+1.7,P.z+2.3];await cheer(W,U);await arrive(FR.gg,FR.ddo);
    faceTo(W,gg.root.position.x,gg.root.position.z);pair(gg,gg.head,{face:'both',near:[P.x-9,P.z+1]});FR.gg.mode='talk';await say('거꾸리',T.g2,3.2,{cam:'both'});FR.gg.mode='idle';
    if(!F[K.bands]){G.state.setFlag(K.bands,true);G.sound.sfx('card-secret');mark('card2');await G.ui.secret({kicker:'새 발견',title:T.card2T,text:T.card2,vo:T.card2,lines:6,at:'bottom'});}
    FR.gg.to=[GEOK[0]+1,41.5];FR.ddo.to=[DDOP[0]+1,41.5];FR.gg.fade=FR.ddo.fade=true;FR.tor.on=true;mark('done2');});}
  /* ── ④ 셋째 띠: 토링이 얼음을 띄움 ── */
  async function bandIntro2(){await scene(async(W,U)=>{mark('band3');const L=bandView(W.position,BANDS[2]);FR.tor.mode='talk';await wait(.4);await say('토링',T.t1,3.2,L);
    st.iceOn=true;IX[0]=XR+.01;IX[1]=0;LIVE[0]=LIVE[1]=false;st.band=2;mark('play3');});
    FR.tor.mode='point';bub('토링',T.t2,3.2);G.core.wait(3.2).then(()=>{FR.tor.mode='idle';});}
  async function bandDone2(){await scene(async(W,U)=>{mark('b3');st.band=-1;st.goalB=null;U.lookOff=null;G.state.setFlag(K.b3,true);const P=W.position;
    FR.tor.to=[P.x+1.9,P.z+1.9];await cheer(W,U);await arrive(FR.tor);faceTo(W,tor.root.position.x,tor.root.position.z);pair(tor,tor.head,{face:'both',near:[P.x+9,P.z-2]});FR.tor.mode='talk';await say('토링',T.t4,3.6,{cam:'both'});FR.tor.mode='idle';
    gather('tor');FR.tor.to=[0,70];FR.tor.fade=true;FR.tor.sp=3.6;FR.tor.after=()=>placeEye('tor');mark('done3');});}
  /* ── ⑤ 폭풍의 눈: 뭉게 문지기 → 달떡 나누기 ── */
  async function eyeIntro(){await scene(async(W,U)=>{mark('eye');const ms=spotOf('mun');await walkHero(W,ms[0],ms[1],4);faceTo(W,mun.root.position.x,mun.root.position.z);st.munSt='ask';pair(mun,mun.head,{face:'both',near:EC});await wait(.5);st.munSt='wake';await say('뭉게 문지기',T.m1,3,{cam:'both'});st.munSt='sleep';
    if(!had(K.dal))G.float.bubble({root:bobo.root,y:1.95,text:T.noCake,sec:3.4});st.cakeOn=true;if(U.setHeld)U.setHeld(cakeObj);mark('cakeOn');});}
  /* 달떡을 가운데에 내려놓으면(상호작용 한 번) 모두 안쪽 원으로 모여 다 같이 한입 — 목소리는 보름 할아버지·삐삐·뭉게 한 줄씩, 나머지는 몸짓만 */
  G.interact.add({root:cakeG,at:[EC[0],EC[1]-1.7],face:EC,label:'달떡 내려놓기',action:'뿌리기',dur:.9,near:3.4,once:false,when:()=>!!st.cakeOn&&!F[K.cake]&&!st.scene,onDone:()=>eatScene()});
  const munch=on=>{['pipi','dung','gg','ddo','tor'].forEach(k=>{FR[k].mode=on?'talk':'idle';});st.bunJoy=on?1:0;st.eatOn=on;};
  async function eatScene(){if(F[K.cake]||st.scene)return;await scene(async(W,U)=>{mark('cake');const P=W.position,LC={look:{at:EC,name:'달떡'},pin:por()?'bottom':'top'};st.cakeOn=false;if(U.setHeld)U.setHeld(null);cakeG.visible=true;cakeG.scale.setScalar(1);G.sound.sfx('event-pop');
      ringIn(false);wide(true);G.view.hold(ringCam());U.sceneLock=false;U.walkTo(EC[0],EC[1]-HR);
      await say('보름 할아버지',T.b6,4.2,LC);if(U.stopWalk)U.stopWalk();U.sceneLock=true;faceTo(W,EC[0],EC[1]);
      /* 다 같이 한입 */
      munch(true);st.eatT=0;mark('eat');if(U.setExpr)U.setExpr('기쁨');G.sound.sfx('event-pop',{pitch:1.3});await say('삐삐',T.cakeP,3,LC);
      st.munSt='wake';G.sound.sfx('event-pop',{pitch:.8});await say('뭉게 문지기',T.cakeM,2.4,LC);st.munSt='sleep';munch(false);cakeG.visible=false;if(U.setExpr)U.setExpr('기본');
      st.sunGo=true;G.state.setFlag(K.cake,true);mark('cakeDone');await sunPart(W,U);});}
  /* ── ⑥ 햇빛 한 줌: 햇빛이 내려옴(올려다보는 구도 — 빛 기둥과 뚫린 하늘) → 43분 → 발견 카드 3 → '햇빛 담기' ── */
  async function sunPart(W,U){mark('sun');const P=W.position,LS={look:{at:EC,name:'햇빛'},pin:por()?'bottom':'top'};if(Math.hypot(P.x-EC[0],P.z-(EC[1]-HR))>.7)await walkHero(W,EC[0],EC[1]-HR,6);faceTo(W,EC[0],EC[1]);
    st.sunT=1;G.sound.sfx('event-sparkle');wide(true);G.view.hold(upCam());FR.pipi.mode='call';await wait(1.2);await say('삐삐',T.p5,3.6,LS);FR.pipi.mode='idle';
    if(!had(K.glass))G.float.bubble({root:pipi.root,y:1.5,text:T.noGlass,sec:3});
    await say('보름 할아버지',T.b8,4.4,LS);
    if(!F[K.sunCard]){G.state.setFlag(K.sunCard,true);G.sound.sfx('card-secret');mark('card3');await G.ui.secret({kicker:'새 발견',title:T.card3T,text:T.card3,vo:T.card3,lines:6,at:'bottom'});}
    st.sunOn=true;if(U.setHeld)U.setHeld(glassG);mark('sunOn');
    if(!F[K.aurora])G.core.wait(1.6).then(()=>{if(st.sunOn&&!st.scene)G.float.bubble({root:tor.root,y:tor.head+.55,text:T.t6,who:'토링',sec:4.5});});}
  async function sunScene(){await scene(sunPart);}
  G.interact.add({root:beam,at:[EC[0],EC[1]-1.9],face:EC,label:'햇빛 담기',action:'뿌리기',dur:1.1,near:3.2,once:false,when:()=>!!st.sunOn&&!F[K.sun]&&!st.scene,onDone:()=>sunGet()});
  async function sunGet(){if(F[K.sun]||st.scene)return;await scene(async(W,U)=>{mark('get');if(U.setHeld)U.setHeld(null);st.sunOn=false;st.getVo=true;
      await G.finale.bigGet({from:[EC[0],2.7,EC[1]],model:glassModel,card:{kicker:'마지막 선물',title:'햇빛 한 줌',text:T.get,btn:'받았어요'},to:'bag'});st.getVo=false;
      G.state.setFlag(K.item,true);G.state.setFlag(K.sun,true);st.sunT=.5;mark('got');});}
  /* ── 다 같이 찰칵: 친구들이 원더룹 양옆으로 모여 서고 셔터 단추 → 기념사진(game/photo snap — 화면 표시 없이 지금 구도 그대로) ── */
  const KEEPK='wl-keepsake:'+WID;
  const flash=()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:60;background:#fff;pointer-events:none';document.body.appendChild(d);const a=d.animate([{opacity:.95},{opacity:0}],{duration:520,easing:'ease-out'});a.onfinish=()=>d.remove();setTimeout(()=>d.remove(),700);};
  function shutterWait(){return new Promise(res=>{const b=document.createElement('button');b.id='jupShut';b.type='button';b.setAttribute('aria-label','사진 찍기');b.textContent='찰칵';
      b.style.cssText='position:fixed;left:'+(por()?'50%':'calc(100% - 96px)')+';bottom:calc(env(safe-area-inset-bottom,0px) + 30px);transform:translateX(-50%);z-index:45;width:88px;height:88px;border-radius:50%;border:5px solid #5a3826;background:#fff6e6;color:#5a3826;box-shadow:0 5px 0 #5a3826,0 0 0 7px rgba(255,246,230,.5);font-family:"Jua","Gowun Dodum",sans-serif;font-size:1.15rem;cursor:pointer;pointer-events:auto;touch-action:manipulation';
      let done=false;const key=e=>{if(['Space','Enter','KeyE'].includes(e.code)&&!e.repeat){e.preventDefault();e.stopPropagation();go();}},off=()=>{removeEventListener('keydown',key,true);b.remove();st.shutOn=false;st.shutOff=null;},go=()=>{if(done)return;done=true;off();res();};
      b.addEventListener('click',go);addEventListener('keydown',key,true);st.shutOff=off;st.shutOn=true;document.body.appendChild(b);try{b.animate([{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.08)'},{transform:'translateX(-50%) scale(1)'}],{duration:1100,iterations:Infinity});}catch(e){}});}
  const thumb=url=>{const f=document.createElement('div');f.id='jupThumb';f.style.cssText='position:fixed;right:max(14px,env(safe-area-inset-right,0px));top:calc(env(safe-area-inset-top,0px) + 184px);z-index:46;padding:6px 6px 18px;background:#fffaf0;border-radius:4px;box-shadow:0 8px 20px rgba(30,14,36,.4);pointer-events:none';
    const im=document.createElement('img');im.src=url;im.alt='기념사진';im.style.cssText='display:block;width:min(34vw,170px);border-radius:2px';f.appendChild(im);document.body.appendChild(f);try{f.animate([{opacity:0,transform:'translateY(-18px) rotate(9deg) scale(.7)'},{opacity:1,transform:'rotate(4deg) scale(1)',offset:.14},{opacity:1,transform:'rotate(4deg) scale(1)',offset:.86},{opacity:0,transform:'translateY(-10px) rotate(4deg) scale(.96)'}],{duration:3000,fill:'forwards'});}catch(e){}setTimeout(()=>f.remove(),3100);};
  async function keepPhoto(s){try{const im=await createImageBitmap(s.blob),k=Math.min(1,760/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);localStorage.setItem(KEEPK,c.toDataURL('image/jpeg',.82));}catch(e){}}
  const savedPhoto=()=>{if(st.photo)return {src:st.photo.url,save:()=>G.photo.saveShot(st.photo)};let u=null;try{u=localStorage.getItem(KEEPK);}catch(e){}return u?{src:u,save:()=>G.photo.saveShot({url:u,name:'wonderloop-jupiter.jpg'})}:null;};
  async function photoScene(){await scene(async(W,U)=>{mark('photo');const P=W.position,hp=photoAt(PHERO),D=photoD(),cx=PH0[0]+SX*D,cz=PH0[1];
      cluster(false);wide(true);G.view.hold(photoCam());await walkHero(W,hp[0],hp[1],6);faceTo(W,cx,cz);{const t0=G.clock.t;await G.core.until(()=>RINGK.every(k=>!FR[k].to)||G.clock.t-t0>4);}
      RINGK.forEach(k=>{FR[k].mode=k==='mun'?'idle':'wave';});st.munSt='wake';st.bunJoy=1;if(U.setExpr)U.setExpr('기쁨');st.lastQ=null;quest('셔터를 눌러 다 같이 찰칵!');mark('shutOn');
      await shutterWait();mark('shut');G.react.react('hop',{sound:null,face:'기쁨'});await wait(.36);
      let shot=null;try{shot=await G.photo.snap({cy:por()?.57:.5});}catch(e){console.error(e);}flash();G.sound.sfx('photo-shutter');if(shot){st.photo=shot;keepPhoto(shot);thumb(shot.url);}mark('snap');
      await wait(1.5);quest('');st.munSt='sleep';st.endGo=true;G.state.setFlag(K.photo,true);await endPart(W,U);});depart();}
  /* ── ⑦ 완료 → 토링의 얼음 배 → 다 같이 손 흔드는 한 장면(목소리는 보름 할아버지 한 줄, 나머지는 말풍선) ── */
  async function endPart(W,U){mark('end');const P=W.position;st.sunT=.5;if(!st.clustered){cluster(true);const hp=photoAt(PHERO);W.position.set(hp[0],0,hp[1]);faceTo(W,PH0[0]+SX*30,PH0[1]);}wide(true);G.view.hold(photoCam());
    G.state.setFlag(K.clear,true);G.state.saveAfter(ZID,{time:0});mark('clear');G.sound.sfx('mission-clear');
    await Promise.race([G.ui.itemCard({title:'붉은 폭풍 탐험 완료!',text:'',icon:SPACE.icons.map(),sec:2.6,sound:null,who:'완료'}),wait(3)]);
    /* 얼음 배가 무리 앞에 내려옴 */
    FR.tor.mode='point';G.float.bubble({root:tor.root,y:tor.head+.55,text:T.t5,sec:2.6});st.sunT=.3;st.boatT=0;st.boatOn=true;boatG.visible=true;G.sound.sfx('event-sparkle');
    const pt=por(),bye=()=>({at:[PH0[0]+SX*1.2,pt?1.7:1.5,PH0[1]],from:[BOATP[0]+SX*(pt?7.6:6.4),pt?2.7:2.1,BOATP[1]+(pt?2.2:3.4)]});G.view.hold(bye);await G.core.until(()=>st.boatT>=2.6);FR.tor.mode='idle';
    /* 원더룹이 배에 오르고 다 같이 손을 흔듦 */
    await carry(W,[BOATP[0],BOATP[1]],.8);U.sceneLock=true;st.onBoat=true;U.riding={y:.5,carry:false};W.position.set(BOATP[0],.5,BOATP[1]);{const b=bye().from;faceTo(W,b[0],b[2]);}U.action='손 흔들기';U.at=0;if(U.setExpr)U.setExpr('기쁨');
    RINGK.forEach(k=>{FR[k].look=BOATP;FR[k].mode=k==='mun'?'idle':'wave';});st.munSt='wake';st.bunFace=BOATP;st.bunJoy=1;mark('wave');
    /* 지도가 채워짐: 할아버지가 지도를 머리 위로 펼치면 한가운데 빈칸에 붉은 폭풍이 그려짐(약 2.6초) → 다 같이 손 흔듦. 목소리는 046 한 줄(지도를 펼칠 때 시작) */
    {const B=bobo.root.position,dx=BOATP[0]-B.x,dz=BOATP[1]-B.z,L=Math.hypot(dx,dz)||1,D=pt?5.6:4.3,mc=()=>({at:[B.x,pt?1.75:1.7,B.z],from:[B.x+dx/L*D,pt?1.9:1.75,B.z+dz/L*D+.5]});
      FR.bobo.mode='map';mapDraw(0);bigMap.visible=true;bigMap.scale.set(.001,1,1);st.mapT=0;st.mapOn=true;G.sound.sfx('event-whoosh',{gain:.5,pitch:1.3});G.view.hold(mc);mark('map');}
    const line=say('보름 할아버지',T.byeB,5.2,{look:{at:BOATP,name:'얼음 배'},pin:'bottom'});
    await G.core.until(()=>st.mapT>=3.3);mark('mapDone');G.view.hold(bye);
    [[pipi,1.5,T.byeP,.3],[gg,gg.head+.75,T.byeG,1.0],[ddo,1.25,T.byeDd,1.7]].forEach(([m,y,txt,at])=>{G.core.wait(at).then(()=>{if(!st.fly)G.float.bubble({root:m.root,y,text:txt,sec:2.4});});});
    await line;await wait(.3);mark('bye');}
  async function endScene(){await scene(endPart);depart();}
  const cap=txt=>{let e=document.getElementById('jupCap');if(!txt){if(e)e.remove();return;}if(!e){e=document.createElement('p');e.id='jupCap';e.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12vh);transform:translateX(-50%);z-index:31;margin:0;max-width:min(86vw,34rem);background:rgba(46,28,44,.72);color:#fff4e4;border-radius:14px;padding:.6rem 1rem;font-family:"Gowun Dodum",sans-serif;font-size:1rem;line-height:1.5;text-align:center;word-break:keep-all;pointer-events:none';document.body.appendChild(e);}e.textContent=txt;};
  /* 귀환 비행(약 11초) → 미니어처(약 22초) → 타이틀 — 합쳐 약 45초 */
  const FPATH=[[BOATP[0],.34,BOATP[1]],[SX*8.6,2.6,93],[SX*5.5,6,86],[SX*2,10,74],[0,13,62],[4,19,48],[9,29,26],[2,41,2],[-10,52,-26]],HOV=FPATH[FPATH.length-1];
  const MINI=[{label:'붉은 폭풍',at:[0,2,92],from:[0,26,20],sec:4.5},{label:'폭풍의 눈',at:[1.2,0,95],from:[3,31,71],sec:4.5},{label:'셋째 띠',at:[0,0,50],from:[24,16,34],sec:3},{label:'둘째 띠',at:[0,0,26],from:[-22,14,12],sec:3},{label:'첫째 띠',at:[0,0,4],from:[20,12,-12],sec:3},{label:'',at:[0,8,96],from:[0,24,-44],sec:4}],MFOV=30;
  async function depart(){if(st.leaving)return;const W=U0();if(!W)return;const U=W.userData;st.leaving=true;st.scene=true;G.goal.set(null);quest('');st.lastQ=null;U.sceneLock=true;if(U.stopWalk)U.stopWalk();mark('depart');st.fov=0;
    if(!st.clustered)cluster(true);RINGK.forEach(k=>{FR[k].look=BOATP;FR[k].mode=k==='mun'?'idle':'wave';});st.bunFace=BOATP;st.sunT=0;boatG.visible=true;st.boatOn=true;st.boatT=9;boatG.position.set(BOATP[0],.34,BOATP[1]);boatG.rotation.set(0,PI,0);
    G.ui.setHints(false,'jup-end');if(!st.onBoat)await carry(W,[BOATP[0],BOATP[1]],.8);U.sceneLock=true;st.fly=true;
    await G.finale.flight({vehicle:boatG,path:FPATH,speed:13,seat:.3,view:{from:[BOATP[0]-SX*7,3.6,BOATP[1]+7]}});
    st.fly=false;st.hover=true;U.riding={y:HOV[1]+.3,carry:false};U.action='앉기';U.at=0;if(U.setExpr)U.setExpr('기본');W.position.set(HOV[0],HOV[1]+.3,HOV[2]);mark('hover');
    st.mini=true;G.sound.voice({text:T.end1,who:'나레이터'});cap(T.end1);G.core.wait(9).then(()=>{if(!st.cap2)cap(null);});await G.finale.miniature({keys:MINI,fov:MFOV});st.mini=false;mark('mini');
    st.cap2=true;G.sound.voice({text:T.end2,who:'나레이터'});cap(T.end2);await wait(2.2);{const t0=G.clock.t;await G.core.until(()=>!G.sound.voiceBusy()||G.clock.t-t0>6);}await wait(.4);cap(null);
    if(G.state.replayZone&&G.state.replayZone()===ZID)G.state.endReplay();
    G.finale.ending({...SPACE,music:null,finale:{...SPACE.finale,endBackdrop:{at:[HOV[0],HOV[1]+.9,HOV[2]],r:8.5,h:HOV[1]+2.6,speed:.07,a0:2.4}}},{photo:savedPhoto()});mark('ending');}
  G.interact.add({root:boatG,at:[BOATP[0]-SX*1.9,BOATP[1]],face:BOATP,label:'배 타고 돌아가기',action:'들여다보기',dur:.7,near:2.8,once:false,when:()=>!!F[K.clear]&&!!st.boatOn&&!st.scene&&!st.leaving&&!st.endGo,onDone:()=>depart()});
  /* ── 비밀: 바람길을 타고 올라가 오로라 뒤편을 봄 ── */
  function windRide(W){const U=W.userData;st.wind={t:0,ph:0};st.scene=true;if(U.stopWalk)U.stopWalk();U.sceneLock=true;G.goal.set(null);quest('');st.lastQ=null;U.riding={y:0,carry:false};U.action='팔 벌리기';U.at=0;G.sound.sfx('event-whoosh');mark('wind');
    st.windCam=()=>{const P=W.position,pt=por();return {at:[P.x,P.y+2.4,P.z+16],from:[P.x+(pt?.6:1.6),P.y+(pt?.2:.6),P.z-(pt?10.5:7.5)]};};G.view.hold(st.windCam);}
  function tickWind(dt,t,W){const w=st.wind,U=W.userData,TOPY=38,UP=4.6,DN=3.6;w.t+=dt;let y,rad,k;if(!G.view.req)G.view.hold(st.windCam); /* 꼭 봐야 하는 장면 — 풀리면 다시 잡음 */
    if(w.ph===0){const u=Math.min(1,w.t/UP),e=u*u*(3-2*u);y=e*TOPY;rad=.9+e*1.5;k=ss(.35,1,u);if(u>=1){w.ph=1;w.t=0;const fin=()=>{w.ok=true;};
        if(!F[K.aurora]){G.state.setFlag(K.aurora,true);G.sound.sfx('card-secret');mark('aurora');G.ui.secret({kicker:'숨겨진 비밀',title:'오로라 뒤편',text:T.aurora,vo:T.aurora,lines:6,at:'bottom'}).then(fin);}else G.core.wait(5).then(fin);}}
    else if(w.ph===1){y=TOPY+Math.sin(w.t*1.1)*.3;rad=2.4;k=1;if(w.ok&&w.t>4.5){w.ph=2;w.t=0;G.sound.sfx('event-whoosh',{gain:.5});}}
    else{const u=Math.min(1,w.t/DN),e=u*u*(3-2*u);y=(1-e)*TOPY;rad=2.4-e*1.5;k=1-ss(0,.6,u);if(u>=1){st.wind=null;st.scene=false;st.windCool=2.5;G.view.hold(null);W.position.set(WINDP[0]-1.5,0,WINDP[1]-1.7);W.rotation.y=PI;U.riding=null;U.action='서기';U.at=0;U.sceneLock=false;aurora.visible=false;G.sound.sfx('land',{gain:.4});mark('windEnd');return;}}
    w.a=(w.a||0)+dt*(w.ph===1?.5:1.5);const x=WINDP[0]+Math.sin(w.a)*rad,z=WINDP[1]+Math.cos(w.a)*rad;W.position.set(x,y,z);U.riding.y=y;W.rotation.y=w.ph===1?PI:w.a+PI/2;
    aurora.visible=k>.01;aurora.material.opacity=k*(.85+Math.sin(t*1.7)*.1);aurora.position.x=Math.sin(t*.22)*5;aurora.scale.y=1+Math.sin(t*.6)*.04;}
  /* 햇빛·바람길·얼음 배·맴도는 배 */
  function tickFx(dt,t,W,P){if(st.mapOn){st.mapT+=dt;const u=st.mapT;bigMap.scale.x=Math.max(.001,ss(0,.45,u));if(u>.7&&u<2.75)mapDraw((u-.7)/1.9);else if(u>=2.75&&!st.mapFin){st.mapFin=true;mapDraw(1);G.sound.sfx('event-sparkle');}if(u>.7&&!st.mapSfx){st.mapSfx=true;G.sound.sfx('travel-step',{step:3});}}
    st.sunK+=(st.sunT-st.sunK)*Math.min(1,dt*1.1);const sv=st.sunK>.01&&P.z>58;beam.visible=pool.visible=sv;if(sv){const cp=G.view.camera.position,ck=.14+.86*ss(4,12,Math.hypot(cp.x-EC[0],cp.z-EC[1])); /* 카메라가 빛 기둥 가까이·안에 있으면 옅게(더하기 섞기라 화면이 하얗게 날아갔다) */beam.material.opacity=st.sunK*ck*(.9+Math.sin(t*1.3)*.08);pool.material.opacity=st.sunK*.4*ck;beam.rotation.y=t*.05;}
    if(cakeG.visible&&st.eatOn){st.eatT=(st.eatT||0)+dt;cakeG.scale.setScalar(Math.max(.02,1-st.eatT/5.2));} /* 다 같이 먹는 동안 달떡 더미가 줄어듦 */
    swirl.visible=st.gathered&&P.z>78&&!st.leaving;if(swirl.visible)swirl.rotation.y=t*2.4;
    if(st.boatOn&&!st.fly&&!st.hover){st.boatT=(st.boatT||0)+dt;const u=Math.min(1,st.boatT/2.6),e=1-(1-u)**3;const by=.34+(1-e)*16+Math.sin(t*1.4)*.03;boatG.position.set(BOATP[0],by,BOATP[1]);boatG.rotation.set(0,PI+(1-e)*5,Math.sin(t*1.1)*.02);if(st.onBoat&&W.userData.riding){W.position.y=by+.16;W.userData.riding.y=by+.16;}if(u>=1&&!st.boatLand){st.boatLand=true;G.sound.sfx('cloud-poof',{gain:.7});}}
    if(st.hover){const y=HOV[1]+Math.sin(t*.9)*.18;boatG.position.set(HOV[0],y,HOV[2]);boatG.rotation.set(Math.sin(t*.7)*.03,boatG.rotation.y,Math.sin(t*.9)*.04);W.position.set(HOV[0],y+.3,HOV[2]);if(W.userData.riding)W.userData.riding.y=y+.3;}}
  /* 처음 상태 맞추기(저장된 진행) */
  if(F[K.b1]&&!F[K.b2])FR.gg.on=FR.ddo.on=true;if(F[K.b2]&&!F[K.b3])FR.tor.on=true;FR.mun.on=true;FR.mun.eye=true;if(F[K.b3])gather();
  if(F[K.b3]){LIVE[0]=LIVE[1]=true;}if(F[K.cake])ringIn(true);
  if(F[K.clear]){st.sunT=.5;st.boatOn=true;st.boatT=9;st.boatLand=true;boatG.visible=true;}else if(F[K.sun])st.sunT=.5;
  function lateUpdate(dt){if(arr)arr.late(dt,G.clock.t);}
  return {name:'붉은 폭풍',kind:'outdoor',start:{compass:true},world:null,
    spawn:F[K.cake]||F[K.clear]?{x:0,z:88.5,ry:0}:F[K.b3]?{x:0,z:59.5,ry:0}:F[K.b2]?{x:0,z:33,ry:0}:F[K.b1]?{x:0,z:10,ry:0}:{x:SPAWN[0],z:SPAWN[1],ry:0},
    areas:{field:{bounds:[-12.5,12.5,-17,107.2],obstacles:WALLS,camera:{target:[0,1,0],dist:9,polar:[.45,1.35],azimuth:null,start:[2.6,.95],minDist:3,maxDist:30}}},
    sun:{dir:new THREE.Vector3(...KEY.sunDir).normalize(),shadow:16,follow:true},
    sky:SK,far:230,ambience:'wind',charFog:.25,gravity:.62,jumpK:1.06,glide:false,groundY,ground:[ground],platforms,keepOut:keep,after:()=>({time:0}),
    spots:{spawn:SPAWN,bobo:BOBO,buns:BUNS,pipi:PIPI,dung:DUNG,band:[BANDS[0].z0,BANDS[0].z1],bands:BANDS.map(b=>[b.z0,b.z1,b.dir]),icez:ICEZ,xr:XR,eye:EC,wind:WINDP,slots:Object.fromEntries(Object.keys(SLOT).map(k=>[k,slotOf(k)])),near:Object.fromEntries(Object.keys(SLOT).map(k=>[k,spotOf(k)])),sun:[EC[0],EC[1]-1.9]},
    state:()=>({vy:(w=>w&&w.userData.vert?[+w.userData.vert.y.toFixed(2),!!w.userData.vert.air,+w.position.y.toFixed(2)]:null)(U0()),cam:G.view.camera?G.view.camera.position.toArray().map(v=>+v.toFixed(1)):null,hero:(w=>w?[+w.position.x.toFixed(1),+w.position.z.toFixed(1),+w.rotation.y.toFixed(2)]:null)(U0()),boboP:[+bobo.root.position.x.toFixed(1),+bobo.root.position.z.toFixed(1)],done:st.done,landed:!!(arr&&arr.state.landT!=null),scene:st.scene,met:!!F[K.met],b1:!!F[K.b1],b2:!!F[K.b2],b3:!!F[K.b3],cakeF:!!F[K.cake],sunF:!!F[K.sun],clear:!!F[K.clear],band:st.band,bandOn:st.band>=0,on:st.on,fall:st.fall,miss:st.miss.slice(),umb:st.umb,carry:!!st.carry,bobo:st.bobo,mart:st.mart,gathered:st.gathered,cakeOn:!!st.cakeOn,photoF:!!F[K.photo],shut:!!st.shutOn,photo:st.photo?[st.photo.blob.size,st.photo.frame.w|0,st.photo.frame.h|0]:null,fov:G.view.camera?+G.view.camera.fov.toFixed(1):0,friends:G.profile&&G.profile.seen?KNOWN.filter(([id])=>G.profile.seen(id)).length:0,sunOn:!!st.sunOn,sunK:+st.sunK.toFixed(2),boatOn:!!st.boatOn,leaving:!!st.leaving,hover:!!st.hover,wind:st.wind?st.wind.ph:-1,aurora:!!F[K.aurora],ice:[st.iceOn,+st.iceV.toFixed(2),+st.iceR.toFixed(2)],
      steps:ALLF.map(f=>[f.bi,+f.x.toFixed(2),f.z,f.act?1:0]),floats:FL.filter(f=>f.bi===0).map(f=>[+f.x.toFixed(2),f.z,+(f.s||0).toFixed(2)]),mus:st.mus,T:{...st.T},t:+G.clock.t.toFixed(2)}),
    dbg:{mini:()=>{G.finale.miniature({keys:MINI,fov:MFOV});},wind:()=>{const W=U0();W.position.set(WINDP[0],0,WINDP[1]);}},
    update,lateUpdate,dispose(){if(arr&&arr.dispose)arr.dispose();flowTex.dispose();stormTex.dispose();if(st.shutOff)st.shutOff();{const c=G.view.camera;if(c&&c.fov!==30&&!st.mini){c.fov=30;c.updateProjectionMatrix();}}puffGeo.dispose();floatM.dispose();iceGeo.dispose();iceM.dispose();G.ui.count(null);G.ui.setHints(true,'jup-end');cap(null);const W=U0();if(W){W.scale.set(1,1,1);W.userData.riding=null;W.userData.sceneLock=false;W.userData.lookOff=null;if(W.userData.setHeld)W.userData.setHeld(null);if(W.userData.setGlideProp)W.userData.setGlideProp(null);G.core.block('meteor',false);}}};}
