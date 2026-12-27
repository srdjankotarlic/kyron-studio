"""Probe actual native app outputs, including the rendered frames at the loop boundary."""
from fractions import Fraction
import json
from pathlib import Path
import subprocess
import sys


def verify(folder):
    report = json.loads((folder / 'report.json').read_text())
    assert report['pass'], report.get('error')
    total = 0
    for rate in [25, 30, 50, 60, 100, 120]:
        expected = report['rates'][str(rate)]
        for suffix, codec in [('mov', 'png'), ('webm', 'vp9'), ('mp4', 'h264')]:
            file = folder / f'fps-{rate}.{suffix}'
            probe = json.loads(subprocess.check_output([
                'ffprobe', '-v', 'error', '-of', 'json', '-show_entries',
                'stream=codec_type,codec_name,avg_frame_rate:frame=best_effort_timestamp_time:format=duration',
                str(file)
            ]))
            assert [s['codec_type'] for s in probe['streams']] == ['video'], file
            stream = probe['streams'][0]
            assert stream['codec_name'] == codec and Fraction(stream['avg_frame_rate']) == rate, file
            # WebM timestamps are in whole milliseconds. MP4 container duration may also
            # be rounded to a millisecond even though the video time base is finer.
            assert abs(float(probe['format']['duration']) - expected / rate) < .0011, file
            frames = probe['frames']
            assert len(frames) == expected, file
            worst = max(abs(float(frame['best_effort_timestamp_time']) - i / rate)
                        for i, frame in enumerate(frames))
            assert worst <= (.00051 if suffix == 'webm' else .000001), (file, worst)
            decoder = ['-c:v', 'libvpx-vp9'] if suffix == 'webm' else []
            checksums = subprocess.check_output([
                'ffmpeg', '-v', 'error', '-xerror', *decoder, '-i', str(file),
                '-fps_mode', 'passthrough', '-f', 'framemd5', '-'
            ], text=True)
            hashes = [line.split(',')[-1].strip() for line in checksums.splitlines() if not line.startswith('#')]
            assert len(hashes) == expected and len(set(hashes)) == expected, file
            total += expected
            print(f'{file.name}  {expected} distinct frames  max timestamp error {1000*worst:.4f} ms')
    print(f'18 video-only outputs, {total} frames')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        verify(Path(name))
