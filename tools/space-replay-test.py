# -*- coding: utf-8 -*-
"""장소 고르기 = 처음부터 다시 플레이 (2026-11-29, docs/series-rules.md '장소 고르기 = 처음부터 다시 플레이' · docs/dev-switch.md)
   촬영 서버(8000)가 떠 있을 때 저장소 루트에서: python3 tools/space-replay-test.py [--phone] [--only buttons,pick,revisit,keep] [--out docs/compare/replay]
   buttons: 개발 스위치 켬/끔(&devopen=1|0) × 전체 완료 전/후 — 시작 화면에 '장소 고르기' 단추가 보이는지(네 경우)
   pick   : 다 끝낸 저장으로 시작 화면 → 장소 고르기 → 달·화성·금성·토성을 하나씩 골라 들어가서 — 첫 만남(친구 카드가 다시 뜨는지) · 첫 대사 글 · 그 대사의 목소리가 나오는지(첫 방문과 같은 줄) ·
            모은 것(가방·발견·친구·전체 완료)이 그대로인지 · 그 행성 진행 깃발이 꺼졌는지
   revisit: 주소에 &revisit=1 — 고르면 자유 탐방(다시 찾은 탐방: 진행 그대로, 목소리 없이 글자만)으로 들어가는지
   keep   : 다시 플레이 중 깃발 → 끝내기(endReplay) 뒤 모은 것이 합쳐지고 겹쳐 쌓이지 않는지, ?reset이 모두 지우는지
   (끝까지 플레이한 뒤 어디로 돌아오는지는 tools/replay-probe.js를 스테이지 시험에 끼워서 — docs/dev-switch.md)
   결과 <out>/<phone|pc>-replay.json + 화면. 소리 끔, 끝나면 닫음."""
import json, os, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); A = sys.argv[1:]; PHONE = '--phone' in A
OUT = os.path.join(ROOT, A[A.index('--out') + 1] if '--out' in A else 'docs/compare/replay'); os.makedirs(OUT, exist_ok=True)
ONLY = A[A.index('--only') + 1].split(',') if '--only' in A else ['buttons', 'pick', 'revisit', 'keep']
TAG = 'phone' if PHONE else 'pc'; W = 'infinite-space'; BASE = 'http://localhost:8000/?world=' + W + ('&quality=mobile' if PHONE else '')
DONE = ['have:%s:necklace' % W, 'space:demo', 'space:rock', 'clear:space-garden', 'secret:%s:icecave' % W, 'secret:%s:telescope' % W, 'item:%s:dalddeok' % W, 'meet:%s:bobo' % W, 'meet:%s:bunnies' % W,
        'mars:met', 'mars:call', 'mars:recA', 'mars:recB', 'mars:told', 'clear:space-mars', 'mars:flag', 'meet:%s:pipi' % W, 'meet:%s:dungdung' % W, 'item:%s:bluesunset-glass' % W, 'secret:%s:marssound' % W, 'secret:%s:bluesunset' % W, 'secret:%s:volcano' % W,
        'venus:met', 'venus:ask', 'venus:c1', 'venus:c2', 'venus:c3', 'venus:town', 'venus:sunrise', 'venus:plaza', 'venus:gate', 'venus:sheep', 'venus:ddo', 'clear:space-venus', 'secret:%s:venussun' % W, 'secret:%s:venusair' % W, 'secret:%s:venusday' % W, 'meet:%s:geokkuri' % W, 'meet:%s:munge' % W, 'meet:%s:ddo' % W,
        'rest:met', 'rest:sat', 'rest:toss', 'secret:%s:saturnfloat' % W, 'clear:space-saturn', 'meet:%s:toring' % W, 'done:%s' % W, 'visit:space-garden', 'visit:space-mars', 'visit:space-venus', 'visit:space-saturn']
PLACES = [('space-garden', '회색 정원', '어서 오렴, 작은 탐험가', 'bobo', 'space:demo'), ('space-mars', '붉은 모래 언덕', '어? 너도 우리랑 똑같이 생겼네', 'pipi', 'mars:met'),
          ('space-venus', '구름 행성', '녕안!', 'geokkuri', 'venus:met'), ('space-saturn', '토성 고리 쉼터', '안녕! 나는 토링', 'toring', 'rest:met')]
STATE = "(()=>{const S=wlGame.state,F=S.flags,sh=S.shown();return {replay:S.replayZone(),done:!!sh['done:%s'],finds:Object.keys(sh).filter(k=>k.startsWith('secret:')).length,friends:Object.keys(sh).filter(k=>k.startsWith('meet:')).length,items:Object.keys(sh).filter(k=>k.startsWith('item:')||k.startsWith('have:')).length,order:S.flags&&JSON.parse(localStorage.getItem('wl-state')||'{}').order.length};})()" % W
with sync_playwright() as p:
    b = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'])
    o = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True) if PHONE else dict(viewport={'width': 1280, 'height': 720})
    R = {'크기': '%dx%d' % (o['viewport']['width'], o['viewport']['height'])}
    def fresh(done, q=''):
        cx = b.new_context(**o); pg = cx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
        pg.goto(BASE + q, wait_until='domcontentloaded'); pg.wait_for_selector('#wlTitle .go', timeout=120000); pg.wait_for_timeout(1500)  # 게임이 열린 지 약 0.6초에 진행을 한 번 저장한다 — 그 뒤에 써넣어야 덮어쓰이지 않음(2026-12-01)
        pg.evaluate('localStorage.clear();localStorage.setItem("wl-help-seen","1")')
        if done: pg.evaluate("(fl)=>{const f={};fl.forEach(k=>f[k]=true);localStorage.setItem('wl-state',JSON.stringify({flags:f,order:fl,after:{},last:'space-saturn'}));}", DONE)
        pg.reload(wait_until='domcontentloaded'); pg.wait_for_selector('#wlTitle .go', timeout=120000); pg.wait_for_timeout(1200); return cx, pg
    btns = lambda pg: pg.evaluate("[...document.querySelectorAll('#wlTitle button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())")
    if 'buttons' in ONLY:
        T = {}
        for sw in ('1', '0'):
            for done in (False, True):
                cx, pg = fresh(done, '&devopen=' + sw); L = btns(pg); k = '스위치 %s · 전체 완료 %s' % ('켬' if sw == '1' else '끔', '뒤' if done else '전'); T[k] = {'단추': L, '장소 고르기': '장소 고르기' in L}
                pg.screenshot(path=os.path.join(OUT, '%s-btn-sw%s-%s.png' % (TAG, sw, 'done' if done else 'new'))); cx.close(); print(k, L)
        R['단추'] = T; R['단추 통과'] = [T[k]['장소 고르기'] for k in T] == [True, True, False, True]
    def until(pg, js, sec=60):
        t = time.time()
        while time.time() - t < sec:
            try:
                if pg.evaluate('!!(' + js + ')'): return True
            except Exception: pass
            pg.wait_for_timeout(120)
        return False
    def pick(pg, name):
        pg.evaluate("[...document.querySelectorAll('#wlTitle button')].find(b=>b.textContent.includes('장소 고르기')).click()"); pg.wait_for_selector('#wlPlaces', timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("(n)=>{[...document.querySelectorAll('#wlPlaces button.pl')].find(b=>b.querySelector('.nm').textContent===n).click();}", name)
    if 'pick' in ONLY:
        P = {}
        for zone, name, line, friend, prog in PLACES:
            if '--place' in A and A[A.index('--place') + 1] != zone: continue
            cx, pg = fresh(True, '&devopen=0'); r = {}; before = pg.evaluate(STATE); pick(pg, name)
            until(pg, "wlZone.cur&&wlZone.cur.root.name==='zone:%s'&&wlGame.state.replayZone()==='%s'" % (zone, zone), 40)
            r['다시 플레이 구역'] = pg.evaluate('wlGame.state.replayZone()'); r['진행 깃발 꺼짐'] = not pg.evaluate("!!wlGame.state.flags['%s']" % prog); r['끝냄 깃발 꺼짐'] = not pg.evaluate("!!wlGame.state.flags['clear:%s']" % zone)
            card = until(pg, "wlGame.ui.cardShown()==='profile'", 90); r['친구 카드 다시 뜸'] = card
            if card: pg.wait_for_timeout(900); pg.screenshot(path=os.path.join(OUT, '%s-pick-%s-card.png' % (TAG, zone))); pg.evaluate("document.querySelector('#wlProf button').click()")
            ok = until(pg, "wlGame.ui.dialogShown()&&document.querySelector('#wlDlg .line').textContent.includes(%s)" % json.dumps(line), 60); r['첫 대사'] = pg.evaluate("document.querySelector('#wlDlg .line').textContent.slice(0,30)") if ok else None
            v = until(pg, "wlGame.sound.voiceNow&&wlGame.sound.voiceNow().id", 4); r['첫 대사 목소리'] = pg.evaluate("wlGame.sound.voiceNow().id||null") if v else None
            pg.wait_for_timeout(600); pg.screenshot(path=os.path.join(OUT, '%s-pick-%s-line.png' % (TAG, zone)))
            after = pg.evaluate(STATE); r['모은 것(전→후)'] = [[before[k], after[k]] for k in ('finds', 'friends', 'items')]; r['전체 완료 그대로'] = after['done']
            r['통과'] = bool(r['다시 플레이 구역'] == zone and r['진행 깃발 꺼짐'] and r['끝냄 깃발 꺼짐'] and card and ok and r['첫 대사 목소리'] and after['done'] and all(x[0] == x[1] for x in r['모은 것(전→후)']) and not pg.errs)
            r['오류'] = pg.errs[:2]; P[name] = r; print(name, '통과' if r['통과'] else '실패', json.dumps(r, ensure_ascii=False)[:260]); sys.stdout.flush(); cx.close()
        R['골라 들어가기'] = P
    if 'revisit' in ONLY:
        cx, pg = fresh(True, '&devopen=0&revisit=1'); pick(pg, '붉은 모래 언덕'); until(pg, "wlZone.cur&&wlZone.cur.root.name==='zone:space-mars'", 40); pg.wait_for_timeout(9000)
        r = {'다시 플레이 아님': pg.evaluate('wlGame.state.replayZone()') is None, '진행 그대로': pg.evaluate("!!wlGame.state.flags['clear:space-mars']"), '첫 만남 장면 없음': not pg.evaluate("wlGame.ui.dialogShown()||wlGame.ui.cardShown()==='profile'")}
        pg.screenshot(path=os.path.join(OUT, '%s-revisit-mars.png' % TAG)); r['통과'] = all(r.values()) and not pg.errs; R['자유 탐방(&revisit=1)'] = r; print('revisit', r); cx.close()
    if 'keep' in ONLY:
        cx, pg = fresh(True, '&devopen=0'); pick(pg, '붉은 모래 언덕'); until(pg, "wlGame.state.replayZone()==='space-mars'", 40); a = pg.evaluate(STATE)
        pg.evaluate("['mars:met','secret:%s:marssound','meet:%s:pipi'].forEach(k=>wlGame.state.setFlag(k,true))" % (W, W)); pg.evaluate('wlGame.state.endReplay()'); c = pg.evaluate(STATE)
        pg.evaluate('wlGame.state.endReplay()'); d = pg.evaluate(STATE); cl = pg.evaluate("!!wlGame.state.flags['clear:space-mars']")
        pg.goto(BASE + '&reset', wait_until='domcontentloaded'); pg.wait_for_selector('#wlTitle .go', timeout=120000); pg.wait_for_timeout(800); z = pg.evaluate("localStorage.getItem('wl-state')"); L = btns(pg)
        r = {'다시 플레이 중': a, '끝낸 뒤': c, '한 번 더 불러도 같음': c == d, '끝냄 깃발 되돌아옴': cl, '겹쳐 쌓이지 않음': c['finds'] == a['finds'] and c['friends'] == a['friends'] and c['order'] == a['order'], '?reset 뒤 저장': z, '?reset 뒤 단추': L}
        r['통과'] = bool(r['한 번 더 불러도 같음'] and cl and r['겹쳐 쌓이지 않음'] and (z is None or 'clear:' not in z) and c['replay'] is None); R['저장'] = r; print('keep', json.dumps(r, ensure_ascii=False)[:400]); cx.close()
    json.dump(R, open(os.path.join(OUT, TAG + '-replay.json'), 'w'), ensure_ascii=False, indent=1); b.close()
