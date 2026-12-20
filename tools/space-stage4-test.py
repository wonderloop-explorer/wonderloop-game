# -*- coding: utf-8 -*-
"""무한 우주 STAGE 4 붉은 폭풍(목성) 처음부터 엔딩까지 (2026-12-19) — 촬영 서버(8000)가 떠 있을 때 저장소 루트에서:
   python3 tools/space-stage4-test.py [--phone] [--out docs/compare/space-stage4] [--wind] [--fast]
   주소로 바로 열되 내려앉는 연출부터(?arrive). 화성 파란 노을 유리 조각은 가진 채로 시작(앞 행성을 다 한 것처럼).
   ① 도착·보름 할아버지·목성 설명 영상 → ②③④ 띠 셋(가장자리에서 W를 누른 채 뛰기 — 디딤돌에 내려앉으면 바로 다시 뛰기) → ⑤ 폭풍의 눈 축하
   → ⑥ 햇빛 담기(E) → 다 같이 찰칵(Space) → ⑦ 작별(지도) → 귀환 비행 → 엔딩 화면(방향키로 돌려 봄).
   처음 하는 사람처럼: 장면 대사는 넘기지 않고 기다림, 띠마다 건너기 전 1.5초 망설임(--fast면 없음).
   --wind: 셋째 띠까지 끝낸 저장으로 열어 비밀 무지개 회오리 → 오로라 뒤편만.
   목소리 기록: WL_INIT=tools/voice-probe.js WL_VOUT=<json>.
   결과: <out>/<phone|pc>-*.png, <out>/<phone|pc>-result.json(구간 시간·배경음 바뀐 때·토링 보임 기록·등 돌린 친구·엔딩 겹침·그리기). 소리 끔, 끝나면 닫음."""
import json, os, re, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
A = sys.argv[1:]; PHONE = '--phone' in A; WIND = '--wind' in A; BANDS = '--bands' in A; HES = 0 if '--fast' in A else 1.5
OUT = os.path.join(ROOT, A[A.index('--out') + 1] if '--out' in A else 'docs/compare/space-stage4'); os.makedirs(OUT, exist_ok=True)
pre = ('phone-' if PHONE else 'pc-') + ('wind-' if WIND else ''); R = {'dev': pre[:-1]}
WID = 'infinite-space'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'])
    o = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True) if PHONE else dict(viewport={'width': 1280, 'height': 632})
    c = b.new_context(**o); c.route('**/*fonts.g*/**', lambda r: r.abort()); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'Failed to load' not in m.text else None)
    if os.environ.get('WL_INIT'): c.add_init_script(open(os.path.join(ROOT, os.environ['WL_INIT'])).read())
    Q = '&quality=' + ('mobile' if PHONE else 'high')
    U = 'http://localhost:8000/?world=infinite-space&zone=space-jupiter&notitle' + ('' if WIND or BANDS else '&arrive') + Q
    flags = ['item:%s:bluesunset-glass' % WID, 'item:%s:dalddeok' % WID] + (['jup:met', 'jup:b1', 'jup:b2', 'jup:b3', 'jup:cake', 'jup:sun', 'jup:photo', 'clear:space-jupiter', 'item:%s:sunlight' % WID] + ['secret:%s:%s' % (WID, k) for k in ['jupstorm', 'jupbands', 'jupsun']] if WIND else []) + (['jup:met'] if BANDS else [])
    c.add_init_script("if(!sessionStorage.getItem('__s4Seed')){sessionStorage.setItem('__s4Seed','1');localStorage.clear();localStorage.setItem('wl-help-seen','1');const fl=%s,f={};fl.forEach(k=>f[k]=true);localStorage.setItem('wl-state',JSON.stringify({flags:f,order:fl,after:{},last:'space-jupiter'}));}" % json.dumps(flags))  # 저장은 페이지 스크립트보다 먼저(게임이 뜬 페이지에 쓰면 덮어씀)
    pg.goto(U, wait_until='domcontentloaded', timeout=90000)
    pg.wait_for_function('window.wlZone&&wlZone.cur&&wlZone.cur.spots&&wlZone.cur.state&&wlZone.cur.name==="붉은 폭풍"', timeout=120000)
    if PHONE: pg.mouse.click(5, 5)  # 소리 깨우기(첫 누르기)
    else: pg.mouse.click(640, 5)
    S = pg.evaluate('wlZone.cur.spots'); st = lambda: pg.evaluate('wlZone.cur.state()')
    shot = lambda n: pg.screenshot(path=os.path.join(OUT, pre + n + '.png'))
    hero = lambda: pg.evaluate("(()=>{const P=wlGame.mission.hero().position;return [P.x,P.z]})()")
    dlg = lambda: pg.evaluate("(()=>{const d=document.getElementById('wlDlg');return d&&d.style.display==='block'?(d.querySelector('.who')||{}).textContent+'|'+(d.querySelector('.line')||d).textContent:''})()")
    lines = []; draws = []; backs = []; seenLine = {}
    # 화면에 보이는 친구가 카메라에 등을 보이는지(얼굴 방향·카메라 쪽 내적 < -0.35, 화면 안)
    FOLK = """(()=>{const s=wlZone.cur.state(),cam=wlGame.view.camera,V=cam.position.constructor,out=[];
      for(const [n,x,y,z,ry,vis] of s.folk){if(!vis)continue;const v=new V(x,y+.8,z).project(cam);if(Math.abs(v.x)>.95||v.y<-1||v.y>1||v.z>1)continue;
        const dx=cam.position.x-x,dz=cam.position.z-z,L=Math.hypot(dx,dz)||1,d=(Math.sin(ry)*dx+Math.cos(ry)*dz)/L;out.push([n,+d.toFixed(2)]);}return out;})()"""
    def note():
        t = dlg()
        if t and (not lines or lines[-1][0] != t):
            lines.append([t, pg.evaluate('+wlGame.clock.t.toFixed(2)')]); seenLine[t] = time.time()
        for k, t0 in list(seenLine.items()):  # 줄이 뜨고 1.2초 뒤 한 번 잼
            if time.time() - t0 > 1.2:
                del seenLine[k]
                try:
                    f = pg.evaluate(FOLK); bad = [x for x in f if x[1] < -.35]
                    backs.append([k[:40], f]) if bad else None
                    R.setdefault('lineShots', []).append(k[:30]); shot('line-%02d' % len(R['lineShots']))
                except Exception: pass
        m = re.search(r'드로우콜 (\d+)회.*?삼각형 ([\d,]+)개', pg.evaluate("(document.getElementById('stats')||{}).textContent||''"))
        if m: draws.append([int(m.group(1)), int(m.group(2).replace(',', ''))])
    def idle(ms=250): note(); pg.wait_for_timeout(ms)
    def until(js, sec=60):
        t = time.time()
        while time.time() - t < sec:
            if pg.evaluate(js): return True
            idle()
        return False
    free = "(()=>{const s=wlZone.cur.state();return s.done&&!s.scene&&!s.carry&&!wlGame.ui.cardShown()&&!wlGame.core.blocking()&&document.getElementById('wlDlg').style.display!=='block'})()"
    def walk(x, z, sec=30, near=.5, stop=True):
        pg.evaluate("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", [x, z]); t = time.time()
        while time.time() - t < sec:
            h = hero(); s = st()
            if ((h[0] - x) ** 2 + (h[1] - z) ** 2) ** .5 < near or (stop and (s['scene'] or s['carry'])): break
            if not pg.evaluate('wlGame.mission.hero().userData.isWalking()'): pg.evaluate("([x,z])=>wlGame.mission.hero().userData.walkTo(x,z)", [x, z])
            idle(120)
    # 토링 보임 기록(셋째 띠를 건넌 뒤 ~ 축하) — 페이지 안에서 0.1초마다
    TOR = """window.__tor=[];window.__torI=setInterval(()=>{try{const s=wlZone.cur.state(),f=s.folk.find(q=>q[0]==='토링'),cam=wlGame.view.camera,V=cam.position.constructor,v=new V(f[1],f[2]+.8,f[3]).project(cam);
      window.__tor.push([+wlGame.clock.t.toFixed(1),f[1],f[3],f[5],Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1?1:0,s.hero[1]]);}catch(e){}},100);"""
    def cross(bi):
        # 2026-12-20: 띠 안에서는 서서 실려 가고, 앞(W)으로 밀면 다음 디딤돌로 저절로 폴짝 — W를 누른 채 건넘. 0.25초마다 사진·상태(<out>/burst/)
        bz0, bz1, _ = S['bands'][bi]
        walk(0, bz0 - .5, 12, .3, stop=False); pg.wait_for_timeout(int(900 + HES * 1000))
        os.makedirs(os.path.join(OUT, 'burst'), exist_ok=True); log = []
        t = time.time(); pg.keyboard.down('KeyW'); n = 0
        while time.time() - t < 40:
            s = st()
            if s['b%d' % (bi + 1)] or s['scene']: break
            h = hero(); vy = s['vy']
            log.append([n, s['t'], h[0], h[1], vy, s['on'], s['hop'], s['stand'], s['fall'], s['carry']])
            pg.screenshot(path=os.path.join(OUT, 'burst', '%sb%d-%03d.jpg' % (pre, bi, n)), type='jpeg', quality=70); n += 1
            idle(120)
        pg.keyboard.up('KeyW'); R.setdefault('jumps', []).append(st()['hops']); R.setdefault('burst', {})[bi] = log

    if WIND:
        until("wlZone.cur.state().gathered", 30); pg.wait_for_timeout(1500)
        # 끝낸 뒤 토링에게 말 걸기(049 — 비밀 바람길 귀띔)
        tp = [q for q in st()['folk'] if q[0] == '토링'][0]; walk(tp[1], tp[3] - 1.3, 20, .3); pg.wait_for_timeout(500); pg.keyboard.press('KeyE')
        until("document.getElementById('wlDlg').style.display==='block'", 6); pg.wait_for_timeout(1200); shot('w0-toring-hint'); R['torHint'] = dlg()
        pg.wait_for_timeout(3600); pg.keyboard.press('KeyE'); until(free, 10); pg.wait_for_timeout(600)
        w = S['wind']; walk(w[0] - 1.2, w[1] - 3.2, 30, .4); pg.evaluate("([x,z])=>{const C=wlGame.controls.input.cam;C.yaw=Math.atan2(-(x-wlGame.mission.hero().position.x),-(z-wlGame.mission.hero().position.z));C.pitch=.3;}", w)
        pg.wait_for_timeout(1800); shot('w1-whirl'); pg.wait_for_timeout(700); shot('w1b-whirl')
        walk(w[0], w[1], 20, .3); until("wlZone.cur.state().wind>=0", 8); pg.wait_for_timeout(1500); shot('w2-rise')
        until("wlZone.cur.state().wind===1", 15); pg.wait_for_timeout(1800); shot('w3-aurora')
        until("wlZone.cur.state().T.windEnd!=null", 40); pg.wait_for_timeout(600); shot('w4-down'); R['T'] = st()['T']
    else:
        # ① 도착 → 할아버지·설명 영상 → 발견 카드 1
        if not BANDS:
            until("wlZone.cur.state().done", 40); pg.wait_for_timeout(800); shot('01-arrive')
            until("wlZone.cur.state().T.tour!=null", 60); pg.wait_for_timeout(3000); shot('02-tour')
        until("wlZone.cur.state().met&&" + free, 120)
        pg.evaluate(TOR)
        for bi in range(3):
            until(free, 30); walk(0, S['bands'][bi][0] - 2.6, 40, .5)
            until("wlZone.cur.state().bandOn", 40)
            if bi == 1: shot('03-band2-show') if False else None
            cross(bi)
            until("wlZone.cur.state().T['done%d']!=null" % (bi + 1), 60)
            if bi == 1:  # 거꾸리 한 줄 장면 사진(또생일 방향)
                pass
        R['tor'] = None
    if not WIND and not BANDS:
        # ⑤ 폭풍의 눈 — 골짜기를 걸어 들어감(토링을 따라)
        until(free, 30); pg.wait_for_timeout(600); shot('10-valley')
        walk(0, 78, 30, .6, stop=False); shot('11-valley-mid'); walk(0, 86.5, 30, .5)
        until("wlZone.cur.state().T.cheer!=null", 30); pg.wait_for_timeout(800); shot('12-cheer')
        R['tor'] = pg.evaluate('window.__tor'); pg.evaluate('clearInterval(window.__torI)')
        # ⑥ 햇빛 담기
        until("wlZone.cur.state().sunOn&&" + free, 90); sp = S['sun']; walk(sp[0], sp[1], 15, .6); pg.wait_for_timeout(400); pg.keyboard.press('KeyE')
        until("!!document.getElementById('wlReveal')", 20); pg.wait_for_timeout(2500); shot('13-get')
        until("!!document.querySelector('#wlReveal button')", 10); pg.wait_for_timeout(1800)
        pg.evaluate("(()=>{const b=document.querySelector('#wlReveal button');if(b)b.click();})()")
        # 다 같이 찰칵
        until("wlZone.cur.state().shut", 40); pg.wait_for_timeout(1500); shot('14-shutter'); pg.keyboard.press('Space')
        until("wlZone.cur.state().T.snap!=null", 10); pg.wait_for_timeout(900); shot('15-polaroid')
        until("wlZone.cur.state().T.map!=null", 40); pg.wait_for_timeout(1300); shot('16-map'); pg.wait_for_timeout(1300); shot('16b-map-full')
        until("wlZone.cur.state().T.depart!=null", 30); pg.wait_for_timeout(5000); shot('17-flight')
        until("wlZone.cur.state().T.ending!=null", 90); pg.wait_for_timeout(4200); shot('18-ending')
        # 엔딩 화면: 방향키로 돌려 봄 — 원더룹·배가 제목·단추와 겹치는지
        OV = """(()=>{const W=wlGame.mission.hero(),cam=wlGame.view.camera,V=cam.position.constructor,P=W.position,pts=[];
          for(const [dx,dy,dz] of [[0,0,0],[0,1.5,0],[.6,.8,0],[-.6,.8,0],[0,.8,.6],[0,.8,-.6],[1.6,-.3,0],[-1.6,-.3,0],[0,-.3,1.6],[0,-.3,-1.6]]){const v=new V(P.x+dx,P.y+dy,P.z+dz).project(cam);pts.push([(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]);}
          const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),hr=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
          const E=document.getElementById('wlEnding'),rs=[...E.children].filter(e=>!e.classList.contains('ephoto')).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
          const top=Math.min(...rs.map(r=>r.top));const ph=E.querySelector('.ephoto');const pr=ph?ph.getBoundingClientRect():null;
          const ov=(a,b)=>Math.max(0,Math.min(a[2],b.right)-Math.max(a[0],b.left))*Math.max(0,Math.min(a[3],b.bottom)-Math.max(a[1],b.top));
          return {hero:hr.map(v=>Math.round(v)),textTop:Math.round(top),overlapText:Math.round(rs.reduce((s,r)=>s+ov(hr,r),0)),photo:pr?[pr.left,pr.top,pr.right,pr.bottom].map(Math.round):null,overlapPhoto:pr?Math.round(ov(hr,pr)):null,photoText:pr?Math.round(rs.reduce((s,r)=>s+ov([pr.left,pr.top,pr.right,pr.bottom],r),0)):null};})()"""
        R['endingOverlap'] = [pg.evaluate(OV)]
        for k, n in [('ArrowLeft', 'a'), ('ArrowLeft', 'b'), ('ArrowRight', 'c')]:
            pg.keyboard.down(k); pg.wait_for_timeout(1300); pg.keyboard.up(k); pg.wait_for_timeout(500)
            R['endingOverlap'].append(pg.evaluate(OV)); shot('19-ending-turn-' + n)
        if PHONE:  # 끌기로도
            pg.mouse.move(100, 400); pg.mouse.down(); pg.mouse.move(300, 380, steps=12); pg.mouse.up(); pg.wait_for_timeout(600)
            R['endingOverlap'].append(pg.evaluate(OV)); shot('19-ending-drag')
    s = st(); R['T'] = s['T']; R['musLog'] = s['musLog']; R['bedT'] = s['bedT']; R['fall'] = s['fall']; R['miss'] = s['miss']
    R['lines'] = lines; R['backs'] = backs; R['errs'] = errs[:20]
    R['draw'] = [max(d[0] for d in draws), max(d[1] for d in draws)] if draws else None
    T = s['T']; seg = [('도착~할아버지 만남', 'start', 'met'), ('첫째 띠', 'met', 'done1'), ('둘째 띠', 'done1', 'done2'), ('셋째 띠', 'done2', 'done3'), ('골짜기~축하', 'done3', 'cakeDone'),
                       ('햇빛 담기', 'cakeDone', 'got'), ('다 같이 찰칵', 'got', 'snap'), ('작별(지도)', 'snap', 'bye'), ('귀환 비행~엔딩 화면', 'bye', 'ending')]
    R['segments'] = {n: round(T[b] - T[a], 1) for n, a, b in seg if T.get(a) is not None and T.get(b) is not None}
    if T.get('ending') is not None: R['total'] = round(T['ending'] - T['start'], 1)
    if os.environ.get('WL_VOUT'):
        try: json.dump(pg.evaluate('window.__voice.report()'), open(os.environ['WL_VOUT'], 'w'), ensure_ascii=False, indent=1)
        except Exception as e: R['voErr'] = str(e)
    json.dump(R, open(os.path.join(OUT, pre + 'result.json'), 'w'), ensure_ascii=False, indent=1)
    R['endFit'] = s.get('endFit'); R['torTrace'] = R.get('tor')
    print(json.dumps({k: R.get(k) for k in ['segments', 'total', 'musLog', 'fall', 'jumps', 'draw', 'errs', 'endingOverlap', 'endFit']}, ensure_ascii=False))
    print('backs', len(backs), json.dumps(backs, ensure_ascii=False)[:1500])
    c.close(); b.close()
