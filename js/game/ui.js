/* 원더룹 — 화면 카드: 대화창·안내 카드·결과 화면·할 일 문구·말 걸기 안내 (개미굴 편 카드 모양을 옮긴 것)
   카드가 열려 있는 동안은 core.block()으로 "막힘"을 알린다 → 위협 멈춤, 나레이션 다시, 혼잣말·이벤트 기다림.
   안내 표시(hint): 돋보기·말풍선·!·이름표·길 안내 점선 같은 게임 안내는 hint()로 등록한다.
   setHints(false) 한 번으로 모두 숨긴다(영상 캡처 모드). three 물체는 hint 레이어(5)에도 넣어 둔다.
   안내 카드·결과창·비밀 카드는 카드 자리 하나를 나눠 쓴다 — 한 번에 하나, 나머지는 줄을 선다(이벤트 공통 규칙 ⑦).
   카드가 열린 때와 길이는 시점 기록(kind 'card')에 남는다 → 영상에는 카드가 그려지지 않으므로 편집 때 마커로 다시 얹는다.
   모양·크기·색은 개미굴 편 CSS 값 그대로(#dlg·#mission·#getCard·#toast, 어두운 화면 설정이면 개미굴 어두운 색):
   대화창 = 화면 아래 가운데(터치 화면은 단추 위로 206px), 미션 카드 = notice(열 때 sus 소리, 6초 뒤 저절로·0.8초 뒤부터 눌러 닫기),
   아이템 획득 카드 = itemCard(itemget 소리, 2.8초), 안내 문구 = toast(위 가운데 칩, 2.8초), 결과창 = result(열 때 success 소리, 단추 click). */
import {block,clock,cue,until,wait} from './core.js';
import {sfx,soundHooks,voice,voiceHold} from './sound.js';
const sideVoice=(text,who)=>{try{if(text)voice({text,who:who||'나레이터',kind:who?'dialogue':'narration',minor:true,quiet:true});}catch(e){}};
/* 카드 나레이션(2026-11-15 — docs/series-rules.md '목소리'): 카드·안내 문구를 띄우는 쪽이 vo(대본 목록의 '나레이션 글' — 짧은 한 문장)를 주면 그 줄의 파일을 큰 목소리로 튼다(파일이 없으면 아무 일도 없음).
   카드는 나레이션이 끝나고 1초 뒤까지 머물고(voDone), 카드를 누르거나 닫히면 나레이션도 멈춘다. vo가 없으면 예전처럼 화면 글로 찾는 작은 목소리 */
const cardVoice=(vo,text)=>{try{if(vo)return voice({text:vo,who:'나레이터',kind:'narration',quiet:true,hold:true});sideVoice(text);}catch(e){}return null;};
const voDone=h=>!h||(!h.live()&&clock.t>=(h.doneT??h.end)+1);
let scVo=null,ntVo=null,tsVo=null,ntVoh=null; /* 안내 문구·띠 카드·알림 카드의 글: 대본 목록에 그 줄의 파일이 있을 때만 목소리(없으면 아무 일도 없음 — 2026-11-15) */
import {injectFelt} from './felt.js';
import {popShown} from './popup.js';
const HINT_LAYER=5;
const css=`
.wlg{word-break:keep-all;overflow-wrap:break-word} /* 한글은 단어 중간에서 줄이 넘어가지 않게(대화창·카드·조작법·옷장 모두) */
.wlg{--panel:rgba(255,246,234,.95);--bubble:#fffaf2;--ink:#3e2834;--ink-soft:#75565e;--accent:#3f9fa0;--accent-ink:#fffaf2;--tag:#f2b63c;--tag-ink:#3e2834;--chip:rgba(46,28,44,.66);--chip-ink:#fff4e4;
  font-family:"Gowun Dodum","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:var(--ink)}
/* 기기 어두운 화면 설정과 상관없이 늘 크림색 바탕 + 진갈색 글자(2026-11-03 — 아이폰 다크 모드에서 대화창이 어두운 보라로 나왔다. 아이템 카드·소개 카드와 같은 색) */
.wlg button{all:unset;box-sizing:border-box;cursor:pointer;font-family:inherit}
#wlDlg{cursor:pointer;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);width:min(30rem,calc(100vw - 32px));box-sizing:border-box;
  background:var(--bubble);color:var(--ink);border-radius:20px;padding:1.3rem 1.2rem .9rem;box-shadow:0 14px 40px rgba(30,14,36,.4);display:none;z-index:20}
#wlDlg .who{position:absolute;left:-12px;top:-20px;z-index:1;padding:.3rem 1.05rem .35rem;font-size:1rem;font-family:"Jua",sans-serif} /* 민트 마스킹테이프 이름표 — 대화창 왼쪽 위 모서리에 걸쳐 붙임 */
#wlDlg .line{margin:0;font-size:1.16rem;line-height:1.62;color:var(--f-ink)} /* 대화 본문은 읽기 쉬운 Gowun Dodum */
#wlDlg .more{margin:.35rem 0 0;text-align:right;font-size:.8rem;color:var(--ink-soft)}
#wlNotice{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 120px);transform:translate(-50%,0) scale(.7);opacity:0;pointer-events:none;display:flex;gap:1rem;align-items:center;
  width:min(26rem,calc(100vw - 32px));box-sizing:border-box;background:var(--panel);color:var(--ink);border-radius:22px;padding:1.2rem 1.3rem;box-shadow:0 18px 50px rgba(30,14,36,.5);
  transition:transform .4s cubic-bezier(.2,1.5,.4,1),opacity .25s;z-index:21}
#wlNotice.on{opacity:1;transform:translate(-50%,0) scale(1);pointer-events:auto}
#wlNotice img{width:72px;height:72px;flex:none}#wlNotice img:not([src]){display:none}
#wlNotice .k{margin:0;display:inline-block;background:var(--tag);color:var(--tag-ink);border-radius:999px;padding:.15rem .7rem;font-size:.85rem}
#wlNotice .t{margin:.45rem 0 .3rem;font-size:1.3rem;font-family:"Jua",sans-serif}
#wlGet{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 120px);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;transform:translate(-50%,0) scale(.6);opacity:0;pointer-events:none;display:flex;align-items:center;gap:.9rem;z-index:21;
  background:var(--panel);color:var(--ink);border-radius:20px;padding:.9rem 1.4rem .9rem 1rem;box-shadow:0 14px 40px rgba(30,14,36,.45);transition:transform .38s cubic-bezier(.2,1.6,.4,1),opacity .25s}
#wlGet.on{opacity:1;transform:translate(-50%,0) scale(1)}
#wlGet .ic{flex:none;display:grid;place-items:center;width:58px;height:58px;box-sizing:border-box;border-radius:50%;background:#f3ead6;border:1.5px solid #a77a52}#wlGet .ic:has(img:not([src])){display:none}
#wlGet.spin .ic{width:92px!important;height:92px!important}#wlGet.spin img{width:92px!important;height:92px!important;filter:none!important}
#wlGet img{width:48px;height:48px;object-fit:contain;filter:drop-shadow(0 0 .7px #7a5236) drop-shadow(0 0 .7px #7a5236)}#wlGet img:not([src]){display:none}
#wlGet .t{margin:0;font-size:1.2rem;font-family:"Jua",sans-serif}
#wlGet .s{margin:.2rem 0 0;font-size:.9rem;color:var(--ink-soft)}
/* 안내 문구: 개미굴 #toast처럼 어두운 반투명 알약 + 크림색 Gowun Dodum(2026-11-03 — 펠트 테두리는 너무 튀었다) */
/* 자리(2026-11-08): 맨 위 단추 줄(할 일 안내·가방·메뉴) 아래 — 가방 칩 위치(14 + max(58, 할 일 높이 --qh)) + 칩 높이 40 + 틈 10, 노치(안전 영역) 포함.
   좁은 화면에서는 줄바꿈해 화면 폭(양옆 14px·안전 영역) 안에(예전엔 한 줄로 넘쳐 아이폰에서 가방·메뉴 단추 밑에 깔리고 화면 밖으로 나갔다) */
#wlToast{font-family:"Gowun Dodum","Apple SD Gothic Neo",sans-serif;position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 14px + max(58px,var(--qh,0px)) + 50px);width:max-content;max-width:calc(100vw - 28px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));box-sizing:border-box;text-align:center;line-height:1.4;transform:translate(-50%,0);opacity:0;transition:opacity .3s;pointer-events:none;z-index:22;
  background:rgba(46,28,44,.72);color:#fff4e4;border-radius:999px;padding:.5rem 1.15rem;font-size:1rem;margin:0;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);white-space:normal;word-break:keep-all;box-shadow:none}
@media (max-width:700px){#wlToast{border-radius:18px;font-size:.95rem}} /* 두 줄이 되면 알약보다 둥근 네모가 자연스럽게 */
#wlToast.on{opacity:1;transform:translate(-50%,0)}
#wlNotice .s{margin:0;color:var(--ink-soft);line-height:1.55;font-size:.95rem}
#wlNotice .h{margin:.5rem 0 0;font-size:.8rem;color:var(--ink-soft)}
#wlResult{position:fixed;inset:0;display:none;place-items:center;padding:1.2rem;box-sizing:border-box;background:rgba(30,14,36,.25);z-index:30}
#wlResult .card{position:relative;background:var(--panel);border-radius:22px;padding:1.6rem 1.6rem 1.3rem;width:min(22rem,100%);box-sizing:border-box;box-shadow:0 18px 50px rgba(30,14,36,.45)}
#wlResult h2{margin:0 0 .5rem;font-size:1.5rem;font-weight:400;font-family:"Jua",sans-serif}
#wlResult p{margin:0 0 1.1rem;color:var(--ink-soft);line-height:1.6}
#wlResult p.sec{margin:-.4rem 0 1.1rem;color:#c08a20;font-weight:700}#wlResult p.sec:empty{display:none}
#wlResult .b1{display:block;width:100%;text-align:center;border-radius:14px;background:var(--accent);color:var(--accent-ink);font-size:1.05rem;padding:.8rem 1.2rem}
#wlResult .b2{display:block;width:100%;text-align:center;margin-top:.6rem;border:2px solid var(--accent);border-radius:14px;font-size:1rem;padding:.7rem 1.2rem}
#wlQuest,#wlPrompt{position:fixed;left:50%;transform:translateX(-50%);background:var(--panel);color:var(--ink);box-shadow:0 4px 14px rgba(30,14,36,.22);border-radius:999px;padding:.4rem 1rem;font-size:1rem;font-family:"Jua","Gowun Dodum",sans-serif;--fd:3px;
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;z-index:15;white-space:nowrap}
#wlQuest .wl-arrow{display:inline-block;margin-right:.5rem;color:#ffd23f;transition:transform .15s linear} /* 가야 할 쪽 화살표(game/goal) */
#wlQuest{top:calc(env(safe-area-inset-top,0px) + 14px);margin:0;padding:.45rem .95rem;font-size:.98rem;font-family:"Gowun Dodum","Apple SD Gothic Neo",sans-serif;background:rgba(46,28,44,.66);color:#fff4e4;box-shadow:none;border-radius:999px;line-height:1.35}
@media (max-width:700px){#wlQuest{left:calc(env(safe-area-inset-left,0px) + 14px);right:calc(env(safe-area-inset-right,0px) + 14px);transform:none;white-space:normal;text-align:center;box-sizing:border-box}body.wl-dev #wlQuest{left:calc(env(safe-area-inset-left,0px) + 76px)}} /* 휴대폰: 왼쪽 끝부터 오른쪽 끝까지(개미굴처럼 줄바꿈), ?debug 면 톱니 옆부터 */
#wlPrompt{bottom:calc(env(safe-area-inset-bottom,0px) + 112px);font-size:1.2rem;padding:.5rem 1.25rem .55rem}
#wlPrompt.wl-felt:not(#wl_a):not(#wl_b)::before{display:none} /* 'E 말 걸기' 안내: 점선 없이 조금 크게 */
#wlAct{position:fixed;right:calc(env(safe-area-inset-right,0px) + 40px);bottom:calc(env(safe-area-inset-bottom,0px) + 126px);min-width:66px;height:66px;border-radius:33px;padding:0 .8rem;
  background:#f2b63c;color:#3e2834;font-family:"Jua","Gowun Dodum",sans-serif;font-size:1rem;white-space:nowrap;display:none;place-items:center;z-index:16;touch-action:none;box-sizing:border-box} /* 개미굴 #act: 노란 동그라미(글자가 길면 알약) */ /* 글자가 길면(이슬배 타기) 동그라미가 옆으로 늘어난 알약 모양 — 줄 넘김·삐져나옴 없이 */
/* 발견 띠 카드(2026-11-10 화면 가림 규칙 3): 숨겨진 비밀·발견은 화면 가운데 큰 카드 대신 위쪽 띠로 떴다가 몇 초 뒤 사라진다(막지 않음 — 걷기·대화 그대로, 자세한 내용은 가방에서). 금빛 테두리 + 작은 별 */
#wlStrip{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 120px);width:max-content;max-width:min(27rem,calc(100vw - 28px));box-sizing:border-box;transform:translate(-50%,0) scale(.7);opacity:0;pointer-events:none;display:flex;align-items:center;gap:.8rem;z-index:21;cursor:pointer;
  background:linear-gradient(170deg,#fffaea,#ffeab8);color:#4a2a2a;border:3px solid #e3ad35;border-radius:18px;padding:.6rem 1.1rem .65rem .7rem;box-shadow:0 0 22px rgba(255,196,70,.55),0 10px 26px rgba(30,14,36,.4);transition:transform .38s cubic-bezier(.2,1.5,.4,1),opacity .25s}
#wlStrip.on{opacity:1;transform:translate(-50%,0) scale(1);pointer-events:auto}
#wlStrip img{flex:none;width:58px;height:58px;border-radius:50%;background:#fff8e8;box-shadow:0 0 0 2.5px #e3ad35;object-fit:contain}#wlStrip img:not([src]){display:none}
#wlStrip .k{margin:0;color:#b07a12;font-family:"Jua",sans-serif;font-size:.82rem}#wlStrip .k::before{content:"✦ "}
#wlStrip .t{margin:.1rem 0 0;font-family:"Jua","Gowun Dodum",sans-serif;font-size:1.12rem;line-height:1.25}
#wlStrip .f{margin:.15rem 0 0;font-size:.88rem;line-height:1.4;color:#6b4a3a;display:-webkit-box;-webkit-line-clamp:var(--fl,6);-webkit-box-orient:vertical;overflow:hidden}#wlStrip .f:empty{display:none}
@media (max-width:600px){#wlStrip img{width:48px;height:48px}#wlStrip .t{font-size:1.04rem}#wlStrip .f{font-size:.84rem}}
@media (prefers-reduced-motion: reduce){#wlStrip{transition:none}#wlStrip:not(.on){transform:translate(-50%,0)}}
/* 휴대폰 단계(body.wl-lowfx — 2026-11-10 발열): 늘 떠 있는 칩의 뒤 흐림(backdrop-filter)은 3D 화면을 매 프레임 다시 흐리게 해 GPU를 쓴다 → 끔(바탕이 66% 넘게 불투명해 차이가 거의 없음). 연출용 흐림(귀환 미니어처·우주 지도 띠)은 그대로 */
body.wl-lowfx #wlQuest,body.wl-lowfx #wlPrompt,body.wl-lowfx #wlToast,body.wl-lowfx #wlTool,body.wl-lowfx .wl-chip{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
body.wl-nohints .wl-hint{visibility:hidden!important}
.wlg button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#wlCut{position:fixed;inset:0;display:none;place-items:center;background:#1e0e24;z-index:45;cursor:pointer}#wlCut.on{display:grid;animation:wlCutIn .6s ease-out}
/* 캐릭터 소개 카드 — 개미굴 '새 도감 카드'(#dexPop .dcard)와 같은 모양(2026-11-03): 화면 가운데, 뒤를 어둡게, 동그라미 그림·이름·한 줄 소개·좋아하는 것·한마디·친구 수, 아래 단추.
   늘 크림색 바탕 + 진갈색 글자(기기 어두운 화면 설정과 상관없이) */
#wlProf{position:fixed;inset:0;z-index:31;display:none;place-items:center;padding:1rem;box-sizing:border-box;background:rgba(30,14,36,.5);color-scheme:light}
#wlProf.on{display:grid}
#wlProf .dcard{width:min(22rem,100%);max-height:calc(100dvh - 2rem);overflow-y:auto;background:#fff6ea;color:#3e2834;border-radius:22px;padding:1.4rem 1.4rem 1.2rem;text-align:center;box-sizing:border-box;
  box-shadow:0 18px 50px rgba(30,14,36,.5);animation:wlDexRise .45s cubic-bezier(.2,1.4,.4,1) both;word-break:keep-all;overflow-wrap:break-word}
@keyframes wlDexRise{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
#wlProf .k{margin:0;display:inline-block;background:#f2b63c;color:#3e2834;border-radius:999px;padding:.15rem .7rem;font-size:.85rem;font-family:"Gowun Dodum",sans-serif}
#wlProf .ic{display:grid;place-items:center;width:132px;height:132px;margin:.7rem auto .3rem;border-radius:50%;background:var(--pbg,#f3ead6);overflow:hidden}
#wlProf .ic img{width:86%;height:86%;object-fit:contain;display:block}#wlProf .ic img:not([src]){display:none}
#wlProf .t{margin:.2rem 0 .5rem;font-family:"Jua","Gowun Dodum",sans-serif;font-weight:400;font-size:1.6rem}
#wlProf .s{margin:0;line-height:1.7;font-size:1.1rem}
#wlProf .l{margin:.7rem 0 0;padding:.6rem .8rem;border-radius:14px;background:rgba(242,182,60,.18);line-height:1.55;font-size:.98rem;text-align:left}
#wlProf .l b{display:inline-block;margin-right:.4rem;background:#f2b63c;color:#3e2834;border-radius:999px;padding:.02rem .5rem;font-size:.78rem;font-weight:400}
#wlProf .q{margin:.6rem 0 0;line-height:1.6;font-size:.98rem;color:#75565e}#wlProf .q:not(:empty)::before{content:"“"}#wlProf .q:not(:empty)::after{content:"”"}
#wlProf .n{margin:.8rem 0 0;font-size:.85rem;color:#75565e}
#wlProf .q:empty,#wlProf .l:empty,#wlProf .n:empty{display:none}
#wlProf button{display:block;width:100%;margin-top:1rem;border:0;border-radius:14px;background:#3f9fa0;color:#fffaf2;font:inherit;font-size:1.05rem;padding:.8rem 1.4rem;cursor:pointer}
@media (max-height:700px){#wlProf .ic{width:104px;height:104px;margin-top:.5rem}#wlProf .t{font-size:1.4rem}#wlProf .s{font-size:1rem}}
#wlCut img{width:100%;height:100%;object-fit:contain}#wlCut p{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);margin:0;font-size:.8rem;color:rgba(255,246,234,.7)}
@keyframes wlCutIn{from{opacity:0}to{opacity:1}}
#wlFade{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:44;display:none}
@media (prefers-reduced-motion: reduce){#wlNotice,#wlGet,#wlToast{transition:none}#wlProf .dcard{animation:none}#wlNotice:not(.on),#wlGet:not(.on){transform:translate(-50%,0)}#wlToast:not(.on){transform:translate(-50%,0)}#wlCut.on{animation:none}}
@media (max-height:500px){#wlStrip .f{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}#wlStrip{max-width:min(36rem,calc(100vw - 28px))}#wlNotice .s{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}#wlStrip{padding:.45rem 1rem .5rem .6rem}#wlStrip img{width:44px;height:44px}#wlNotice{padding:.7rem 1rem;gap:.7rem;border-radius:18px;width:min(24rem,calc(100vw - 32px))}#wlNotice img{width:48px;height:48px}#wlNotice .t{font-size:1.08rem;margin:.25rem 0 .15rem}#wlNotice .s{font-size:.88rem;line-height:1.4}#wlNotice .h{display:none}}
@media (max-width:600px){#wlNotice{padding:.8rem 1rem;gap:.7rem;border-radius:18px}#wlNotice img{width:52px;height:52px}#wlNotice .t{font-size:1.12rem;margin:.3rem 0 .2rem}#wlNotice .s{font-size:.9rem;line-height:1.45}#wlNotice .h{display:none}#wlGet{padding:.65rem 1.1rem .65rem .8rem;gap:.7rem}#wlGet .t{font-size:1.08rem}#wlGet .s{font-size:.86rem}#wlDlg .line{font-size:1.06rem;line-height:1.55}#wlDlg{padding:1.15rem 1.05rem .75rem}#wlDlg .who{font-size:.95rem}}
@media (pointer:coarse){#wlDlg{bottom:calc(env(safe-area-inset-bottom,0px) + 206px)}} /* (2026-11-10 화면 가림 규칙: 자리는 game/layout이 정함 — 아래는 예전 메모) 터치 화면: 대화창은 조이스틱·단추 위로, 아이템 획득 카드는 조이스틱(위끝 142px)에 걸치지 않을 만큼만 낮게 — 원더룹을 가리지 않게(2026-11-06 아이폰) */
#wlBadge{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 11vh);width:min(560px,calc(100vw - 20px));transform:translate(-50%,0);z-index:21;pointer-events:none;display:none}
#wlBadge.on{display:block;animation:wlbIn .7s cubic-bezier(.25,1.6,.45,1) both}#wlBadge.out{animation:wlbOut .45s ease-in both}
#wlBadge .bg{position:relative;display:block;width:100%;height:auto;filter:drop-shadow(0 8px 14px rgba(30,14,36,.35))}
#wlBadge .medal{position:absolute;border-radius:50%;overflow:hidden;animation:wlbMedal .7s ease-in-out .45s both}#wlBadge .medal img{position:absolute;max-width:none}
#wlBadge .txt{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:.15em;overflow:hidden}
#wlBadge .t{margin:0;font-family:"Jua","Gowun Dodum",sans-serif;color:#4a2a2a;line-height:1.15;white-space:nowrap}
#wlBadge .s{margin:0;font-family:"Gowun Dodum","Apple SD Gothic Neo",sans-serif;color:#86604e;line-height:1.2;white-space:nowrap}
#wlBadge .sp{position:absolute;left:50%;top:55%;width:5%;aspect-ratio:1;background:#ffe39a;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:drop-shadow(0 0 4px rgba(255,220,130,.95));opacity:0;animation:wlbSp 1.1s ease-out var(--d) both}
@keyframes wlbIn{0%{opacity:0;transform:translate(-50%,0) scale(.5)}55%{opacity:1;transform:translate(-50%,0) scale(1.06)}78%{transform:translate(-50%,0) scale(.98)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes wlbOut{to{opacity:0;transform:translate(-50%,-6%) scale(.94)}}
@keyframes wlbMedal{0%,100%{transform:scale(1)}45%{transform:scale(1.16)}}
@keyframes wlbSp{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1) rotate(90deg)}}
@media (prefers-reduced-motion: reduce){#wlBadge.on,#wlBadge.out,#wlBadge .medal{animation:none}#wlBadge .sp{display:none}}`;
const root=document.createElement('div');root.className='wlg';
root.innerHTML=`<div id="wlDlg" class="wl-felt" role="dialog" aria-live="polite"><span class="who wl-tape mint wl-mk"></span><p class="line"></p><p class="more"></p></div>
<div id="wlNotice" class="wl-felt" role="alert"><img alt=""><div><p class="k">미션</p><p class="t"></p><p class="s"></p><p class="h"></p></div></div>
<div id="wlGet" class="wl-felt" role="status" aria-live="polite"><span class="ic"><img alt=""></span><div><p class="t"></p><p class="s"></p></div></div><p id="wlToast" class="wl-hint" role="status" aria-live="polite"></p>
<div id="wlProf" role="dialog" aria-modal="true" aria-label="새 친구"><div class="dcard wl-pop-body"><p class="k">새 친구</p><span class="ic"><img alt=""></span><h2 class="t"></h2><p class="s"></p><p class="l"></p><p class="q"></p><p class="n"></p><button type="button">반가워요!</button></div></div>
<div id="wlStrip" role="status" aria-live="polite"><img alt=""><div><p class="k"></p><p class="t"></p><p class="f"></p></div></div>
<div id="wlResult" role="dialog" aria-live="polite"><div class="card wl-felt"><h2></h2><p></p><p class="sec"></p><button class="b1" type="button"></button><button class="b2" type="button"></button></div></div>
<div id="wlCut" role="img"><img alt=""><p class="wl-hint"></p></div><div id="wlFade" aria-hidden="true"></div>
<div id="wlBadge" role="status" aria-live="polite"><img class="bg" alt=""><span class="medal" aria-hidden="true"><img alt=""></span><div class="txt"><p class="t"></p><p class="s"></p></div></div>
<p id="wlQuest" class="wl-hint"></p><p id="wlPrompt" class="wl-hint wl-felt"></p><button id="wlAct" class="wl-hint" type="button">말 걸기</button>`;
{const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 if(!document.querySelector('link[data-wl-font]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.wlFont='1';l.href='https://fonts.googleapis.com/css2?family=Gowun+Dodum&family=Jua&display=swap';document.head.appendChild(l);}
 document.body.appendChild(root);injectFelt();}
const $=s=>root.querySelector(s);
const coarse=matchMedia('(pointer:coarse)').matches,SHOT_UI=new URLSearchParams(location.search).has('shot'); // 촬영 모드: 소개 카드는 sec초 뒤 저절로(영상·시험이 기다리지 않게)
/* 대화창 */
const dlg=$('#wlDlg');
/* 탐험가 이름(탐험가 소개 창에서 바꾼 이름 — localStorage 'wl-look2'.name): 대화창 이름표의 '원더룹'을 그 이름으로. 촬영 모드는 늘 '원더룹' */
const heroName=()=>{if(SHOT_UI)return '원더룹';try{const n=(JSON.parse(localStorage.getItem('wl-look2')||'{}').name||'').trim();return n||'원더룹';}catch(e){return '원더룹';}};
function showDialog(who,text,more,pin){dlg.dataset.pin=pin||'';if(cardOn==='notice')closeNotice('dialog'); /* 미션 카드가 떠 있는데 대화가 시작되면 카드를 먼저 닫는다(동시에 뜨지 않게 — 2026-11-12) */if(who==='원더룹')who=heroName();dlg.querySelector('.who').textContent=who||'';dlg.querySelector('.who').style.display=who?'':'none';dlg.querySelector('.line').textContent=text;dlg.querySelector('.more').textContent=more||'';dlg.style.display='block';fitDialog();uiHooks.layout&&uiHooks.layout();}
/* 대화창은 세 줄까지(화면 가림 규칙 1): 넘으면 글자를 조금씩 줄인다(0.86배까지 — 그래도 넘으면 그대로 보여 줌) */
function fitDialog(){const l=dlg.querySelector('.line');l.style.fontSize='';const cs=getComputedStyle(l),f0=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)/f0||1.6;let f=f0;for(let i=0;i<6&&l.offsetHeight>f*lh*3+2;i++){f*=.97;l.style.fontSize=f+'px';}}
const uiHooks={layout:null}; /* game/layout이 넣음 — 무엇이 뜨거나 닫힐 때 바로 자리를 다시 잡게 */
function hideDialog(){dlg.style.display='none';uiHooks.layout&&uiHooks.layout();}
/* 아이템 획득 카드와 대화창이 함께 뜨면(2026-11-08 — 달떡 카드가 보름 할아버지 대화창 위에 겹쳤다) 카드를 대화창 위로 24px(이름표가 대화창 위로 튀어나온 만큼 더) 띄워 올림, 대화창이 닫히면 제자리 */
function stackGet(){uiHooks.layout&&uiHooks.layout();} /* 자리는 game/layout(화면 가림 규칙)이 정한다 — 띠 카드는 위쪽, 인물을 덮으면 아래(대화창 위) */
const dialogShown=()=>dlg.style.display==='block';
/* 카드 자리 하나: 안내 카드·결과창·비밀 카드는 한 번에 하나만 보인다(줄 세우기 — 결과창과 비밀 카드가 겹치지 않게).
   열려 있는 동안 다른 카드를 부르면 줄을 섰다가, 앞 카드가 닫히는 즉시 들어온 순서로 열린다. 각 함수는 그 카드가 닫힐 때 resolve */
const CQ=[];let cardOn=null,cardOpenT=0;
const endCue=c=>{if(c)c.dur=+(clock.t-c.t).toFixed(4);};
function enqueue(kind,open){return new Promise(r=>{CQ.push({kind,open,r});pump();});}
function pump(){if(cardOn||!CQ.length)return;const c=CQ.shift();cardOn=c.kind;cardOpenT=performance.now();c.open(c.r);}
function cardDone(){cardOn=null;pump();}
const cardShown=()=>cardOn||(ntPend>0?'notice':null); /* 차례를 기다리는 미션 카드도 '떠 있는 것'으로 — 구역이 그사이 대사를 시작하지 않게 */
const cardsQueued=()=>CQ.length;
const closers={};const cardCloser=(kind,fn)=>{closers[kind]=fn;}; // 다른 모듈의 카드(도감·엔딩)를 닫는 방법 — 구역을 떠날 때·영상 캡처 자동 넘김
/* 안내 카드 (미션·알림): 아무 키나 누르면 닫힘 */
/* 미션 카드와 대화창은 동시에 뜨지 않는다(2026-11-12, 모든 세계 — docs/series-rules.md '미션 카드와 대화창'):
   - 대화(주민 대화·장면 대사·기다리는 대사)가 진행 중이면 카드는 대화가 끝난 뒤에 뜬다. after(Promise)를 주면 그것도 기다린다(모험 시작 카메라가 내려오는 동안).
   - 카드가 떠 있는 동안 대화가 시작되면 카드를 먼저 닫는다(showDialog). 장면 대사(say)는 카드가 닫힐 때까지 줄을 선다(game/dialog — 카드가 막는 동안 기다림).
   - 화면 위 가운데는 미션 카드 자리(game/layout — 비켜 가지 않음, 카드가 있는 동안 대화창은 위로 못 올라감) */
const nt=$('#wlNotice');let ntDone=null,ntCue=null,ntEnd=0,ntPend=0,ntGen=0;
function notice({kicker='미션',title='',text='',icon=null,after=null,onOpen=null,vo=null,voh=null}){ /* voh: 이 카드와 함께 나오는 나레이션 목소리를 돌려주는 함수(첫 미션 — game/mission) → 저절로 닫힐 때 그 목소리가 끝나고 1초 뒤까지 기다림 */const gen=ntGen,busy=()=>dlg.style.display==='block'||!!(uiHooks.dialogBusy&&uiHooks.dialogBusy())||(!SHOT_UI&&!!vo&&voiceHold());
  const open=()=>enqueue('notice',r=>{ntDone=r;if(onOpen)try{onOpen();}catch(e){console.error(e);}nt.querySelector('.k').textContent=kicker;nt.querySelector('.t').textContent=title;nt.querySelector('.s').textContent=text;
  const img=nt.querySelector('img');if(icon)img.src=icon;else img.removeAttribute('src');nt.querySelector('.h').textContent=coarse?'화면을 누르면 닫혀요':'아무 키나 누르면 닫혀요';
  ntCue=cue({kind:'card',who:kicker,text:title,sub:text,dur:0});nt.classList.add('on');uiHooks.layout&&uiHooks.layout();block('notice',true);ntEnd=clock.t+6;sfx('mission-start');ntVo=cardVoice(vo,text);ntVoh=voh;});
  if(!after&&!busy())return open(); /* 기다릴 것이 없으면 예전처럼 바로 줄에(카드 줄 순서 그대로) */
  ntPend++;return Promise.resolve(after).then(()=>busy()?until(()=>!busy(),120):0).then(()=>{ntPend=Math.max(0,ntPend-1);return gen!==ntGen?-1:open();});} // 개미굴 미션 카드: sus 소리, 6초 뒤 저절로 닫힘
function closeNotice(why){if(cardOn!=='notice')return;if(ntVo){if(why!=='user'&&why!=='auto')ntVo.stop('user'); /* 2026-11-27: 아무 키·화면 누르기(걸으려고 누른 것 포함)로 카드가 닫혀도 나레이션은 끝까지 나온다 — 대화가 시작돼 닫히거나 구역을 떠날 때만 멈춤 */ntVo=null;}nt.classList.remove('on');uiHooks.layout&&uiHooks.layout();endCue(ntCue);ntCue=null;if(why==='dialog'||SHOT_UI)block('notice',false);else wait(.32).then(()=>{if(cardOn!=='notice')block('notice',false);}); /* 게임 시간으로(촬영 모드는 예전처럼 바로 — 기준 촬영·규칙 시험 그대로) */ /* 사라지는 0.3초 동안은 기다리던 대사가 뜨지 않게(카드와 대화창이 겹쳐 보였다) — 대화가 카드를 닫은 때는 바로 */const d=ntDone;ntDone=null;cardDone();if(d)d(why);} // why 'auto' = 6초 뒤 저절로(그 밖 = 플레이어가 닫음)
const noticeShown=()=>cardOn==='notice';
/* 비밀 카드 (숨겨진 비밀을 찾았을 때 — 개미굴 도감 비밀 카드 모양): 아무 키나 누르거나 단추로 닫힘 */
const sc=$('#wlStrip');let scDone=null,scCue=null,scEnd=0;
/* 2026-11-10 화면 가림 규칙 3: 위쪽 띠 카드로 — 막지 않고 sec초(기본 글 길이에 따라 4.5~7초, 게임 시간) 뒤 저절로, 띠를 누르거나 Esc로도 닫힘. count는 꼬리표 옆에('숨겨진 비밀 · 2/3'). 닫힐 때 resolve(예전과 같음) */
function secret(o){ /* 발견 카드는 대사가 끝난 뒤에(2026-11-17, 모든 세계 — 대사와 동시에 뜨지 않게): 대화창이 떠 있거나 기다리는 대사가 있으면 끝날 때까지 기다렸다가 띄움(촬영 모드는 예전처럼 바로) */
  const busy=()=>dlg.style.display==='block'||!!(uiHooks.dialogBusy&&uiHooks.dialogBusy())||(!!o.vo&&voiceHold()); /* 나레이션이 있는 카드는 앞 나레이션이 끝난 뒤에(2026-11-27) */if(SHOT_UI||!busy())return secretNow(o);const gen=ntGen;ntPend++;return until(()=>!busy(),60).then(()=>wait(.3)).then(()=>{ntPend=Math.max(0,ntPend-1);return gen!==ntGen?-1:secretNow(o);});}
function secretNow({kicker='숨겨진 비밀',title='',text='',icon=null,count='',sec=null,onOpen=null,vo=null,at=null,lines=null}){return enqueue('secret',r=>{sc.dataset.pin=at||'';sc.style.setProperty('--fl',lines||6); /* lines: 본문 줄 수(기본 6 — 2026-11-26: 예전 기본 2는 휴대폰에서 발견 카드 글이 '…'로 잘렸다) */ /* at:'bottom' — 띠 카드를 화면 아래쪽에(노을 장면: 위에 뜨면 해를 가렸다, 2026-11-17) */scVo=cardVoice(vo,text);scDone=r;sc.querySelector('.k').textContent=kicker+(count?' · '+count:'');sc.querySelector('.t').textContent=title;sc.querySelector('.f').textContent=text;if(onOpen)try{onOpen();}catch(e){console.error(e);}
  const img=sc.querySelector('img');if(icon)img.src=icon;else img.removeAttribute('src');scEnd=clock.t+(sec||Math.min(7,Math.max(4.5,2.5+(title.length+text.length)*.06)));
  scCue=cue({kind:'card',who:kicker,text:title,sub:text,dur:0});sc.classList.add('on');uiHooks.layout&&uiHooks.layout();});}
function closeSecret(why){if(cardOn!=='secret')return;if(scVo){scVo.stop(why);scVo=null;}sc.classList.remove('on');endCue(scCue);scCue=null;const d=scDone;scDone=null;cardDone();uiHooks.layout&&uiHooks.layout();if(d)d();}
const secretShown=()=>cardOn==='secret';
sc.addEventListener('pointerdown',e=>{if(performance.now()-cardOpenT>400){e.preventDefault();e.stopPropagation();closeSecret('user');}});window.addEventListener('keydown',e=>{if(cardOn==='secret'&&e.code==='Escape')closeSecret('user');});
['keydown','pointerdown'].forEach(ev=>window.addEventListener(ev,e=>{if(performance.now()-cardOpenT<=(cardOn==='notice'?800:600)||(e.target&&e.target.closest&&e.target.closest('#wlResult,#wlSecret button')))return;
  if(cardOn==='notice')closeNotice('user');}));
/* 그림 컷 (장면 사이에 넣는 한 장짜리 그림, 예: 오프닝 편지 클로즈업): cut({src, alt, sec, id})
   화면 전체에 그림을 띄우고 sec초(게임 시간 — 촬영 모드에서도 같은 길이) 뒤나 누르면(0.6초 뒤부터) 닫힌다. 카드 자리를 함께 써서 다른 카드와 겹치지 않는다.
   영상에는 그리지 않는다(HTML) → 시점 기록 kind 'card'(who '그림', id)로 남겨 편집 때 같은 그림을 얹는다. 열고 닫을 때 종이 스치는 소리(sfx 'cut'). */
const ct=$('#wlCut');let ctDone=null,ctCue=null,ctEnd=0;
function cut({src,alt='',sec=4.5,id=''}){return enqueue('cut',r=>{ctDone=r;const img=ct.querySelector('img');img.src=src;img.alt=alt;ct.setAttribute('aria-label',alt);
  ct.querySelector('p').textContent=coarse?'화면을 누르면 넘어가요':'누르거나 아무 키나 누르면 넘어가요';ctEnd=clock.t+sec;
  ctCue=cue({kind:'card',who:'그림',id,text:alt,dur:0});ct.classList.add('on');block('cut',true);sfx('card-cut');});}
function closeCut(){if(cardOn!=='cut')return;ct.classList.remove('on');sfx('card-cut',{gain:.6});endCue(ctCue);ctCue=null;block('cut',false);const d=ctDone;ctDone=null;cardDone();if(d)d();}
/* 화면 전환: transition(fn, {out:.6, hold:.2, in:.7, color:'#1e0e24'}) → 화면이 서서히 덮였다가(게임 시간) fn()을 부르고(프라미스면 끝날 때까지 기다림)
   잠시 뒤 다시 밝아진다(비밀 통로를 지나 다른 구역으로 같은 이동). 하는 동안 막힘('fade'). 영상에는 그리지 않는다(HTML) → 시점 기록 kind 'transition'으로 편집 때 같은 전환을 넣는다.
   움직임 줄이기 설정이면 덮고 밝아지는 시간을 짧게(0.15초). */
const fd=$('#wlFade');let fade=null;
function transition(fn,{out=.6,hold=.2,in:inn=.7,color='#1e0e24'}={}){if(fade)return Promise.resolve(false);const red=matchMedia('(prefers-reduced-motion: reduce)').matches;if(red){out=Math.min(out,.15);inn=Math.min(inn,.15);}
  return new Promise(res=>{fd.style.background=color;fd.style.display='block';block('fade',true);const c=cue({kind:'transition',text:'화면 전환',dur:0});
    fade={ph:'out',t0:clock.t,out,hold,inn,fn,res,c};});}
function tickFade(){if(!fade)return;const f=fade,e=clock.t-f.t0;
  if(f.ph==='out'){fd.style.opacity=Math.min(1,e/f.out);if(e>=f.out){f.ph='wait';fd.style.opacity=1;const go=()=>{f.ph='hold';f.t0=clock.t;};let r;try{r=f.fn&&f.fn();}catch(err){console.error(err);}
    if(r&&r.then)r.catch(err=>console.error(err)).then(go);else go();}} // 보통 함수는 바로, 프라미스(구역 불러오기 등)면 끝날 때까지 기다림
  else if(f.ph==='hold'){if(e>=f.hold){f.ph='in';f.t0=clock.t;}}
  else if(f.ph==='in'){fd.style.opacity=Math.max(0,1-e/f.inn);if(e>=f.inn){fd.style.display='none';block('fade',false);endCue(f.c);fade=null;f.res(true);}}}
/* 아이템 획득 카드 (개미굴 #getCard): itemCard({title, text, icon, sec}) — 아래 가운데에 통 튀어나와 sec초(기본 2.8, 게임 시간) 뒤 사라진다.
   itemget 소리. 막지는 않지만(개미굴과 같음) 카드 자리를 함께 써서 미션 카드·결과창과 겹치지 않는다. 시점 기록 kind 'card' who '아이템' */
const gt=$('#wlGet');let gtDone=null,gtCue=null,gtEnd=0;
/* 아이템 획득 카드 — 같은 모양으로 스테이지 완료 안내도(sound·who만 바꿔) */
let gtSpin=0;
let gtVo=null;
function itemCard({title='',text='',icon=null,frames=null,sec=2.8,sound='item-get',who='아이템',vo=null}){return enqueue('item',r=>{gtDone=r;gtVo=vo?cardVoice(vo,''):null; /* vo: 카드가 뜨는 순간 같이 나오는 나레이션(목소리만 — 2026-11-17) */gt.querySelector('.t').textContent=title;gt.querySelector('.s').textContent=text;
  const img=gt.querySelector('img');clearInterval(gtSpin);gt.classList.toggle('spin',!!(frames&&frames.length));if(frames&&frames.length){let k=0;img.src=frames[0];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)gtSpin=setInterval(()=>{k=(k+1)%frames.length;img.src=frames[k];},90);}else if(icon)img.src=icon;else img.removeAttribute('src'); /* frames: 도는 물건(game/profile spinFrames) — 아이콘 대신 */gtEnd=clock.t+sec;gtCue=cue({kind:'card',who,text:title,sub:text,dur:0});gt.classList.add('on');stackGet();sfx(sound);});}
function closeItemCard(){if(cardOn!=='item')return;clearInterval(gtSpin);gt.classList.remove('on');stackGet();endCue(gtCue);gtCue=null;const d=gtDone;gtDone=null;cardDone();if(d)d();}
cardCloser('item',closeItemCard);
/* 스테이지 완료 배지 (엔진 공통, 2026-11-03 — 요정의 숲부터): stageBadge({img, stage, next, title?, sub?, sec, sound, box, medal})
   세계 그림(투명 배지, 가운데 크림색 칸 = 글자 자리)에 큰 글자 "<stage> 탐험 완료!"(Jua·진갈색)와 작은 글자 "다음 목적지: <next>"(Gowun Dodum·연한 갈색)를 얹는다.
   box = 크림색 칸 [왼, 위, 오른, 아래](그림 폭·높이에 대한 비율), medal = 위 꽃 메달 [가운데 x, 가운데 y, 지름](비율) — 세계 설정 badge에 함께 둔다.
   통통 튀며 나타나고, 꽃 메달이 살짝 커졌다 돌아오고, 둘레로 반짝이가 흩어진다(짧은 효과음). sec초(기본 3.6, 게임 시간) 뒤 부드럽게 사라진다. 글자는 칸에 맞게 저절로 줄인다.
   막지 않는다. 카드 자리를 함께 써서 다른 카드와 겹치지 않는다. 시점 기록 kind 'card' who '완료' */
const bd=$('#wlBadge');let bdDone=null,bdCue=null,bdEnd=0,bdOut=0;
function stageBadge({img,stage='',next='',title=null,sub=null,sec=3.6,sound='mission-clear',box=[.128,.414,.868,.893],medal=[.4995,.2186,.13],ar=3.365}){
  const T=title??(stage?stage+' 탐험 완료!':''),S=sub??(next?'다음 목적지: '+next:'');
  return enqueue('badge',r=>{bdDone=r;bd.style.setProperty('--ar',ar);const im=bd.querySelector('.bg');im.src=img;im.alt=T;
    const tx=bd.querySelector('.txt');tx.style.cssText=`left:${box[0]*100}%;top:${box[1]*100}%;width:${(box[2]-box[0])*100}%;height:${(box[3]-box[1])*100}%`;
    bd.querySelector('.t').textContent=T;bd.querySelector('.s').textContent=S;bd.querySelectorAll('.sp').forEach(x=>x.remove());
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.3,sp=document.createElement('i');sp.className='sp';sp.style.cssText=`--dx:${Math.cos(a)*(46+(i%3)*8)}%;--dy:${Math.sin(a)*(90+(i%2)*30)}%;--d:${.3+(i%4)*.06}s`;bd.appendChild(sp);}
    bd.classList.remove('out');bd.classList.add('on');
    // 크기에 맞춰: 메달 자리(같은 그림을 배경으로 오려 내 위에 겹침)·글자 크기(칸 폭에 맞게 줄임)
    requestAnimationFrame(()=>{const W=bd.clientWidth,H=W/ar,md=bd.querySelector('.medal'),d=medal[2]*W;
      md.style.cssText=`left:${medal[0]*W-d/2}px;top:${medal[1]*H-d/2}px;width:${d}px;height:${d}px`; // 같은 그림을 <img>로 겹쳐 메달 칸만 보이게(한 파일 빌드는 <img>.src만 그림 자료로 바꿔 준다)
      const mi=md.querySelector('img');mi.src=img;mi.style.cssText=`width:${W}px;height:${H}px;left:${-(medal[0]*W-d/2)}px;top:${-(medal[1]*H-d/2)}px`;
      const t=bd.querySelector('.t'),s=bd.querySelector('.s'),bw=tx.clientWidth*.92;let ft=W*.058,fs=W*.034;t.style.fontSize=ft+'px';s.style.fontSize=fs+'px';
      for(let i=0;i<30&&t.scrollWidth>bw;i++){ft*=.94;t.style.fontSize=ft+'px';}for(let i=0;i<30&&s.scrollWidth>bw;i++){fs*=.94;s.style.fontSize=fs+'px';}});
    bdEnd=clock.t+sec;bdOut=0;bdCue=cue({kind:'card',who:'완료',text:T,sub:S,dur:0});sfx(sound);});}
function closeBadge(){if(cardOn!=='badge')return;bd.classList.remove('on','out');endCue(bdCue);bdCue=null;const d=bdDone;bdDone=null;cardDone();if(d)d();}
cardCloser('badge',closeBadge);
const badgeShown=()=>cardOn==='badge';
/* 캐릭터 소개 카드 (도감 대신 — 요정의 숲부터, game/profile.js가 부른다): profileCard({name, intro, likes, quote, img, sec})
   아이템 카드와 같은 테두리·글꼴, 왼쪽 동그라미에 초상(img: 2D 그림 경로 또는 게임 안에서 렌더링한 그림). 화면 위 가운데(휴대폰에서 원더룹·대화창을 가리지 않게).
   막지 않는다: 걷기·대화는 그대로, 아무 키나 누르기·터치로 닫히고(0.6초 뒤부터) sec초(기본 12, 게임 시간) 뒤 저절로. 시점 기록 kind 'card' who '소개' */
const pf=$('#wlProf');let pfDone=null,pfCue=null,pfEnd=0;
function profileCard({name='',intro='',likes='',quote='',img=null,bg=null,kicker='새 친구',count='',button='반가워요!',sec=12}){return enqueue('profile',r=>{pfDone=r;pf.querySelector('.k').textContent=kicker;pf.querySelector('.t').textContent=name;pf.querySelector('.s').textContent=intro;
  {const l=pf.querySelector('.l');l.textContent='';if(likes){const b=document.createElement('b');b.textContent='좋아하는 것';const sp=document.createElement('span');sp.textContent=likes;l.append(b,sp);}}
  pf.querySelector('.q').textContent=quote?quote.replace(/^["“]|["”]$/g,''):'';pf.querySelector('.ic').style.setProperty('--pbg',bg||'#f3ead6');pf.querySelector('.n').textContent=count;pf.querySelector('button').textContent=button;
  const im=pf.querySelector('img');if(img)im.src=img;else im.removeAttribute('src');im.alt=name?name+' 초상':'';pfEnd=SHOT_UI?clock.t+sec:Infinity;pfCue=cue({kind:'card',who:'소개',text:name,sub:intro,dur:0});pf.classList.add('on');root.classList.add('prof-on');popShown('prof',true);block('profile',true);sfx('dex');
  setTimeout(()=>{if(cardOn==='profile'&&!coarse)pf.querySelector('button').focus({preventScroll:true});},50);});}
function closeProfile(){if(cardOn!=='profile')return;pf.classList.remove('on');popShown('prof',false);root.classList.remove('prof-on');block('profile',false);endCue(pfCue);pfCue=null;const d=pfDone;pfDone=null;cardDone();if(d)d();}
const profileShown=()=>cardOn==='profile';
cardCloser('profile',closeProfile);
pf.querySelector('button').addEventListener('click',()=>{sfx('ui-click');closeProfile();});
// 도감 카드처럼 단추로 닫는다 — 키보드는 E·Enter·Space·Esc(0.6초 뒤부터), 뒤 어두운 곳을 눌러도
window.addEventListener('keydown',e=>{if(cardOn!=='profile'||performance.now()-cardOpenT<=600)return;if(['KeyE','Enter','Space','Escape','NumpadEnter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();closeProfile();}},true);
pf.addEventListener('pointerdown',e=>{if(e.target===pf&&performance.now()-cardOpenT>600)closeProfile();});
/* 안내 문구 (개미굴 #toast): toast('…') — 위 가운데 칩, 2.8초(게임 시간). 안내 표시라 영상에는 안 나온다 */
const ts=$('#wlToast');let tsEnd=0;
/* 띄울 때 맨 위 단추 줄(할 일 안내·가방 칸(아래 도구 단추 포함)·메뉴 단추)의 실제 아래 끝을 재서 그 밑 10px에 — 세계마다 단추 수가 달라도 겹치지 않게(CSS 자리는 기본값) */
function toastTop(){let b=0;for(const id of ['wlQuest','wlItems','wlMenu','dbgBtn']){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
  const r=e.getBoundingClientRect();if(r.height&&r.top<innerHeight*.35)b=Math.max(b,r.bottom);}if(cnt&&cnt.classList.contains('on'))b=Math.max(b,cnt.getBoundingClientRect().bottom);ts.style.top=b?Math.round(b+10)+'px':'';}
/* 횟수 안내 칩(2026-11-10 — 떡방아 '세 번 찧기'): count({label,n,max}) 화면 위 가운데(맨 위 단추 줄 바로 아래 — 대화창·말풍선과 겹치지 않는 자리), 동그라미 max개 중 n개가 채워짐. count(null)이면 치움.
   안내 문구(toast)는 이 칩이 떠 있으면 그 아래로. 안내 표시(영상에 안 나옴) */
let cnt=null;
function count(o){if(!o){if(cnt)cnt.classList.remove('on');uiHooks.layout&&uiHooks.layout();return;}
  if(!cnt){cnt=document.createElement('p');cnt.id='wlCount';cnt.className='wl-hint';cnt.setAttribute('role','status');root.appendChild(cnt);
    const st=document.createElement('style');st.textContent='#wlCount{position:fixed;left:50%;top:120px;transform:translate(-50%,0);margin:0;z-index:31;display:flex;align-items:center;gap:.5rem;padding:.4rem .95rem;border-radius:999px;background:rgba(46,28,44,.82);color:#fff4e4;font-family:"Jua","Gowun Dodum",sans-serif;font-size:1.08rem;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s}#wlCount.on{opacity:1}#wlCount i{width:.85rem;height:.85rem;border-radius:50%;border:2px solid #fff4e4;box-sizing:border-box;display:inline-block}#wlCount i.f{background:#f7c948;border-color:#f7c948}#wlCount b{font-weight:400;color:#f7c948}@media (prefers-reduced-motion: reduce){#wlCount{transition:none;transform:translate(-50%,0)}}';document.head.appendChild(st);}
  cnt.innerHTML='';const l=document.createElement('span');l.textContent=o.label||'';cnt.appendChild(l);for(let i=0;i<o.max;i++){const d=document.createElement('i');if(i<o.n)d.className='f';cnt.appendChild(d);}
  const b=document.createElement('b');b.textContent=o.n+'/'+o.max;cnt.appendChild(b);
  let bt=0;for(const id of ['wlQuest','wlItems','wlMenu','dbgBtn']){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(r.height&&r.top<innerHeight*.35)bt=Math.max(bt,r.bottom);}
  cnt.style.top=Math.round((bt||58)+10)+'px';cnt.classList.add('on');uiHooks.layout&&uiHooks.layout();}
/* 작은 할 일 표시(2026-11-17 — 회색 정원 '☐떡방아 ☐망원경 ☐높은 바위'): todo([{t,done}]) 왼쪽 위 가방 칩 바로 아래(#wlItems 안 — 없으면 왼쪽 위 고정)에 작은 칩 한 줄, 끝낸 것은 노란 체크. todo(null)이면 치움. 안내 표시(영상에 안 나옴) */
let todoEl=null;
function todo(list){if(!list){if(todoEl){todoEl.remove();todoEl=null;uiHooks.layout&&uiHooks.layout();}return;}
  if(!document.querySelector('style[data-wl="todo"]')){const st=document.createElement('style');st.dataset.wl='todo';st.textContent='#wlTodo{margin:0;display:flex;flex-wrap:wrap;gap:.1rem .55rem;max-width:min(70vw,300px);padding:.28rem .7rem;border-radius:14px;background:rgba(46,28,44,.66);color:#fff4e4;font-family:"Gowun Dodum","Apple SD Gothic Neo",sans-serif;font-size:.82rem;line-height:1.4;pointer-events:none;box-sizing:border-box}#wlTodo.solo{position:fixed;z-index:16;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(env(safe-area-inset-top,0px) + 112px)}#wlTodo span{display:inline-flex;align-items:center;gap:.28rem;white-space:nowrap}#wlTodo i{width:.78rem;height:.78rem;border:1.5px solid #fff4e4;border-radius:3px;box-sizing:border-box;display:inline-grid;place-items:center;font-style:normal;font-size:.62rem;line-height:1;color:#3e2834}#wlTodo .d{color:#f7c948}#wlTodo .d i{background:#f7c948;border-color:#f7c948}';document.head.appendChild(st);}
  if(!todoEl){todoEl=document.createElement('p');todoEl.id='wlTodo';todoEl.className='wl-hint';todoEl.setAttribute('role','status');}
  const host=document.getElementById('wlItems');if(todoEl.parentNode!==(host||root)){(host||root).appendChild(todoEl);todoEl.classList.toggle('solo',!host);}
  todoEl.innerHTML='';for(const o of list){const sp=document.createElement('span');if(o.done)sp.className='d';const b=document.createElement('i');b.textContent=o.done?'✓':'';sp.appendChild(b);sp.appendChild(document.createTextNode(o.t));todoEl.appendChild(sp);}
  todoEl.setAttribute('aria-label','할 일: '+list.map(o=>o.t+(o.done?' 끝':'')).join(', '));uiHooks.layout&&uiHooks.layout();}
let tsQ=null; /* 2026-11-27: 나레이션(카드·안내 문구의 큰 목소리)이 나오는 동안 새 안내 문구는 줄을 섰다가 끝난 뒤에(가장 늦게 온 하나만) — 예전에는 새 문구가 앞 나레이션을 끊었다 */
function toast(msg,sec=2.8,vo=null){if(!SHOT_UI&&voiceHold()&&(vo||(tsVo&&tsVo.live&&tsVo.live()))){if(vo||!tsQ||!tsQ.vo)tsQ={msg,sec,vo};return;} /* 줄 선 나레이션 문구는 글자만 있는 문구에 밀리지 않음 */ts.textContent=msg;if(tsVo){tsVo.stop();tsVo=null;}tsVo=cardVoice(vo,msg);if(uiHooks.layout){ts.classList.add('on');uiHooks.layout();}else{toastTop();ts.classList.add('on');}tsEnd=clock.t+sec;}
const tickCut=()=>{if(cardOn==='badge'&&clock.t>=bdEnd){if(!bdOut){bdOut=clock.t;bd.classList.add('out');}else if(clock.t-bdOut>=.45)closeBadge();}if(cardOn==='cut'&&clock.t>=ctEnd)closeCut();if(cardOn==='notice'&&clock.t>=ntEnd&&voDone(ntVo)&&voDone(ntVoh&&ntVoh()))closeNotice('auto');if(cardOn==='item'&&clock.t>=gtEnd&&voDone(gtVo))closeItemCard();if(cardOn==='secret'&&clock.t>=scEnd&&voDone(scVo))closeSecret();if(cardOn==='profile'&&clock.t>=pfEnd)closeProfile();
  if(tsQ&&!voiceHold()){const q=tsQ;tsQ=null;toast(q.msg,q.sec,q.vo);}if(tsEnd&&clock.t>=tsEnd&&voDone(tsVo)){tsVo=null;ts.classList.remove('on');tsEnd=0;uiHooks.layout&&uiHooks.layout();}tickFade();};
cardCloser('cut',closeCut);
['keydown','pointerdown'].forEach(ev=>window.addEventListener(ev,()=>{if(cardOn==='cut'&&performance.now()-cardOpenT>600)closeCut();}));
/* 결과 화면: result({title,text,buttons:[{label,act}],note}) → 누른 단추의 번호로 resolve */
const rs=$('#wlResult');let rsCue=null;
function result({title,text,buttons=[],note='',sound='mission-clear'}){return enqueue('result',r=>{if(sound)sfx(sound); // 개미굴: 통과하면 success (잡혔을 때 등은 sound:'ant-caught' 또는 null)
  rs.querySelector('h2').textContent=title;rs.querySelector('p').textContent=text;rs.querySelector('p.sec').textContent=note; // note: 비밀 개수 줄 (codex.secretLine())
  ['.b1','.b2'].forEach((s,i)=>{const b=rs.querySelector(s),B=buttons[i];b.style.display=B?'':'none';if(!B)return;b.textContent=B.label;
    b.onclick=()=>{sfx('ui-click');rs.style.display='none';block('result',false);endCue(rsCue);rsCue=null;try{B.act&&B.act();}finally{cardDone();r(i);}};});
  rsCue=cue({kind:'card',who:'결과',text:title,sub:text,dur:0});
  rs.style.display='grid';block('result',true);});}
const resultShown=()=>cardOn==='result';
function chooseResult(i=0){if(!resultShown())return false;const b=rs.querySelector(i?'.b2':'.b1');if(b.style.display==='none'||!b.onclick)return false;b.onclick();return true;} // 영상 캡처·시험용
/* 구역을 떠날 때: 열린 카드를 닫고 줄을 비운다(기다리던 것은 그대로 끝난 것으로) */
function clearCards(){tsQ=null;ntGen++;ntPend=0;CQ.splice(0).forEach(c=>c.r(-1));closeNotice();closeSecret();closeItemCard();closeProfile();if(cardOn&&closers[cardOn])closers[cardOn]();if(resultShown()){rs.style.display='none';block('result',false);endCue(rsCue);rsCue=null;cardOn=null;}}
/* 할 일 문구·말 걸기 안내 */
const quest=$('#wlQuest'),prompt=$('#wlPrompt'),act=$('#wlAct');
/* 할 일 안내(개미굴 #chase와 같은 자리·모양 — 맨 위 가운데 어두운 반투명 칩, 휴대폰은 폭을 다 써서 줄바꿈). 휴대폰에서 화면 폭을 다 쓰면 그 높이를 --qh로 알려
   오른쪽 위 메뉴·왼쪽 위 받은 물건이 그만큼 아래로 내려간다(game/front) */
function setQuest(t){quest.textContent=t||'';quest.style.display=t?'block':'none';
  requestAnimationFrame(()=>{const wide=innerWidth<=700&&!!t;root.style.setProperty('--qh',wide?(quest.offsetHeight+8)+'px':'0px');});}
addEventListener('resize',()=>setQuest(quest.textContent));
/* setPrompt(글자, 터치 단추 글자): 키보드 화면은 안내 문구, 터치 화면은 말 걸기 단추. 대화 중에는 문구 없이 터치 단추만("다음"·"닫기") */
function setPrompt(t,touchOnly){prompt.textContent=t||'';prompt.style.display=t&&!coarse?'block':'none';const b=touchOnly||t;act.style.display=b&&coarse?'grid':'none';if(b)act.textContent=b.replace(/^E\s*/,'');} // 개미굴 #act 자리(오른쪽, 점프 단추 위). 대화창은 터치 화면에서 그 위(206px)로 올라가 단추를 덮지 않는다
/* 안내 표시 묶음 */
const hintObjs=new Set();let hintsOn=true;
function hint(o){if(o.isObject3D){o.layers.enable(HINT_LAYER);o.userData.wlHint=true;o.traverse(c=>c.userData.wlHint=true);hintObjs.add(o);o.visible=o.visible&&hintOff.size===0;}else o.classList.add('wl-hint');return o;}
/* 숨기는 쪽마다 따로 센다(2026-11-29 — 사진 모드를 연 채 이동 연출이 끝나면 조작 단추가 안 돌아왔다): 예전엔 켜짐/꺼짐 값 하나를 사진 모드와 연출이 같이 쓰면서 저마다 '열 때 값'을 기억했다 되돌려,
   연출이 표시를 숨긴 뒤에 연 사진 모드가 '숨김'을 기억 → 연출이 끝나며 되살린 것을 사진 모드를 닫을 때 다시 숨겼다. 이제 who('base' = 연출·첫 화면·영상 캡처, 'photo' = 사진 모드)별로 숨김을 쥐고,
   하나라도 쥐고 있으면 숨김 — 사진 모드는 닫을 때 자기 것만 푼다. hintsVisible()은 'base'만 본다(연출이 기억했다 되돌리는 값 — 사진 모드가 열려 있어도 흔들리지 않게) */
const hintOff=new Set();
/* 그리기 직전(08 renderFrame): 안내 표시를 숨긴 동안 구역 코드가 다시 켠 three 표시(체험 동그라미·발판 표시 등)도 그 프레임에서 숨김 — 영상 캡처·사진 모드(2026-12-20) */
function enforceHints(){if(!hintOff.size)return;hintObjs.forEach(o=>{if(o.visible)o.visible=false;});}
function setHints(on,who='base'){const was=hintOff.size===0;if(on)hintOff.delete(who);else hintOff.add(who);const now=hintOff.size===0;hintsOn=!hintOff.has('base');if(was===now)return;
  document.body.classList.toggle('wl-nohints',!now);hintObjs.forEach(o=>{if(!now){o.userData.wlWasVisible=o.visible;o.visible=false;}else if(o.userData.wlWasVisible!=null)o.visible=o.userData.wlWasVisible;});}
const hintsVisible=()=>hintsOn;
export {enforceHints,uiHooks,todo,count,badgeShown,closeBadge,stageBadge,profileCard,closeProfile,profileShown,itemCard,toast,closeItemCard,transition,HINT_LAYER,act as actButton,cardCloser,closeCut,cut,tickCut,closers as cardClosers,cardDone,enqueue as cardSlot,cardShown,cardsQueued,chooseResult,clearCards,closeNotice,closeSecret,secret,secretShown,dialogShown,hideDialog,hint,hintObjs,hintsVisible,notice,noticeShown,result,resultShown,setHints,setPrompt,setQuest,showDialog};
// 소리 안내 (개미굴과 같은 문구): 화면에 돌아왔는데 소리가 깨어나지 않으면, M으로 끄고 켤 때
soundHooks.onWakeFail=()=>toast('소리가 멈췄다면 화면을 한 번 눌러 주세요');
soundHooks.onMute=m=>toast(m?(coarse?'소리 꺼짐 (메뉴에서 다시 켜기)':'소리 꺼짐 (M으로 다시 켜기)'):'소리 켜짐'); /* 터치 기기는 키보드 글자 없이 */
