"""Create deterministic local draft assets. Never push tags, upload or publish."""
import hashlib
import json
import subprocess
import zipfile
from pathlib import Path
from preflight import git, inspect, preflight, require, tracked, snapshot_files

def digest(data):
    return hashlib.sha256(data).hexdigest()

def sums(mapping):
    return ''.join(f'{digest(data)}  {name}\n' for name,data in sorted(mapping.items())).encode()

def archive(stem, entries):
    target=out/(stem+'.zip')
    with zipfile.ZipFile(target,'w') as z:
        for name,data in sorted(entries.items()):
            info=zipfile.ZipInfo(stem+'/'+name,(2026,1,1,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(target) as z:
        require(z.testzip() is None,'Damaged archive')
    return target

files=snapshot_files()
if Path('.git').exists():
    require(not git('status','--porcelain','--untracked-files=normal'), 'Review outstanding changes first')
    require(set(tracked())==set(files)|{Path('SOURCE.sha256')}, 'Review the public file list')
subprocess.run(['node','build.js'],check=True)
preflight(files)
package=json.loads(Path('package.json').read_bytes())
version=package['version']
base='Economics-Atlas-'+version
out=Path('release')/version
out.mkdir(parents=True,exist_ok=True)
source={p.as_posix():p.read_bytes() for p in files}
source['SOURCE.sha256']=sums(source)
require(source['SOURCE.sha256']==Path('SOURCE.sha256').read_bytes(), 'Review changed files and refresh the checksums')
runtime={k:source[k] for k in ['LICENSE','THIRD_PARTY.md','SECURITY.md','server.js','engine.js','bounds.js','content.js']}
runtime['package.json']=(json.dumps({**package,'scripts':{'start':'node server.js'}},indent=2)+'\n').encode()
runtime['README.md']=source['docs/run.md']
for path in ['dist/index.html','dist/sw.js']:
    runtime[path]=Path(path).read_bytes()
for name,data in runtime.items():
    inspect(name,data)
runtime['RUNTIME.sha256']=sums(runtime)
assets=[archive(base+'-source',source),archive(base+'-runtime',runtime)]
# Ship only the student tool and unanswered worksheets. Never collect external PDFs.
entries={k:source[k] for k in ['LICENSE','THIRD_PARTY.md']}
entries['README.md']=source['docs/classroom.md']
for stem in ('student','worksheet-zh','worksheet-en'):
    entries[stem+'.html']=Path('dist/'+stem+'.html').read_bytes()
entries['FILES.sha256']=sums(entries)
assets.append(archive(base+'-student',entries))
for name,path in [('RELEASE-NOTES.md','RELEASE-NOTES.md'),('ACCEPTANCE.md','docs/open-source.md'),
                  ('ECONOMIC-AUDIT.md','docs/economic-audit.md'),('LONG-RUN.md','docs/long-run.md'),
                  ('TEACHING-COVERAGE.md','docs/teaching-coverage.md'),('THIRD_PARTY.md','THIRD_PARTY.md')]:
    output=out/name
    output.write_bytes(source[path])
    assets.append(output)
(out/'SHA256SUMS').write_bytes(sums({p.name:p.read_bytes() for p in assets}))
print('Created local candidates in',out)
