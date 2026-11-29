# -*- coding: utf-8 -*-
"""토성 쉬기 장면의 자막 일곱 줄이 또렷한지 (2026-11-29) — 실제 시간으로 흘려 보내며 나레이션이 뜰 때마다 1.6초 뒤 화면을 찍고 자막 상자의 불투명도·받침 색·글자 색을 잰다.
   세로 화면은 디졸브(4.2초·69초) 바로 뒤의 줄도 그대로 또렷해야 한다. 촬영 서버(8000)가 떠 있을 때: python3 tools/space-rest-caps.py [--phone] [--out docs/compare/rest-caps]"""
import sys, os, json, time
from playwright.sync_api import sync_playwright
A = sys.argv[1:]; PHONE = '--phone' in A; OUT = A[A.index('--out') + 1] if '--out' in A else 'docs/compare/rest-caps'; os.makedirs(OUT, exist_ok=True)
VW = (390, 844) if PHONE else (1280, 720); TAG = 'phone' if PHONE else 'pc'
READY = 'window.wlZone&&wlZone.cur&&window.wlGame&&wlGame.mission.hero()'
CAP = "(()=>{const c=document.getElementById('wlRestCap');if(!c)return null;const s=getComputedStyle(c),r=c.getBoundingClientRect(),f=document.getElementById('wlRestFade');return {on:c.classList.contains('on'),opacity:+s.opacity,bg:s.backgroundColor,color:s.color,z:+s.zIndex,text:c.textContent.slice(0,24),rect:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],inView:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,fade:f?+f.style.opacity:null,fadeZ:f?+getComputedStyle(f).zIndex:null};})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--mute-audio']); cx = b.new_context(viewport={'width': VW[0], 'height': VW[1]}, device_scale_factor=2, has_touch=PHONE, is_mobile=PHONE); pg = cx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    url = 'http://localhost:8000/?world=infinite-space&zone=space-saturn&notitle&quality=%s' % ('mobile' if PHONE else 'high')
    pg.goto(url, wait_until='domcontentloaded'); pg.evaluate('localStorage.clear();localStorage.setItem("wl-help-seen","1")'); pg.reload(wait_until='domcontentloaded'); pg.wait_for_function(READY, timeout=120000); pg.wait_for_timeout(600)
    pg.evaluate("(fl)=>{for(const k of fl)wlGame.state.setFlag(k,true);}", ['have:infinite-space:necklace', 'meet:infinite-space:toring', 'rest:met']); pg.reload(wait_until='domcontentloaded'); pg.wait_for_function(READY, timeout=120000)
    pg.wait_for_function('wlZone.cur.state().rest.on', timeout=120000); R = {'크기': '%dx%d' % VW, '줄': []}; n = 0; t0 = time.time()
    while n < 7 and time.time() - t0 < 520:
        k = pg.evaluate('wlZone.cur.state().rest.narr.length')
        if k > n:
            n = k; pg.wait_for_timeout(1600); c = pg.evaluate(CAP); c['i'] = n; c['t'] = pg.evaluate('wlZone.cur.state().rest.t'); pg.screenshot(path=os.path.join(OUT, '%s-cap%d.png' % (TAG, n)))
            c['또렷'] = bool(c and c['on'] and c['opacity'] >= .99 and c['inView'] and (c['fade'] is None or c['fadeZ'] < c['z'])); R['줄'].append(c); print(n, c['t'], c['opacity'], c['bg'], c['또렷'])
        pg.wait_for_timeout(150)
    R['또렷한 줄'] = sum(1 for c in R['줄'] if c['또렷']); R['오류'] = errs[:3]; json.dump(R, open(os.path.join(OUT, TAG + '-caps.json'), 'w'), ensure_ascii=False, indent=1); print('또렷', R['또렷한 줄'], '/ 7', errs[:2]); b.close()
