/* 원더룹 세계 설정 — 무한 우주 탐방 (2026-11-07 1차: 세계 뼈대 + 외계인 탈 + STAGE 1 회색 정원)
   형식은 antvillage.js 맨 위 주석 그대로. 공개 주소의 기본 세계는 개미굴(js/worlds/index.js CURRENT) — 이 세계는 ?world=infinite-space 로 연다.
   스테이지(기획서 순서 — 2026-11-18 바로잡음): ① 회색 정원(달 + 수성 — garden.js) → ② 붉은 모래 언덕(화성 — mars.js) → ③ 구름 행성(금성 — venus.js) → 쉼터(토성) → ④ 붉은 폭풍(목성 + 해). 쉼터·④는 아직 지도 자리만(zone null).
   색: 바탕 남보라 #211F45(글자엔 안 씀) · 달 회색 #BFC3CC · 화성 주황 #D9704A · 파란 노을 #7FB6E8 · 금성 연보라 #C9A6E0 · 탈 연두 #9BD46B */
/* 숨방울 목걸이 — 가는 은빛 끈 고리 + 가슴 앞 투명한 숨방울(안에 작은 빛 알갱이). 떠 있을 때는 숨방울이 가운데(원점 = 밑).
   얻으면(첫 미션) 손에 쥐지 않고 목에 건다: wear(WL) → 목 뼈에 목걸이, 머리 뼈에 탈 둘레 옅은 숨방울 막(둥근 반투명 공 + 테두리 빛) */
import {glassIcon} from '../zones/space/martians.js';
let ICON=null,MAPI=null;
function canvasIcon(draw){const c=document.createElement('canvas');c.width=c.height=96;draw(c.getContext('2d'));return c.toDataURL();}
function ICON_NECK(){return ICON||(ICON=canvasIcon(g=>{g.strokeStyle='#8a8fa0';g.lineWidth=4;g.beginPath();g.ellipse(48,34,26,20,0,Math.PI*.1,Math.PI*.9,true);g.stroke();
  const gr=g.createRadialGradient(42,58,3,48,64,22);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#d6f3ff');gr.addColorStop(1,'#7fc4e8');g.fillStyle=gr;g.beginPath();g.arc(48,64,20,0,7);g.fill();
  g.strokeStyle='#4a7c9c';g.lineWidth=2.5;g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(41,57,5,3.4,-.6,0,7);g.fill();g.fillStyle='#ffe9a0';g.beginPath();g.arc(52,68,3,0,7);g.fill();}));}
/* 달떡 아이콘: 연보라 접시 위 하얀 떡 셋(하나는 연분홍) */
let CAKEI=null;function ICON_CAKE(){return CAKEI||(CAKEI=canvasIcon(g=>{g.fillStyle='#e8d6ea';g.strokeStyle='#5a3826';g.lineWidth=3;g.beginPath();g.ellipse(48,64,34,12,0,0,7);g.fill();g.stroke();
  [[36,52,'#fbf8f0'],[60,52,'#f7dbe4'],[48,40,'#fbf8f0']].forEach(([x,y,c])=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,14,11,0,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-5,y-4,4,2.5,-.5,0,7);g.fill();});}));}
/* 우주 지도에 붙는 발견 그림(game/travel): 얼음 동굴 — 연하늘 얼음 결정 셋, 망원경 — 갈색 다리 위 크림 통 */
let ICEI=null,SCOPEI=null;
function ICON_ICE(){return ICEI||(ICEI=canvasIcon(g=>{g.strokeStyle='#4a6f8c';g.lineWidth=3;[[48,62,14,46],[30,68,9,30],[66,70,8,26]].forEach(([x,y,hw,hh])=>{g.fillStyle='#d6f0ff';g.beginPath();g.moveTo(x,y-hh);g.lineTo(x+hw,y-hh*.35);g.lineTo(x+hw*.7,y+8);g.lineTo(x-hw*.7,y+8);g.lineTo(x-hw,y-hh*.35);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(255,255,255,.9)';g.beginPath();g.moveTo(x-hw*.3,y-hh*.6);g.lineTo(x-hw*.4,y);g.stroke();g.strokeStyle='#4a6f8c';});}));}
/* 화성에서 발견한 것(우주 지도 — 화성 칸): 파란 노을(어둑한 하늘에 해 둘레 파란 빛), 엇갈린 목소리(높고 빠른 말풍선·낮고 늦은 말풍선) */
let DUSKI=null,VOICEI=null;
function ICON_DUSK(){return DUSKI||(DUSKI=canvasIcon(g=>{g.fillStyle='#8a6456';g.beginPath();g.arc(48,48,38,0,7);g.fill();const gr=g.createRadialGradient(48,50,2,48,50,30);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,'#bfe0ff');gr.addColorStop(.7,'rgba(110,170,235,.55)');gr.addColorStop(1,'rgba(110,170,235,0)');g.fillStyle=gr;g.beginPath();g.arc(48,50,30,0,7);g.fill();
  g.fillStyle='#c98a70';g.beginPath();g.moveTo(10,66);g.quadraticCurveTo(48,54,86,66);g.arc(48,48,38,.5,Math.PI-.5);g.closePath();g.fill();g.strokeStyle='#5a3826';g.lineWidth=3;g.beginPath();g.arc(48,48,38,0,7);g.stroke();}));}
function ICON_VOICE(){return VOICEI||(VOICEI=canvasIcon(g=>{ /* 2026-11-23 다시(가장자리가 깨지고 지저분했다 — 네모 + 세모 꼬리를 따로 칠하고 덧칠한 것): 말풍선 하나를 꼬리까지 한 줄 윤곽으로, 다른 아이콘과 같은 선 굵기(3)·갈색 선·둥근 모서리 */
  const bub=(x,y,w,h,r,tx,c)=>{g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.arcTo(x+w,y,x+w,y+r,r);g.lineTo(x+w,y+h-r);g.arcTo(x+w,y+h,x+w-r,y+h,r);g.lineTo(tx+13,y+h);g.lineTo(tx+2,y+h+12);g.lineTo(tx,y+h);g.lineTo(x+r,y+h);g.arcTo(x,y+h,x,y+h-r,r);g.lineTo(x,y+r);g.arcTo(x,y,x+r,y,r);g.closePath();g.fillStyle=c;g.fill();g.stroke();};
  g.strokeStyle='#5a3826';g.lineWidth=3;g.lineJoin='round';g.lineCap='round';
  bub(32,44,52,28,11,58,'#e7a383');bub(10,12,52,28,11,22,'#ffe2b8');
  g.beginPath();g.moveTo(21,27);g.lineTo(27,21);g.lineTo(33,31);g.lineTo(39,21);g.lineTo(45,31);g.lineTo(51,23);g.stroke(); /* 높고 빠른 목소리: 지그재그 */
  g.fillStyle='#5a3826';[46,58,70].forEach(x=>{g.beginPath();g.arc(x,58,2.6,0,7);g.fill();}); /* 낮고 늦은 대답: 점 셋 */}));}
function ICON_SCOPE(){return SCOPEI||(SCOPEI=canvasIcon(g=>{g.strokeStyle='#5a3826';g.lineWidth=4;g.beginPath();g.moveTo(48,52);g.lineTo(30,84);g.moveTo(48,52);g.lineTo(66,84);g.moveTo(48,52);g.lineTo(48,86);g.stroke();
  g.save();g.translate(48,44);g.rotate(-.55);g.fillStyle='#f3e4c4';g.lineWidth=3;g.beginPath();g.rect(-30,-9,56,18);g.fill();g.stroke();g.fillStyle='#d9704a';g.beginPath();g.rect(22,-12,10,24);g.fill();g.stroke();g.restore();}));}
function ICON_MAP(){return MAPI||(MAPI=canvasIcon(g=>{g.fillStyle='#f3e4c4';g.strokeStyle='#5a3826';g.lineWidth=3;g.beginPath();g.moveTo(16,22);g.lineTo(44,14);g.lineTo(80,24);g.lineTo(74,76);g.lineTo(46,82);g.lineTo(20,72);g.closePath();g.fill();g.stroke();
  g.setLineDash([4,5]);g.strokeStyle='#a8603f';g.beginPath();g.moveTo(26,62);g.quadraticCurveTo(40,40,62,44);g.stroke();g.setLineDash([]);
  g.fillStyle='#9bd46b';g.beginPath();g.arc(64,42,7,0,7);g.fill();g.strokeStyle='#4a2a2a';g.lineWidth=2;g.stroke();g.fillStyle='#bfc3cc';g.beginPath();g.arc(28,62,6,0,7);g.fill();g.stroke();}));}
function necklace(THREE,{held}){const g=new THREE.Group(),b=new THREE.Group();g.add(b);b.scale.setScalar(held?1:1.6);
  const cord=new THREE.Mesh(new THREE.TorusGeometry(.17,.012,6,32),new THREE.MeshStandardMaterial({color:'#c9ccd8',roughness:.6}));cord.rotation.x=Math.PI/2;cord.position.y=.2;cord.scale.set(1,1.15,1);b.add(cord);
  const bub=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),new THREE.MeshStandardMaterial({color:'#bfeaff',emissive:'#5fb8e0',emissiveIntensity:.35,roughness:.3,transparent:true,opacity:.72}));bub.position.set(0,.06,.19);b.add(bub);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),new THREE.MeshStandardMaterial({color:'#fff3c0',emissive:'#ffe08a',emissiveIntensity:1}));core.position.copy(bub.position);b.add(core);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.03,8),new THREE.MeshStandardMaterial({color:'#c9ccd8'}));cap.position.set(0,.14,.19);b.add(cap);
  return g;}
/* 목에 걸기(game/mission item.wear): 목걸이 + 숨방울 막. 한 번만 단다(다시 불러도 그대로) */
function wear(WL,THREE){const U=WL.userData;if(U.breathBubble)return;let neck=null,head=null;WL.traverse(o=>{if(o.isBone&&o.name==='neck')neck=o;if(o.isBone&&o.name==='head')head=o;});if(!neck||!head)return;
  const n=necklace(THREE,{held:true});n.position.set(0,-.36,.0);neck.add(n);
  const mat=new THREE.MeshBasicMaterial({color:'#bfe8ff',transparent:true,opacity:.018,depthWrite:false}); /* 막은 거의 안 보이게(2026-11-10 — 하얗고 뿌옇게 떠서 몸집이 커 보이고 시야를 가렸다), 테두리 빛만 은은하게 */mat.userData.noStorybook=true;
  const bubble=new THREE.Mesh(new THREE.SphereGeometry(.72,28,20),mat);bubble.position.set(0,.06,-.06);bubble.renderOrder=5;head.add(bubble);
  const rim=new THREE.Mesh(new THREE.SphereGeometry(.735,28,20),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{},
    vertexShader:'#include <common>\nvarying float vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 N=normalize(mat3(modelMatrix)*normal),V=normalize(cameraPosition-w.xyz);vF=pow(1.-abs(dot(N,V)),4.2);gl_Position=projectionMatrix*(wlBend.x>0.?viewMatrix*wlBent(w):viewMatrix*w);}',
    fragmentShader:'varying float vF;void main(){gl_FragColor=vec4(vec3(.62,.86,1.)*vF*.3,1.);}'}));rim.position.copy(bubble.position);rim.renderOrder=6;head.add(rim);
  U.breathBubble={necklace:n,bubble,rim};}
/* 다시 플레이(장소 고르기로 회색 정원을 처음부터): 차고 있던 목걸이·숨방울을 벗김 — 처음 온 것처럼 다시 줍게 */
function unwear(WL){const U=WL.userData,b=U.breathBubble;if(!b)return;for(const o of [b.necklace,b.bubble,b.rim])if(o&&o.parent)o.parent.remove(o);U.breathBubble=null;}
const PLANET=(c,extra='')=>`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${c}" stroke="#4a2a2a" stroke-width="2"/>${extra}</svg>`;
export default {
  id:'infinite-space',
  title:'무한 우주',
  name:'무한 우주', // 엔딩 큰 제목 '무한 우주 탐방 끝'(game/finale — '{name} 탐방 끝')
  letterColors:['#BFC3CC','#D9704A','#7FB6E8','#C9A6E0','#9BD46B'],
  /* '우'의 ㅇ = 고리 달린 작은 토성(2026-11-07 — 따로 떠 있던 토성 장식 대신, 글자 장식은 하나): game/titlescreen glyphize가 '우' 칸의 위쪽(ㅇ)을 잘라 숨기고
     아래 ㅜ 획은 글자 그대로 두며 이 그림을 ㅇ 자리에 얹는다. 금빛 몸통 + 비스듬한 고리(뒤 반은 몸통 뒤, 앞 반은 앞), 글자와 같은 갈색 테두리(#4a2a2a, .045em)·
     아래로 밀린 입체 그림자(.085~.13em)·흐린 그림자. 천천히 돎(고리가 눕혔다 세웠다 + 몸통 줄무늬가 흐름), 고리에 가끔 빛이 스치고 작은 반짝이.
     엔딩 큰 글자 '무한 우주 탐방 끝'도 같은 방식(game/finale). 읽어 주기·페이지 제목은 '무한 우주' 그대로 */
  titleGlyph:{ch:'우',cut:'.52em',gx:'50%',gy:'.278em',gw:'.92em',gh:'.63em',svg:id=>{
    const INK='#4a2a2a',spin=`<animateTransform attributeName="transform" type="scale" values="1 1;1 .68;1 1" dur="7s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
    const ring=(half,body)=>`<g transform="translate(66 45) rotate(-17)"><g>${spin}${body(half?'M-66 0A66 17 0 0 0 66 0':'M-66 0A66 17 0 0 1 66 0')}</g></g>`;
    const inkRing=w=>d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
    const goldRing=d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe08a" stroke-width="6.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d6a744" stroke-width="1.8" transform="scale(.9)"/>`;
    const shadow=dy=>`<g transform="translate(0 ${dy})">${ring(0,inkRing(13))}<circle cx="66" cy="45" r="37.6" fill="${INK}"/>${ring(1,inkRing(13))}</g>`;
    return `<svg viewBox="0 0 132 90" aria-hidden="true"><defs><clipPath id="${id}c"><circle cx="66" cy="45" r="31"/></clipPath></defs>`+shadow(19)+shadow(12.5)+
      ring(0,goldRing)+`<circle cx="66" cy="45" r="37.6" fill="${INK}"/><circle cx="66" cy="45" r="31" fill="#f2c24f"/><g clip-path="url(#${id}c)"><g><animateTransform attributeName="transform" type="translate" values="-7 0;7 0;-7 0" dur="9s" repeatCount="indefinite"/>`+
      `<path d="M26 33q40 7 80 0M24 49q42 6 84 0M30 62q36 5 72 0" stroke="#d29a35" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M28 41q38 4 76 0" stroke="#ffe7a6" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`+
      `<ellipse cx="53" cy="29" rx="14" ry="7.5" fill="#fff6d6" opacity=".55" transform="rotate(-25 53 29)"/></g>`+
      ring(1,d=>goldRing(d)+`<path d="${d}" fill="none" stroke="#fffbe8" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="12 260" opacity="0"><animate attributeName="stroke-dashoffset" values="40;-200" dur="4.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.95;0" keyTimes="0;.55;.7;1" dur="4.6s" repeatCount="indefinite"/></path>`)+
      `<g transform="translate(116 56)"><g opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.8;.88;1" dur="4.6s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;.3;1.15;.4" keyTimes="0;.8;.88;1" dur="4.6s" repeatCount="indefinite"/>`+
      `<path d="M0-11L2.4-2.4 11 0 2.4 2.4 0 11-2.4 2.4-11 0-2.4-2.4Z" fill="#fff4b8" stroke="${INK}" stroke-width="1.6"/></g></g></svg>`;}},
  /* 행렬 행성 굴리기(장식 그림 없이 css만 — titleDeco는 css만 씀) */
  titleDeco:{css:`#wlTitle .march i{animation:none!important}
#wlTitle .march i svg{animation:spRoll 1.9s linear infinite}
@keyframes spRoll{to{transform:rotate(360deg)}}`},
  /* 점선 위 행렬: 작은 행성 다섯(회색 달·주황 화성·연보라 금성·금빛·줄무늬)이 차례로 데굴데굴 */
  parade:{svgs:[
      PLANET('#BFC3CC','<circle cx="9" cy="9" r="2.2" fill="#9a9eaa"/><circle cx="15" cy="15" r="1.6" fill="#9a9eaa"/>'),
      PLANET('#D9704A','<path d="M5 10q7 2 14-1" stroke="#a84c2c" stroke-width="1.6" fill="none"/>'),
      PLANET('#C9A6E0','<path d="M4 13q8-3 16 1" stroke="#9a78b4" stroke-width="1.6" fill="none"/>'),
      PLANET('#F2C14E','<circle cx="14" cy="9" r="2" fill="#fff1b0"/>'),
      PLANET('#7FB6E8','<path d="M3.5 9h17M3 13h18M4.5 17h15" stroke="#4a7cc8" stroke-width="1.6"/>')],
    n:10,w:22,h:22,gap:'2.2rem',color:'#fff',sec:11,hop:.35},
  intro:['외계인 탈을 쓰고 나침반을 따라온 탐험가 원더룹이','빈 우주 지도를 채우러 떠나요'],
  startColor:'#9BD46B',
  /* 배경 루프: 작은 행성을 바깥에서 — 카메라가 원더룹에서 멀리(26m) 있으면 그 아래 땅은 행성 둘레를 따라 넘어가 공 모양이 다 보인다 */
  backdrop:{zone:'space-garden',at:[0,3,8],r:34,h:2,bob:[1,.25],speed:.06,a0:.4,
    show:{at:[0,9],az:.3}},
  /* 우주 날씨(game/weather): 맑은 별빛·유성우·오로라·성운 노을 — 비·천둥 없음. 공간음: 잔잔한 우주 웅웅거림, 유성우는 먼 쉬익 */
  weathers:['starlight','meteor','aurora','nebula'],
  ambience:{starlight:'space',meteor:'meteor',aurora:'space',nebula:'space'},
  talModel:'alien',talLabel:'외계인 탈',
  talColors:[['연두 외계인','#9bd46b','#6f9e48'],['연보라 외계인','#c9a6e0','#9a78b4'],['하늘 외계인','#8cc8ec','#5f9cc4'],['회색 외계인','#bfc3cc','#868a96']],
  guide:{text:'여왕개미의 나침반 바늘이 하늘을 가리킨 밤, 외계인 탈을 쓰고 우주로 날아온 탐험가 원더룹이에요. 낯선 행성도 두 발로 걸어 보는 걸 좋아해요.',goal:'행성을 하나씩 걸어 빈 우주 지도를 채우고, 목성까지 가 보기'},
  /* 세계 물건(가방): 달떡 — STAGE 1 떡방아(js/zones/space/garden.js). bagOnly: 탐험 준비 장식 목록에는 넣지 않음.
     STAGE 4 연결 메모(share): 친구들이 모였을 때 나눠 먹는 장면에서 쓸 예정 — flags['item:infinite-space:dalddeok']로 가졌는지 본다 */
  items:[{id:'dalddeok',name:'달떡',stage:1,bagOnly:true,share:'stage4-friends',where:'회색 정원 떡방아',icon:()=>ICON_CAKE(),
    desc:'낮은 중력에서 둥실둥실 찧은 쫀득한 달떡. 친구들이 모이면 나눠 먹어요.'},
    /* 파란 노을 유리 조각 — STAGE 2 보답(삐삐가 줌, js/zones/space/mars.js). STAGE 4 연결 메모(share): 햇빛 한 줌을 담는 '파란 노을 유리병'이 될 예정(기획서 마지막 선물) */
    {id:'bluesunset-glass',name:'파란 노을 유리 조각',stage:2,bagOnly:true,share:'stage4-bottle',where:'붉은 모래 언덕 파란 노을',icon:()=>glassIcon(),
    desc:'화성의 파란 노을빛을 닮은 유리 조각. 삐삐와 둥둥이 노을을 같이 본 날 고맙다며 줬어요.'},
    /* 햇빛 한 줌 — STAGE 4 마지막 선물(js/zones/space/jupiter.js 큰 획득): 파란 노을 유리 조각에 폭풍의 눈으로 내려온 햇빛을 담음 */
    {id:'sunlight',name:'햇빛 한 줌',stage:4,bagOnly:true,where:'붉은 폭풍 한가운데',icon:()=>glassIcon(),
    desc:'파란 노을 유리에 담은 햇빛 한 줌. 43분 동안 먼 길을 달려온 빛이에요.'}],
  /* 만난 친구 카드(game/profile — 스테이지마다 같은 목록을 써서 '만난 친구 n/m'이 세계 전체 수). 문구는 기획서 '주민 소개 카드' */
  cards:{bobo:{name:'보름 할아버지',where:'회색 정원',intro:'발자국으로 지도를 그리는 달토끼',likes:'아직 아무도 안 가 본 빈칸',quote:'여긴 바람이 없어서, 걸은 길이 아주 오래오래 남는단다.',bg:'#dfe1f2',portrait:{side:.5,lift:.1}},
    /* 아기 토끼 셋은 카드 한 장(2026-11-10 — 가방 '만난 친구'에 기록되게): 셋 가운데 누구든 처음 이야기하면 */
    bunnies:{name:'아기 토끼들',where:'회색 정원',intro:'보름 할아버지 마을에서 둥실둥실 뛰노는 콩콩·몽실·보슬',likes:'떡방아 구경',quote:'여기선 톡 뛰면 한참 동안 떠 있어!',bg:'#e6e4f0',portrait:{side:.45,lift:.1}},
    pipi:{name:'삐삐',where:'붉은 모래 언덕',intro:'말이 먼저 도착하는 작은 화성 친구',likes:'파란 노을',quote:'둥둥아! …둥둥아? 내 말 들려?',bg:'#fbe3d2',portrait:{side:.45,lift:.08}},
    /* STAGE 3 구름 행성 — 문구는 기획서 '주민 소개 카드' 그대로 */
    geokkuri:{name:'거꾸리',where:'구름 행성',intro:'해가 서쪽에서 뜨는 곳의 길잡이',likes:'저녁에 뜨는 해',quote:'녕안! 그림자 반대쪽이 앞이야.',bg:'#eadcf6',portrait:{side:.45,lift:.08}},
    munge:{name:'뭉게 문지기',where:'구름 행성',intro:'구름 문을 지키는 잠꾸러기',likes:'긴 낮잠',quote:'드르륵… 음? 누구야…?',bg:'#f0eaf8',portrait:{side:.4,lift:.06}},
    ddo:{name:'또생일',where:'구름 행성',intro:'늘 생일인 꼬마',likes:'초 불기',quote:'오늘 생일이야! 하루가 다 가기 전에 1년이 지나 버렸거든!',bg:'#fde6ee',portrait:{side:.45,lift:.1}},
    toring:{name:'토링',where:'토성 고리 쉼터',intro:'토성 고리를 돌보는 고리지기',likes:'얼음 배 타고 고리 한 바퀴',quote:'내 배 타고 쉬었다 가!',bg:'#dff1fb',portrait:{side:.45,lift:.08}}, /* 글 확정(2026-11-26), 모델은 임시 */
    dungdung:{name:'둥둥',where:'붉은 모래 언덕',intro:'말이 늦게 도착하는 키 큰 화성 친구',likes:'삐삐와 보는 노을',quote:'내 대답은 늘 조금 늦게 도착해.',bg:'#f3d6c8',portrait:{side:.45,lift:.06}}},
  /* 가방 '숨겨진 비밀·발견'(game/front — flag는 구역이 켜는 발견 깃발, note = 덧붙는 한 줄) */
  finds:[{flag:'secret:infinite-space:telescope',name:'망원경으로 본 목성',where:'회색 정원',text:'목성의 붉은 폭풍은 지구보다 커요. 그런데 조금씩 작아지고 있대요.'},
    {flag:'secret:infinite-space:icecave',name:'그늘 분화구의 얼음 동굴',where:'회색 정원',text:'햇빛이 한 줄기도 들지 않아 얼음이 녹지 않고 오래오래 남은 곳이에요.'},
    {flag:'secret:infinite-space:marssound',name:'화성의 두 가지 소리 빠르기',where:'붉은 모래 언덕',text:'화성에선 높은 소리가 낮은 소리보다 조금 빨리 달려요.'},
    {flag:'secret:infinite-space:bluesunset',name:'화성의 노을은 파래요',where:'붉은 모래 언덕',text:'해 질 녘엔 해 둘레가 파랗게 물들어요.'},
    {flag:'secret:infinite-space:volcano',name:'큰 화산 꼭대기',where:'붉은 모래 언덕',open:'화산 꼭대기에 올라가면 알게 돼요', /* open: 숨겨진 비밀이 아니라 꼭 지나가는 발견(2026-11-13 — 깃발을 꽂아야 금성으로 떠남) */text:'태양계에서 가장 높은 화산, 올림푸스 산이에요. 경사가 아주 완만한 방패 모양이고, 꼭대기에 거대한 분화구가 있어요.',note:{flag:'mars:flag',text:'깃발을 꽂았어요'}},
    {flag:'secret:infinite-space:venussun',name:'해가 서쪽에서 떠요',where:'구름 행성',open:'해돋이 광장에서 해 쪽으로 나가면 알게 돼요',text:'금성은 다른 행성과 거꾸로 돌아서, 해가 서쪽에서 뜨고 동쪽으로 져요.'},
    {flag:'secret:infinite-space:venusair',name:'구름 위는 지구와 비슷해요',where:'구름 행성',open:'구름 끝에서 알게 돼요',text:'금성 땅은 아주 뜨겁지만, 구름 위 높은 곳은 기압과 온도가 지구와 비슷해요.'},
    {flag:'secret:infinite-space:venusday',name:'한 바퀴보다 1년이 먼저 끝나요',where:'구름 행성',open:'또생일의 생일 초를 찾아 주면 알게 돼요',text:'금성이 제자리에서 한 바퀴 도는 데 243일, 해를 한 바퀴 도는 데 225일이 걸려요. 한 바퀴 도는 것보다 1년이 먼저 끝나요.'},
    {flag:'secret:infinite-space:saturnfloat',name:'토성은 물보다 가벼워요',where:'토성 고리 쉼터',open:'토성 고리에서 쉬고 나면 알게 돼요',text:'토성은 태양계에서 유일하게 평균 밀도가 물보다 낮은 행성이에요. 아주 큰 욕조가 있다면 둥둥 뜰 거예요.' /* SPC-RS-008 임시 */},
    {flag:'secret:infinite-space:jupstorm',name:'붉은 폭풍은 지구보다 커요',where:'붉은 폭풍',open:'보름 할아버지와 폭풍을 바라보면 알게 돼요',text:'붉은 폭풍은 지구보다 커요. 아주 오랫동안 불고 있지만, 조금씩 작아지고 있어요.'},
    {flag:'secret:infinite-space:jupbands',name:'줄무늬는 서로 반대로 흘러요',where:'붉은 폭풍',open:'둘째 띠를 건너면 알게 돼요',text:'밝은 띠와 어두운 띠는 반대 방향으로 부는 바람이에요.'},
    {flag:'secret:infinite-space:jupsun',name:'43분 전에 떠난 햇빛',where:'붉은 폭풍',open:'폭풍 한가운데에서 달떡을 나누면 알게 돼요',text:'목성에 닿는 햇빛은 약 43분 전에 해를 떠난 빛이에요. 지구까지는 약 8분이 걸려요.'},
    {flag:'secret:infinite-space:jupaurora',name:'오로라 뒤편',where:'붉은 폭풍',text:'목성의 극지방에는 지구보다 훨씬 강한 오로라가 늘 떠 있어요.'}],
  zones:['space-garden','space-mars','space-venus','space-saturn','space-jupiter'], /* 이 세계의 구역(game/front worldZones — 옷·탈·개미굴 대화창). */
  map:[{name:'회색 정원',zone:'space-garden',planet:'moon'},{name:'붉은 모래 언덕',zone:'space-mars',planet:'mars'},{name:'구름 행성',zone:'space-venus',planet:'venus'},{name:'토성 고리 쉼터',zone:'space-saturn',rest:true,planet:'saturn'},{name:'붉은 폭풍',zone:'space-jupiter',planet:'jupiter',last:true}], /* planet = travel.map.bodies id(탐험 지도 game/places의 행성 그림·갈 구역), last = 다른 곳을 모두 다녀와야 열림 */ /* rest: 번호 없는 쉼터(토성 — 2026-11-24 본편) — 아직 없는 곳은 zone null */
  /* 첫 화면·탐험 준비 곡(game/music 형식): 느린 72bpm, 패드 + 종 아르페지오 + 반짝이 — 잔잔하고 넓게 */
  /* 목소리(2026-11-15 — docs/voice/README.md): 대본 목록 docs/voice/script.csv의 번호 SPC-…, 파일 assets/voice/space/<번호>.mp3. stages = 구역마다 미리 읽을 스테이지 */
  voice:{dir:'space',stages:{'space-garden':'S1','space-mars':'S2','space-venus':'S3','space-saturn':'RS','space-jupiter':'S4'}},
  music:{id:'space-title',song:{name:'무한 우주 타이틀',bpm:72,lead:'celesta',noVary:true,
    bars:[45,41,43,40,45,41,38,40].map((r,i)=>{const q=[3,4,4,3,3,4,4,4][i];return {bass:r,pad:[r+24,r+24+q,r+31]};}),
    mel:[[76,null,null,79,81,null,null,null],[77,null,76,null,72,null,null,null],[74,null,null,79,83,null,81,null],[79,null,null,null,76,null,null,null],
         [76,null,79,null,84,null,83,81],[81,null,null,77,76,null,null,null],[74,null,77,null,81,null,79,null],[76,null,null,null,null,null,null,null]],
    parts:{mel:{v:.1},pad:{v:.02},bass:{v:.12,pat:[0,null,null,null,7,null,null,null]},sparkle:{p:.05,v:.035}}}},
  /* 모험 시작 연출 — 글자만(음성은 나중에). 카메라는 작은 행성 둘레를 천천히(멀리서 → 가까이) */
  introNarration:[
    {text:'개미굴을 빠져나온 밤, 여왕개미의 나침반 바늘이 땅이 아니라 하늘을 가리켰어요. 바늘을 따라 도착한 곳은 끝이 보이지 않는 무한 우주예요.',cam:{at:[0,-4,8],r:32,h:10,a:[.3,.75],speed:.06,bob:[1,.25]}},
    {text:'외계인 탈을 쓴 원더룹이 내려앉은 작은 회색 행성에는, 발자국으로 지도를 그리는 달토끼 보름 할아버지가 살고 있었어요.',cam:{at:[1.2,1,5.5],r:9,h:3.6,a:[.9,1.35],speed:.06,bob:[.3,.3]}},
    {text:'할아버지의 지도에는 아직 빈칸이 많아요. 행성을 하나씩 걸어 빈칸을 채우고, 커다란 줄무늬 행성까지 가 보는 거예요.',cam:{at:[0,1,6],r:22,h:9,a:[1.5,2.0],speed:.06,bob:[.6,.25]}}],
  /* 첫 미션 — 숨방울 목걸이(시간 제한·실패 없음). 2026-11-17: 시작 자리 바로 앞에 떠 있어 시작하면 바로 줍고 참(quick) — 자리는 구역(garden.js NECK)이 넣음 */
  /* 전체 완료(2026-11-29 — 한곳): 이 구역을 끝내면 '모두 마침'(flags 'done:<세계 id>' — 일반 사용자에게 '장소 고르기'가 보이는 조건). 2026-12-18 목성 본편이 생겨 'space-jupiter' */
  finalZone:'space-jupiter',
  /* 다시 플레이(장소 고르기): 구역마다 '처음 온 것처럼' 되돌릴 깃발 — 끝이 ':'이면 그 글로 시작하는 것 모두. 모은 것은 game/state keep에 남는다 */
  replay:{'space-garden':['space:','clear:space-garden','talk:space-garden:','have:infinite-space:necklace','item:infinite-space:dalddeok','secret:infinite-space:icecave','secret:infinite-space:telescope','meet:infinite-space:bobo','meet:infinite-space:bunnies','moon:bgm-intro'],
    'space-mars':['mars:','clear:space-mars','talk:space-mars:','item:infinite-space:bluesunset-glass','secret:infinite-space:marssound','secret:infinite-space:bluesunset','secret:infinite-space:volcano','meet:infinite-space:pipi','meet:infinite-space:dungdung'],
    'space-venus':['venus:','clear:space-venus','talk:space-venus:','secret:infinite-space:venussun','secret:infinite-space:venusair','secret:infinite-space:venusday','meet:infinite-space:geokkuri','meet:infinite-space:munge','meet:infinite-space:ddo'],
    'space-saturn':['rest:','clear:space-saturn','talk:space-saturn:','secret:infinite-space:saturnfloat','meet:infinite-space:toring'],
    'space-jupiter':['jup:','clear:space-jupiter','talk:space-jupiter:','secret:infinite-space:jupstorm','secret:infinite-space:jupbands','secret:infinite-space:jupsun','secret:infinite-space:jupaurora','item:infinite-space:sunlight']},
  firstMission:{
    item:{id:'necklace',name:'숨방울 목걸이',at:[-3.2,-15.2],y:.9,pickR:1.5,icon:()=>ICON_NECK(),model:necklace,wear,unwear,getScale:1.3,getTop:1.9,
      desc:'숨 쉴 공기를 동그랗게 담아 두는 목걸이. 걸면 탈 둘레에 옅은 숨방울 막이 생겨요.',where:'회색 정원에 도착하자마자'},
    quick:true, /* 2026-11-17: 시작 자리 바로 옆 — 시작하면 바로 줍고 참(미션 카드·길 안내 없음, game/mission) */
    quest:'',
    got:{title:'숨방울 목걸이를 찼어요!',text:'탈 둘레에 숨방울 막이 생겼어요',narration:'숨방울 목걸이를 찼어요! 이제 숨 쉴 걱정 없이 회색 정원을 둘러볼 수 있어요.'},
    next:''},
  controlsNote:{
    keys:[['Space','둥실 뛰기 — 중력이 약해서 높이 떠올라 천천히 내려와요']],
    talk:'보름 할아버지 가까이에서 나타나요(다시 말 걸 때)',
    touch:[['점프','둥실 뛰기 — 높이 떠올라 천천히 내려와요']],
    play:'바람이 없는 행성이라 걸은 발자국이 그대로 남아요. 빛기둥과 발밑 동그라미 길이 다음에 갈 곳을 알려 줘요. 떡방아·망원경·높은 바위를 차례로 해 보고, 얼음 동굴을 지나 빛기둥 출구로 가요.'},
  /* 스테이지 빛(game/stage): 회색 정원 — 연보라 하늘빛·연보라 땅 반사(그늘이 연보라), 해는 따뜻하고 강하게(공기가 없어 그림자가 또렷) */
  stages:{'space-garden':{label:'회색 정원(우주)',light:{hemi:'#d2c6ea',ground:'#7a64a2',level:.82,sun:1.1,k:.7}}},
  finale:{gift:null,vehicle:null,miniature:null,endBackdrop:null},
  cert:null,
  icons:{map:ICON_MAP,necklace:ICON_NECK},
  /* 스테이지 이동 연출(game/travel — 공통 틀, 2026-11-09): 이동 테마 파일 자리(없으면 코드로 만든 임시 테마), 우주 지도 장면의 행성(해에서 가까운 차례 — 미니어처처럼 한눈에),
     구역 사이 예고 한 줄(나레이션 자리 — 지금은 자막만), 지나온 스테이지에서 발견한 것(flag가 켜진 것만 작은 그림으로) */
  /* 이동 테마 = 수노 '02.무한우주_이동 테마(오르골 왈츠)'(2026-11-09, 원본 WAV는 wonderloop-studio/infinite-space/audio/) — D장조 3/4, 0:13 현악 합류 → 0:17~0:28 절정 → 0:32 E♭으로 비켜 갔다
     0:33.5 D장조로 해결 → 0:37까지 울림. 한 마디 1.3765초(한 박 0.459초), 마디 자리 12.35초 기준, 늘이거나 줄이는 자리는 절정 안 24.74초 마디 경계 */
  travel:{order:['space-garden','space-mars','space-venus','space-saturn','space-jupiter'], /* 다녀오는 순서(우주 지도: 지난 길·발자국 도장) */theme:{file:'assets/audio/travel-theme.mp3',lufs:-13.1,from:13,to:37,resolve:33.5,bar:1.3765,beat0:12.35,jumpAt:25},
    map:{bodies:[{id:'sun',name:'해',color:'#F6C85A',r:.06,glow:true},{id:'venus',name:'금성',color:'#C9A6E0',r:.05,zone:'space-venus'},{id:'moon',name:'달',color:'#BFC3CC',r:.05,zone:'space-garden'},
      {id:'mars',name:'화성',color:'#D9704A',r:.058,zone:'space-mars'},{id:'jupiter',name:'목성',color:'#E9C49A',r:.085,zone:'space-jupiter'},{id:'saturn',name:'토성',color:'#E8D29A',r:.068,ring:true,zone:'space-saturn'}]},
    lines:{'space-garden>space-mars':{id:'travel-moon-mars',text:'저 붉은 행성에선 노을이 파랗대요.'},'space-mars>space-venus':{id:'travel-mars-venus',text:'저 구름 행성에선 해가 서쪽에서 뜬대요.'},'space-venus>space-saturn':{id:'travel-venus-saturn',text:'저 고리 행성의 고리는 얼음 조각들로 되어 있대요.'},'space-saturn>space-jupiter':{id:'travel-saturn-jupiter',text:'[임시] 저 줄무늬 행성의 붉은 점은 지구보다 큰 폭풍이래요.' /* SPC-TR-006 임시 */}},
    facts:{'space-garden':[{flag:'have:infinite-space:necklace',img:()=>ICON_NECK()},{flag:'secret:infinite-space:icecave',img:()=>ICON_ICE()},
      {flag:'secret:infinite-space:telescope',img:()=>ICON_SCOPE()},{flag:'item:infinite-space:dalddeok',img:()=>ICON_CAKE()}],
      'space-mars':[{flag:'secret:infinite-space:bluesunset',img:()=>ICON_DUSK()},{flag:'secret:infinite-space:marssound',img:()=>ICON_VOICE()}]}},
};
