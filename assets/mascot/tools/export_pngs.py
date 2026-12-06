#!/usr/bin/env python3
"""Export already-generated transparent mascot sources to square 1024px PNGs."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

from PIL import Image

PROFILES = {
    '50_30_20_biru': ('50/30/20 Rule', 'Biru'),
    'kakeibo_hijau': ('Okane Kakeibo', 'Hijau'),
    'zero_based_kuning': ('Zero-Based Budgeting', 'Kuning'),
    'sinking_fund_ungu': ('Sinking Fund Strategy', 'Ungu'),
    'fire_merah': ('FIRE Mode', 'Merah'),
}


def transparency_stats(image: Image.Image) -> dict:
    if image.mode != 'RGBA':
        raise ValueError('An RGBA source is required')
    alpha = image.getchannel('A')
    hist = alpha.histogram()
    if not hist[0] or sum(hist[200:]) < 1000:
        raise ValueError('Image does not contain a usable transparent cutout')
    return {
        'transparent_pixels': hist[0],
        'visible_pixels': sum(hist[1:]),
        'alpha_min': alpha.getextrema()[0],
        'alpha_max': alpha.getextrema()[1],
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--manifests-dir', type=Path, required=True)
    parser.add_argument('--catalog', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--final', action='store_true')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with args.catalog.open(newline='', encoding='utf-8-sig') as handle:
        catalog = list(csv.DictReader(handle))
    poses = {int(row['nomor']): row for row in catalog}
    if set(poses) != set(range(1, 25)):
        raise ValueError('Catalog must contain exactly poses 01–24')

    sources = {}
    errors = []
    paths = [args.manifests_dir / name for name in (
        'manifest_seed.json', 'manifest_01_08.json',
        'manifest_09_16.json', 'manifest_17_24.json')]
    for manifest in paths:
        if not manifest.exists():
            continue
        try:
            data = json.loads(manifest.read_text(encoding='utf-8'))
            if isinstance(data, dict):
                data = data.get('assets', data.get('images', data.get('entries')))
            if not isinstance(data, list):
                raise ValueError('Manifest must be a JSON array')
            for row in data:
                key = (int(row['pose']), row['profile'])
                if key[0] not in poses or key[1] not in PROFILES:
                    raise ValueError(f'Unknown pose or profile: {key}')
                sources[key] = row
        except (ValueError, KeyError, OSError) as exc:
            errors.append({'manifest': manifest.name, 'error': str(exc)})

    cache_path = args.manifests_dir / 'export_cache.json'
    cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
    exported = []
    for (number, profile), source in sorted(sources.items(), key=lambda pair: (pair[0][1], pair[0][0])):
        native = Path(source['source'])
        try:
            digest = hashlib.sha256(native.read_bytes()).hexdigest()
            relative = Path(profile) / (poses[number]['kode_stabil'] + '.png')
            destination = args.output / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            cache_key = str(relative)
            if not destination.exists() or cache.get(cache_key) != digest:
                with Image.open(native) as opened:
                    if 'A' not in opened.getbands():
                        raise ValueError('Source PNG has no alpha channel')
                    image = opened.convert('RGBA')
                    transparency_stats(image)
                    scale = min(1024 / image.width, 1024 / image.height)
                    size = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
                    resized = image.resize(size, Image.Resampling.LANCZOS)
                    canvas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
                    canvas.paste(resized, ((1024-size[0])//2, (1024-size[1])//2))
                    temporary = destination.with_suffix('.tmp.png')
                    canvas.save(temporary, format='PNG', optimize=True)
                    temporary.replace(destination)
                    cache[cache_key] = digest
            with Image.open(destination) as checked:
                if checked.size != (1024, 1024) or checked.mode != 'RGBA':
                    raise ValueError('Export must be 1024 × 1024 RGBA')
                stats = transparency_stats(checked)
            exported.append({
                'pose': f'{number:02d}', 'label': poses[number]['label'],
                'profile': profile, 'profile_name': PROFILES[profile][0],
                'warna_tas': PROFILES[profile][1], 'file': relative.as_posix(),
                'width': 1024, 'height': 1024, 'mode': 'RGBA',
                'transparent_pixels': stats['transparent_pixels'],
                'sha256': hashlib.sha256(destination.read_bytes()).hexdigest(),
            })
        except (ValueError, OSError, KeyError) as exc:
            errors.append({'pose': number, 'profile': profile, 'source': str(native), 'error': str(exc)})

    cache_path.write_text(json.dumps(cache, indent=2), encoding='utf-8')
    if exported:
        with (args.output / 'asset_manifest.csv').open('w', newline='', encoding='utf-8-sig') as handle:
            writer = csv.DictWriter(handle, fieldnames=list(exported[0]))
            writer.writeheader()
            writer.writerows(exported)
    with (args.output / 'pose_catalog.csv').open('w', newline='', encoding='utf-8-sig') as handle:
        fields = ['nomor', 'kode_stabil', 'label', 'kelompok', 'kegunaan', 'filename']
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for number in range(1, 25):
            original = poses[number]
            writer.writerow({**{k: original[k] for k in fields if k != 'filename'},
                             'filename': original['kode_stabil'] + '.png'})
    counts = {profile: sum(row['profile'] == profile for row in exported) for profile in PROFILES}
    result = {'exported': len(exported), 'target': 120, 'by_profile': counts, 'errors': errors}
    (args.manifests_dir / 'export_progress.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False))
    if args.final and (len(exported) != 120 or any(count != 24 for count in counts.values()) or errors):
        raise SystemExit('Final export is incomplete; inspect export_progress.json')


if __name__ == '__main__':
    main()
