"""Refresh per-document CSP and script integrity or check without writing."""
from pathlib import Path
from hashlib import sha384
import base64
import re
import sys

def digest(data):
    return "sha384-" + base64.b64encode(sha384(data).digest()).decode()

def hashes(matches):
    return sorted({"'" + digest(text.encode()) + "'" for text in matches})

def secure(path, text):
    def script(match):
        attrs, src = match.groups()
        target = Path(src.split('?')[0])
        asset = Path(str(target).lstrip('/')) if target.is_absolute() else path.parent / target
        assert asset.resolve().is_relative_to(Path.cwd()) and asset.suffix == '.js'
        return '<script' + attrs + ' integrity="' + digest(asset.read_bytes()) + '">'
    text = re.sub(r' integrity="sha384-[^"]+"', '', text)
    text = re.sub(r'<script([^>]* src="([^"]+)"[^>]*)>', script, text)
    scripts = hashes(re.findall(r'<script>(.*?)</script>', text, re.S))
    styles = hashes(re.findall(r'<style>(.*?)</style>', text, re.S))
    attrs = hashes(re.findall(r' style="([^"]*)"', text))
    if attrs:
        styles += ["'unsafe-hashes'"] + attrs
    rules = ["default-src 'none'", "base-uri 'none'", "form-action 'none'",
             "img-src 'self'", "font-src 'self'", "script-src 'self'" + ''.join(' '+h for h in scripts),
             "style-src 'self'" + ''.join(' '+h for h in styles), "upgrade-insecure-requests"]
    if 'src="/gameplay.js"' in text:
        rules.extend(["connect-src 'self'", "media-src 'self'"])
    marker = '<meta charset="utf-8">'
    assert text.count(marker) == 1
    text = re.sub(r'\n<meta http-equiv="Content-Security-Policy" content="[^"]+">\n<meta name="referrer" content="no-referrer">\n', '', text)
    return text.replace(marker, marker+'\n<meta http-equiv="Content-Security-Policy" content="' +
                        '; '.join(rules)+'">\n<meta name="referrer" content="no-referrer">\n')

changed = []
for path in Path('.').rglob('*.html'):
    before = path.read_text()
    after = secure(path, before)
    if after != before:
        changed.append(path)
        if '--write' in sys.argv:
            path.write_text(after)
if changed and '--write' not in sys.argv:
    sys.exit("Stale policies or integrity hashes: " + str(changed))
print("Policies changed", len(changed))
