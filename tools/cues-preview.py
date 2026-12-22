# -*- coding: utf-8 -*-
"""영상 캡처 결과 → 소리를 넣은 미리보기 mp4 (2026-12-22, 탐방 다큐 확인용 — 최종 믹스가 아니다)

사용 (저장소 맨 위에서):
  python3 tools/cues-preview.py captures/space/<대본>-16x9.cues.json [--bed assets/audio/moon-bgm.mp3] [--loop 14.44,87.04] [--bed-db -18] [--h 720]

하는 일: cues.json의 나레이션·대사 줄(file이 있는 것)을 기록된 시각에 놓고, 배경음 한 곡을 처음부터 끝까지 깐다(되풀이 구간을 주면 끝에서 그 구간으로 이어 붙임).
  - 목소리 파일은 그대로(0dB), 배경음은 --bed-db만큼 줄여서(기본 −18dB: −13.8 LUFS 곡이면 약 −32 LUFS — 나레이션이 거의 내내 흐르는 다큐라 덕킹한 크기로 고정)
  - 효과음은 넣지 않는다(코드 소리라 파일이 없음 — 조립은 tools/ae-prep.py).
  - 결과: 같은 폴더 <대본>-<화면비>.preview.mp4 (세로 --h 화소, H.264 + AAC). captures/는 공개 저장소에 올리지 않는다.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def main():
    a = sys.argv[1:]; opt = {'--bed': 'assets/audio/moon-bgm.mp3', '--loop': '14.44,87.04', '--bed-db': '-18', '--h': '720'}; files = []
    i = 0
    while i < len(a):
        if a[i] in opt: opt[a[i]] = a[i + 1]; i += 2
        else: files.append(a[i]); i += 1
    for cj in files:
        d = json.load(open(cj)); base = os.path.dirname(cj); dur = d['duration']; video = os.path.join(base, os.path.basename(d['video']))
        out = cj.replace('.cues.json', '.preview.mp4')
        voices = [q for q in d['cues'] if q['kind'] in ('narration', 'dialogue') and q.get('file')]
        miss = [q['file'] for q in voices if not os.path.isfile(os.path.join(ROOT, q['file']))]
        if miss: print('못 찾은 목소리 파일:', miss)
        voices = [q for q in voices if os.path.isfile(os.path.join(ROOT, q['file']))]
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', video]; fc = []; mix = []
        bed = os.path.join(ROOT, opt['--bed']) if opt['--bed'] != 'none' else None
        n = 1
        if bed and os.path.isfile(bed):
            la, lb = [float(v) for v in opt['--loop'].split(',')]
            cmd += ['-i', bed, '-stream_loop', '-1', '-ss', str(la), '-t', str(lb - la), '-i', bed]      # 처음(0~끝) + 되풀이 구간 되풀이
            fc.append('[1:a]atrim=0:%s,asetpts=N/SR/TB[b0];[2:a]asetpts=N/SR/TB[b1];[b0][b1]concat=n=2:v=0:a=1,atrim=0:%s,volume=%sdB,afade=t=in:d=1,afade=t=out:st=%s:d=2[bed]' % (lb, dur, opt['--bed-db'], max(0, dur - 2)))
            mix.append('[bed]'); n = 3
        for k, q in enumerate(voices):
            cmd += ['-i', os.path.join(ROOT, q['file'])]; ms = int(round(q['t'] * 1000))
            fc.append('[%d:a]adelay=%d:all=1[v%d]' % (n + k, ms, k)); mix.append('[v%d]' % k)
        fc.append('%samix=inputs=%d:normalize=0:duration=longest,atrim=0:%s[a]' % (''.join(mix), len(mix), dur))
        fc.append('[0:v]scale=-2:%s[v]' % opt['--h'])
        cmd += ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]
        subprocess.run(cmd, check=True)
        print('미리보기:', os.path.relpath(out, ROOT), '· 길이 %.1f초 · 목소리 %d줄 · 배경음 %s' % (dur, len(voices), opt['--bed'] if bed else '없음'))


if __name__ == '__main__':
    main()
