# -*- coding: utf-8 -*-
"""캐릭터 시트 조립 (2026-11-27) — tools/sheet-shots.py로 컷을 찍은 뒤, 촬영 서버(8000)가 떠 있을 때 저장소 루트에서:
   python3 tools/sheet-build.py [wl|friends]
   assets/sheets/cuts/의 투명 컷과 cuts.json(배율·발밑 선)을 읽어 v2 시트 형식(종이색 바탕·큰 제목·줄마다 소제목과 밑줄·컷 아래 이름표·오른쪽 색표와 규칙)의
   HTML을 만들고 가로 긴 판(4800px — 2026-12-17)으로 찍는다 → assets/sheets/wonderloop-space-sheet.png · space-friends-sheet.png. 글꼴 Noto Sans KR(v2와 같음, 구글 글꼴).
   글(이름·소개·좋아하는 것·한마디)은 세계 설정 js/worlds/infinite-space.js의 cards, 목소리는 docs/voice/README.md 그대로 — 바뀌면 여기 FRIENDS도 같이."""
import sys, os, json, html
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); CUTS = os.path.join(ROOT, 'assets/sheets/cuts')
MAN = json.load(open(os.path.join(CUTS, 'cuts.json'), encoding='utf-8')); INFO = json.load(open(os.path.join(CUTS, 'info.json'), encoding='utf-8'))
WHICH = sys.argv[1] if len(sys.argv) > 1 else 'both'; E = html.escape; WLH = 1.38
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{background:#f6eee2;color:#4a3328;font-family:'Noto Sans KR',sans-serif;width:1600px;padding:36px 40px 56px;word-break:keep-all}
h1{font-size:42px;font-weight:900;letter-spacing:-.5px;line-height:1.15}
.sub{font-size:16.5px;color:#7a6455;margin:2px 0 22px}
.wrap{display:grid;grid-template-columns:1200px 1fr;gap:56px}
h2{font-size:20px;font-weight:700;border-bottom:2px solid #d9c9ae;padding-bottom:3px;margin:22px 0 12px}
h2 small{font-size:13px;font-weight:400;color:#8a7566;margin-left:10px}
.row{display:flex;align-items:flex-end;justify-content:space-around;flex-wrap:wrap;row-gap:18px}
.cut{display:flex;flex-direction:column;align-items:center;text-align:center}
.cut .im{display:flex;align-items:flex-end;justify-content:center}
.cut b{font-size:15px;font-weight:700;margin-top:6px;display:block}
.cut i{font-style:normal;font-size:11.5px;color:#8a7566;display:block;line-height:1.35}
.note{font-size:14px;line-height:1.7;color:#5c4636}.note li{list-style:none;padding-left:16px;position:relative}.note li:before{content:'';position:absolute;left:0;top:.62em;width:7px;height:7px;border-radius:50%;background:#ec8b7d}
.sw{display:flex;align-items:center;gap:11px;margin-bottom:9px}.sw s{width:34px;height:34px;border-radius:7px;border:1px solid rgba(74,51,40,.18);flex:none;text-decoration:none}
.sw b{font-size:14.5px;display:block;line-height:1.2}.sw i{font-style:normal;font-size:11px;color:#8a7566}
.sw .two{display:flex;flex:none}.sw .two s{width:22px;border-radius:7px 0 0 7px}.sw .two s+s{border-radius:0;margin-left:-1px}.sw .two s:last-child{border-radius:0 7px 7px 0}
.dark{background:#3b3558;border-radius:14px;padding:10px 14px}
.icon{width:74px;height:74px;border-radius:50%;background:#f3ead6;border:1.5px solid #c9b596;display:flex;align-items:center;justify-content:center}.icon img{width:56px;height:56px}
.box{background:#fbf5ea;border:1.5px dashed #d9c9ae;border-radius:14px;padding:14px 18px}
/* 친구들 */
.fr{display:grid;grid-template-columns:1fr 250px 400px;gap:26px;align-items:start;padding-bottom:6px}
.fr>div{min-width:0}
.fr .views{display:flex;align-items:flex-end;justify-content:space-around}
.vars{display:flex;align-items:flex-end;gap:26px;margin-top:14px;padding:10px 16px;background:#fbf5ea;border-radius:14px;flex-wrap:wrap}
.vars .t{font-size:12px;font-weight:700;color:#8a7566;align-self:center;writing-mode:vertical-rl;letter-spacing:2px}
.cmp{position:relative;border-bottom:2px solid #b9a488;margin-top:8px}
.cmp .sil{position:absolute;bottom:0;-webkit-mask-size:100% 100%;-webkit-mask-repeat:no-repeat}
.cmp .tick{position:absolute;left:0;right:0;border-top:1px dashed #d9c9ae;font-size:10px;color:#a08b78}.cmp .tick span{position:absolute;right:0;top:-13px}
.cmpc{font-size:11.5px;color:#8a7566;text-align:center;margin-top:5px;line-height:1.4}
.info{font-size:13.5px;line-height:1.55}.info dl{display:grid;grid-template-columns:76px 1fr;gap:3px 10px}.info dt{font-weight:700;color:#8a6a55}.info dd{color:#4a3328}
.chips{display:flex;gap:6px;flex-wrap:wrap}.chips span{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#6a5446}.chips s{width:16px;height:16px;border-radius:4px;border:1px solid rgba(74,51,40,.2);text-decoration:none}
.quote{background:#fff9ee;border-radius:10px;padding:5px 10px;display:inline-block}
.line{position:relative;margin-top:26px}
.line .g{position:absolute;left:0;right:0;border-top:1px dashed #d4c3a8;font-size:11px;color:#a08b78}.line .g span{position:absolute;left:0;top:-15px}
.line .ppl{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:3px solid #b9a488;padding-left:44px;position:relative}
.line .nm{display:flex;justify-content:space-between;padding-left:44px;margin-top:8px}.line .nm div{text-align:center;font-size:12.5px;font-weight:700;line-height:1.3}.line .nm i{font-style:normal;font-weight:400;font-size:11px;color:#8a7566;display:block}
"""
def img(name, h=None, w=None):
    m = MAN[name]; k = (h / m['h']) if h else (w / m['w']); return '<img src="/assets/sheets/cuts/%s.png" width="%d" height="%d" alt="">' % (name, round(m['w'] * k), round(m['h'] * k))
def cut(name, label, small='', h=300, w=None, cls=''): return '<div class="cut %s"><div class="im">%s</div><b>%s</b>%s</div>' % (cls, img(name, h, w), E(label), ('<i>%s</i>' % small) if small else '')
def scaled(name, pxm):  # 같은 배율(화소/m)로 — 키를 견줄 때
    m = MAN[name]; k = pxm / m['ppm']; return m, round(m['w'] * k), round(m['h'] * k), round((m['h'] - m['ground']) * k)
def sw(c, name, small): return '<div class="sw"><s style="background:%s"></s><div><b>%s</b><i>%s</i></div></div>' % (c, E(name), E(small))
def sw2(cs, name, small): return '<div class="sw"><div class="two">%s</div><div><b>%s</b><i>%s</i></div></div>' % (''.join('<s style="background:%s"></s>' % c for c in cs), E(name), E(small))
def page(title, body): return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>%s</title><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=block" rel="stylesheet"><style>%s</style></head><body>%s</body></html>' % (title, CSS, body)

WLCUT = 'wonderloop-space-nobubble-front'

# ── 가로 긴 판(2026-12-17): 가로 4800px(본문 2400 × 2배). 칸마다 아래에 한글 이름 ──
CSS2 = """
body{width:2400px;padding:40px 48px 52px}
h1{font-size:54px}.sub{font-size:19px;margin:4px 0 14px}
h2{font-size:24px;margin:20px 0 14px}h2 small{font-size:15px}
.cut b{font-size:17px;margin-top:8px}.cut i{font-size:13px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:0 56px}
.g3{display:grid;grid-template-columns:5fr 4fr;gap:0 56px}
.row{row-gap:16px}.nw{flex-wrap:nowrap}
.h3{display:grid;grid-template-columns:repeat(3,1fr);row-gap:14px;justify-items:center;align-items:end}
.gr{position:relative}.gr img{position:absolute;left:0;top:0}.gr .ln{position:absolute;left:-16px;right:-16px;border-top:2px solid #cdbb9f}.gr .sh{position:absolute;height:14px;border-radius:50%;background:radial-gradient(closest-side,rgba(74,51,40,.3),rgba(74,51,40,0))}
.zoom{border:2px solid #d9c9ae;border-radius:14px;overflow:hidden;background:#fbf5ea;align-self:center;display:flex}
.line .nm{margin-top:46px}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.card{background:#fbf5ea;border:1.5px solid #e4d6bd;border-radius:18px;padding:16px 14px 16px;display:flex;flex-direction:column}
.card .views{display:flex;align-items:flex-end;justify-content:space-around;flex:1;min-height:250px}
.card .act .im{background:#f3e9d6;border-radius:12px;padding:6px 6px 0}
.card h3{font-size:27px;font-weight:900;margin-top:14px;line-height:1.2}
.card .wh{font-size:15px;color:#8a6a55;font-weight:700;margin-top:2px}
.card .in{font-size:16.5px;line-height:1.45;margin-top:6px}
.card .cut b{font-size:14px;font-weight:500;color:#7a6455;margin-top:5px}
.line .g{font-size:13px}.line .nm div{font-size:15px}.line .nm i{font-size:13px}
"""
def page2(title, body): return page(title, body).replace('</style>', CSS2 + '</style>')
P = 'wonderloop-space-'
def cutw(name, label, small='', h=300):  # 같은 높이로 맞춘 칸
    return cut(name, label, small, h=h)
def act(name, label, small='', pxm=150):  # 같은 배율(화소/m)
    m, w, h, _g = scaled(name, pxm); return '<div class="cut"><div class="im"><img src="/assets/sheets/cuts/%s.png" width="%d" height="%d" alt=""></div><b>%s</b>%s</div>' % (name, w, h, E(label), ('<i>%s</i>' % E(small)) if small else '')

def actg(name, label, small='', pxm=128):
    m = MAN[name]; k = pxm / m['ppm']; w = round(m['w'] * k); h = round(m['h'] * k); g = round(m['ground'] * k); cx = round(m['cx'] * k); H = g + 12; sw = round(.95 * pxm)
    return ('<div class="cut"><div class="gr" style="width:%dpx;height:%dpx"><div class="ln" style="top:%dpx"></div><div class="sh" style="left:%dpx;top:%dpx;width:%dpx"></div><img src="/assets/sheets/cuts/%s.png" width="%d" height="%d" alt=""></div><b>%s</b><i>%s</i></div>'
            % (w, H, g, cx - sw // 2, g - 7, sw, name, w, h, E(label), E(small) or '&nbsp;'))

def sheet_wl():
    V = [('front', '앞'), ('34', '3/4'), ('side', '옆'), ('back', '뒤')]; HN = {'none': '탈 없음', 'ant': '개미탈', 'hat': '탐험 모자', 'crown': '꽃 화관(봉오리)', 'crownBloom': '꽃 화관(핌)', 'alien': '외계인 탈'}
    base = '<h2>기본 모습 <small>연두 외계인 탈 · 숨방울 목걸이 · 파랑 옷과 노랑 목도리 — 같은 크기, 같은 조명</small></h2><div class="row nw">%s</div>' % ''.join(cut(P + k, n, h=345) for k, n in V)
    hoods = '<h2>탈 전부 <small>게임에 들어 있는 여섯 가지 — 우주 탐방에서는 외계인 탈만 씀</small></h2><div class="h3">%s</div>' % ''.join(cut(P + 'hood-%s-front' % h['key'], HN.get(h['key'], h['name']), h=178) for h in INFO['hoods'])
    tal = '<h2>외계인 탈 색 네 가지 <small>탐험 준비 화면에서 고름</small></h2><div class="row nw">%s</div>' % ''.join(
        '<div class="cut"><div class="im" style="gap:6px">%s%s</div><b>%s</b><i>앞 · 3/4</i></div>' % (img(P + 'tal%d-front' % (i + 1), 150), img(P + 'tal%d-34' % (i + 1), 150), E(t[0].split(' ')[0])) for i, t in enumerate(INFO['tal']))
    combo = '<h2>의상 조합 네 가지 <small>윗옷·바지 색 + 목도리 색</small></h2><div class="row nw">%s</div>' % ''.join(
        '<div class="cut"><div class="im" style="gap:6px">%s%s</div><b>%s</b><i>앞 · 3/4</i></div>' % (img(P + 'combo%d-front' % (i + 1), 150), img(P + 'combo%d-34' % (i + 1), 150), E(c['name'])) for i, c in enumerate(INFO['combos']))
    space = '<h2>우주에서만 나오는 모습 <small>숨방울 · 얼음 배</small></h2><div class="row nw">%s%s%s%s%s</div>' % (
        '<div class="cut"><div class="im dark" style="gap:12px">%s%s</div><b>숨방울 쓴 모습</b><i>왼쪽 숨방울 막 있음 · 오른쪽 없음 (막이 아주 옅어 어두운 바탕에서만 보임)</i></div>' % (img(P + 'tal1-close', 235), img(P + 'hood-nobubble-close', 235)),
        '<div class="cut"><div class="im" style="gap:14px">%s<div class="zoom">%s</div></div><b>숨방울 목걸이</b><i>목에 차는 물건 — 손에 쥐지 않음 · 오른쪽은 목걸이 확대</i></div>' % (img(P + 'necklace-bust', 235), img(P + 'necklace-zoom', 130)),
        act(P + 'act-boat', '얼음 배 탄 모습', '금성 → 토성, 토성 도착', 118), act(P + 'act-boat-fly', '얼음 배 타고 날기', '두 팔 벌리기', 118), act(P + 'act-boat-sit', '얼음 배에 앉기', '토성에서 쉬기', 118))
    EX = INFO['exprs']
    expr = '<h2>표정 <small>일곱 가지 — 게임의 표정 이름 그대로</small></h2><div class="row nw">%s</div>' % ''.join(cut(P + 'expr-' + e.replace(' ', ''), e, h=250) for e in EX)
    ACT = [('walk-34', '걷기', '3/4'), ('walk-side', '걷기', '옆'), ('jump', '점프', '가장 높이 뜬 순간'), ('wave', '손 흔들기', '손을 가장 높이 든 순간'), ('sit', '앉기', '바닥에 다리 펴고 앉음'), ('hop', '폴짝', '기쁠 때'), ('arms', '두 팔 벌리고 둥실', '행성 사이 이동'), ('umbrella', '우산 들고 날기', '금성 바람 타기')]
    acts = '<h2>동작 <small>같은 배율 · 가로줄이 바닥, 그 위 그림자가 선 자리</small></h2><div class="row nw" style="align-items:flex-end">%s</div>' % ''.join(actg(P + 'act-' + k, n, s, 128) for k, n, s in ACT)
    body = ('<h1>원더룹 <span style="font-weight:700;font-size:36px">· 우주 탐방</span></h1><div class="sub">캐릭터 시트 · 게임 화면 그대로 찍은 것 · 몸 키 1.38m(외계인 탈 꼭대기까지 약 1.52m)</div>'
            '<div class="g3"><div>%s</div><div>%s</div></div>%s<div class="g2"><div>%s</div><div>%s</div></div>%s%s') % (base, hoods, expr, tal, combo, space, acts)
    return page2('원더룹 우주 탐방', body)

CARDS = [  # (키, 이름, 사는 곳, 한 줄 소개 — 세계 설정 cards 그대로, 대표 동작 컷, 동작 이름)
 ('bobo', '보름 할아버지', '회색 정원 (달)', '발자국으로 지도를 그리는 달토끼', 'bobo-map', '지도 펼쳐 보기'),
 ('kongkong', '아기 토끼들', '회색 정원 (달)', '보름 할아버지 마을에서 둥실둥실 뛰노는 콩콩·몽실·보슬', 'kongkong-hop', '둥실 뛰기'),
 ('pipi', '삐삐', '붉은 모래 언덕 (화성)', '말이 먼저 도착하는 작은 화성 친구', 'pipi-call', '부르기'),
 ('dungdung', '둥둥', '붉은 모래 언덕 (화성)', '말이 늦게 도착하는 키 큰 화성 친구', 'dungdung-wave', '손 흔들기'),
 ('geokkuri', '거꾸리', '구름 행성 (금성)', '해가 서쪽에서 뜨는 곳의 길잡이', 'geokkuri-walk', '뒷걸음 걷기'),
 ('ddo', '또생일', '구름 행성 (금성)', '늘 생일인 꼬마', 'ddo-talk', '통통 뛰며 말하기'),
 ('munge', '뭉게 문지기', '구름 행성 (금성)', '구름 문을 지키는 잠꾸러기', 'munge-awake', '눈뜸'),
 ('toring', '토링', '토성 고리 쉼터 (토성)', '토성 고리를 돌보는 고리지기', 'toring-wave', '손 흔들기')]
def sheet_friends():
    L = []
    for k, name, where, intro, av, an in CARDS:
        cuts = [(k + '-front', '앞'), (k + '-34', '3/4'), (k + '-back', '뒤'), (av, an)]
        if k == 'kongkong': cuts = [('kongkong-front', '콩콩 · 앞'), ('kongkong-34', '3/4'), ('kongkong-back', '뒤'), ('mongsil-front', '몽실'), ('bosul-front', '보슬'), (av, an)]
        tw = sum(MAN[n]['w'] / MAN[n]['ppm'] for n, _ in cuts); pxm = min(520 / tw * .9, 150)  # 칸 폭 안에 같은 배율로
        vs = ''.join('<div class="cut %s"><div class="im">%s</div><b>%s</b></div>' % ('act' if n == av else '', '<img src="/assets/sheets/cuts/%s.png" width="%d" height="%d" alt="">' % ((n,) + scaled(n, pxm)[1:3]), E(lb)) for n, lb in cuts)
        L.append('<div class="card"><div class="views">%s</div><h3>%s</h3><div class="wh">%s</div><div class="in">%s</div></div>' % (vs, E(name), E(where), E(intro)))
    ALL = [(WLCUT, '원더룹')] + [(k + '-front', n) for k, n in [('bobo', '보름 할아버지'), ('kongkong', '콩콩'), ('mongsil', '몽실'), ('bosul', '보슬'), ('pipi', '삐삐'), ('dungdung', '둥둥'), ('geokkuri', '거꾸리'), ('ddo', '또생일'), ('munge', '뭉게 문지기'), ('toring', '토링')]]
    ALL.sort(key=lambda a: (1.38 if a[0] == WLCUT else MAN[a[0]]['top_m'])); pxm = 150
    ppl = []; nm = []
    for name, lab in ALL:
        m, w, h, g = scaled(name, pxm); top = 1.38 if name == WLCUT else m['top_m']
        ppl.append('<div style="width:%dpx;height:%dpx;position:relative"><img src="/assets/sheets/cuts/%s.png" width="%d" height="%d" style="position:absolute;left:0;bottom:%dpx" alt=""></div>' % (w, h - g, name, w, h, -g))
        nm.append('<div style="width:%dpx">%s<i>%.2fm%s</i></div>' % (w, E(lab), top, ' (몸 키)' if name == WLCUT else ''))
    grid = ''.join('<div class="g" style="bottom:%dpx"><span>%sm</span></div>' % (round(v * pxm) + 3, '%g' % v) for v in [.5, 1, 1.5, 2])
    line = '<h2>크기 비교 <small>원더룹과 한 줄에 나란히 — 같은 배율, 작은 순, 눈금은 미터 · 키는 귀·모자·장식 끝까지(원더룹은 몸 키)</small></h2><div class="line"><div style="position:relative;height:%dpx">%s<div class="ppl" style="position:absolute;left:0;right:0;bottom:0">%s</div></div><div class="nm">%s</div></div>' % (round(2.4 * pxm), grid, ''.join(ppl), ''.join(nm))
    body = '<h1>우주 탐방 친구들</h1><div class="sub">친구 시트 · 게임 화면 그대로 찍은 것 · 친구마다 앞 · 3/4 · 뒤 + 대표 동작(바탕이 있는 칸) · 글은 친구 카드 그대로</div><div class="cards">%s</div>%s' % (''.join(L), line)
    return page2('우주 탐방 친구들', body)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={'width': 2400, 'height': 1400}, device_scale_factor=2).new_page()
    for key, fn, out in [('wl', sheet_wl, 'wonderloop-space-sheet.png'), ('friends', sheet_friends, 'space-friends-sheet.png')]:
        if WHICH not in ('both', key): continue
        pg.goto('http://localhost:8000/tools/hooks/', wait_until='domcontentloaded'); pg.set_content(fn(), wait_until='networkidle'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
        bad = pg.evaluate("[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)"); over = pg.evaluate("document.documentElement.scrollWidth")
        pg.screenshot(path=os.path.join(ROOT, 'assets/sheets', out), full_page=True); print(out, '못 읽은 그림', bad, '가로', over, '글꼴', pg.evaluate("document.fonts.check('700 16px \"Noto Sans KR\"')"))
    b.close()
