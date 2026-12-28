"""Offline release checks. Run from the repository root after building."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

def require(condition, message):
    if not condition:
        raise SystemExit(message)

# Report a category and path only. This is a pattern check, not proof of absence.
rules = {
    'credential': r'-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|sk-[A-Za-z0-9_-]{28,}|AIza[\w-]{35}|xox[baprs]-[\w-]{16,}',
    'assignment': r'''(?i)\b(?:api[_-]?key|access[_-]?token|password|secret|token)\s*[:=]\s*['"][^'"\s]{12,}''',
    'private path': r'(?:/workspac[e]/|/hom[e]/|/User[s]/|/mnt/dat[a]/|[A-Za-z]:\\Users\\|sandbo[x]:/|fil[e]:///)',
    'contact': r'(?i)\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|(?<!\w)1[3-9]\d{9}(?!\w)',
}
def inspect(name, data):
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        require(name.endswith('.png'), 'Unexpected binary '+name)
        i = 8
        while i < len(data):
            length = int.from_bytes(data[i:i+4], 'big')
            kind = data[i+4:i+8]
            require(kind not in (b'eXIf',b'tEXt',b'iTXt',b'zTXt'), 'Review PNG metadata '+name)
            i += length + 12
        require(i == len(data) and kind == b'IEND', 'Truncated image '+name)
        return
    text = data.decode('utf8')
    for label, regex in rules.items():
        if re.search(regex, text):
            raise SystemExit(f'Review {label} in {name}')
    if name.endswith(('.js','.css','.html')):
        require(not re.search(r'<(?:script|img|audio|video|link)\b[^>]+(?:href|src)=["\x27]https?://|@import\s|@font-face',text,re.I), 'External asset '+name)

def git(*args):
    return subprocess.check_output(['git',*args])

def tracked():
    return [Path(p) for p in git('ls-files','-z').decode().split('\0') if p]

def check_history():
    count=0
    for line in git('rev-list','--objects','--all').decode().splitlines():
        oid,_,name=line.partition(' ')
        inspect('historical filename',name.encode())
        if git('cat-file','-t',oid).strip()==b'blob':
            inspect(name,git('cat-file','blob',oid))
            count+=1
    # A GitHub-generated Dependabot trailer contains GitHub's public support address.
    # Only this exact line on the bot's commits is public. Inspect all other text.
    bot=b'49699333+dependabot[bot]@users.noreply.github.com'
    trailer=b'Signed-off-by: dependabot[bot] <support@' b'github.com>'
    fields=git('log','--all','-z','--format=%ae%x00%B').split(b'\0')
    require(fields.pop()==b'' and len(fields)%2==0, 'Unexpected Git log format')
    for author,body in zip(fields[::2],fields[1::2]):
        if author==bot:
            body=b'\n'.join(line for line in body.split(b'\n') if line!=trailer)
        inspect('commit subjects and bodies',body)
    inspect('ref names and tag messages',git('for-each-ref','--format=%(refname) %(contents)','refs/tags'))
    people=git('log','--all','--format=%an%n%ae%n%cn%n%ce').decode().splitlines()
    contacts={v for v in people if '@' in v and not v.endswith(('.invalid','@users.noreply.github.com'))}
    print('History check passed for',count,'blobs, paths, tag and commit messages')
    print('Author and committer contact fields for manual privacy review:',len(contacts))

def preflight(files):
    for p in files:
        require(not p.is_absolute() and '..' not in p.parts and not any(parent.is_symlink() for parent in p.parents), 'Unsafe path '+str(p))
        require(p.name in ('LICENSE','.gitattributes','.gitignore','requirements-test.txt','SOURCE.sha256')
                or p.suffix in ('.js','.css','.html','.md','.json','.py','.yml'), 'Unreviewed file type '+str(p))
        require(not p.name.lower().startswith('teacher'), 'Restricted material '+str(p))
        require(p.is_file() and not p.is_symlink(), 'Review file '+str(p))
        require(not set(p.parts).intersection(('.git','.venv','node_modules','__pycache__','release','dist')) and
                not p.name.startswith(('.env','Atlas-')) and p.suffix not in ('.pem','.key','.zip','.pyc','.log','.bundle','.db'), 'Do not package '+str(p))
        inspect(p.as_posix(),p.read_bytes())
        if p.suffix=='.md':
            for url in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf8')):
                path=url.split('#')[0]
                if path and '://' not in path:
                    require((p.parent/path).is_file(),f'Missing {path} in {p}')
    package=json.loads(Path('package.json').read_bytes())
    require(not any(package.get(field) for field in ('dependencies','devDependencies','optionalDependencies','peerDependencies')), 'Reassess dependencies')
    require(list(json.loads(Path('package-lock.json').read_bytes())['packages'])==[''],'Unexpected npm modules')
    notice=Path('LICENSE').read_bytes().strip()
    page=Path('dist/index.html').read_bytes()
    worker=Path('dist/sw.js').read_bytes()
    for path,body in [('dist/index.html',page),('dist/sw.js',worker)]:
        inspect(path,body)
        require(notice in body,'Missing notice '+path)
    require(package['version'].encode() in page and b'ATLAS_VERSION' not in page,'Check version')
    require(hashlib.sha256(page).hexdigest().encode() in worker,'Cache hash mismatch')
    standalone=('student','worksheet-zh','worksheet-en')
    expected={'index.html','sw.js'}|{name+'.html' for name in standalone}
    require({p.name for p in Path('dist').iterdir()}==expected, 'Use a clean public build directory')
    for name in standalone:
        path=Path('dist/'+name+'.html')
        body=path.read_bytes()
        inspect(str(path),body)
        require(notice in body and package['version'].encode() in body,'Check notice and version '+name)
        require(b'class="ea-example"' not in body and b'solutionGraph' not in body,'Check separation '+name)
    require(b'solutionGraph' not in page and b'class="ea-example"' not in page,'Check game build')
    print('Preflight passed for',len(files),'source files and five public build outputs')

def snapshot_files():
    manifest=Path('SOURCE.sha256')
    require(manifest.is_file() and not manifest.is_symlink(), 'Missing public file list')
    return [Path(line.split('  ',1)[1]) for line in manifest.read_text().splitlines()]

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--history',action='store_true')
    args=parser.parse_args()
    if Path('.git').exists():
        files=tracked()
    else:
        files=snapshot_files()
    preflight(files)
    if args.history:
        check_history()
