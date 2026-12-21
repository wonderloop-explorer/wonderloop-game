# -*- coding: utf-8 -*-
"""소리 시점 기록(cues.json) + 대본 목록(docs/voice/script.csv) → 한글 자막(.srt) (2026-12-21)

사용 (저장소 맨 위에서):
  python3 tools/cues-to-srt.py captures/space/moon-16x9.cues.json [다른 cues.json …] [--width 22]
  → 같은 폴더에 <대본>-<화면비>.srt

- 대사·나레이션 줄(kind dialogue·narration)만. 안내 카드·발견 카드 화면 글은 넣지 않는다.
  말하는 사람이 없고 번호도 없는 줄(게임 안내 '점프 버튼을 눌러요' 같은 것)은 대사가 아니라서 뺀다.
- 글: 번호(id)가 있으면 대본 목록의 '나레이션 글'(있으면) 아니면 '대사' — 목소리가 실제로 말하는 글. 없으면 cues의 text.
- 시간: t ~ t + (cut 있으면 cut, 아니면 dur). 목소리 파일이 없는 줄(글자만)은 cues의 어림 길이를 그대로.
  다음 자막과 겹치면 다음 시작 0.05초 앞에서 끊는다. 최소 1초.
- 줄바꿈: 한 줄 --width 자(기본 22) 안, 어절 단위. 두 줄을 넘으면 문장·어절로 나눠 자막 여러 개로(글자 수에 비례해 시간 나눔).
"""
import csv, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def script_lines():
    out = {}
    with open(os.path.join(ROOT, 'docs/voice/script.csv'), encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            out[r['번호']] = (r.get('나레이션 글') or '').strip() or (r.get('대사') or '').strip()
    return out


def wrap(text, w):
    """어절 단위로 한 줄 w자 안 — 줄 목록"""
    lines, cur = [], ''
    for word in text.split():
        cand = (cur + ' ' + word).strip()
        if len(cand) <= w or not cur:
            cur = cand
        else:
            lines.append(cur); cur = word
    if cur:
        lines.append(cur)
    return lines


def chunks(text, w):
    """두 줄씩 묶음 — 문장 끝에서 먼저 나눔"""
    sents = [s.strip() for s in re.split(r'(?<=[.!?…])\s+', text) if s.strip()]
    out, cur = [], []
    for s in sents:
        L = wrap(s, w)
        if cur and len(cur) + len(L) > 2:
            out.append(cur); cur = []
        while len(L) > 2:
            out.append(L[:2]); L = L[2:]
        cur += L
    if cur:
        out.append(cur)
    return out


def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return '%02d:%02d:%02d,%03d' % (h, m, s, ms)


def make(path, w, book):
    doc = json.load(open(path, encoding='utf-8'))
    items = []
    for q in doc['cues']:
        if q.get('kind') not in ('dialogue', 'narration'):
            continue
        if not q.get('id') and not q.get('who'):
            continue
        text = book.get(q.get('id') or '', '') or (q.get('text') or '')
        text = re.sub(r'\s+', ' ', text).strip()
        if not text:
            continue
        d = q.get('cut') if q.get('cut') is not None else (q.get('dur') or 0)
        items.append([q['t'], q['t'] + max(d, 1.0), text, q.get('id')])
    items.sort(key=lambda a: a[0])
    for i in range(len(items) - 1):
        if items[i][1] > items[i + 1][0] - .05:
            items[i][1] = max(items[i][0] + .5, items[i + 1][0] - .05)
    subs = []
    for a, b, text, _ in items:
        cs = chunks(text, w)
        tot = sum(len(''.join(c)) for c in cs) or 1
        t = a
        for c in cs:
            e = t + (b - a) * len(''.join(c)) / tot
            subs.append((t, e, '\n'.join(c))); t = e
    out = path[:-len('.cues.json')] + '.srt'
    with open(out, 'w', encoding='utf-8') as f:
        for i, (a, b, s) in enumerate(subs, 1):
            f.write('%d\n%s --> %s\n%s\n\n' % (i, ts(a), ts(b), s))
    longest = max((len(l) for _, _, s in subs for l in s.split('\n')), default=0)
    print('%s: 대사·나레이션 %d줄 → 자막 %d개, 가장 긴 줄 %d자' % (os.path.basename(out), len(items), len(subs), longest))


if __name__ == '__main__':
    a = sys.argv[1:]; w = 22
    if '--width' in a:
        i = a.index('--width'); w = int(a[i + 1]); del a[i:i + 2]
    book = script_lines()
    for p in a:
        make(p, w, book)
