"""Check App Store marketing, support and privacy destinations without network access."""
import csv
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []
        self.anchors = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ['href', 'src']:
            if key in attrs:
                self.urls.append(attrs[key])
                if tag == 'a':
                    self.anchors.append(attrs[key])

rows = list(csv.reader(Path(__file__).with_name('urls.csv').read_text(encoding='utf-8-sig').splitlines()))[1:]
seen = set()
for game, lang, *urls in rows:
    assert len(urls) == 3
    for kind, url in zip(['game','support','privacy'], urls):
        assert url.startswith('https://ozgurkutlu.github.io/') and url not in seen
        seen.add(url)
        file = Path(urlsplit(url).path.lstrip('/'))
        html = file.read_text()
        doc = Links()
        doc.feed(html)
        assert 'Content-Security-Policy' in html and 'wobgant@gmail.com' in html, file
        if lang == 'shared':
            assert f'location.replace("{kind}-tr.html")' in html, file
        other = 'en' if lang == 'tr' else 'tr'
        assert any(urlsplit(urljoin(url,x)).path.endswith('/'+kind+'-'+other+'.html') for x in doc.anchors),file
        for href in doc.urls:
            target = urlsplit(urljoin(url,href))
            if target.hostname != 'ozgurkutlu.github.io':
                continue
            local = Path(target.path.lstrip('/'))
            if local.is_dir():
                local = local/'index.html'
            assert local.is_file(),(file,href)
assert len(seen) == 207
print('Verified',len(seen),'App Store destinations')
