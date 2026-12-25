#!/usr/bin/env python3
"""Builds the 4cast website into public/. Run: python3 build.py

Fill in BLANKS when they are decided and run it again: every page changes at once.
The words of the help, privacy and terms pages are in src/. To take over newer
wording from the legal drafts: python3 build.py --words <folder with their pages>
"""
import html
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
SRC, OUT = HERE / 'src', HERE / 'public'

# An empty value shows as a marked blank on the page.
BLANKS = {
    'contact email': '',
    'seller name': '',
    'launch date': '',
    'TikTok and Instagram links': '',
}

if '--words' in sys.argv:
    drafts = Path(sys.argv[sys.argv.index('--words') + 1])
    for draft, name in {'index': 'help', 'privacy': 'privacy', 'terms': 'terms'}.items():
        body = re.search(r'<main>\s*(.*?)\s*</main>', (drafts / f'{draft}.html').read_text(), re.S)[1]
        (SRC / f'{name}.html').write_text(re.sub(r'<mark>(\[.*?\])</mark>', r'\1', body) + '\n')


def fill(page: str) -> str:
    for name, value in BLANKS.items():
        shown = html.escape(value) if value else f'<mark>[{name}]</mark>'
        if value and '@' in value:
            shown = f'<a href="mailto:{shown}">{shown}</a>'
        page = page.replace(f'[{name}]', shown)
    return page


LOGO = (
    '<svg class="logo" viewBox="-53 -21 425 302" role="img" aria-label="4cast">'
    '<g transform="rotate(9 250 150)"><rect x="160" y="14" width="190" height="250" rx="26" fill="#fff"/>'
    '<path transform="translate(64 38) scale(.74)" d="M320 98.2A72 72 0 1 0 320 201.8" fill="none" stroke="#0d0d0d" stroke-width="50"/></g>'
    '<g transform="rotate(-8 90 140)"><rect class="gap" x="-30" y="-4" width="206" height="266" rx="34"/>'
    '<rect x="-22" y="4" width="190" height="250" rx="26" fill="#0d0d0d"/>'
    '<path transform="translate(6 42) scale(.66)" d="M106 0H166V156H206V208H166V260H106V208H0V164ZM106 84L56 156H106Z" '
    'fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round" fill-rule="evenodd"/></g></svg>'
)

PAGES = {
    'index': ('4cast: how well do you know them?', '4cast is a party game for couples and friends. One of you picks a picture in secret, and everyone else guesses which one.'),
    'help': ('4cast help', 'Help with 4cast: joining a room, purchases, refunds, reporting photos, and how to reach us.'),
    'privacy': ('4cast privacy policy', 'What 4cast collects, why, who helps us run it, and how to have your information deleted.'),
    'terms': ('4cast terms of use', 'The rules for using 4cast, adding your own photos and questions, and buying things in the app.'),
}
# The long pages open with links to their sections.
JUMPS = {'privacy', 'terms'}


def slug(title: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'&\w+;', '', title).lower().replace('’', '')).strip('-')


def words_page(name: str, body: str) -> str:
    """A page of text: its title on the page color, the words on white."""
    title = re.search(r'<h1>(.*?)</h1>', body)[1]
    if name == 'help':
        title = 'Help'
    body = re.sub(r'<h1>.*?</h1>\s*', '', body)
    soft = re.search(r'<p class="soft">(.*?)</p>\s*', body)
    if soft:
        body = body.replace(soft[0], '')
    body = re.sub(r'<h2>(.*?)</h2>', lambda m: f'<h2 id="{slug(m[1])}">{m[1]}</h2>', body)
    # On a phone every row of a table becomes a small list, so each cell carries its column's name.
    heads = re.findall(r'<th>(.*?)</th>', body)

    def label(row: re.Match) -> str:
        cells = iter(heads)
        return re.sub(r'<td>', lambda _: f'<td data-label="{next(cells)}">', row[0])

    body = re.sub(r'<tr><td>.*?</tr>', label, body, flags=re.S)
    jumps = ''
    if name in JUMPS:
        links = ''.join(f'<li><a href="#{slug(h)}">{h}</a></li>' for h in re.findall(r'<h2 id=.*?>(.*?)</h2>', body))
        jumps = f'<nav class="jumps" aria-label="On this page"><ul>{links}</ul></nav>'
    return (
        f'<main class="words"><div class="top"><h1>{title}</h1>{f"<p>{soft[1]}</p>" if soft else ""}</div>'
        f'<div class="sheet">{jumps}<div class="text">\n{body}</div></div></main>'
    )


for name, (title, desc) in PAGES.items():
    body = (SRC / f'{name}.html').read_text()
    if name != 'index':
        body = words_page(name, body)
    links = [('index.html#how', 'How it works'), ('help.html', 'Help')]
    menu = ''.join(f'<a href="{h}"{" aria-current=page" if h == f"{name}.html" else ""}>{t}</a>' for h, t in links)
    foot = ''.join(f'<a href="{n}.html">{t}</a>' for n, t in [('help', 'Help'), ('privacy', 'Privacy'), ('terms', 'Terms')])
    script = '<script src="game.js" defer></script>\n' if name == 'index' else ''
    page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{desc} Part of the 4cast website, in orange with huge block letters and photos.">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#ff5400">
<link rel="icon" href="favicon.png">
<link rel="preload" href="fonts/big-shoulders-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
{script}</head>
<body>
<header><a class="home" href="index.html">{LOGO}</a><nav aria-label="Main">{menu}</nav></header>
{body}
<footer><div><p>4cast is made by [seller name]. Write to [contact email].</p><nav aria-label="Footer">{foot}</nav></div></footer>
</body>
</html>
'''
    (OUT / f'{name}.html').write_text(fill(page))
