# -*- coding: utf-8 -*-
"""영상 캡처 결과 → 소리를 넣은 미리보기 mp4 (2026-12-22, 탐방 다큐 확인용 — 최종 믹스가 아니다)

사용 (저장소 맨 위에서):
  python3 tools/cues-preview.py captures/space/<대본>-16x9.cues.json [--bed assets/audio/moon-bgm.mp3] [--loop 14.44,87.04] [--bed-db -18] [--h 720]

하는 일: cues.json의 나레이션·대사 줄(file이 있는 것)을 기록된 시각에 놓고, 배경음 한 곡을 처음부터 끝까지 깐다(되풀이 구간을 주면 끝에서 그 구간으로 이어 붙임).
  - 목소리 파일은 그대로(0dB), 배경음은 --bed-db만큼 줄여서(기본 −18dB: −13.8 LUFS 곡이면 약 −32 LUFS — 나레이션이 거의 내내 흐르는 다큐라 덕킹한 크기로 고정)
  - 대사는 기록된 길이(dur)가 파일보다 짧으면 거기서 자른다(앞부분만 쓰는 줄).
  - 효과음(kind sfx)은 captures/<세계>/sfx/<종류>.wav가 있으면 넣는다(tools/ae-prep.py --sfx로 그려 둔 것, −6dB. 연달아 나오는 voice-mumble은 둘째를 낮은 목소리로).
  - 소리는 그림 길이에 정확히 맞춘다(모자라면 무음으로 채움 — 구간을 이어 붙여도 밀리지 않게). 배경음은 구간 처음·끝에서 --fade초(기본 1) 동안 키우고 줄인다.
  - --bed-from 초: 배경음을 그 시각부터(앞은 비움). --waves 초: 처음부터 그 시각까지 조용한 파도 소리(잡음으로 만든 것 — 오프닝 모래사장).
  - 결과: 같은 폴더 <대본>-<화면비>.preview.mp4 (세로 --h 화소, H.264 + AAC). captures/는 공개 저장소에 올리지 않는다.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def main():
    a = sys.argv[1:]; opt = {'--bed': 'assets/audio/moon-bgm.mp3', '--loop': '14.44,87.04', '--bed-db': '-18', '--h': '720', '--bed-from': '0', '--waves': '0', '--fade': '1'}; files = []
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
        n = 1; bf = float(opt['--bed-from']); wv = float(opt['--waves'])
        if bed and not os.path.isfile(bed): bed = None
        if bed:
            la, lb = [float(v) for v in opt['--loop'].split(',')]
            sr = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', bed], capture_output=True, text=True).stdout.strip() or 44100)
            cmd += ['-i', bed, '-i', bed]      # 처음(0~되풀이 끝) + 되풀이 구간을 끝없이(aloop — 2026-12-22: 예전 -stream_loop + -t는 한 번만 돌아 긴 구간 끝에서 배경음이 끊겼다)
            fd = float(opt['--fade'])
            fc.append('[1:a]atrim=0:%s,asetpts=N/SR/TB[b0];[2:a]atrim=%s:%s,asetpts=N/SR/TB,aloop=loop=-1:size=%d[b1];[b0][b1]concat=n=2:v=0:a=1,atrim=0:%s,volume=%sdB,afade=t=in:d=%s,adelay=%d:all=1,afade=t=out:st=%s:d=%s[bed]' % (lb, la, lb, int((lb - la) * sr), max(1, dur - bf), opt['--bed-db'], fd, int(bf * 1000), max(0, dur - fd), fd))
            mix.append('[bed]'); n = 3
        if wv > 0:      # 파도 소리: 갈색 잡음을 낮게 걸러 약 8초 주기로 밀려왔다 빠지게
            cmd += ['-f', 'lavfi', '-t', str(wv + 1.5), '-i', 'anoisesrc=color=brown:amplitude=0.5:sample_rate=44100']
            fc.append('[%d:a]aformat=channel_layouts=stereo,lowpass=f=900,highpass=f=90,tremolo=f=0.13:d=0.85,volume=-13dB,afade=t=in:d=1.2,afade=t=out:st=%s:d=1.5[wv]' % (n, max(0, wv - .2))); mix.append('[wv]'); n += 1
        for k, q in enumerate(voices):
            cmd += ['-i', os.path.join(ROOT, q['file'])]; ms = int(round(q['t'] * 1000)); cutd = ''
            if q['kind'] == 'dialogue' and q.get('dur'): cutd = 'atrim=0:%s,afade=t=out:st=%s:d=0.08,' % (q['dur'], max(0, q['dur'] - .08))
            fc.append('[%d:a]%sadelay=%d:all=1[v%d]' % (n + k, cutd, ms, k)); mix.append('[v%d]' % k)
        n += len(voices); last = {}; ns = 0
        for q in d['cues']:
            if q['kind'] != 'sfx': continue
            f = os.path.join(base, 'sfx', str(q.get('id')) + '.wav')
            if not os.path.isfile(f): continue
            low = q['id'] == 'voice-mumble' and q['t'] - last.get(q['id'], -99) < 4; last[q['id']] = q['t']
            cmd += ['-i', f]; fc.append('[%d:a]%svolume=-6dB,adelay=%d:all=1[s%d]' % (n, 'asetrate=48000*0.62,aresample=48000,' if low else '', int(round(q['t'] * 1000)), ns)); mix.append('[s%d]' % ns); n += 1; ns += 1
        fc.append('%samix=inputs=%d:normalize=0:duration=longest,apad,atrim=0:%s,aresample=48000[a]' % (''.join(mix), len(mix), dur))
        fc.append('[0:v]scale=-2:%s[v]' % opt['--h'])
        cmd += ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', str(dur), '-movflags', '+faststart', out]
        subprocess.run(cmd, check=True)
        print('미리보기:', os.path.relpath(out, ROOT), '· 길이 %.1f초 · 목소리 %d줄 · 배경음 %s' % (dur, len(voices), opt['--bed'] if bed else '없음'))


if __name__ == '__main__':
    main()
