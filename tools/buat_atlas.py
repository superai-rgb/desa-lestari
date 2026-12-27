#!/usr/bin/env python3
"""Bongkar JSON aset (path -> data URI) menjadi atlas gambar 2x, WAV asli, dan data permainan.
Pakai: python3 tools/buat_atlas.py sumber/assets_nusantara.json [folder_hd4x]
Isi WAV disalin apa adanya. Path asli tetap menjadi kunci di public/atlas/index.json."""
import json, sys, base64, os, io
import numpy as np, cv2
src = json.load(open(sys.argv[1])); hd = sys.argv[2] if len(sys.argv) > 2 else None
W = 2048; PAD = 2
KEL = dict(karakter=['karakter'], hewan=['hewan', 'kendaraan'], alam=['pohon', 'tanaman', 'properti'], bangunan=['bangunan'], ubin=['ubin'], potret=['potret'],
           ikon=['alat', 'barang', 'benih', 'buah', 'hasil', 'ikan', 'makanan', 'ui'])
grup = {k: g for g, ks in KEL.items() for k in ks}
isi = {g: [] for g in KEL}
for p, uri in src.items():
    b = base64.b64decode(uri.split(',', 1)[1])
    if p.startswith('web/audio/instrumen/') and 'gong_ageng' not in p or p == 'web/audio/index.json': continue  # sampel mentah gamelan hanya ada di paket aset
    if p.endswith('.wav') or p.startswith('web/audio/'):
        f = 'public/' + p[4:]; os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(b)
    elif p.startswith('web/data/') or p.endswith('tokoh.json'):
        json.dump(json.loads(b), open('public/data/' + os.path.basename(p), 'w'), ensure_ascii=False, separators=(',', ':'))
    elif p.endswith('.png'):
        im = cv2.imdecode(np.frombuffer(b, np.uint8), cv2.IMREAD_UNCHANGED); h, w = im.shape[:2]
        q = f"{hd}/{p[4:]}" if hd else None
        if q and os.path.exists(q):
            a = cv2.imread(q, cv2.IMREAD_UNCHANGED).astype(np.float32); al = a[..., 3:] / 255; a[..., :3] *= al
            a = cv2.resize(a, (w * 2, h * 2), interpolation=cv2.INTER_AREA); al = a[..., 3:] / 255; a[..., :3] = np.where(al > 0, a[..., :3] / np.maximum(al, 1e-4), 0); im2 = np.clip(a + .5, 0, 255).astype(np.uint8)
        else: im2 = cv2.resize(im, (w * 2, h * 2), interpolation=cv2.INTER_NEAREST)
        isi[grup[p.split('/')[2]]].append((p, w, h, im2))
idx = {}
for g, L in isi.items():
    L.sort(key=lambda t: (-t[2], -t[1])); x = y = rh = 0; pos = []
    for p, w, h, im in L:
        ww, hh = w * 2 + PAD * 2, h * 2 + PAD * 2
        if x + ww > W: x = 0; y += rh; rh = 0
        pos.append((x + PAD, y + PAD)); x += ww; rh = max(rh, hh)
    H = y + rh; S = np.zeros((H, W, 4), np.uint8)
    for (p, w, h, im), (a, b) in zip(L, pos):
        e = cv2.copyMakeBorder(im, PAD, PAD, PAD, PAD, cv2.BORDER_REPLICATE) if g == 'ubin' else cv2.copyMakeBorder(im, PAD, PAD, PAD, PAD, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        S[b - PAD:b + h * 2 + PAD, a - PAD:a + w * 2 + PAD] = e; idx[p] = [a, b, w, h]
    # warna di balik piksel bening diisi supaya tepi tidak menghitam
    cv2.imwrite(f'public/atlas/{g}.png', S); print(g, len(L), f'{W}x{H}', os.path.getsize(f'public/atlas/{g}.png') // 1024, 'KB'); isi[g] = [W, H]
json.dump(dict(skala=2, atlas={g: v for g, v in isi.items()}, grup=grup, gambar=idx), open('public/atlas/index.json', 'w'), separators=(',', ':'))
