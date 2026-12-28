"""Check pinned test tools against PyPI release metadata. Sends no project files."""
import json
import re
import urllib.request
from pathlib import Path

pins = re.findall(r'^([\w-]+)==([\d.]+)', Path('requirements-test.txt').read_text(), re.M)
if len(pins)!=4:
    raise SystemExit('Review tool inventory')
failed=False
for name,version in pins:
    with urllib.request.urlopen(f'https://pypi.org/pypi/{name}/{version}/json',timeout=30) as response:
        release=json.load(response)
    advisories=[item['id'] for item in release['vulnerabilities'] if not item.get('withdrawn')]
    print(name,version,'advisories',advisories,'yanked',release['info']['yanked'])
    failed |= bool(advisories or release['info']['yanked'])
if failed:
    raise SystemExit('Review test dependencies')
