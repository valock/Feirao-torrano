"""Baixa os tiles vetoriais (OpenFreeMap, dados OpenStreetMap) da região do Colina Living
e grava as geometrias usadas no mapa (Praia Clube, Av. Francisco Galassi, ABC Plus e o ponto
do endereço). Uso: python3 scripts/baixar_mapa.py   (rode da pasta do projeto)
As distâncias em linha reta são recalculadas e conferidas com as publicadas no blog."""
import json, math, os, subprocess, time, urllib.parse, gzip

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(RAIZ, 'public', 'map')
UA = 'video-map-builder/1.0 (one-off)'
BBOX = (-48.312, -18.962, -48.255, -18.920)   # lon0, lat0, lon1, lat1
ZOOMS = range(9, 15)                           # OpenFreeMap vai até z14 (o MapLibre amplia acima)

def curl(url, dest=None):
    cmd = ['curl', '-sL', '--fail', '--max-time', '60', '-A', UA, url]
    if dest: cmd += ['-o', dest]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode: raise RuntimeError(f'falhou: {url}')
    return r.stdout

def tile_xy(lon, lat, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    la = math.radians(lat)
    y = (1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2 * n
    return int(x), int(y)

def tiles():
    tj = json.loads(curl('https://tiles.openfreemap.org/planet'))
    url = tj['tiles'][0]
    n = 0
    for z in ZOOMS:
        x0, y0 = tile_xy(BBOX[0], BBOX[3], z)
        x1, y1 = tile_xy(BBOX[2], BBOX[1], z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                dest = os.path.join(OUT, 'tiles', str(z), str(x), f'{y}.pbf')
                if os.path.exists(dest): continue
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                data = curl(url.format(z=z, x=x, y=y))
                if data[:2] == b'\x1f\x8b': data = gzip.decompress(data)
                open(dest, 'wb').write(data); n += 1
    print('tiles novos:', n)

def nominatim(q):
    u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode(
        {'q': q, 'format': 'jsonv2', 'polygon_geojson': 1, 'limit': 8, 'countrycodes': 'br'})
    time.sleep(1.2)
    return json.loads(curl(u))

# ---------- distância em linha reta (metros) ----------
R = 6371008.8
LAT0 = -18.942
KX = math.cos(math.radians(LAT0)) * math.pi / 180 * R
KY = math.pi / 180 * R
def P(lon, lat): return ((lon + 48.284) * KX, (lat - LAT0) * KY)
def seg(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
    q = (a[0] + t * dx, a[1] + t * dy)
    return math.hypot(p[0] - q[0], p[1] - q[1]), q
def mais_perto(p, linhas):
    best = (1e18, None)
    for l in linhas:
        pts = [P(*c) for c in l]
        for a, b in zip(pts, pts[1:]):
            d, q = seg(p, a, b)
            if d < best[0]: best = (d, q)
    d, q = best
    return d, (q[0] / KX - 48.284, q[1] / KY + LAT0)

def geo():
    rua = [r for r in nominatim('Rua Ipanema, Morada da Colina, Uberlândia') if 'Morada da Colina' in r['display_name']][0]
    praia = nominatim('Praia Clube, Uberlândia')[0]
    gal = [r for r in nominatim('Avenida Francisco Galassi, Uberlândia') if r['geojson']['type'] == 'LineString']
    abc = nominatim('ABC Plus Carioca, Uberlândia')[0]
    # ponto do endereço: o mesmo usado no blog (centro da Rua Ipanema no Morada da Colina)
    site = (float(rua['lon']), float(rua['lat']))
    sp = P(*site)
    linhas_gal = [g['geojson']['coordinates'] for g in gal]
    anel = praia['geojson']['coordinates'][0]
    d_gal, q_gal = mais_perto(sp, linhas_gal)
    d_praia, q_praia = mais_perto(sp, [anel])
    abc_pt = (float(abc['lon']), float(abc['lat']))
    d_abc = math.hypot(*(a - b for a, b in zip(P(*abc_pt), sp)))
    print(f'ABC {d_abc:.0f} m | Galassi {d_gal:.0f} m | Praia Clube {d_praia:.0f} m (blog: 341 / 432 / 659)')
    fc = lambda feats: {'type': 'FeatureCollection', 'features': feats}
    f = lambda geom, **props: {'type': 'Feature', 'geometry': geom, 'properties': props}
    dados = {
        'site': site, 'abc': abc_pt, 'galassiPerto': q_gal, 'praiaPerto': q_praia,
        'dist': {'abc': round(d_abc), 'galassi': round(d_gal), 'praia': round(d_praia)},
        'praia': fc([f(praia['geojson'], nome='Praia Clube')]),
        'galassi': fc([f(g['geojson'], nome='Av. Francisco Galassi') for g in gal]),
        'fonte': 'OpenStreetMap (Nominatim), consultado em ' + time.strftime('%d/%m/%Y'),
    }
    json.dump(dados, open(os.path.join(RAIZ, 'src', 'mapa', 'geo.json'), 'w'), ensure_ascii=False)
    print('src/mapa/geo.json gravado')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    tiles()
    geo()
