# Fetches the Library's pictures into public/library/ (20 Nov). Run before build-library.mjs:
#   python scripts/library-images.py <folder with the two export .jsonl files>
# - covers/<collection slug>.jpg : the collection's own cover from the export (480x300).
# - thumbs/<article slug>.jpg    : the first picture inside the article that can still be reached (320x240).
# Prototype only: production serves covers and thumbnails from CyberPatient's own storage (11 Backend handoff).
import io, json, os, re, sys, urllib.request
from PIL import Image

src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'library')
os.makedirs(os.path.join(root, 'covers'), exist_ok=True)
os.makedirs(os.path.join(root, 'thumbs'), exist_ok=True)
load = lambda f: [json.loads(l) for l in open(os.path.join(src, f), encoding='utf-8') if l.strip()]

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return Image.open(io.BytesIO(r.read())).convert('RGB')

def cover(im, w, h, top=0.5):
    """Scale and crop to w x h. `top`: where the crop sits vertically (0 top, 1 bottom)."""
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2
    y = round((im.height - h) * top)
    return im.crop((x, y, x + w, y + h))

# Looked at by hand (20 Nov): tables, text scans and open-wound photos make poor thumbnails in a list.
NO_THUMB = ['acute-respiratory-failure', 'bier-block-course', 'clinical-competence-skill-set-assisted-cough', 'diagnosis-and-severity', 'drug-pharmacology-2', 'intraoperative-care-part-1', 'intraoperative-care-part-2', 'lpn-intraoperative-care', 'lpn-perioperative-care', 'lpn-perioperative-safety-2', 'managing-complications-2', 'manual-techniques-assisted-cough', 'patient-assessment-2', 'patient-self-management-education', 'perioperative-anatomy-medical-terminology', 'perioperative-safety', 'physics-of-ultrasound-2', 'physics-of-ultrasound', 'respiratory-failure', 'shock', 'standards-of-practice-2', 'ultrasound-guided-arthrocentesis', 'wound-assessment', 'wound-treatment-2', 'wound-treatment']

done = {'covers': 0, 'thumbs': 0, 'failed': 0, 'skipped': 0}
for c in load('educationalresourcecategories.jsonl'):
    if not c.get('imageUrl'): continue
    out = os.path.join(root, 'covers', c['slug'] + '.jpg')
    if os.path.exists(out): continue
    try:
        im = fetch(c['imageUrl'])
        # Portraits (the expert series) keep the face: crop from near the top.
        portrait = im.height > im.width
        cover(im, 480, 300, 0.12 if portrait else 0.6).save(out, 'JPEG', quality=84)
        done['covers'] += 1
    except Exception as e:
        print('cover failed', c['slug'], e); done['failed'] += 1

for r in load('educationalresources.jsonl'):
    out = os.path.join(root, 'thumbs', r['slug'] + '.jpg')
    if os.path.exists(out) or r['slug'] in NO_THUMB: continue
    urls = [u for s in r['sections'] for u in re.findall(r'<img[^>]+src="(https?://[^"]+)"', s['html'])]
    for u in urls[:4]:
        try:
            im = fetch(u)
            # Skip slivers, icons and near-blank scans: a thumbnail has to read at 64px.
            if im.width < 200 or im.height < 150 or not (0.45 < im.width / im.height < 2.6):
                done['skipped'] += 1; continue
            cover(im, 320, 240).save(out, 'JPEG', quality=80)
            done['thumbs'] += 1
            break
        except Exception as e:
            done['failed'] += 1
print(done)
