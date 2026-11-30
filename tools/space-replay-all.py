# -*- coding: utf-8 -*-
"""장소 고르기 다시 플레이를 한 번에 이어서, 네 행성 × PC·휴대폰 (2026-11-30 — docs/dev-switch.md)
   촬영 서버(8000)가 떠 있을 때 저장소 루트에서: python3 tools/space-replay-all.py [run] [--only pc|phone] [--zones garden,mars,venus,saturn] [--nofresh] [--jobs 2]
   run   : 행성마다 ① 첫 방문(기록 없이 그 스테이지 시험 그대로) ② 다시 플레이(--replay: 다 끝낸 저장 → 시작 화면 '장소 고르기' → 행성 → 도착 → 끝까지 → 떠나는 연출 → 탐험 지도)를
           돌리며 tools/line-probe.js로 대사·목소리 줄을 기록(docs/compare/replay-all/<pc|phone>-<fresh|replay>-<행성>.json), 결과 JSON은 스테이지 시험이 docs/compare/replay-all/<fresh|replay>/에
   (인자 없이·끝난 뒤) 견줌: 그 행성 구역에서 나온 대사 글·목소리 번호를 첫 방문과 줄 단위로 비교 + 멈춘 곳 없이 탐험 지도까지 갔는지·모은 것(발견 9·친구 8·물건 3·전체 완료) → docs/compare/replay-all/summary.json
   소리 끔, 끝나면 닫음(스테이지 시험이)."""
import json, os, subprocess, sys, tempfile, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); A = sys.argv[1:]; OUT = 'docs/compare/replay-all'; os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
Z = {'garden': ('space-garden', 'space-stage1-test.py', 'pc-result.json'), 'mars': ('space-mars', 'space-stage2-test.py', 'pc-result.json'), 'venus': ('space-venus', 'space-stage3-test.py', 'pc-result.json'), 'saturn': ('space-saturn', 'space-rest-test.py', 'pc-result.json')}
ZONES = A[A.index('--zones') + 1].split(',') if '--zones' in A else list(Z); DEVS = [A[A.index('--only') + 1]] if '--only' in A else ['pc', 'phone']
def job(dev, mode, z):
    tag = '%s-%s-%s' % (dev, mode, z); f = tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8')
    f.write("window.__lp={path:'compare/replay-all/%s'};\n" % tag + open(os.path.join(ROOT, 'tools/line-probe.js'), encoding='utf-8').read()); f.close()
    cmd = [sys.executable, os.path.join('tools', Z[z][1]), '--out', '%s/%s-%s' % (OUT, mode, z)] + (['--phone'] if dev == 'phone' else []) + (['--replay'] if mode == 'replay' else [])
    if z == 'venus': cmd.append('--fast')
    return tag, subprocess.Popen(cmd, cwd=ROOT, env=dict(os.environ, WL_INIT=f.name), stdout=open(os.path.join(ROOT, OUT, tag + '.log'), 'w'), stderr=subprocess.STDOUT)
if 'run' in A:
    Q = [(d, m, z) for z in ZONES for d in DEVS for m in (['replay'] if '--nofresh' in A else ['fresh', 'replay'])]; N = int(A[A.index('--jobs') + 1]) if '--jobs' in A else 2; run = []
    while Q or run:
        run = [(t, p, t0) for t, p, t0 in run if p.poll() is None or print('끝', t, round(time.time() - t0), '초', flush=True)]
        while Q and len(run) < N: t, p = job(*Q.pop(0)); run.append((t, p, time.time())); print('시작', t, flush=True)
        time.sleep(3)
def load(p):
    try: return json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
    except Exception: return None
def take(d, zone, key):
    if not d: return None
    L = [x for x in d[key] if x[0] == zone]
    if not L: return []
    r0 = L[0][2]; out = []
    for x in L:
        if x[2] == r0 and (not out or out[-1] != x[1]): out.append(x[1])
    return out
S = {}
for z in ZONES:
    zone = Z[z][0]
    for dev in DEVS:
        fr, rp = load('%s/%s-fresh-%s.json' % (OUT, dev, z)), load('%s/%s-replay-%s.json' % (OUT, dev, z)); r = {}
        res = load('%s/replay-%s/%s-result.json' % (OUT, z, dev)) or {}
        for key, nm in (('lines', '대사'), ('voices', '목소리')):
            a, b = take(fr, zone, key), take(rp, zone, key)
            if a is None or b is None: r[nm] = '기록 없음'; continue
            r[nm] = {'첫 방문': len(a), '다시 플레이': len(b), '같음': a == b, '첫 방문에만': [x for x in a if x not in b][:12], '다시 플레이에만': [x for x in b if x not in a][:12]}
            if a != b and sorted(a) == sorted(b): r[nm]['순서만 다름'] = True
        for k in ('시작 화면 단추', '다시 플레이 구역', '떠난 뒤 탐험 지도가 뜸', '닫기 없음', '그때 구역(다음 행성으로 안 넘어감)', '끝난 뒤 모은 것', '모은 것 그대로', '다시 플레이 통과', '오류'): r[k] = res.get(k)
        S['%s · %s' % (z, dev)] = r
json.dump(S, open(os.path.join(ROOT, OUT, 'summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k, r in S.items(): print(k, '| 통과' if r.get('다시 플레이 통과') else '| 실패', '| 대사', (r['대사'] or {}).get('같음') if isinstance(r.get('대사'), dict) else r.get('대사'), '| 목소리', (r['목소리'] or {}).get('같음') if isinstance(r.get('목소리'), dict) else r.get('목소리'), '| 모은 것', r.get('끝난 뒤 모은 것'))
