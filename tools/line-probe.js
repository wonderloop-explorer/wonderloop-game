/* 대사·목소리 줄 기록 (2026-11-30) — 스테이지 시험에 끼워 넣는다(WL_INIT). 앞에 `window.__lp={path:'compare/replay-all/pc-fresh-s2'};` 한 줄을 붙인 파일로.
   프레임마다: 대화창(#wlDlg)에 새 줄이 뜨면 [구역, 말하는 사람, 글], 목소리가 새로 나오면(game/sound voiceLog의 play) [구역, 번호]를 차례로 모아 2초마다 촬영 서버 docs/<path>.json에 저장.
   다시 열어도 이어지게 sessionStorage에 쌓고 몇 번째로 연 것인지(r)를 함께 적는다. 첫 방문과 다시 플레이의 줄을 견주는 데 씀(tools/space-replay-all.py) */
(()=>{const C=window.__lp;if(!C)return;const KEY='__lineProbe';let S;try{S=JSON.parse(sessionStorage.getItem(KEY)||'null');}catch(e){S=null;}
  if(!S)S={lines:[],voices:[],seen:{},r:0};else S.r++;let last='',dirty=false;
  const zid=()=>{try{return (wlZone.cur.root.name||'').replace(/^zone:/,'');}catch(e){return '';}};
  const f=()=>{requestAnimationFrame(f);const G=window.wlGame;if(!G||!window.wlZone||!wlZone.cur)return;
    try{const d=document.getElementById('wlDlg');const on=!!d&&getComputedStyle(d).display!=='none'&&getComputedStyle(d).visibility!=='hidden';
      const tx=on?((d.querySelector('.who')||{}).textContent||'')+'|'+((d.querySelector('.line')||{}).textContent||''):'';
      if(tx!==last){last=tx;if(tx&&tx.length>1){S.lines.push([zid(),tx,S.r]);dirty=true;}}
      const L=G.sound.voiceLog&&G.sound.voiceLog();if(L)for(const e of L.log){if(e.ev!=='play')continue;const k=S.r+':'+e.g+':'+e.id;if(S.seen[k])continue;S.seen[k]=1;S.voices.push([zid(),e.id,S.r]);dirty=true;}}catch(e){}};
  requestAnimationFrame(f);
  setInterval(()=>{if(!dirty)return;dirty=false;try{sessionStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
    try{fetch('/save?path='+encodeURIComponent(C.path+'.json'),{method:'POST',body:JSON.stringify({lines:S.lines,voices:S.voices})});}catch(e){}},2000);
})();
