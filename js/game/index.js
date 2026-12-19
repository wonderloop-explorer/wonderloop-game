/* 원더룹 — 게임 공통 시스템 묶음 (js/game/)
   core 게임 시간·소리 시점 기록·막힘 / sound 효과음·대사·나레이션 / ui 화면 카드·안내 표시 / dialog 대화·혼잣말 / events 이벤트 줄·트리거 / state 진행 상태 / title 타이틀·엔딩 로고 / codex 도감·숨겨진 비밀·엔딩 / lamps 등불(가짜 빛, 진짜 조명은 가까운 것만) / items 아이템(받기·다음 세계로) / hud 이야기 시계(남은 잎 카운터) / occlude 원더룹을 가리는 캐릭터를 반투명하게 / sky 하늘과 시간 흐름(낮 → 해 질 녘 → 밤) / fx 빛 입자·무리(같은 모델 여러 개) / profile 캐릭터 소개 카드(도감 대신, 처음 이야기한 뒤 한 번) / interact 손으로 하는 상호작용(누르면 걸어가서 손 동작) / course 통과 링(체크포인트) / ride 탈것(정해진 길로 태워 옮기기) / companion 따라오는 동행 / controls 조작(키보드·마우스·휴대폰 조이스틱 — 개미굴 편 그대로)
   이 폴더는 three와 서로만 가져다 쓴다(02~08·구역 모듈이 가져다 쓴다). 08이 initGame()으로 장면을 넘기고 매 프레임 updateGame(dt)을 부른다.
   구역을 떠날 때 clearZoneGame()이 그 구역의 NPC·트리거·이벤트 줄을 비우고 배경음을 서서히 멈춘다(02 unloadZone). */
import {clearReact,initReact,tickReact} from './react.js';
import {clearItemGet,initItemGet,tickItemGet} from './itemget.js';
import {clearStage,initStage,setStageZone,tickStage} from './stage.js';
import {clearStealth,initStealth,setStealthZone,tickStealth} from './stealth.js';
import {clearFinale,initFinale,tickFinale} from './finale.js';
import {clock,cues,tickCore,wait as coreWait} from './core.js';
import {bed,stopAll,tickBed,tickNarration,voiceGag} from './sound.js';
import {clearDialog,clickNPC,initDialog,setDialogZone,tickDialog,talkNPC} from './dialog.js';
import {clearEvents,initEvents,tickEvents} from './events.js';
import {clearCards,setPrompt,setQuest,tickCut} from './ui.js';
import {clearSpots,initCodex,tickCodex} from './codex.js';
import {clearOcclude,initOcclude,pieceHits,pieceHook,tickOcclude,tickPieces} from './occlude.js';
import {clearInteract,initInteract,tickInteract} from './interact.js';
import {clearCourse,initCourse,tickCourse} from './course.js';
import {clearRide,initRide,tickRide} from './ride.js';
import {clearCompanions,initCompanions,tickCompanions} from './companion.js';
import {clearControls,initControls} from './controls.js';
import {clearProfile,initProfile,meet as profileMeet,seen as profileSeen} from './profile.js';
import {initFront} from './front.js';
import {clearGoal,initGoal,tickGoal} from './goal.js';
import {clearMission,initMission,tickMission} from './mission.js';
import {applyZone as weatherZone} from './weather.js';
import {clearIncident,initIncident,tickIncident} from './incident.js';
import {clearFloat,initFloat,tickFloat} from './float.js';
import {band,initLayout,layoutNow,tickLayout} from './layout.js';
import {faceHook,heroSpeaking,lineInfo,speaking,talking} from './dialog.js';
import {uiHooks} from './ui.js';
/* view.camera: 구역 코드가 화면 방향을 알아야 할 때(예: 동행 NPC가 카메라에서 보이는 쪽으로 따라오기)
   view.focus({at:[x,y,z], from:[x,y,z]?, dist, sec}): 따라가기 카메라가 sec초 동안 at을 비췄다가 돌아온다(미션 장소 알려 주기, 2026-11-02).
     from이 없으면 원더룹 쪽에서 dist(기본 7)만큼 떨어져 비스듬히 내려다본다. 들어갈 때·돌아올 때 0.45초씩 부드럽게(08 따라가기 카메라가 섞는다).
   view.hold(fn): fn()이 {at,from}을 돌려주는 동안 그 자리에서 비춘다(짧은 연출 — 이슬방울 따라가기) — null을 돌려주거나 hold(null)이면 원래 카메라로.
   focus·hold는 짧은 연출에만 쓴다. 플레이어가 화면을 끌거나 확대·축소하면 08이 바로 끝내고 지금 자리에서 조작을 넘겨준다.
   view.start({from,at}): 탈것·활공처럼 오래 가는 장면의 처음 각도 — 따라가기 카메라가 0.8초에 걸쳐 from 쪽(at 기준 방향·거리, at이 없으면 원더룹)으로 돌아간 뒤 그대로 둔다.
     그 뒤로는 플레이어가 끌기·두 손가락·휠로 마음대로 돌리고, 손을 떼도 그 각도를 지킨다(카메라 규칙, CLAUDE.md)
   focus는 Promise — 카메라가 원더룹 쪽으로 돌아왔을 때(또는 플레이어가 만져 끝냈을 때·다른 연출로 바뀌었을 때) 끝난다.
   steps(f1, f2, …): 카드·연출을 줄 세우기(2026-11-02 — 사공 대화 뒤 소개 카드·미션 카드·클로버 카메라가 한꺼번에 떠서 카드를 보는 사이 카메라 연출이 지나갔다).
     함수마다 Promise(카드 ui.notice·itemCard·profile.meet, view.focus, dialog.say 등)를 돌려주면 그것이 끝나야 다음을 부른다. 구역을 바꾸면 남은 단계는 버린다. */
let REQ=null,STEPS=0;
const view={camera:null,aim:null,
  get req(){return REQ;},set req(v){const o=REQ;REQ=v;if(o&&o!==v&&o.done)o.done();}, // 끝나거나 바뀌면 앞 연출의 Promise를 끝낸다
  start({from,at=null}){view.aim={from,at,t:0};},
  focus({at,from=null,dist=7,sec=2}){return new Promise(done=>{view.req={at,from,dist,sec,t:0,done};});},
  hold(fn,o){view.req=fn?{fn,t:0,snap:!!(o&&o.snap),orbit:!!(o&&o.orbit)}:null;}}; /* orbit(2026-12-19 — 엔딩 화면): 플레이어가 끌기·방향키로 돌려도 풀리지 않고 보는 점 둘레로 좌우로만 돎(화면 속 높이·거리는 그대로) */ // snap: fn이 지금 카메라 자리에서 시작할 때 — 섞지 않고 바로 그 길로(섞으면 곧은 선으로 질러가 원더룹 머리를 뚫었다, 2026-11-05)
/* 대화 카메라(2026-11-10 — 모든 세계): 등 뒤 카메라 그대로면 상대 얼굴(특히 키 큰 주민)이 원더룹 탈에 가려졌다 → 대화가 시작되면 두 얼굴이 다 보이는 옆 사선으로 부드럽게 옮기고(view.hold),
   끝나면 원래 카메라로. 지금 카메라에 가까운 쪽 옆으로, 원더룹 조금 뒤에서(상대 얼굴 3/4 + 원더룹 옆얼굴), 거리는 둘 사이 거리·상대 키에 맞춰, 세로 화면은 따라가기처럼 멀리.
   플레이어가 카메라를 만지면 08이 연출을 끝내고 넘겨줌(그 대화 동안 다시 잡지 않음). 벽이 있는 방(방 카메라에 가로 범위)·촬영 모드는 하지 않음.
   view.pairCam(root, 머리 높이)는 구역 이야기 장면(혼잣말 줄로 진행하는 대화)이 같은 구도를 쓸 때 — hold에 넘길 함수를 돌려준다 */
let HERO=null,TC=null,MEET_T=-9;const PB={key:null,run:0,sg:-1,t:-9,off:0,pick:false};const SHOT_Q=new URLSearchParams(location.search).has('shot');
function pairCam(root,headY=1.4,opt){const cam=view.camera,W=HERO;if(!cam||!W||!root)return null;const Z=window.wlZone&&window.wlZone.cur,A=Z&&Z.areas&&Z.areas[window.wlZone.area];if(A&&A.camera&&A.camera.azimuth)return null;
  /* 2026-11-11 다시: 두 사람의 몸 전체(발 ~ 머리 위)가 화면 띠(맨 위 단추 줄 아래 ~ 내려간 대화창 위) 안에 들어오는 가장 가까운 거리 — 키 큰 상대(둥둥)는 저절로 더 멀리.
     방향은 둘을 잇는 선의 옆에서 상대 쪽으로 PHI만큼 돌아간 사선 → 원더룹 얼굴이 옆모습보다 더 보이고(얼굴·카메라 방향 내적 ≈ sin PHI + 여유), 상대는 옆모습.
     (예전엔 '낮은 쪽 얼굴을 화면 위 38%에'를 거리로 풀어서 띠가 좁으면 19m까지 물러났고, 원더룹 조금 뒤에서 봐 탈 뒤통수 쪽이 보였다.)
     옆(왼쪽·오른쪽)은 처음에 한 번 지금 카메라에 가까운 쪽으로 정하고, 자리는 매번 다시 계산(말 걸 때 아직 움직이던 주민을 따라감) */
  /* 2026-11-11 더함(아기 토끼처럼 키 작고 움직이던 상대): ① 두 사람은 화면 가로 가운데 70% 안에(몸 너비까지) ② 둘 사이가 벌어져 있으면(말 걸 때 뛰던 토끼가 2~3m 떨어져 멈춤) 멀리 물러나는 대신
     사선을 더 틀어(PHI .3 → 1.05) 화면에서 둘을 가까이 붙임 — 세로 화면은 가로 시야가 좁아 그대로 물러나면 19m 상한에 걸려 둘이 양 끝으로 잘렸다 ③ 키 작은 상대는 카메라를 낮춰 눈높이 가까이
     ④ 옆·사선 네 자리(지금 카메라 쪽 옆 → 반대쪽 옆, 각각 보통 사선 → 더 튼 사선) 가운데 큰 것(집·큰 바위)이 끼지 않는 첫 자리 */
  /* 말하는 쪽 얼굴 우선(2026-11-11): 사선은 '듣는 쪽 어깨' 쪽으로 — 주민이 말하면 원더룹 쪽(sg −1), 원더룹 줄이면 주민 쪽(sg +1)으로 0.25라디안. 둘은 몸을 카메라 쪽으로 열어 선다(game/dialog tickFace)
     → 말하는 쪽 얼굴 3/4, 듣는 쪽 옆모습 조금 넘게. 말하는 사람이 바뀌면 카메라가 천천히 반대쪽 어깨로 넘어간다 */
  /* 세로 화면 대화 구도(2026-11-28 — 휴대폰 녹화: 한 명이 화면 끝에 반쯤 잘리거나 원더룹 탈이 화면 절반을 덮음. 규칙 docs/series-rules.md '세로 화면 대화 구도'):
     ① 두 사람 몸 전체가 화면 가로 안쪽 8% 여백 안 — 탈 너비(반지름 0.64m)와 상대 몸 너비를 따로 재고, 보는 점을 둘의 '몸 가장자리' 가운데로 옮김(예전엔 두 발 사이 가운데라 큰 탈 쪽이 가장자리에 붙었다)
     ② 나란히 서서 안 들어가면 더 물러나지 않고 듣는 쪽 어깨 너머로 비스듬히(사선을 더 틂 — 둘이 화면에서 앞뒤로 겹치지 않는 각도까지만) ③ 원더룹 탈이 화면 가로의 45%를 넘지 않는 거리(가까이 붙어 선 장면)
     가로 화면은 예전 그대로. opt.face 'hero'|'npc' = 말하는 사람과 상관없이 그쪽 얼굴이 보이는 어깨로(구역이 대사마다 구도를 바꿀 때) */
  const P=W.position;let side=0,B=null,phi=-.25,phiMin=.25;/* 원더룹 얼굴(2026-11-29 — 세로 화면: 어깨 너머 구도가 늘 원더룹 등 뒤라 뒷모습만 이어졌다): 줄이 바뀔 때 어깨를 정한다 — 말하는 사람 얼굴이 보이게 듣는 쪽 어깨 너머가 기본이되,
     원더룹이 말하는 줄 · 카메라를 보는 리액션 중 · 처음 만난 직후(친구 카드 3초 안)의 첫 줄 · 구역이 표시한 줄(say cam:'hero' — 작별) 은 원더룹 얼굴 쪽, 원더룹 뒷모습 줄은 연달아 둘까지(셋째 줄은 얼굴 쪽) */
  let firstLn=true,lastT=null,lastD=0,lastFy=null;const MEETQ=clock.t-MEET_T<3; /* 줄 세기 PB는 대화 카메라를 줄마다 새로 만드는 구역도 있어 모듈에서(4초 넘게 대사가 없으면 처음부터) */
  const o={at:[0,0,0],from:[0,0,0]},FACE=opt&&opt.face,HWh=.66,HWn=Math.min(.72,Math.max(.36,headY*.42)); /* 몸이 넓은 주민(거꾸리)이 카메라 가까운 쪽에 설 때도 여백 안 */
  return ()=>{root.updateWorldMatrix(true,false);const e=root.matrixWorld.elements,nx=e[12],ny=e[13],nz=e[14];let ax=nx-P.x,az=nz-P.z;const sep=Math.hypot(ax,az)||1;ax/=sep;az/=sep;
    const mx=(P.x+nx)/2,mz=(P.z+nz)/2;
    if(!side){side=(((opt&&opt.near?opt.near[0]:cam.position.x)-mx)*-az+((opt&&opt.near?opt.near[1]:cam.position.z)-mz)*ax)<0?-1:1 /* opt.near [x,z](2026-12-01): 지금 카메라 대신 이 점에 가까운 쪽 옆에서(구역이 트인 쪽을 알 때 — 토성 섬은 동쪽에 얼음 뿔이 없다) */;
      const hitN=(sd,ph)=>{let n=0;const ex=mx+(-az*sd*Math.cos(ph)+ax*Math.sin(ph))*13,ez=mz+(ax*sd*Math.cos(ph)+az*Math.sin(ph))*13,dx=ex-mx,dz=ez-mz,L2=dx*dx+dz*dz;
        if(Z&&Z.areas)for(const k in Z.areas)for(const ob of Z.areas[k].obstacles||[]){if(!ob.c||ob.c[2]<.3)continue;const [cx,cz,r]=ob.c;if(Math.hypot(cx-nx,cz-nz)<r+.3||Math.hypot(cx-P.x,cz-P.z)<.2)continue;const big=r>=.9,t=Math.min(big?1:.3,Math.max(.03,((cx-mx)*dx+(cz-mz)*dz)/L2));if(Math.hypot(mx+dx*t-cx,mz+dz*t-cz)<r+(big?.5:.75))n+=big?10:1;}return n;}; /* 큰 것(집·큰 바위)은 카메라까지 가는 길 어디든, 작은 돌(반지름 0.3m~)은 두 사람 바로 앞 4m 안에서만 — 발을 가리는 돌무더기 쪽은 피함 */
      let best=null,bn=1e9;for(const [sd,ph] of [[side,-.25],[-side,-.25],[side,-.7],[-side,-.7]]){const n=hitN(sd,ph);if(n<bn){bn=n;best=[sd,ph];}if(!n)break;}side=best[0];phiMin=Math.abs(best[1]);}
    const px=-az*side,pz=ax*side;
    if(!B)B=band(); /* 화면 띠는 말을 걸 때 한 번만(대화창이 비켜 가며 띠가 바뀌면 카메라와 대화창이 서로 밀어냄) */
    const [fT,fB]=B,top=Math.max(P.y+1.6,ny+headY+.18),bot=Math.min(P.y,ny)-.05,asp=cam.aspect,tf=2*Math.tan((cam.fov||30)*Math.PI/360);
    const Dh=Math.max(5.2,(top-bot)/(Math.max(.2,fB-fT-.1)*.78*tf)),low=Math.min(1,Math.max(0,(headY-.9)/.7)),BW=.72+.3*low /* 두 사람 몸 너비의 절반씩 + 여유 — 키 작은 상대는 몸도 좁다 */,wFit=.70*asp*tf,Dw=ph=>(sep*Math.cos(ph)+BW)/wFit; /* 가로: 둘 사이(화면에 비친 폭) + 몸 너비가 화면 가로 70% 안 */
    const Dt=Math.max(Dh,14.5); /* 이 거리보다 멀어져야 할 때만 사선을 더 틂(상대가 등을 보이게 되니 꼭 필요할 때만) */
    let want=phiMin;const pt=asp<1,tw=tf*asp,wF=.77*tw /* 여백 8%씩 + 가까운 쪽이 조금 크게 보이는 몫 */,Dhood=2*.55/(.43*tw),lapC=Math.acos(Math.min(1,(HWh+HWn+.1)/sep)),need=ph=>(sep*Math.cos(ph)+HWh+HWn)/wF+sep*.5*Math.sin(ph);
    if(pt){const D0=Math.max(Dh,Dhood+sep*.5*Math.sin(phiMin));want=Math.min(phiMin,lapC); /* 붙어 서 있으면 옆에서(사선이면 탈이 상대를 덮음) */
      if(need(want)>D0){const c=(D0*wF-HWh-HWn)/sep;want=Math.max(want,Math.min(1.25,lapC,c>=1?0:Math.acos(Math.max(0,c))));}} /* 멀리 떨어져 선 둘(5m 넘게)은 어깨 너머로 깊게(1.25라디안까지) — 19m 상한에 걸려 한 명이 잘리지 않게 */
    else if(Dw(want)>Dt){const c=(Dt*wFit-BW)/sep;want=Math.max(phiMin,Math.min(.7,c>=1?phiMin:Math.acos(Math.max(.5,c))));} /* 더 틀어도 0.7까지(듣는 쪽이 옆모습 아래로 내려가지 않게 — 몸을 여는 각이 따라감) */
    if(!FACE){const li=lineInfo(),key=li?li.key:null;if(key!=null){if(key!==PB.key){if(clock.t-PB.t>6)PB.run=0;PB.key=key;let s=heroSpeaking()?1:-1; /* 2026-11-29 두 번째: 말하는 사람 얼굴이 먼저 — 주민이 말하는 줄에서 원더룹 얼굴도 보여야 할 때(처음 만난 직후 첫 줄 · 구역이 표시한 줄 cam:'hero'|'both' — 작별·녹음 · 뒷모습 줄이 둘 이어진 다음 줄)는
       주민 어깨 너머(주민 뒷모습)가 아니라 둘을 잇는 선의 바로 옆(s 0)에서 — 둘 다 몸을 카메라로 열어 둘 다 3/4 얼굴(dialog tickFace pair.both). 원더룹이 말하는 줄·리액션 중만 주민 어깨 쪽(s 1) */
      if(s<0&&(li.cam==='hero'||li.cam==='both'||(firstLn&&(MEETQ||clock.t-MEET_T<4))||PB.run>=2))s=0;if(!pt)s=0; /* 가로 화면(2026-11-29 세 번째 — PC도 같은 규칙): 폭이 넉넉하니 모든 줄을 바로 옆에서 — 둘 다 3/4 얼굴(예전: 사선 0.25 + 듣는 쪽은 거의 옆모습·뒷모습) */PB.run=s<0?PB.run+1:0;PB.sg=s;PB.pick=true;}PB.t=clock.t;if(firstLn){phi=PB.sg*Math.min(.25,want);firstLn=false;}}}
    const sg=FACE?(FACE==='hero'?1:FACE==='both'?0:-1):pt&&W.userData.reactFace?1:PB.sg;{const now=clock.t,dq=Math.min(.1,Math.max(0,now-(lastT??now)));lastT=now;const wq=sg===0?0:pt&&sg>0?Math.max(want,Math.min(.8,lapC)):want;if(PB.pick){PB.pick=false;PB.off=0; /* 줄이 바뀔 때: 그 각도에서 소품 조각이 두 사람 머리 앞을 지나가면 각도를 조금 틀어 본다(±0.22 · ±0.42 — 흐리기보다 먼저) */
      const Dl=lastD||12,fyl=lastFy??P.y+2,pts=[[P.x,P.y+1.25,P.z],[nx,ny+headY*.85,nz]];let bn=1e9;for(const of of [0,.22,-.22,.42,-.42]){const ph=sg*wq+of,n=pieceHits([mx+(px*Math.cos(ph)+ax*Math.sin(ph))*Dl,fyl,mz+(pz*Math.cos(ph)+az*Math.sin(ph))*Dl],pts);if(n<bn){bn=n;PB.off=of;}if(!n)break;}} /* 원더룹 얼굴 쪽 줄은 3/4까지 틂 — 나란히 들어가는 사이(둥둥처럼 키 큰 상대)는 사선이 얕아 어깨를 바꿔도 큰 탈의 옆모습뿐이었다 */phi+=(sg*wq+(PB.off||0)-phi)*(1-Math.exp(-dq*4.6));} /* 세로 화면은 시간 기준으로(초당 30장인 휴대폰에서 어깨를 넘어가는 데 두 배 걸렸다) */PAIR.root=root;PAIR.side=side;PAIR.phi=phi;PAIR.hf=pt&&sg>0;PAIR.both=sg===0;PAIR.y=headY;PAIR.t=clock.t;const D=pt?Math.min(19,Math.max(Dh,Dhood+sep*.5*Math.abs(Math.sin(phi)),need(Math.abs(phi)))):Math.min(19,Math.max(Dh,Dw(phi))),my=(top+bot)/2-(.5-((fT+fB)/2-.025))*D*tf; /* 발끝과 대화창 사이에 여유(띠의 5%) — 대화창이 아래에 그대로 있게 */
    const c=Math.cos(phi),sn=Math.sin(phi);let fx=mx+(px*c+ax*sn)*D,fz=mz+(pz*c+az*sn)*D;const fy=my+D*(.045+.075*low);lastD=D;lastFy=fy; /* 키 작은 상대(머리 0.9m)는 카메라를 낮춰 내려다보지 않게 */
    let cx=mx,cz=mz;if(pt){const dx=(fx-mx)/D,dz=(fz-mz)/D,rx=dz,rz=-dx,hr=-(ax*rx+az*rz),sh=(hr<0?-1:1)*(HWh-HWn)/2;cx+=rx*sh;cz+=rz*sh;fx+=rx*sh;fz+=rz*sh;} /* 보는 점: 두 몸 가장자리의 가운데(탈이 넓은 만큼 원더룹 쪽으로) */
    if(Z&&Z.camRoom){const [rx,rz]=Z.camRoom.c,r=Z.camRoom.r-.5,d=Math.hypot(fx-rx,fz-rz);if(d>r){fx=rx+(fx-rx)/d*r;fz=rz+(fz-rz)/d*r;}}
    o.at[0]=cx;o.at[1]=my;o.at[2]=cz;o.from[0]=fx;o.from[1]=fy;o.from[2]=fz;return o;};}
view.pairCam=pairCam;
/* 처음 만나는 순간(2026-11-21 — 시리즈 규칙 '확대 → 친구 카드 → 대화'): 카드는 그 주민을 처음 만나는 순간에 뜬다(대화 중간·미션이 끝난 뒤가 아니라).
   view.meetCard(id, root, 머리 높이): 아직 안 만난 주민이면 카메라가 그 주민을 가까이(원더룹 쪽에서 0.9라디안 비켜 선 앞옆 — 얼굴 3/4) 0.9초 → 친구 카드 → 닫으면 앞서 잡혀 있던 카메라(대화 카메라)로. 이미 만났으면 바로 false */
view.meetCam=(root,headY=1.2)=>{const cam=view.camera,W=HERO;if(!cam||!W||!root)return null;const o={at:[0,0,0],from:[0,0,0]};let dir=null;
  return ()=>{root.updateWorldMatrix(true,false);const e=root.matrixWorld.elements,nx=e[12],ny=e[13],nz=e[14],P=W.position;
    if(!dir){let dx=P.x-nx,dz=P.z-nz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const s=((cam.position.x-nx)*-dz+(cam.position.z-nz)*dx)<0?-1:1,a=.9*s,c=Math.cos(a),sn=Math.sin(a);dir=[dx*c-dz*sn,dx*sn+dz*c];}
    const k=cam.aspect<1.25?Math.min(2,1.25/cam.aspect):1,D=(2.4+headY*2.5)*k;o.at[0]=nx;o.at[1]=ny+headY*.62;o.at[2]=nz;o.from[0]=nx+dir[0]*D;o.from[1]=ny+headY*.8+D*.1;o.from[2]=nz+dir[1]*D;return o;};};
view.meetCard=async(id,root,headY=1.2,sec=.9,o)=>{if(profileSeen(id))return false;const prev=REQ&&REQ.fn?REQ.fn:null,z=SHOT_Q?null:(o&&o.cam)||view.meetCam(root,headY); /* o.cam(2026-12-01): 확대 대신 구역이 준 구도(둘 다 얼굴이 보이는 대화 카메라 등)로 — 확대 구도는 원더룹 쪽에서 비켜 서서 보므로 가까이 선 원더룹 뒤통수가 크게 잡힐 때 */if(z){view.hold(z);await coreWait(sec);}
  const r=await profileMeet(id,root);MEET_T=clock.t;if(z&&REQ&&REQ.fn===z)view.hold(prev);return r;};
const PAIR={root:null,side:1,phi:0,y:1.4,t:-9},pairNow=()=>clock.t-PAIR.t<.25&&PAIR.root?PAIR:null;
faceHook.pair=pairNow;view.pair=pairNow;view.pairLine=()=>({sg:PB.sg,run:PB.run,off:PB.off}); /* 시험용(tools/frame-probe.js) — 지금 대화 카메라가 잡은 상대 */
pieceHook.hero=()=>{if(!HERO)return null;const P=HERO.position;return [[P.x,P.y,P.z,1.55]];};
pieceHook.targets=()=>{const p=pairNow();if(!p||!HERO)return null;const e=p.root.matrixWorld.elements,P=HERO.position;return [[P.x,P.y,P.z,1.55],[e[12],e[13],e[14],p.y]];};
function tickTalkCam(){if(SHOT_Q)return;const n=talkNPC();
  if(n&&!TC){TC={n,fn:null};if(!view.req&&n.root&&n.talkCam!==false){const fn=pairCam(n.root,n.bubbleY||1.4);if(fn){TC.fn=fn;view.hold(fn);}}}
  else if(TC&&TC.n!==n){if(TC.fn&&view.req&&view.req.fn===TC.fn)view.hold(null);TC=null;}
  /* 장면 대사(2026-11-28): 구역이 카메라를 따로 잡지 않은 채(따라가기 카메라) 주민이 원더룹에게 하는 대사 — 조작이 잠겨 있고(sceneLock) 9m 안이면 같은 대화 카메라로.
     보는 곳 표시(look)·다른 주민에게 하는 말(hear)·걸으며 듣는 대사는 그대로. 구역이 카메라를 잡거나 플레이어가 만지면 그 장면이 끝날 때까지 다시 잡지 않음 */
  if(n||!HERO)return;const li=lineInfo(),ok=li&&!li.hero&&li.npc&&li.npc.root&&!li.look&&!li.hear&&HERO.userData.sceneLock&&!HERO.userData.riding; /* 2026-11-29 세 번째: 가로 화면도(화성 '…또 뒤죽박죽이야' — 따라가기 카메라에서 말하는 삐삐가 뒷모습) */
  if(ok){SC.t=clock.t;if(SC.fn&&(!view.req||view.req.fn!==SC.fn)){SC.fn=null;SC.lost=true;}
    if(!SC.fn&&!SC.lost&&!view.req){const e=li.npc.root.matrixWorld.elements;if(Math.hypot(e[12]-HERO.position.x,e[14]-HERO.position.z)<9){const fn=pairCam(li.npc.root,li.npc.bubbleY||1.4);if(fn){SC.fn=fn;SC.root=li.npc.root;view.hold(fn);}}}
    else if(SC.fn&&SC.root!==li.npc.root){const fn=pairCam(li.npc.root,li.npc.bubbleY||1.4);if(fn){SC.fn=fn;SC.root=li.npc.root;view.hold(fn);}}}
  else if((SC.fn||SC.lost)&&clock.t-SC.t>.7){if(SC.fn&&view.req&&view.req.fn===SC.fn)view.hold(null);SC.fn=null;SC.lost=false;SC.root=null;}}
const SC={fn:null,root:null,t:-9,lost:false};
async function steps(...fns){const id=STEPS;for(const f of fns){if(id!==STEPS)return false;try{await f();}catch(e){console.error(e);}}return id===STEPS;}
function initGame(c){view.camera=c.camera;HERO=c.WL||null;initControls(c);initDialog(c);initEvents(c);initCodex(c);initOcclude(c);initInteract(c);initCourse(c);initRide(c);initCompanions(c);initProfile(c);initGoal(c);initMission({...c,view});initIncident({...c,view});initReact({...c,view});initItemGet({...c,view});initStage(c);initStealth(c);initFinale({...c,view});initFloat(c);initLayout(c,{speaking,talking,talkCam:()=>!!(TC&&TC.fn&&view.req&&view.req.fn===TC.fn)});uiHooks.layout=layoutNow;}
function updateGame(dt){tickCore(dt);tickCut();tickEvents();tickInteract();tickRide(dt);tickCourse();tickDialog(dt);tickTalkCam();tickNarration();tickBed(dt);tickCodex();tickOcclude(dt);tickPieces(dt);tickCompanions(dt);tickMission(dt);tickGoal(dt);tickIncident(dt);tickReact(dt);tickItemGet(dt);tickStealth(dt);tickStage(dt);tickFinale(dt);tickLayout();tickFloat();}
function clearZoneGame(id){STEPS++;voiceGag(false);setDialogZone(id);view.req=null;view.aim=null;clearControls();clearDialog();clearInteract();clearCourse();clearRide();clearCompanions();clearEvents();stopAll();bed(null);clearCards();clearSpots();clearOcclude();clearProfile();clearMission();clearGoal();clearIncident();clearReact();clearItemGet();clearStage();clearStealth();clearFinale();clearFloat();setQuest('');setPrompt('');}
/* 첫 화면·옷 갈아입기(game/front): 08이 첫 구역을 만든 뒤 startFront({zone, restart}) */
function startFront(o){initFront({ctx:o.ctx,view,zone:o.zone,restart:o.restart,world:o.world});} // world: 지금 세계 설정(js/worlds)
export {enterZone,clickNPC,clearZoneGame,clock,cues,initGame,startFront,steps,updateGame,view};
export * as core from './core.js';
export * as sound from './sound.js';
export * as react from './react.js';
export * as itemget from './itemget.js';
export * as stage from './stage.js';
export * as stealth from './stealth.js';
export * as finale from './finale.js';
export * as travel from './travel.js';
/* 구역에 들어온 뒤(08 — 처음 구역은 initGame 뒤, 그다음은 goZone에서 zoneLook 뒤): 세계 설정 stages[구역 id]의 긴장·감정 구역·스테이지 빛·숨바꼭질을 깐다 */
function enterZone(z,W){setStageZone(z,W);setStealthZone(z,W);}
export * as controls from './controls.js';
export * as ui from './ui.js';
export * as dialog from './dialog.js';
export * as events from './events.js';
export * as state from './state.js';
export * as title from './title.js';
export * as codex from './codex.js';
export * as lamps from './lamps.js';
export * as items from './items.js';
export * as hud from './hud.js';
export * as occlude from './occlude.js';
export * as sky from './sky.js';
export * as fx from './fx.js';
export * as profile from './profile.js';
export * as interact from './interact.js';
export * as course from './course.js';
export * as ride from './ride.js';
export * as companion from './companion.js';
export * as front from './front.js';
export * as goal from './goal.js';
export * as mission from './mission.js';
export * as photo from './photo.js'; // 사진 모드(시리즈 공통 — 08이 initPhoto·cameraTick·render)
export * as weather from './weather.js';
export * as incident from './incident.js';
export * as layout from './layout.js'; // 화면 가림 규칙(2026-11-10) — 글상자·카드·표시 자리, 대화 중 단추 숨김
export * as float from './float.js'; // 3D 자리에 붙는 화면 표시(말풍선·횟수·반짝이 표시 — 2026-11-10) // 사건 연출 공통 처리 — 사건 순간 카메라 show · 굴러가는 물건 scatter
