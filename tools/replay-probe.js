/* 다시 플레이를 끝까지 한 뒤 어디로 돌아오는지 (2026-11-29, docs/series-rules.md '장소 고르기 = 처음부터 다시 플레이') — 스테이지 시험에 끼워 넣는다(WL_INIT):
   앞에 `window.__rp={zone:'space-mars',dir:'compare/replay/pc'};` 한 줄을 붙인 파일로. 그 구역이 열리면 '다시 플레이 중'으로 표시해 두고(state.startReplay(구역, []) — 깃발은 그대로: 시험이 처음부터 플레이하므로),
   스테이지 시험이 끝까지 플레이해 떠나는 이동 연출이 끝났을 때 — 다음 행성으로 넘어가지 않고 탐험 지도(#wlPlaces, 닫기 없음)가 뜨는지, 그 순간 다시 플레이가 끝나고(replayZone null) 모은 것이 그대로인지 기록,
   이어서 지도에서 같은 행성을 다시 골라 그곳에 처음 온 것처럼 내려앉는지(replayZone = 그 구역)까지. 결과는 촬영 서버 docs/<dir>/back-<구역>.json */
(()=>{const C = window.__rp; if (!C) return; const R = {zone: C.zone, size: innerWidth + 'x' + innerHeight, t0: performance.now()}; let armed = false, shown = false, picked = false;
  const zid = () => {try {return (wlZone.cur.root.name || '').replace(/^zone:/, '');} catch (e) {return '';}};
  const post = () => {try {fetch('/save?path=' + encodeURIComponent(C.dir + '/back-' + C.zone + '.json'), {method: 'POST', body: JSON.stringify(R)});} catch (e) {}};
  const cnt = () => {const s = wlGame.state.shown(); return {finds: Object.keys(s).filter(k => k.startsWith('secret:')).length, friends: Object.keys(s).filter(k => k.startsWith('meet:')).length, items: Object.keys(s).filter(k => k.startsWith('item:') || k.startsWith('have:')).length};};
  setInterval(() => {try {if (!window.wlGame || !window.wlZone || !wlZone.cur) return; const z = zid();
      if (!armed && z === C.zone) {if (wlGame.state.replayZone() !== C.zone) wlGame.state.startReplay(C.zone, []); armed = true; R.armed = true;} /* 시험이 페이지를 다시 열어도(저장에 다시 플레이 중이 남아 있음) 한 번만 */
      const pl = document.getElementById('wlPlaces');
      if (pl && !shown && armed) {shown = true; const cl = pl.querySelector('.close'); R['탐험 지도가 뜸'] = true; R['닫기 없음'] = !!cl && getComputedStyle(cl).display === 'none'; R['그때 구역'] = z; R['다시 플레이 끝남'] = wlGame.state.replayZone() === null; R['끝냄 깃발'] = !!wlGame.state.flags['clear:' + C.zone]; R['모은 것'] = cnt(); R['걸린 초'] = +((performance.now() - R.t0) / 1000).toFixed(1); R['장소 단추'] = [...pl.querySelectorAll('button.pl')].map(b => b.querySelector('.nm').textContent + (b.disabled ? '(잠김)' : '')); post();
        setTimeout(() => {const b = [...pl.querySelectorAll('button.pl')].find(b => !b.disabled && b.querySelector('.nm').textContent === C.pickName) || [...pl.querySelectorAll('button.pl')].find(b => !b.disabled); R['고른 곳'] = b.querySelector('.nm').textContent; picked = true; b.click();}, 1500);}
      if (picked && !R['다시 내려앉은 구역'] && !document.getElementById('wlPlaces') && !document.getElementById('wlDustVeil')) {R['다시 내려앉은 구역'] = z; R['다시 플레이 구역'] = wlGame.state.replayZone(); R['그 구역 끝냄 깃발 꺼짐'] = !wlGame.state.flags['clear:' + z]; post();}
    } catch (e) {R.err = String(e); post();}}, 250);
})();
