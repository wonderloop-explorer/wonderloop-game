/* 원더룹 무한 우주 ④ 붉은 폭풍(목성) — STAGE 4 본편 (2026-12-17 시작, 기획 docs/space-stage4-plan.md · 배치 그림 docs/space-stage4-layout.png)
   ─────────────────────────────────────────────────────────────────────────
   큰 틀: 모두 모이기 · 실패·서두름 없음 · 새 주민 없음. 원더룹은 말하지 않는다.
   ■ 1단계(지금 만든 곳): ① 도착 띠(보름 할아버지·아기 토끼·발견 카드 1) + ② 첫째 띠 놀이(삐삐·둥둥) + 배경·하늘.
     2단계(확인 뒤): 둘째·셋째 띠, 폭풍의 눈, 햇빛 한 줌, 엔딩, 비밀 — 대사는 아래 T에 모두 확정 글로 들어 있다(docs/voice/script.csv SPC-S4-…와 글자가 같아야 목소리가 나옴).
   ■ 자리(북쪽 = +z로 나아감): 도착 띠 z -18~0(원더룹 [0,-12], 보름 할아버지 BOBO, 아기 토끼 BUN) → 첫째 띠 z 0~8(흐르는 구름 강 — 걸어서 못 건넘, 오른쪽 +x로 흐름)
     → 둑 z 8~22(삐삐·둥둥) → 둘째 띠 22~30(왼쪽으로) → 둑 → 셋째 띠 44~52 → 멀리 붉은 폭풍(z 120 — 로우폴리 둥근 지붕 하나).
   ■ 띠 건너기(BAND — 띠마다 한 칸): 구름 조각(발판 platforms, 매 프레임 x를 옮김)이 띠를 따라 흘러감 → 둑에서 뛰어 올라타면 구역이 원더룹을 같이 실어 옮김 → 건너편으로 뛰어 내림.
     띠에 빠지면(걷는 높이가 띠 바닥) 구름이 떠난 둑으로 올려 줌(carry — 화면 그대로, 약 1.2초). 건너편 둑 가까이(2.8m)에서 빠지면 둥둥이 긴 팔로 잡아 건너편에 올려 줌.
     구름 조각이 띠 끝(±XR)에 닿으면 작아지며 반대쪽 끝에서 다시 나타남 — 타고 있었으면 떠난 둑으로.
     둥실 뛰기: 구역 정보 gravity .62 · jumpK 1.06(체공 약 1.15초·약 4.3m — 띠 폭 8m는 한 번에 못 건넘).
   ■ 카메라: 띠 구간에서는 남쪽 뒤 위에서 띠 전체와 양쪽 둑이 보이게(BCAM — 만지면 플레이어 것), 보는 점을 띠 쪽·구름이 오는 쪽으로 조금 옮김(08 lookOff).
   ■ 저장: flags jup:met(보름 할아버지 첫 장면 끝) · jup:b1(첫째 띠 건넘) · secret:<세계>:jupstorm(발견 카드 1).
   ■ 배경음 자리(파일이 있으면 그 곡, 없으면 코드 곡): assets/audio/jupiter-bgm.mp3(기본) · jupiter-play.mp3(띠 놀이) · jupiter-ending.mp3(엔딩 — 2단계).
   ■ 그리기(구역 것): 땅 1 · 흐르는 띠 1 · 구름 조각(인스턴스) 1 · 둘레 구름 덩이 1 · 붉은 폭풍 1 · 하늘 + 친구(보름 5·아기 토끼 3·삐삐 3·둥둥 3 — 멀면 숨김) + 그림자 무리 1(휴대폰) */
import * as THREE from 'three';
import {PI,QUALITY,rng,blobMany} from '../../01-textures.js';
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
  b1:'왔구나, 작은 탐험가! 먼저 와서 기다렸단다.',b2:'내 지도는 이제 한가운데만 비었어. 바로 저 붉은 폭풍이란다.',b3:'저 폭풍은 지구가 통째로 들어갈 만큼 크지.', /* 002~004 보름 할아버지 */
  card1T:'붉은 폭풍은 지구보다 커요',card1:'붉은 폭풍은 지구보다 커요. 아주 오랫동안 불고 있지만, 조금씩 작아지고 있어요.', /* 005 */
  b4:'띠 세 개를 건너면 폭풍 한가운데란다. 친구들이 기다리고 있어.',b5:'나는 둥실둥실 먼저 가 있으마.', /* 006·007 */
  p1:'원더룹! 여기야, 여기!',p2:'구름 조각이 지나갈 때 폴짝 올라타!',d1:'끝에서 내가 잡아 줄게. 팔은 길거든.',p3:'괜찮아! 구름이 다시 데려다줄 거야.',d2:'잡았다! 이번엔 안 늦었지?',p4:'우리 먼저 갈게. 폭풍 한가운데서 만나!', /* 008~013 */
  g1:'녕안! 조심해, 이 띠는 거꾸로 흘러!',dd1:'원더룹! 오는 동안 생일이 또 지났어!',dd2:'내 우산 빌려줄게. 천천히 내려앉을 거야!',g2:"어했잘! 거꾸로 한 '잘했어'야.",g3:'밝은 띠랑 어두운 띠는 바람이 서로 반대야.', /* 014~018 */
  card2T:'줄무늬는 서로 반대로 흘러요',card2:'줄무늬는 서로 반대로 흘러요. 밝은 띠와 어두운 띠는 반대 방향으로 부는 바람이에요.', /* 019 */
  t1:'여긴 구름 조각이 없네. 내가 얼음을 띄워 줄게!',t2:'하나, 둘! 얼음이 지나갈 때 건너와.',t3:'괜찮아, 더 큰 얼음으로 띄울게.',t4:'역시 고리지기 솜씨지? 자, 폭풍 속으로 가자!', /* 020~023 */
  eye:'붉은 폭풍 한가운데는 바람이 잔잔해요.',m1:'드르렁… 음? 떡 냄새?',b6:'다 모였구나. 달에서 찧은 달떡, 다 같이 나눠 먹자꾸나.', /* 024~026 */
  cakeP:'쫀득쫀득해! 화성엔 이런 거 없어!',cakeD:'나는 천천히, 오래오래 먹을래.',cakeG:'어있맛! 거꾸로 해도 맛있어!',cakeDd:'생일 떡이다! 오늘도 생일 할래!',cakeT:'동그랗네. 고리에 걸어 두고 싶다!',cakeM:'냠… 드르렁.',cakeB:'허허, 네가 찧은 떡이 제일 맛있구나.', /* 027~033 */
  b7:'먼 길을 왔는데, 이렇게 다 모였구나.',p5:'저기 봐! 구름 사이로 햇빛이 내려와!',d3:'그 유리 조각 기억해? 좋은 빛을 담을 때야.',b8:'저 빛은 43분 전에 해를 떠났단다. 먼 길을 온 빛이지.', /* 034~037 */
  card3T:'43분 전에 떠난 햇빛',card3:'목성에 닿는 햇빛은 약 43분 전에 해를 떠난 빛이에요. 지구까지는 약 8분이 걸려요.', /* 038 */
  get:'파란 노을 유리에 햇빛 한 줌을 담았어요.',map:'보름 할아버지의 지도에 마지막 빈칸, 붉은 폭풍이 그려졌어요.',b9:'지도가 다 채워졌구나. 네 발자국 덕분이란다.', /* 039~041 */
  t5:'돌아갈 배는 내가 준비했어. 타!',byeP:'또 와! 노을 같이 보자!',byeG:'가 잘! 녕안!',byeDd:'다음 생일에 또 와!',byeB:'잘 가렴. 네 발자국은 오래오래 남을 게다.', /* 042~046 */
  end1:'달, 화성, 금성, 토성, 그리고 목성. 원더룹의 발자국이 별들 사이에 남았어요.',end2:'다음엔 어디로 떠나 볼까요?', /* 047·048 */
  t6:'저 위 바람길 타 봤어? 오로라 뒤편이 보인대.',aurora:'목성의 극지방에는 지구보다 훨씬 강한 오로라가 늘 떠 있어요.', /* 049·050 */
  noCake:'달떡은 내가 넉넉히 가져왔단다.',noGlass:'유리 조각, 내 걸 줄게!', /* 051·052 글자만 */
  bun:['우리도 왔어!','구름이 푹신푹신해!','떡 가져왔어?'],bunCake:'우리 떡이다! 둥실둥실!'}; /* 053~056 글자만 */
const K={met:'jup:met',b1:'jup:b1',storm:'secret:'+WID+':jupstorm'};
const lerp=(a,b,u)=>a+(b-a)*u,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
/* 띠: z0~z1, dir 흐르는 방향(+1 오른쪽), v 초당 m, r 구름 조각 반지름, gap 조각 사이, col 띠 색 */
const BANDS=[{z0:0,z1:8,dir:1,v:1.15,r:2.1,gap:6.5,col:'#c98a62'},{z0:22,z1:30,dir:-1,v:1.5,r:1.5,gap:6.5,col:'#e9bd94'},{z0:44,z1:52,dir:1,v:1.3,r:1.5,gap:6.5,col:'#c98a62'}];
const XR=13,DEEP=-1.3,FLOW_Y=-.5,NF=4, /* 구름 조각이 다니는 범위 ±XR · 띠 바닥(걷는 높이) · 흐르는 겉면 높이 · 띠마다 조각 수(gap×NF = 2·XR) */
  SPAWN=[0,-12],BOBO=[.7,-6.6],BUNS=[[-2.7,-7.6],[-3.7,-6.1],[-2.0,-5.5]],PIPI=[-1.5,9.9],DUNG=[1.6,10.1],STORM=[0,96],
  BCAM={pitch:[.86,.7],dist:[12.5,11.5],off:[2.2,1.2]}; /* 띠 구간 카메라 [세로, 가로] · off: 보는 점을 띠 쪽(북)·구름이 오는 쪽으로 옮기는 양(m) */
const inBand=z=>BANDS.find(b=>z>b.z0&&z<b.z1)||null;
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

export function build({root}){const MOB=QUALITY.tier==='mobile',keep=[],R0=rng('space-jupiter:cloud'),RR=(a,b)=>a+R0()*(b-a),F=G.state.flags;
  G.profile.setup({world:WID,cards:SPACE.cards});G.sound.songs({'jupiter-bgm-code':BGM_SONG,'jupiter-play-code':PLAY_SONG});
  const add=o=>{root.add(o);keep.push(o);return o;};
  /* 하늘: 크림빛 지평선 → 위로 갈수록 캐러멜 갈색, 같은 크림색 안개(멀리 줄무늬 구름이 겹겹이 옅어짐) */
  const KEY={top:'#c79a78',horizon:'#fdeed8',hemi:'#fff2e0',ground:'#d8ae8a',hemiI:.7,sun:'#fff3dc',sunI:.6,sunDir:[5,-6,-3],fill:.3,fog:'#f8e4cc',fogNear:30,fogFar:210,stars:0};
  const SK=G.sky.sky({parent:root,keys:[KEY,KEY,KEY],t:0,nStars:0});
  /* ── 땅 한 장: 띠마다 색(크림 둑 · 갈색/복숭아 띠), 띠는 아래로 파임. 폭풍 쪽으로 갈수록 붉게 ── */
  {const X0=-72,X1=72,Z0=-40,Z1=112,dx=MOB?3:2.2,nx=Math.round((X1-X0)/dx),zs=[];
    for(let z=Z0;z<=Z1+.01;){zs.push(z);const b=BANDS.find(b=>z>b.z0-1.2&&z<b.z1+1.2);z+=b?.3:(z>58?(MOB?3:2.2):(MOB?1.5:1.1));}
    const nz=zs.length-1,pos=new Float32Array((nx+1)*(nz+1)*3),col=new Float32Array((nx+1)*(nz+1)*3),uv=new Float32Array((nx+1)*(nz+1)*2),idx=[],c=new THREE.Color(),c2=new THREE.Color();
    const CREAM=['#efd9b8','#e6caa2','#f3e2c6'],RED=new THREE.Color('#e39a7a'),TAN=new THREE.Color('#d8b088');
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx,z=zs[j],k=j*(nx+1)+i,w=Math.sin(x*.21+z*.13)*.5+Math.sin(x*.07-z*.31)*.5,far=Math.max(0,Math.abs(x)-15);
      let y=groundY(x,z)+far*far*.004*Math.sin(x*.4+z*.3)+ (far>0?Math.sin(x*.9)*Math.cos(z*.7)*.12*Math.min(1,far/4):0);
      const b=BANDS.find(b=>z>b.z0-.3&&z<b.z1+.3);
      if(b){const kk=ss(b.z0-.3,b.z0+.5,z)*ss(b.z1+.3,b.z1-.5,z);c.set(CREAM[0]).lerp(c2.set(b.col),kk);}
      else{c.set(CREAM[(Math.floor((z+40)/7)+3)%3]).lerp(c2.set(CREAM[1]),.5+.5*w);if(z>52)c.lerp(RED,ss(52,96,z)*.85);}
      if(!b){const sk=.5+.5*Math.sin(z*1.9+Math.sin(x*.16)*2.2+Math.sin(x*.05)*3);c.lerp(TAN,sk*sk*.2);}c.offsetHSL(0,0,w*.012);pos.set([x,y,z],k*3);col.set([c.r,c.g,c.b],k*3);uv.set([x*.3,z*.3],k*2);}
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
  const floats=new THREE.InstancedMesh(puffGeo,floatM,BANDS.length*NF);floats.name='jupiter-floats';floats.frustumCulled=false;floats.userData.noMerge=true;floats.castShadow=true;floats.receiveShadow=true;add(floats);
  const FL=[],platforms=[];BANDS.forEach((b,bi)=>{for(let i=0;i<NF;i++){const f={b,bi,x:-XR+i*b.gap+(bi*2.1)%b.gap,z:(b.z0+b.z1)/2,r:b.r,p:{c:[0,(b.z0+b.z1)/2,b.r],top:.06}};FL.push(f);platforms.push(f.p);}});
  const _m=new THREE.Matrix4();
  function tickFloats(dt,t){FL.forEach((f,i)=>{f.x+=f.b.dir*f.b.v*dt;if(f.x>XR)f.x-=XR*2;if(f.x<-XR)f.x+=XR*2;const e=XR-Math.abs(f.x),s=ss(0,2.2,e),bob=Math.sin(t*1.3+i*1.7)*.03;
      f.s=s;f.p.c[0]=f.x;f.p.c[2]=s>.85?f.r*.92:.001;f.p.top=.06;_m.compose(new THREE.Vector3(f.x,.06+bob-(1-s)*.5,f.z),new THREE.Quaternion(),new THREE.Vector3(f.r*s,f.r*Math.max(.05,s),f.r*s));floats.setMatrixAt(i,_m);});floats.instanceMatrix.needsUpdate=true;}
  /* ── 둘레 구름 덩이(걷는 폭 밖) + 멀리 구름 탑 ── */
  {const Lp=[],CC=['#fdf1dc','#f6dcbc','#f1c8a2','#fbe6cc'];const n=MOB?34:56;
    for(let i=0;i<n;i++){const sx=i%2?1:-1,x=sx*RR(15,34),z=RR(-30,70),r=RR(1.2,3.6);if(inBand(z)||BANDS.some(b=>Math.abs(z-b.z0)<r*1.1||Math.abs(z-b.z1)<r*1.1))continue;
      for(let k=0;k<3;k++)Lp.push([sph(r*RR(.6,1),8,6).applyMatrix4(M4([x+RR(-1,1)*r,r*.3+RR(0,.5)*r,z+RR(-1,1)*r],[0,0,0],[1,.62,1])),CC[(i+k)%4]]);}
    for(let i=0;i<(MOB?7:10);i++){const sx=i%2?1:-1,x=sx*RR(30,42),z=RR(-20,90),h=RR(6,13),r=RR(3,5);for(let k=0;k<4;k++)Lp.push([sph(r*(1-k*.16),8,6).applyMatrix4(M4([x+RR(-1,1),h*k/3.4,z+RR(-1,1)],[0,0,0],[1,.7,1])),CC[(i+k)%4]]);}
    const me=lump(Lp,true,1.6);me.name='jupiter-cloud-puffs';me.frustumCulled=false;me.userData.noMerge=true;add(me);}
  /* ── 멀리 붉은 폭풍: 납작한 둥근 지붕 하나(정점 색 소용돌이 줄무늬), 천천히 돎 ── */
  const storm=(()=>{const g=new THREE.SphereGeometry(1,MOB?28:40,MOB?10:14,0,PI*2,0,PI/2),p=g.attributes.position,col=new Float32Array(p.count*3),C=['#d8684a','#e88d6c','#c9563e','#f0a685','#dd7758'].map(c=>new THREE.Color(c)),c=new THREE.Color();
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),q=((y*9+a*1.6+Math.sin(a*3+y*7)*.5)%C.length+C.length)%C.length,i0=Math.floor(q),f=q-i0;c.copy(C[i0]).lerp(C[(i0+1)%C.length],ss(.6,1,f));col.set([c.r,c.g,c.b],i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=sbMat('#ffffff');m.vertexColors=true;const me=new THREE.Mesh(g,m);me.name='jupiter-storm';me.scale.set(60,30,38);me.position.set(STORM[0],-3,STORM[1]);me.frustumCulled=false;me.userData.noMerge=true;add(me);return me;})();
  /* ── 친구들 ── */
  const bobo=makeBobo();bobo.root.position.set(BOBO[0],0,BOBO[1]);bobo.root.rotation.y=PI;add(bobo.root);
  const BUNDEF=[['콩콩','#d8d8e0','#ff9eb3'],['몽실','#e2d3bd','#9bd46b'],['보슬','#cdc6dc','#7fb6e8']];
  const buns=BUNDEF.map(([name,fur,scarf],i)=>{const m=makeBunny(fur,scarf);m.root.position.set(BUNS[i][0],0,BUNS[i][1]);m.root.rotation.y=PI*.85+i*.3;add(m.root);
    G.dialog.npc({id:'jbun-'+i,name:'아기 토끼 '+name,root:m.root,bubbleY:1.02,talkR:1.4,bubbleR:3,onDone:()=>{if(!G.profile.seen('bunnies'))G.profile.found('bunnies',m.root);},variants:[{when:()=>!st.scene,lines:[T.bun[i]]},{when:()=>!!st.scene,lines:[]}]});return m;});
  const pipi=makePipi(),dung=makeDungdung();pipi.root.position.set(PIPI[0],0,PIPI[1]);dung.root.position.set(DUNG[0],0,DUNG[1]);pipi.root.rotation.y=dung.root.rotation.y=PI;add(pipi.root);add(dung.root);pipi.mode=dung.mode='idle';
  [bobo.root,pipi.root,dung.root,...buns.map(b=>b.root)].forEach(o=>markChar(o));
  G.dialog.npc({id:'jbobo',name:'보름 할아버지',root:bobo.root,bubbleY:1.62,talkR:2.2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jpipi',name:'삐삐',root:pipi.root,bubbleY:1.12,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  G.dialog.npc({id:'jdung',name:'둥둥',root:dung.root,bubbleY:2.02,talkR:2,bubbleR:.01,variants:[{when:()=>true,lines:[]}]});
  const blobs=blobMany(6);if(blobs){blobs.frustumCulled=false;add(blobs);}
  /* ── 상태 ── */
  const pend=RIDE.pending;RIDE.pending=null;
  const st={t:0,done:!pend,scene:false,T:{},lastQ:null,fall:0,carry:null,bobo:F[K.met]?'gone':'wait',mart:F[K.b1]?'gone':'wait',on:-1,mus:null},mark=k=>{if(st.T[k]==null)st.T[k]=+G.clock.t.toFixed(2);};let arr=null;
  if(st.bobo==='gone')bobo.root.visible=false;if(st.mart==='gone')pipi.root.visible=dung.root.visible=false;
  const U0=()=>G.view.camera&&G.mission.hero&&G.mission.hero();
  const say=(who,text,sec,o)=>G.dialog.say(who,text,sec,undefined,o),wait=s=>G.core.wait(s),pk=()=>{const c=G.view.camera;return c&&c.aspect<1.25?Math.min(2,1.25/c.aspect):1;},por=()=>G.view.camera.aspect<1;
  const quest=q=>{if(q!==st.lastQ){st.lastQ=q;G.ui.setQuest(q);}};
  const faceTo=(o,x,z)=>{o.rotation.y=Math.atan2(x-o.position.x,z-o.position.z);};
  const HAS={};['jupiter-bgm','jupiter-play'].forEach(async id=>{try{const r=await fetch('assets/audio/'+id+'.mp3?v='+(window.WL_V||''),{method:'HEAD'});HAS[id]=r.ok&&r.headers.get('content-type')!=='text/html';}catch(e){HAS[id]=false;}st.has=(st.has||0)+1;});
  const music=m=>{if(st.mus===m||(st.has||0)<2)return;st.mus=m;const id=m==='play'?'jupiter-play':'jupiter-bgm';if(HAS[id])G.sound.zoneMusic({id,fade:1.5,out:1.5});else G.sound.bed(id+'-code',{fade:1.2,out:1.5});};
  async function scene(fn){if(st.scene)return;const W=U0();if(!W)return;st.scene=true;const U=W.userData;if(U.stopWalk)U.stopWalk();U.sceneLock=true;G.goal.set(null);quest('');
    try{await fn(W,U);}catch(e){console.error(e);}finally{G.view.hold(null);U.sceneLock=false;st.scene=false;st.lastQ=null;}}
  const pair=(m,h,o)=>{const fn=G.view.pairCam(m.root,h,o||{face:'both'});if(fn)G.view.hold(fn);return fn;};
  async function walkHero(W,x,z,max=6){const U=W.userData;U.sceneLock=false;U.walkTo(x,z);const t0=G.clock.t;await G.core.until(()=>!U.isWalking()||G.clock.t-t0>max);if(U.stopWalk)U.stopWalk();U.sceneLock=true;}
  /* 미션 성공: 카메라 쪽을 보고 웃으며 폴짝(토성과 같은 방식) */
  const frontCam=(W,D0=6.2)=>{const P=W.position,c=G.view.camera.position;let nx=c.x-P.x,nz=c.z-P.z;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const k=pk(),pt=k>1.3,D=(pt?D0+.4:D0)*k;W.rotation.y=Math.atan2(nx,nz);return ()=>({at:[P.x,P.y+(pt?.6:1.0),P.z],from:[P.x+nx*D,P.y+1.5+.25*(k-1),P.z+nz*D]});};
  /* ── ① 도착 띠: 보름 할아버지 ── */
  async function intro(){await scene(async(W,U)=>{mark('intro');const P=W.position;
    await walkHero(W,BOBO[0]-1.9,BOBO[1]-1.3); /* 할아버지 옆 조금 뒤 — 폭풍을 볼 때 둘이 나란히(앞뒤로 서면 탈이 할아버지를 가림) */faceTo(W,BOBO[0],BOBO[1]);faceTo(bobo.root,P.x,P.z);
    if(!G.profile.seen('bobo'))await G.view.meetCard('bobo',bobo.root,1.5);
    pair(bobo,1.5);await say('보름 할아버지',T.b1,3.2,{cam:'both'});await say('보름 할아버지',T.b2,4.2,{cam:'both'});
    /* 풍경 보기 줄: 둘이 폭풍 쪽을 봄 — 둘의 뒤에서 멀리 붉은 폭풍 */
    {const k=pk(),mx=(P.x+BOBO[0])/2,mz=(P.z+BOBO[1])/2;faceTo(W,STORM[0],STORM[1]);faceTo(bobo.root,STORM[0],STORM[1]);G.view.hold(()=>({at:[mx,por()?3.4:2.3,mz+30],from:[mx,por()?3.7:2.7,mz-(por()?17:11)]}));
      await wait(.9);await say('보름 할아버지',T.b3,3.8,{look:{at:STORM,name:'붉은 폭풍'},pin:'top'});}
    if(!F[K.storm]){G.state.setFlag(K.storm,true);G.sound.sfx('card-secret');mark('card1');await G.ui.secret({kicker:'새 발견',title:T.card1T,text:T.card1,vo:T.card1,lines:6,at:'bottom'});}
    faceTo(W,BOBO[0],BOBO[1]);faceTo(bobo.root,P.x,P.z);pair(bobo,1.5);await say('보름 할아버지',T.b4,4.4,{cam:'both'});await say('보름 할아버지',T.b5,2.6,{cam:'both'});
    G.state.setFlag(K.met,true);st.bobo='go';st.boboT=0;mark('met');});}
  /* 보름 할아버지가 둥실둥실 앞서감(큰 뛰기 넷 → 멀어지며 사라짐) */
  const BHOP=[[BOBO[0],BOBO[1]],[2.6,-1.4],[3.2,4],[3.4,9.6],[4.2,17],[5,25]];
  function tickBobo(dt,t,P){let hop=false;if(st.bobo==='go'){st.boboT+=dt;const D=1.25,n=BHOP.length-1,q=Math.min(n-.0001,st.boboT/D),i=Math.floor(q),u=q-i,a=BHOP[i],b=BHOP[i+1],e=u*u*(3-2*u),x=lerp(a[0],b[0],e),z=lerp(a[1],b[1],e);
      bobo.root.position.set(x,Math.max(0,groundY(x,z))+Math.sin(u*PI)*2.3,z);bobo.root.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);hop=true;if(u<.06&&i!==st.boboI){st.boboI=i;G.sound.sfx('jump',{gain:.5,pitch:.8});}
      const fade=ss(n-1,n,q);bobo.root.scale.setScalar(1-fade*.7);if(st.boboT>=D*n){st.bobo='gone';bobo.root.visible=false;}}
    if(bobo.root.visible){const wv=arr&&!st.done&&st.bobo==='wait';if(wv)bobo.root.rotation.y=Math.atan2(P.x-BOBO[0],P.z-BOBO[1]);bobo.tick(dt,t,hop,wv?P:null);}}
  /* ── ② 첫째 띠: 건너편에서 부름 → 놀이 ── */
  async function bandIntro(){await scene(async(W,U)=>{mark('band1');const P=W.position,k=pk(),pt=por();
    /* 건너편 둘과 원더룹이 한 화면에: 가로 화면은 띠 옆(동쪽)에서, 세로 화면은 폭이 좁아 남동쪽 위에서 깊이로 — 모두 카메라 쪽 한 점을 봄 */
    const LK=pt?[P.x+3.2,P.z-3.5]:[7.5,4],cam=pt?()=>({at:[P.x*.6,.6,P.z+7.5],from:[P.x+1.4,8.2,P.z-12.5]}):()=>({at:[0,1,2.6],from:[20,5.6,1.6]});
    G.view.hold(cam);pipi.mode='call';await wait(.7);
    await say('삐삐',T.p1,2.4,{look:{at:LK,name:'띠 건너편'}});pipi.mode='talk';await say('삐삐',T.p2,3.2,{look:{at:LK,name:'띠 건너편'}});pipi.mode='idle';
    dung.mode='talk';await say('둥둥',T.d1,3.4,{look:{at:LK,name:'띠 건너편'}});dung.mode='idle';st.bandOn=true;mark('play');});}
  /* 구름이 실어 되돌리기(금성 carryBack과 같은 방식 — 화면 그대로) */
  function carry(W,to,sec=1.2,grab=false){const U=W.userData,P=W.position;if(U.stopWalk)U.stopWalk();U.sceneLock=true;U.riding={y:P.y,carry:false};U.action='서기';U.at=0;G.sound.sfx('cloud-poof',{gain:.9});
    return new Promise(res=>{st.carry={t:0,sec,a:[P.x,P.y,P.z],to,res,W,grab};});}
  function tickCarry(dt){const c=st.carry;if(!c)return;c.t+=dt;const u=Math.min(1,c.t/c.sec),e=u*u*(3-2*u),W=c.W,U=W.userData,x=lerp(c.a[0],c.to[0],e),z=lerp(c.a[2],c.to[1],e),y=lerp(c.a[1],0,e)+Math.sin(u*PI)*(c.grab?1.1:.7);
    W.position.set(x,y,z);if(U.riding)U.riding.y=y;if(u>=1){st.carry=null;W.position.y=0;U.riding=null;G.sound.sfx('land',{gain:.4});if(!st.scene)U.sceneLock=false;c.res();}}
  async function bandDone(){await scene(async(W,U)=>{mark('b1');st.bandOn=false;G.state.setFlag(K.b1,true);const P=W.position;
    const fc=frontCam(W);G.view.hold(fc);await wait(.5);G.sound.sfx('mission-clear');G.react.react('hop',{sound:null,face:'기쁨'});await wait(1.3);G.react.react('hop',{sound:null,face:'기쁨'});await wait(1.3);if(U.setExpr)U.setExpr('기본');
    /* 둥둥·삐삐가 원더룹 앞으로 */
    st.mart='come';st.martTo=[[P.x-1.3,P.z+2.1],[P.x+2.4,P.z+2.5]];await G.core.until(()=>st.mart==='near');
    faceTo(W,dung.root.position.x,dung.root.position.z);pair(dung,2.02,{face:'both',near:[P.x+9,P.z+1]});dung.mode='talk';await say('둥둥',T.d2,3,{cam:'both'});dung.mode='idle';
    faceTo(W,pipi.root.position.x,pipi.root.position.z);pair(pipi,1.12,{face:'both',near:[P.x-9,P.z+1]});pipi.mode='talk';await say('삐삐',T.p4,3.2,{cam:'both'});pipi.mode='wave';dung.mode='wave';await wait(.9);
    st.mart='leave';st.martT=0;mark('done1');});
    G.ui.notice({kicker:'붉은 폭풍',title:'여기까지가 1단계예요',text:'둘째 띠부터는 다음에 이어져요.',icon:SPACE.icons.map()});}
  function tickMart(dt,t,P){const vis=st.mart!=='gone'&&!!F[K.met];pipi.root.visible=dung.root.visible=vis;if(!vis)return;let pm=pipi.mode,dm=dung.mode;
    const step=(m,to,v)=>{const q=m.root.position,dx=to[0]-q.x,dz=to[1]-q.z,l=Math.hypot(dx,dz);if(l<.08)return true;const s=Math.min(l,v*dt);q.x+=dx/l*s;q.z+=dz/l*s;m.root.rotation.y=Math.atan2(dx,dz);return false;};
    if(st.mart==='come'){const a=step(pipi,st.martTo[0],3.2),b=step(dung,st.martTo[1],3.2);pm=a?'idle':'walk';dm=b?'idle':'walk';if(a&&b){st.mart='near';faceTo(pipi.root,P.x,P.z);faceTo(dung.root,P.x,P.z);}}
    else if(st.mart==='leave'){st.martT+=dt;if(st.martT>1){step(pipi,[PIPI[0]+2,24],3);step(dung,[DUNG[0]+2,24],3);pm=dm='walk';const k=1-ss(2.6,4.2,st.martT);pipi.root.scale.setScalar(Math.max(.01,k));dung.root.scale.setScalar(Math.max(.01,k));if(st.martT>4.3){st.mart='gone';pipi.root.visible=dung.root.visible=false;}}}
    else if(st.mart==='wait'&&!st.scene){faceTo(pipi.root,P.x,P.z);faceTo(dung.root,P.x,P.z);
      if(st.bandOn){pm=P.z>-3?'hop':'wave';dm=st.on>=0||(P.z>3&&P.z<8.4)?'give':'idle';}else if(F[K.met]&&P.z>-9)pm='wave';}
    pipi.tick(dt,t,pm);dung.tick(dt,t,dm);}
  function tickBuns(dt,t,P){const vis=P.z<12;buns.forEach((b,i)=>{b.root.visible=vis;if(!vis)return;const hp=Math.abs(Math.sin(t*2.4+i*1.9)),near=Math.hypot(P.x-BUNS[i][0],P.z-BUNS[i][1])<3.2&&!st.scene;
      b.root.position.y=near?0:hp*hp*.34;b.squash(near?0:(hp>.9?(hp-.9)/.1*.5:0),t);if(near){const a=Math.atan2(P.x-BUNS[i][0],P.z-BUNS[i][1]);b.root.rotation.y+=Math.atan2(Math.sin(a-b.root.rotation.y),Math.cos(a-b.root.rotation.y))*Math.min(1,dt*5);}});}
  /* ── 매 프레임 ── */
  function update(dt,t){const W=U0();if(!W)return;const U=W.userData,P=W.position,V=U.vert,air=!!(V&&V.air);st.t+=dt;mark('start');if(!st.cam0){const C=G.controls.input.cam;if(C&&C.on&&C.ready!==false){st.cam0=true;C.yaw=PI;C.pitch=por()?.36:.3;}} /* 처음엔 원더룹 뒤(남쪽)에서 — 가는 쪽(북)과 멀리 붉은 폭풍이 보이게 */
    flowTex.offset.x-=BANDS[0].v/18*dt;storm.rotation.y+=dt*.012;tickFloats(dt,t);
    if(pend&&!arr&&!st.done){W.rotation.y=por()?PI*.78:PI/2; /* 세로 화면은 폭이 좁아 남쪽에서 깊이로(원더룹 앞, 그 너머 위쪽에 할아버지) —  도착: 원더룹은 동쪽을 보며 내려오고 카메라는 남동쪽에서 — 기다리는 보름 할아버지(손 흔듦) 얼굴과 원더룹 얼굴이 함께 */
      arr=arrival({G,root,WL:W,groundY:()=>0,mob:MOB,quick:true,plain:true,downCam:por()?[.42,.36,7.8]:[.62,.3,9],standCam:por()?[.42,.34,8]:[.62,.28,9.5],long:pend.pick?1.3:0,dustCols:[[.99,.93,.82],[.97,.84,.68],[1,.97,.9]],landSfx:'cloud-poof',onDone(){st.done=true;mark('free');}});mark('arrive');}
    if(arr)arr.tick(dt,t);
    tickCarry(dt);tickBobo(dt,t,P);tickMart(dt,t,P);tickBuns(dt,t,P);
    if(blobs){const S=[[bobo.root,.5],[pipi.root,.3],[dung.root,.42],...buns.map(b=>[b.root,.3])];S.forEach(([o,r],i)=>{const q=o.position;blobs.set(i,q.x,groundY(q.x,q.z)+.03,q.z,o.visible&&groundY(q.x,q.z)>-.3?r*o.scale.x:0);});}
    const front=G.front.frontShown&&G.front.frontShown();if(!st.done||front)return;
    music(st.bandOn?'play':'bgm');
    if(!st.landSaid){st.landSaid=true;st.landT=st.t;G.ui.toast(T.land,4.2,T.land);mark('landSay');}
    /* 흐름 */
    if(!F[K.met]){st.quiet=G.sound.voiceBusy()?0:(st.quiet||0)+dt; /* 도착 나레이션이 끝나고 0.6초 뒤(목소리가 없으면 글자 읽을 시간 3.4초 뒤) */
      if(!st.scene&&!st.introGo&&st.t-st.landT>(st.heard?1.2:3.4)&&st.quiet>.6){st.introGo=true;intro();}if(G.sound.voiceBusy())st.heard=true;}
    else if(!F[K.b1]){if(!st.bandOn&&!st.scene&&st.bobo!=='go'&&!st.bandIntroGo){quest('첫째 띠를 건너요');G.goal.set({at:[0,-2.2],y:0,label:'첫째 띠',h:2,beam:false});if(P.z>-5.2&&!air){st.bandIntroGo=true;bandIntro();}}
      if(st.bandOn&&!st.scene)tickBand(dt,t,W,U,P,V,air);}
    else if(!st.scene){quest('');G.goal.set(null);}
    if(!st.bandOn&&U.lookOff)U.lookOff=null;}
  function tickBand(dt,t,W,U,P,V,air){const b=BANDS[0],hy=V?V.y:P.y; /* 걷는 높이는 07의 V.y(그리는 자리 P.y는 자세에 따라 다름) */quest('구름 조각을 타고 건너요');if(!st.goalB){st.goalB=true;G.goal.set({at:[0,9.4],y:0,label:'삐삐·둥둥',h:2.2,beam:false,path:false});}
    /* 올라탄 구름 조각이 원더룹을 싣고 감 */
    let on=-1;if(!air&&!st.carry)FL.forEach((f,i)=>{if(f.bi===0&&f.s>.85&&Math.hypot(P.x-f.x,P.z-f.z)<f.r*.95&&Math.abs(hy-.06)<.25)on=i;});
    if(on>=0){P.x+=b.dir*b.v*dt;if(on!==st.on){G.sound.sfx('cloud-poof',{gain:.45,pitch:1.3});mark('onFloat');}}st.on=on;
    if(!st.carry){
      /* 조각이 띠 끝에 닿음 → 떠난 둑으로 */
      if(on>=0&&XR-Math.abs(FL[on].x)<2.4){st.on=-1;carry(W,[clamp(P.x-b.dir*7,-6,6),-1.3]);}
      /* 띠에 빠짐 */
      else if(!air&&hy<-.45&&P.z>b.z0&&P.z<b.z1){st.fall++;mark('fall');if(P.z>b.z1-2.8){dung.mode='give';carry(W,[clamp(P.x,-8,8),b.z1+1.1],1.1,true).then(()=>{dung.mode='idle';});}
        else{const back=P.z<(b.z0+b.z1)/2+1.2||true;carry(W,[clamp(P.x-b.dir*1.5,-8,8),back?b.z0-1.3:b.z1+1.1]).then(()=>{if(st.fall===1&&!st.scene){pipi.mode='talk';say('삐삐',T.p3,2.8,{look:{at:[3,3],name:'띠'}}).then(()=>{pipi.mode='idle';});}});}}
      /* 건넘 */
      else if(!air&&P.z>b.z1+.35&&hy>-.1){bandDone();return;}}
    /* 카메라: 남쪽 뒤 위에서 띠 전체와 양쪽 둑(만지면 플레이어 것) */
    const C=G.controls.input.cam;if(C&&C.on){if(st.bcU==null)st.bcU=C.user;if(C.user===st.bcU&&!G.view.req&&!G.view.aim){const k=Math.min(1,dt*2),i=por()?0:1;let dy=PI-C.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));C.yaw+=dy*k;C.pitch+=(BCAM.pitch[i]-C.pitch)*k;C.dist+=(BCAM.dist[i]-C.dist)*k;
        const zk=clamp((b.z1-P.z)/(b.z1-b.z0+4),0,1);U.lookOff=[-b.dir*BCAM.off[1],BCAM.off[0]*zk];}else U.lookOff=null;}}
  function lateUpdate(dt){if(arr)arr.late(dt,G.clock.t);}
  return {name:'붉은 폭풍',kind:'outdoor',start:{compass:true},world:null,
    spawn:F[K.b1]?{x:0,z:10,ry:0}:{x:SPAWN[0],z:SPAWN[1],ry:0},
    areas:{field:{bounds:[-12.5,12.5,-17,F[K.b1]?20.5:20.5],obstacles:[],camera:{target:[0,1,0],dist:9,polar:[.45,1.35],azimuth:null,start:[2.6,.95],minDist:3,maxDist:30}}},
    sun:{dir:new THREE.Vector3(...KEY.sunDir).normalize(),shadow:16,follow:true},
    sky:SK,far:230,ambience:'wind',charFog:.25,gravity:.62,jumpK:1.06,groundY,ground:[ground],platforms,keepOut:keep,after:()=>({time:0}),
    spots:{spawn:SPAWN,bobo:BOBO,buns:BUNS,pipi:PIPI,dung:DUNG,band:[BANDS[0].z0,BANDS[0].z1],xr:XR},
    state:()=>({vy:(w=>w&&w.userData.vert?[+w.userData.vert.y.toFixed(2),!!w.userData.vert.air,+w.position.y.toFixed(2)]:null)(U0()),cam:G.view.camera?G.view.camera.position.toArray().map(v=>+v.toFixed(1)):null,hero:(w=>w?[+w.position.x.toFixed(1),+w.position.z.toFixed(1),+w.rotation.y.toFixed(2)]:null)(U0()),boboP:[+bobo.root.position.x.toFixed(1),+bobo.root.position.z.toFixed(1)],done:st.done,landed:!!(arr&&arr.state.landT!=null),scene:st.scene,met:!!F[K.met],b1:!!F[K.b1],bandOn:!!st.bandOn,on:st.on,fall:st.fall,carry:!!st.carry,bobo:st.bobo,mart:st.mart,floats:FL.filter(f=>f.bi===0).map(f=>[+f.x.toFixed(2),f.z,+(f.s||0).toFixed(2)]),mus:st.mus,T:{...st.T},t:+G.clock.t.toFixed(2)}),
    update,lateUpdate,dispose(){if(arr&&arr.dispose)arr.dispose();flowTex.dispose();puffGeo.dispose();floatM.dispose();const W=U0();if(W){W.scale.set(1,1,1);W.userData.riding=null;W.userData.sceneLock=false;W.userData.lookOff=null;G.core.block('meteor',false);}}};}
