"""Render and inspect every frame of test loops using the shipped encoder.

Run python3 tests/motion_verify.py --engine /path/to/ffmpeg --output outputs/motion
Requires ffprobe, a separate decoder ffmpeg, Pillow, and Node.
"""
import argparse
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'desktop'))
from ui import prepare_ui


def verify(engine, output):
    output = output.resolve()
    prepare_ui(output / 'ui')
    source = (output / 'ui/app.js').read_text()
    command = source[source.index('function buildCommand('):source.index('\n}', source.index('function renderCommand(')) + 2]
    geometry = source[source.index('function calc('):source.index('function roundedPath(')]
    # Model a 24-pixel glyph advance, then paint an easily tracked 8-pixel marker.
    script = ("const {desktopCodecOptions}=require(" + json.dumps(str(ROOT/'desktop/encoding.js')) +
              ");const navigator={hardwareConcurrency:4},measure={measureText:()=>({width:24})};"
              "const textFont=()=>'',textOf=()=>'M';" + geometry + command +
              "const [s,formats]=JSON.parse(process.argv[1]);const g=calc(s);"
              "process.stdout.write(JSON.stringify([g,renderCommand(s,g,formats)]));")
    size = (320, 48)
    for layer in ['base', 'foreground']:
        Image.new('RGBA', size).save(output / (layer + '.png'))
    Image.new('RGBA', size, 'white').save(output / 'mask.png')
    for speed, fps, direction in [(30, 60, 'left'), (125, 50, 'right'), (120, 30, 'left'), (105, 25, 'right'), (135, 100, 'left'), (120, 120, 'right')]:
        for formats, quality in [(['mov', 'mp4', 'webm'], 'compact'), (['mov'], 'high')]:
            settings = dict(format='mov', quality=quality, fps=fps, motion=direction, speed=speed,
                            resolution='320x320', scope='strip', gap=41, fontSize=20, margin=0, barHeight=48,
                            textX=0, textY=0, textWidth=100, textHeight=100, labelEnabled=False,
                            transparent=True, textColor='#ffffff')
            g, args = json.loads(subprocess.check_output(['node', '-e', script, json.dumps([settings, formats])]))
            period, frames = g['period'], g['frames']
            if speed % fps == 0:
                assert period / frames == speed / fps
            track = Image.new('RGBA', (period + size[0] + 32, size[1]))
            brush = ImageDraw.Draw(track)
            for x in range(30, track.width, period):
                brush.rectangle((x, 8, x + 7, 39), fill='white')
            track.save(output / 'track.png')
            prefix = f'{direction}-{speed}-{fps}-{quality}'
            for fmt in formats:
                args[args.index('kajron.'+fmt)] = prefix + '.' + fmt
            subprocess.run([engine, '-v', 'error', *args], cwd=output, check=True, timeout=60)
            for fmt in formats:
                name = prefix + '.' + fmt
                meta = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                    'stream=codec_type:frame=best_effort_timestamp_time', '-of', 'json', str(output / name)]))
                assert [s['codec_type'] for s in meta['streams']] == ['video']
                assert len(meta['frames']) == frames
                for i, frame in enumerate(meta['frames']):
                    assert abs(float(frame['best_effort_timestamp_time']) - i/fps) < .00051
                decoder = ['-c:v','libvpx-vp9'] if fmt == 'webm' else []
                raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-xerror', *decoder,
                    '-i', str(output / name), '-pix_fmt', 'rgba', '-f', 'rawvideo', '-'])
                assert len(raw) == frames * size[0] * size[1] * 4
                positions = []
                step = (-1 if direction == 'left' else 1) * period / frames
                for i in range(frames):
                    # Follow a particular copy of the periodic marker across one loop.
                    center = 33.5 + period + i * step
                    start = (i * size[1] + size[1]//2) * size[0] * 4
                    channel = 0 if fmt == 'mp4' else 3
                    row = raw[start + channel:start + size[0]*4:4]
                    # Keep low-alpha edge samples for lossless PNG. The noise filter
                    # used for lossy codecs would bias 1/48-pixel edge coverage.
                    threshold = 0 if fmt == 'mov' and quality == 'compact' else 5
                    weights = [(x, row[x]) for x in range(round(center)-8, round(center)+9) if row[x] > threshold]
                    positions.append(sum(x*w for x,w in weights) / sum(w for x,w in weights))
                positions.append(positions[0] + period * (-1 if direction == 'left' else 1))
                error = max(abs(b-a-step) for a, b in zip(positions, positions[1:]))
                print(f'{name}: {frames} silent frames, peak step error {error:.4f}px')
                assert error < (.01 if fmt == 'mov' and quality == 'compact' else .16), (name, positions[:8], error)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--engine', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    verify(args.engine.resolve(), args.output)
