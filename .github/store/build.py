"""Build localized marketing pages and English-fallback shared URLs."""
import csv
import re
from html import escape, unescape
from pathlib import Path

site = 'https://ozgurkutlu.github.io'
source = Path(__file__).parent
rows = [line.split('|') for line in (source/'play.txt').read_text().splitlines()]
assert len({r[0] for r in rows}) == 23
labels = dict(logic='Mantık', strategy='Strateji', puzzle='Bulmaca', competition='Rekabet', arcade='Arcade')
genre_map = dict(re.findall(r'^  "?([a-z-]+)"?: (\[.*?\])', Path('genres.js').read_text(), re.M))
links = [['Game','Locale','Marketing URL','Support URL','Privacy Policy URL']]
themes = []
for key, color, *steps in rows:
    assert len(steps) == 6
    folder = Path(key)
    themes.append(f'.{key}{{--tone:#{color}}}')
    for lang, other, home in [('en','tr','index.html'),('tr','en','tr.html')]:
        tr = lang == 'tr'
        card = Path(home).read_text().split(f'<section id="{key}"')[1].split('</section>')[0]
        title = card.split('class="more"')[1].split('>')[1].split('<')[0]
        desc = card.split('<p>')[1].split('</p>')[0]
        if key == 'sudoku-jade':
            desc = 'Satırları, sütunları ve kutuları tamamla. Beş boş hücreli kısa bir tarayıcı demosuyla başla.' if tr else 'Complete each row, column and box. Start with a quick browser demo with five cells left to fill.'
        tags = ' · '.join(labels[g] if tr else g.title() for g in re.findall('"([a-z]+)"',genre_map[key]))
        how = 'Nasıl oynanır?' if tr else 'How to play'
        support = 'Oyun desteği' if tr else 'Game support'
        privacy = 'Gizlilik politikası' if tr else 'Privacy policy'
        demo = ''
        if key == 'sudoku-jade':
            demo = '<a class="demo" href="tr.html#practice">Demoyu oyna →</a>' if tr else '<a class="demo" href="./#practice">Play the demo →</a>'
        screens = ''
        if key == 'sudoku-jade':
            images = [('play', 'Oyun tahtası' if tr else 'Puzzle board'),
                      ('solved', 'Bölüm sonucu' if tr else 'Level result')]
            screens = '<div class="jade-screens">' + ''.join(
                f'<figure><a href="{scene}-1-1-16-{lang}.jpg"><img loading="lazy" width="720" height="1280" src="{scene}-1-1-16-{lang}.jpg" alt="{caption}"></a><figcaption>{caption}</figcaption></figure>'
                for scene, caption in images) + '</div>'
        instructions = ''.join(f'<li>{escape(t)}</li>' for t in (steps[:3] if tr else steps[3:]))
        base = f'{site}/{key}/'
        links.append([unescape(title),lang]+[base+f'{kind}-{lang}.html' for kind in ['game','support','privacy']])
        page = f'''<!doctype html>
<html lang="{lang}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Özgür Kutlu</title>
<meta name="description" content="{escape(unescape(desc))}">
<link rel="canonical" href="{base}game-{lang}.html">
<link rel="alternate" hreflang="{other}" href="{base}game-{other}.html">
<link rel="alternate" hreflang="{lang}" href="{base}game-{lang}.html">
<link rel="alternate" hreflang="x-default" href="{base}game.html">
<link rel="icon" href="icon.png">
<link rel="stylesheet" href="/game-page.css">
<link rel="stylesheet" href="/badges.css">
<link rel="stylesheet" href="/gameplay.css">
<script defer src="/gameplay.js"></script>
<script defer src="/stores.js"></script>
</head>
<body class="{key}">
<header><a href="/{home}" class="studio"><i aria-hidden="true"></i>Özgür Kutlu</a>
<nav><a href="/{home}">{'Tüm oyunlar' if tr else 'All games'}</a><a class="lang" href="game-{other}.html" hreflang="{other}" lang="{other}">{'English' if tr else 'Türkçe'}</a></nav></header>
<main>
<section class="hero">
<div class="art" aria-hidden="true"><i></i><img src="icon.png" alt="" width="248" height="248"></div>
<div class="copy"><div class="tags">{tags}</div><h1>{title}</h1><p>{desc}</p>
<div class="download"><div data-game="{key}"><span>{'Yakında' if tr else 'Coming soon'}</span></div>{demo}</div></div>
</section>
<section class="guide"><h2>{how}</h2><ol>{instructions}</ol>{screens}</section>
</main>
<footer><a href="support-{lang}.html">{support} ↗</a><a href="privacy-{lang}.html">{privacy} ↗</a><a href="mailto:wobgant@gmail.com?subject={key}">wobgant@gmail.com</a></footer>
</body></html>
'''
        (folder/f'game-{lang}.html').write_text(page)
    for kind in ['game','support','privacy']:
        en = (folder/f'{kind}-en.html').read_text()
        marker = '</head>' if '</head>' in en else '<main>'
        shared = en.replace(marker,f'<script>if(/^tr(-|$)/i.test(navigator.language)) location.replace("{kind}-tr.html")</script>{marker}')
        assert shared != en
        (folder/f'{kind}.html').write_text(shared)
    links.append([key,'shared']+[base+kind+'.html' for kind in ['game','support','privacy']])
with (source/'urls.csv').open('w',encoding='utf-8-sig',newline='') as f:
    csv.writer(f,lineterminator='\n').writerows(links)
css = Path('game-page.css')
css.write_text(css.read_text().split('/* Themes */')[0]+'/* Themes */\n'+'\n'.join(themes)+'\n')
