# -*- coding: utf-8 -*-
"""장소 고르기 다시 플레이를 한 번에 이어서 (2026-11-30) — 스테이지 시험(space-stage1·2·3-test.py · space-rest-test.py)이 --replay일 때 부르는 공통 부분.
   enter(): 다 끝낸 저장(발견 9·친구 8·물건 3·전체 완료)으로 시작 화면(&devopen=0 — 일반 사용자 규칙) → '장소 고르기' → 그 행성 → 구름 화면 → 도착(도착 장면 사진 <out>/<pre>replay-arrive-N.png)
   finish(): 스테이지 시험이 끝까지 플레이해 떠나는 연출이 끝났을 때 — 다음 행성으로 넘어가지 않고 탐험 지도(닫기 없음)가 뜨는지, 모은 것이 그대로인지
   한꺼번에 돌리기·첫 방문과 대사/목소리 비교: tools/space-replay-all.py"""
import os, time
W = 'infinite-space'
DONE = ['have:%s:necklace' % W, 'space:demo', 'space:rock', 'clear:space-garden', 'secret:%s:icecave' % W, 'secret:%s:telescope' % W, 'item:%s:dalddeok' % W, 'meet:%s:bobo' % W, 'meet:%s:bunnies' % W,
        'mars:met', 'mars:call', 'mars:recA', 'mars:recB', 'mars:told', 'clear:space-mars', 'mars:flag', 'meet:%s:pipi' % W, 'meet:%s:dungdung' % W, 'item:%s:bluesunset-glass' % W, 'secret:%s:marssound' % W, 'secret:%s:bluesunset' % W, 'secret:%s:volcano' % W,
        'venus:met', 'venus:ask', 'venus:c1', 'venus:c2', 'venus:c3', 'venus:town', 'venus:sunrise', 'venus:plaza', 'venus:gate', 'venus:sheep', 'venus:ddo', 'clear:space-venus', 'secret:%s:venussun' % W, 'secret:%s:venusair' % W, 'secret:%s:venusday' % W, 'meet:%s:geokkuri' % W, 'meet:%s:munge' % W, 'meet:%s:ddo' % W,
        'rest:met', 'rest:sat', 'rest:toss', 'secret:%s:saturnfloat' % W, 'clear:space-saturn', 'meet:%s:toring' % W, 'done:%s' % W, 'visit:space-garden', 'visit:space-mars', 'visit:space-venus', 'visit:space-saturn']
NAMES = {'space-garden': '회색 정원', 'space-mars': '붉은 모래 언덕', 'space-venus': '구름 행성', 'space-saturn': '토성 고리 쉼터'}
COUNT = "(()=>{const S=wlGame.state,sh=S.shown();return {finds:Object.keys(sh).filter(k=>k.startsWith('secret:')).length,friends:Object.keys(sh).filter(k=>k.startsWith('meet:')).length,items:Object.keys(sh).filter(k=>k.startsWith('item:')||k.startsWith('have:')).length,done:!!sh['done:%s'],replay:S.replayZone()};})()" % W
WANT = {'finds': 9, 'friends': 8, 'items': 3, 'done': True}

def enter(pg, zone, phone, shot, R, port='8000', shots=True):
    """다 끝낸 저장 → 시작 화면 → 장소 고르기 → zone. 구역이 바뀐 뒤 도착 장면을 0.9초 간격으로 다섯 장."""
    u = 'http://localhost:%s/?world=%s&devopen=0%s%s' % (port, W, '&quality=mobile' if phone else '', os.environ.get('WL_Q', ''))
    pg.goto(u, wait_until='domcontentloaded', timeout=90000); pg.evaluate('sessionStorage.clear()')
    # 저장은 다음에 열릴 때 페이지 스크립트보다 먼저 한 번만 써넣는다(2026-12-01 — 열려 있는 페이지에 써넣고 다시 열면, 그사이 게임이 자기 진행을 저장하며 덮어써서
    # 시작 화면에 '장소 고르기'가 안 뜨는 일이 드물게 있었다: 약 100번에 5번, 게임이 아니라 시험 쪽 경합)
    import json as _j
    pg.add_init_script("if(!sessionStorage.getItem('__rfSeed')){sessionStorage.setItem('__rfSeed','1');localStorage.clear();localStorage.setItem('wl-help-seen','1');const fl=%s,f={};fl.forEach(k=>f[k]=true);localStorage.setItem('wl-state',JSON.stringify({flags:f,order:fl,after:{},last:'space-saturn'}));}" % _j.dumps(DONE))
    pg.reload(wait_until='domcontentloaded'); pg.wait_for_selector('#wlTitle .go', timeout=120000); pg.wait_for_function('window.wlGame&&wlGame.state&&wlGame.state.shown&&window.wlZone&&wlZone.cur', timeout=120000); pg.wait_for_timeout(300)
    try: pg.wait_for_function("[...document.querySelectorAll('#wlTitle button')].some(b=>b.offsetParent&&b.textContent.includes('장소 고르기'))", timeout=25000)
    except Exception:
        try: print('시작 화면에 장소 고르기가 안 뜸:', pg.evaluate("JSON.stringify({url:location.search,btn:[...document.querySelectorAll('#wlTitle button')].map(b=>[b.textContent.trim(),!!b.offsetParent]),title:(()=>{const t=document.querySelector('#wlTitle');return t?[getComputedStyle(t).display,getComputedStyle(t).opacity,t.className]:null})(),boot:!!document.getElementById('wlBoot'),state:(localStorage.getItem('wl-state')||'').length,done:!!(wlGame.state.shown()['done:infinite-space']),zone:wlZone.cur.root.name,ward:!!document.querySelector('#wlWard.on'),story:!!document.querySelector('#wlStory.on')})")); shot('replay-title-fail')
        except Exception as e: print('상태 읽기 실패', e)
        raise
    pg.wait_for_timeout(1500)
    R['시작 화면 단추'] = pg.evaluate("[...document.querySelectorAll('#wlTitle button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())"); R['시작 전 모은 것'] = pg.evaluate(COUNT)
    pg.evaluate("[...document.querySelectorAll('#wlTitle button')].find(b=>b.textContent.includes('장소 고르기')).click()"); pg.wait_for_selector('#wlPlaces', timeout=10000); pg.wait_for_timeout(500); shot('replay-map-pick')
    pg.evaluate("(n)=>{[...document.querySelectorAll('#wlPlaces button.pl')].find(b=>b.querySelector('.nm').textContent===n).click();}", NAMES[zone])
    try: pg.wait_for_function("window.wlZone&&wlZone.cur&&wlZone.cur.root.name==='zone:%s'&&wlGame.mission.hero()" % zone, timeout=60000)
    except Exception:  # 드물게(2026-12-01 약 90번에 4번, 원인 못 찾음) 구역이 안 바뀐 채 시간 초과 — 그때 화면 상태를 남김
        try: print('장소 고르기 뒤 구역이 안 바뀜:', pg.evaluate("JSON.stringify({zone:wlZone.cur&&wlZone.cur.root.name,places:!!document.getElementById('wlPlaces'),title:!!document.querySelector('#wlTitle'),veil:!!document.getElementById('wlDustVeil'),replay:wlGame.state.replayZone(),toast:(document.getElementById('wlToast')||{}).textContent})")); shot('replay-enter-fail')
        except Exception: pass
        raise
    t0 = time.time()
    R['다시 플레이 구역'] = pg.evaluate('wlGame.state.replayZone()'); R['끝냄 깃발 꺼짐'] = not pg.evaluate("!!wlGame.state.flags['clear:%s']" % zone)
    for i, t in enumerate((1.0, 1.9, 2.8, 3.7, 4.6) if shots else ()):
        pg.wait_for_timeout(max(0, int((t - (time.time() - t0)) * 1000))); shot('replay-arrive-%d' % (i + 1))
    return t0

def finish(pg, zone, shot, R, errs, sec=150):
    """떠나는 연출 뒤: 탐험 지도(꼭 골라야 하는 창)가 뜰 때까지 기다려 기록."""
    t0 = time.time(); ok = False
    while time.time() - t0 < sec:
        try:
            if pg.evaluate("!!document.getElementById('wlPlaces')"): ok = True; break
        except Exception: pass
        pg.wait_for_timeout(200)
    R['떠난 뒤 탐험 지도가 뜸'] = ok; R['탐험 지도까지 기다린 초'] = round(time.time() - t0, 1)
    if ok:
        pg.wait_for_timeout(900); shot('replay-map-back')
        R['닫기 없음'] = pg.evaluate("(()=>{const c=document.querySelector('#wlPlaces .close');return !c||getComputedStyle(c).display==='none'})()")
        R['그때 구역(다음 행성으로 안 넘어감)'] = pg.evaluate("wlZone.cur.root.name.replace('zone:','')")
        R['끝냄 깃발'] = pg.evaluate("!!wlGame.state.flags['clear:%s']" % zone)
        R['장소 단추'] = pg.evaluate("[...document.querySelectorAll('#wlPlaces button.pl')].map(b=>b.querySelector('.nm').textContent+(b.disabled?'(잠김)':''))")
    c = pg.evaluate(COUNT); R['끝난 뒤 모은 것'] = c
    R['모은 것 그대로'] = all(c[k] == v for k, v in WANT.items()) and c['replay'] is None
    R['다시 플레이 통과'] = bool(ok and R.get('닫기 없음') and R.get('그때 구역(다음 행성으로 안 넘어감)') == zone and R['모은 것 그대로'] and R.get('다시 플레이 구역') == zone and not errs)
    return ok
