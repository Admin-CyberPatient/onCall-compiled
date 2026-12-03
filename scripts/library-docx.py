"""Library articles from a Word document (2 Dec 2026): "OnCall Library - Ophthalmology Dermatology and ENT.docx",
CyberPatient's own specialty articles, written for OnCall. The staging export (build-library.mjs) had nothing on eyes,
skin or ear, nose and throat. Writes src/data/librarySpecialty.json, which data/library.ts adds to library.json.

Reads the document's styles: Heading1 = an article, Articlemetadata under it = "<Specialty>   <skill>, <skill>…",
Heading2 = a section, plain paragraphs = text, a paragraph that is one hyperlink = a reference. The cover page (the
map of articles and the audit note) is left out: it is written for authors and says "case".
Run: python -I scripts/library-docx.py "content/library/OnCall Library - Ophthalmology Dermatology and ENT.docx"
"""
import html, json, os, re, sys, zipfile

src = sys.argv[1]
z = zipfile.ZipFile(src)
xml = z.read('word/document.xml').decode('utf-8')
rels = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', z.read('word/_rels/document.xml.rels').decode('utf-8')))

def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
COLS = {'Ophthalmology': ('specialty-eyes', 'Ophthalmology'), 'Dermatology': ('specialty-skin', 'Dermatology'),
        'ENT': ('specialty-ent', 'Ear, nose and throat')}
PARENT = 'oncall-specialty-articles'

arts, art, sec = [], None, None
for p in re.findall(r'<w:p[ >].*?</w:p>', xml, re.S):
    st = (re.search(r'<w:pStyle w:val="([^"]+)"', p) or [None, ''])[1]
    text = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', p)).strip()
    text = html.unescape(text)
    if not text: continue
    if st == 'Heading1':
        art = {'slug': slug(text), 'title': text, 'cats': [], 'videos': 0, 'images': 0, 'about': '', 'sections': [], 'skills': []}
        arts.append(art); sec = None; continue
    if art is None: continue  # the cover page
    if st == 'Articlemetadata':
        spec, skills = (re.split(r'\s{2,}', text, 1) + [''])[:2]
        art['cats'] = [COLS[spec][0]]; art['skills'] = [s.strip() for s in skills.split(',') if s.strip()]; continue
    link = re.search(r'<w:hyperlink [^>]*r:id="(rId\d+)"', p)
    if link:
        if not sec or sec['title'] != 'References':
            sec = {'id': 's%d' % len(art['sections']), 'title': 'References', 'blocks': [{'t': 'html', 'html': ''}]}; art['sections'].append(sec)
        sec['blocks'][0]['html'] += '<p><a href="%s" target="_blank" rel="noopener">%s</a></p>' % (html.escape(rels[link.group(1)]), html.escape(text))
        continue
    if st == 'Heading2':
        sec = {'id': 's%d' % len(art['sections']), 'title': text, 'blocks': [{'t': 'html', 'html': ''}]}; art['sections'].append(sec); continue
    sec['blocks'][0]['html'] += '<p>%s</p>' % html.escape(text, quote=False)
    if sec['title'] == 'Description' and not art['about']: art['about'] = text[:110]

order = list(COLS)
cols = [{'slug': PARENT, 'name': 'Specialty articles', 'parent': None, 'order': -1, 'group': 'main', 'count': len(arts)}]
for i, k in enumerate(order):
    s, name = COLS[k]
    cols.append({'slug': s, 'name': name, 'parent': PARENT, 'order': i, 'group': 'main', 'count': sum(1 for a in arts if s in a['cats'])})
for a in arts: assert a['cats'] and a['sections'], a['title']
json.dump({'source': os.path.basename(src), 'collections': cols, 'articles': arts},
          open('src/data/librarySpecialty.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(arts), 'articles;', ', '.join('%s %d' % (c['name'], c['count']) for c in cols[1:]))
for a in arts: print(' ', a['cats'][0], '|', a['title'], '|', ', '.join(a['skills']), '|', len(a['sections']), 'sections')
