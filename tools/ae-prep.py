# -*- coding: utf-8 -*-
"""영상 캡처 결과 → 애프터이펙트 조립 준비 (2026-12-21)

사용 (저장소 맨 위에서, 효과음 WAV는 먼저 그려 둔다 — 아래 '효과음'):
  python3 tools/ae-prep.py captures/space/moon-16x9.cues.json [다른 cues.json …]

하는 일 (cues.json 원본은 건드리지 않는다):
  - 배경음: cues의 music 줄은 '파일 + 튼 길이'뿐이라 그대로 놓으면 곡 끝에서 끊기거나 엉뚱한 곳부터 난다.
    구역 코드의 되풀이 구간(LOOPS)·처음/이어 틀기 규칙으로 줄마다 실제로 울린 소리를 WAV 한 조각으로 이어 붙인다
    (<대본>-<화면비>-music/<번호>-<곡>.wav, 앞뒤 1.5초 페이드 — 녹화 전부터 울리던 곡은 페이드 인 없음).
    크기: 곡의 체감 크기(lufs)를 목소리 파일(−18 LUFS) 기준 게임 비율로 — 게임 안 목소리 약 −15.5·배경음 약 −22.9(문서 '목소리 크기')
    → 목소리 파일을 0dB로 놓았을 때 배경음 약 −25.4 LUFS. 대사 중 덕킹은 넣지 않는다(편집에서).
  - 효과음: 게임이 코드로 그때그때 만드는 소리라 파일이 없다 → captures/<세계>/sfx/<종류>.wav(한 번 그린 것, 게임 효과음 묶음 0.9배)를 쓴다.
  - 위를 반영한 <대본>-<화면비>.ae.json을 만들고 tools/cues-to-ae.py로 <대본>-<화면비>.jsx를 만든다. 못 찾은 파일은 편별로 출력.

효과음 WAV 그리기: 촬영 서버(8000)를 띄우고 python3 tools/ae-prep.py --sfx captures/space/sfx <cues.json …>
코드로 연주하는 곡은 captures/<세계>/music-code/<곡>.wav로 한 번 그려 두면 쓴다(금성 venus-play — music.js playStep을 OfflineAudioContext로, 20초). 없으면 빠진다(목록에 '코드 곡').
"""
import json, os, subprocess, sys, base64, struct

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
VOICE_FILE_LUFS, GAME_VOICE, GAME_BED = -18.0, -15.5, -22.9
BED_TARGET = VOICE_FILE_LUFS - (GAME_VOICE - GAME_BED)          # ≈ −25.4
# 곡: [되풀이 시작, 끝, 이음매 겹침초] · 체감 크기 · 다시 틀 때 멈춘 자리부터(resume) — 구역 코드 값(garden MOON_LOOP·mars BGM_LOOP·venus BGM/SUN_LOOP·jupiter MUS·saturn music)
LOOPS = {
    'moon-bgm': ([14.44, 87.04, .12], -13.8, False),
    'mars-bgm': ([17.97, 53.72, .06], -15.7, False),
    'venus-bgm': ([2, 146.5, 1.8], -15.5, True),
    'venus-sunrise': ([60, 170, 2.5], -16.2, True),
    'jupiter-ending': ([2.6, 89.5, 2.5], -16.3, False),
    'jupiter-bgm': ([2, 146.3, 2], -16.2, True),
    'jupiter-play': ([1.5, 91, 1], -16.2, True),
    'saturn-play': (None, -15.9, False),
    'saturn-rest': (None, -16.1, False),
    'venus-play': (None, -24.2, False),                           # 코드 곡(venus.js PLAY_SONG) — music-code/venus-play.wav, 체감 크기는 그린 파일을 잼
}
FADE = 1.5


def flen(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True).stdout)


def spans(start, dur, loop, L):
    """start초부터 dur초 동안 울린 곳 → [(시작, 끝)] (되풀이면 끝에서 a로), 다음 자리"""
    a, b, c = loop if loop else (0, L, .06)
    out, pos, left = [], start, dur
    while left > 1e-3:
        end = min(b, pos + left)
        if end - pos > 1e-3:
            out.append((pos, end))
        left -= end - pos
        pos = end
        if pos >= b - 1e-3:
            pos = a
    return out, pos, (c if loop else .06)


def piece(src, sp, c, gain_db, fin, fout, out):
    n = len(sp)
    args = ['ffmpeg', '-v', 'error', '-y']
    for i, (s, e) in enumerate(sp):
        ext = c if i < n - 1 else 0                              # 다음 조각과 겹칠 만큼 더 읽음
        args += ['-ss', '%.4f' % s, '-t', '%.4f' % (e - s + ext), '-i', src]
    f = []
    for i in range(n):
        f.append('[%d:a]aresample=48000,aformat=channel_layouts=stereo[s%d]' % (i, i))
    cur = 's0'
    for i in range(1, n):
        f.append('[%s][s%d]acrossfade=d=%.3f:c1=tri:c2=tri[x%d]' % (cur, i, c, i))
        cur = 'x%d' % i
    total = sum(e - s for s, e in sp)
    chain = 'volume=%.2fdB' % gain_db
    if fin:
        chain += ',afade=t=in:d=%.2f' % min(FADE, total / 3)
    if fout:
        chain += ',afade=t=out:st=%.3f:d=%.2f' % (max(0, total - min(FADE, total / 3)), min(FADE, total / 3))
    f.append('[%s]%s[o]' % (cur, chain))
    subprocess.run(args + ['-filter_complex', ';'.join(f), '-map', '[o]', '-c:a', 'pcm_s16le', out], check=True)


def render_sfx(sfxdir, ids):
    from playwright.sync_api import sync_playwright
    JS = r"""async(ids)=>{const C=await import('/js/sfx/common.js');const out={};
     for(const k0 of ids){const k=C.ALIAS[k0]||k0,s=C.SOUNDS[k];if(!s){out[k0]=null;continue;}const sr=48000,len=Math.ceil((s.dur+.5)*sr),c=new OfflineAudioContext(1,len,sr);s.play(c,c.destination);const b=await c.startRendering(),d=b.getChannelData(0);
      let n=d.length;while(n>sr*.05&&Math.abs(d[n-1])<1e-4)n--;const v=new Int16Array(n);for(let i=0;i<n;i++)v[i]=Math.max(-1,Math.min(1,d[i]*.9))*32767;
      let s2='';const u=new Uint8Array(v.buffer);for(let i=0;i<u.length;i+=8192)s2+=String.fromCharCode.apply(null,u.subarray(i,i+8192));out[k0]=btoa(s2);}
     return out;}"""
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--mute-audio']); pg = b.new_page(); pg.goto('http://localhost:8000/version.json')
        R = pg.evaluate(JS, sorted(ids)); b.close()
    os.makedirs(sfxdir, exist_ok=True)
    for k, v in R.items():
        if v is None:
            print('  효과음 묶음에 없음:', k); continue
        raw = base64.b64decode(v)
        with open(os.path.join(sfxdir, k + '.wav'), 'wb') as f:
            f.write(b'RIFF' + struct.pack('<I', 36 + len(raw)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, 48000, 96000, 2, 16)
                    + b'data' + struct.pack('<I', len(raw)) + raw)


def prep(path):
    doc = json.load(open(path, encoding='utf-8'))
    base = os.path.dirname(os.path.abspath(path))
    stem = os.path.basename(path)[:-len('.cues.json')]
    sfxdir = os.path.join(base, 'sfx')
    mdir = os.path.join(base, stem + '-music'); os.makedirs(mdir, exist_ok=True)
    pos, seen, miss = {}, set(), []
    cues = []
    for i, q in enumerate(doc['cues']):
        q = dict(q)
        if q['kind'] == 'music':
            mid, src = q['id'], (q.get('file') or '').split('?')[0]
            srcp = os.path.join(ROOT, src) if src else None
            if not srcp or not os.path.isfile(srcp):                 # 코드 곡: <세계>/music-code/<곡>.wav(한 번 그려 둔 것)이 있으면 그것
                cp = os.path.join(base, 'music-code', mid + '.wav'); srcp = cp if os.path.isfile(cp) else None
            if not srcp or not os.path.isfile(srcp):
                miss.append('코드 곡 %s (%.1f초 @%.1f)' % (mid, q.get('dur', 0), q['t'])); q['file'] = None; cues.append(q); continue
            loop, lufs, resume = LOOPS.get(mid, (None, BED_TARGET + 4, False))
            L = flen(srcp)
            if mid not in seen:
                st = q.get('from') or 0
            else:
                st = pos.get(mid, 0) if resume else 0
            sp, nxt, c = spans(st, q['dur'], loop, L)
            seen.add(mid); pos[mid] = nxt
            out = os.path.join(mdir, '%02d-%s.wav' % (i, mid))
            if sp:
                piece(srcp, sp, c, BED_TARGET - lufs, fin=not q.get('from'), fout=q['t'] + q['dur'] < doc['duration'] - .05, out=out)
                q['file'] = os.path.relpath(out, base); q.pop('from', None)
        elif q['kind'] == 'sfx' and not q.get('file') and q.get('id'):
            w = os.path.join(sfxdir, q['id'] + '.wav')
            if os.path.isfile(w):
                q['file'] = os.path.relpath(w, base)
            else:
                miss.append('효과음 ' + q['id'])
        cues.append(q)
    doc['cues'] = cues
    aj = os.path.join(base, stem + '.ae.json')
    json.dump(doc, open(aj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/cues-to-ae.py'), aj, '-o', os.path.join(base, stem + '.jsx')],
                       capture_output=True, text=True)
    print('==', stem, (r.stdout + r.stderr).strip().replace('\n', ' / ')[:400])
    for m in sorted(set(miss)):
        print('   못 찾음:', m)
    return miss


if __name__ == '__main__':
    a = sys.argv[1:]
    if '--sfx' in a:
        i = a.index('--sfx'); d = a[i + 1]; del a[i:i + 2]
        ids = {q['id'] for p in a for q in json.load(open(p))['cues'] if q['kind'] == 'sfx' and q.get('id')}
        render_sfx(d, ids)
    for p in a:
        prep(p)
