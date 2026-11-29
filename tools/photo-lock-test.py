# -*- coding: utf-8 -*-
"""사진 모드를 연 채 장면이 바뀌어도 닫은 뒤 조작이 돌아오는지 (2026-11-29 — 휴대폰: 회색 정원 출구에서 사진 모드를 열고 화성에 도착해 닫으니 조이스틱·대쉬·점프가 안 나타남)
   촬영 서버(8000)가 떠 있을 때 저장소 루트에서: python3 tools/photo-lock-test.py [--phone] [--only 이름,이름] [--out docs/compare/photo-lock]
   장면마다 새 페이지: 사진 모드를 열고 → 장면(이동 연출·획득·이야기 장면·놀이)이 끝나길 기다린 뒤 → 닫고 → 화면 표시 숨김이 풀렸는지(body.wl-nohints·wl-photo-on 없음),
   휴대폰은 조이스틱·점프·대쉬가 보이는지, 실제로 걸리는지(W 1.2초 → 0.6m 넘게, 점프 안내 장면은 Space로 뜀)를 본다. 놀이 도중 닫는 장면(고리 던지기)은 놀이 단추·게이지가 그대로인지.
   결과 <out>/<phone|pc>-result.json + 닫은 직후 화면. 소리 끔, 끝나면 닫음."""
import json, os, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); A = sys.argv[1:]; PHONE = '--phone' in A
OUT = os.path.join(ROOT, A[A.index('--out') + 1] if '--out' in A else 'docs/compare/photo-lock'); os.makedirs(OUT, exist_ok=True)
ONLY = A[A.index('--only') + 1].split(',') if '--only' in A else None
TAG = 'phone' if PHONE else 'pc'; W = 'infinite-space'
READY = 'window.wlZone&&wlZone.cur&&window.wlGame&&wlGame.mission.hero()&&window.wlPhoto'
MARS = ['mars:met', 'mars:call', 'mars:recA', 'mars:recB', 'mars:told', 'clear:space-mars', 'mars:flag', 'meet:%s:pipi' % W, 'meet:%s:dung' % W]
VENUS = ['venus:met', 'venus:ask', 'venus:c1', 'venus:c2', 'venus:c3', 'venus:town', 'venus:sunrise', 'venus:plaza', 'venus:gate', 'venus:sheep', 'venus:ddo', 'clear:space-venus', 'secret:%s:venusday' % W]
SAT = ['rest:met', 'meet:%s:toring' % W, 'rest:sat', 'secret:%s:saturnfloat' % W, 'rest:toss', 'clear:space-saturn']
NECK = ['have:%s:necklace' % W]
# 이름: (구역, 깃발, 사진 모드를 언제, 무엇을 기다림)
S = {
 'meteor-after': ('space-garden', NECK + ['space:demo', 'space:rock', 'secret:%s:icecave' % W], '이동 연출이 시작된 뒤 엶(연출의 사진 단추)', '화성 도착·조작 풀림'),
 'meteor-before': ('space-garden', NECK + ['space:demo', 'space:rock', 'secret:%s:icecave' % W], '출구에 닿기 전에 엶', '화성 도착·조작 풀림'),
 'itemget': ('space-garden', NECK + ['space:demo', 'meet:%s:bobo' % W], '아이템 획득 연출 중에 엶', '획득 연출이 끝남'),
 'scene': ('space-garden', NECK, '이야기 장면(할아버지 첫 대화) 중에 엶', '조작을 돌려주는 점프 안내 줄'),
 'mars-whirl': ('space-mars', NECK + MARS, '하늘 회오리에 들린 뒤 엶', '금성 도착·조작 풀림'),
 'venus-candles': ('space-venus', NECK + ['venus:met', 'venus:ask', 'meet:%s:geokkuri' % W, 'meet:%s:ddo' % W], '바람 타기(초 잡기) 중에 엶', '내려앉은 뒤 조작 풀림'),
 'venus-boat': ('space-venus', NECK + VENUS + SAT, '얼음 배가 뜬 뒤 엶', '토성 도착·조작 풀림'),
 'saturn-storm': ('space-saturn', NECK + SAT, '붉은 빛에 들린 뒤 엶', '목성 도착·조작 풀림'),
 'saturn-toss': ('space-saturn', NECK + SAT[:4], '고리 던지기 놀이 중에 열었다 닫음', '놀이 단추·게이지 그대로'),
}
JS_FREE = "(()=>{const U=wlGame.mission.hero().userData;return !wlGame.layout.locked()&&!U.riding&&!U.sceneLock&&!wlGame.ui.cardShown()&&!wlGame.ui.dialogShown();})()"
JS_VIS = """(()=>{const v=id=>{const e=document.getElementById(id);if(!e)return null;for(let q=e;q&&q!==document.documentElement;q=q.parentElement){const c=getComputedStyle(q);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false;}const r=e.getBoundingClientRect();return r.width>4&&r.height>4;};
  const b=document.body.classList;return {nohints:b.contains('wl-nohints'),photo:b.contains('wl-photo-on'),dock:b.contains('wl-dock'),joy:v('wlJoy'),jump:v('wlJump'),dash:v('wlDash'),menu:v('wlMenu'),toss:v('wlToss'),bar:v('wlTossBar'),photoOn:wlPhoto.active(),zone:wlZone.cur.id||wlZone.cur.name};})()"""
POS = "(()=>{const P=wlGame.mission.hero().position;return [P.x,P.y,P.z]})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'])
    R = {'크기': '390x844' if PHONE else '1280x720', '장면': {}}
    for name, (zone, flags, when, what) in S.items():
        if ONLY and name not in ONLY: continue
        o = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True) if PHONE else dict(viewport={'width': 1280, 'height': 720})
        cx = b.new_context(**o); pg = cx.new_page(); errs = []; r = {'언제': when, '기다림': what}; t0 = time.time()
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        url = 'http://localhost:8000/?world=%s&zone=%s&notitle&time=0&quality=%s' % (W, zone, 'mobile' if PHONE else 'high')
        pg.goto(url, wait_until='domcontentloaded'); pg.evaluate('localStorage.clear();localStorage.setItem("wl-help-seen","1")')
        pg.reload(wait_until='domcontentloaded'); pg.wait_for_function(READY, timeout=120000)
        if flags:
            pg.evaluate("(fl)=>{for(const k of fl)wlGame.state.setFlag(k,true);}", flags); pg.wait_for_timeout(300); pg.reload(wait_until='domcontentloaded'); pg.wait_for_function(READY, timeout=120000)
        ev = pg.evaluate
        def until(js, sec=90):
            t = time.time()
            while time.time() - t < sec:
                try:
                    ev("(()=>{const c=document.getElementById('wlProf');if(c&&c.classList.contains('on')){const q=c.querySelector('button');if(q)q.click();}const h=[...document.querySelectorAll('.wl-pop button')].find(x=>x.offsetParent&&x.textContent.includes('알겠어요'));if(h)h.click();})()")
                    if ev('!!(' + js + ')'): return True
                except Exception: pass
                pg.wait_for_timeout(120)
            r.setdefault('시간 초과', []).append(js[:70]); return False
        tp = lambda xz: ev("([x,z])=>{const W=wlGame.mission.hero(),Z=wlZone.cur;W.position.x=x;W.position.z=z;if(Z.groundY)W.position.y=Z.groundY(x,z);}", xz)
        riding = "!!wlGame.mission.hero().userData.riding"; zid = lambda z: "(wlZone.cur.id||'')==='%s'||location.search.includes('zone=%s')&&false" % (z, z)
        zoneIs = lambda z: "wlZone.name==='%s'||(wlZone.cur&&wlZone.cur.id==='%s')" % (z, z)
        jump = False; mid = False
        try:
            pg.wait_for_timeout(1200)
            if name.startswith('meteor'):
                ex = ev('wlZone.cur.spots.exit')
                if name == 'meteor-before': r['열림'] = ev('wlPhoto.enter()'); pg.wait_for_timeout(500)
                tp([ex[0] - 2.2, ex[1] + .3]); pg.wait_for_timeout(500); ev("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", ex)
                until(riding, 30)
                if name == 'meteor-after':
                    until("document.getElementById('wlRideCam')", 10); pg.wait_for_timeout(1500); ev("document.getElementById('wlRideCam').click()"); pg.wait_for_timeout(300); r['열림'] = ev('wlPhoto.active()')
                until("wlZone.cur.name==='붉은 모래 언덕'", 120); until(JS_FREE, 90)
            elif name == 'itemget':
                ev("(()=>{const W=wlGame.mission.hero(),o=new W.constructor();o.position.set(W.position.x+1,W.position.y+.5,W.position.z);W.parent.add(o);wlGame.itemget.itemGet({obj:o,to:'bag',card:{title:'시험 물건을 얻었어요!',text:'사진 모드 시험'}});})()")
                pg.wait_for_timeout(600); r['획득 연출 중'] = ev("wlGame.core.blocking('itemget')"); r['열림'] = ev('wlPhoto.enter()'); until("!wlGame.core.blocking('itemget')", 30); until(JS_FREE, 30)
            elif name == 'scene':
                until("wlGame.mission.hero().userData.sceneLock", 40); until("wlGame.ui.dialogShown()&&(wlPhoto.active()||wlPhoto.enter())", 60); r['열림'] = ev('wlPhoto.active()'); until("!wlGame.mission.hero().userData.sceneLock&&wlGame.ui.dialogShown()", 240); pg.wait_for_timeout(800); jump = True  # 조작을 돌려주는 '점프 버튼을 눌러요' 줄
            elif name == 'mars-whirl':
                sc = ev('wlZone.cur.spots.secret'); tp([sc[0] + 2.2, sc[1]]); pg.wait_for_timeout(600); ev("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", sc); until(riding, 30); until('!' + riding, 60)  # 화산 회오리로 꼭대기에
                until("wlZone.cur.state().bigOn", 40); pg.wait_for_timeout(1500); bt = ev('wlZone.cur.spots.bigTop'); ev("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", bt); until(riding, 40); pg.wait_for_timeout(2500); r['열림'] = ev('wlPhoto.enter()')
                until("wlZone.cur.name!=='붉은 모래 언덕'", 60); until(JS_FREE, 60)
            elif name == 'venus-candles':
                pad = ev('wlZone.cur.spots.pad'); tp([pad[0] + 1.6, pad[1]]); pg.wait_for_timeout(600); ev("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", pad)
                until(riding, 25); pg.wait_for_timeout(4000); r['열림'] = ev('wlPhoto.enter()'); until('!' + riding, 120); until(JS_FREE, 60)
            elif name == 'venus-boat':
                pg.wait_for_timeout(1500); ev('wlZone.cur.dbgSail()'); until("wlZone.cur.state().sailU>0.05", 40); r['열림'] = ev('wlPhoto.enter()')
                until("wlZone.cur.spots&&wlZone.cur.spots.pegs", 70); until(JS_FREE, 60)
            elif name == 'saturn-storm':
                until(JS_FREE, 40); tp(ev('wlZone.cur.spots.port')); until(riding, 20); pg.wait_for_timeout(2500); r['열림'] = ev('wlPhoto.enter()')
                until("!(wlZone.cur.spots&&wlZone.cur.spots.pegs)", 70); until(JS_FREE, 60)
            elif name == 'saturn-toss':
                until("document.body.classList.contains('wl-toss')&&wlZone.cur.state().toss.on", 60); pg.wait_for_timeout(800); r['놀이 중(열기 전)'] = ev(JS_VIS)
                r['열림'] = ev('wlPhoto.enter()'); pg.wait_for_timeout(1800); mid = True
            pg.wait_for_timeout(1500); r['닫기 전'] = ev(JS_VIS); ev('wlPhoto.exit()'); pg.wait_for_timeout(1200); v = r['닫은 뒤'] = ev(JS_VIS)
            pg.screenshot(path=os.path.join(OUT, '%s-%s.png' % (TAG, name)))
            ok = (not v['nohints']) and (not v['photo']) and (not v['photoOn'])
            if mid:
                b0 = r['놀이 중(열기 전)']; ok = ok and v['toss'] == b0['toss'] and v['bar'] == b0['bar'] and bool(v['bar'])
            else:
                if PHONE: ok = ok and bool(v['joy']) and bool(v['jump']) and bool(v['dash'])
                else: ok = ok and bool(v['menu'])
                p0 = ev(POS)
                if jump:
                    r['뛰기 전'] = ev("(()=>{const U=wlGame.mission.hero().userData,a=document.activeElement,d=document.getElementById('wlDlg');return {lock:!!U.sceneLock,block:wlGame.core.blocking(),card:wlGame.ui.cardShown(),air:!!(U.vert&&U.vert.air),focus:a?a.tagName+'#'+a.id:null,dlg:d?d.textContent.slice(0,30):''};})()")
                    pg.keyboard.press('Space'); mx = p0[1]
                    for _ in range(12): pg.wait_for_timeout(100); mx = max(mx, ev(POS)[1])
                    r['뛴 높이(m)'] = round(mx - p0[1], 2); ok = ok and mx - p0[1] > .4
                else:
                    pg.keyboard.down('w'); pg.wait_for_timeout(1300); pg.keyboard.up('w'); p1 = ev(POS)
                    r['걸은 거리(m)'] = round(((p1[0] - p0[0]) ** 2 + (p1[2] - p0[2]) ** 2) ** .5, 2); ok = ok and r['걸은 거리(m)'] > .6
            r['통과'] = bool(ok) and not r.get('시간 초과') and bool(r.get('열림'))  # 기다림이 시간 초과면 그 장면을 제대로 지나지 못한 것
        except Exception as e:
            r['오류'] = str(e)[:300]; r['통과'] = False
        r['페이지 오류'] = errs[:3]; r['초'] = round(time.time() - t0, 1); R['장면'][name] = r; print(name, '통과' if r.get('통과') else '실패', json.dumps({k: r[k] for k in r if k in ('열림', '걸은 거리(m)', '뛴 높이(m)', '시간 초과', '오류')}, ensure_ascii=False)); sys.stdout.flush(); cx.close()
    R['통과'] = sum(1 for x in R['장면'].values() if x.get('통과')); R['전체'] = len(R['장면'])
    json.dump(R, open(os.path.join(OUT, TAG + '-result.json'), 'w'), ensure_ascii=False, indent=1); print('통과 %d/%d' % (R['통과'], R['전체'])); b.close()
