#!/usr/bin/env python3
"""Create clean deployment/source archives and verify every archived public byte."""
from pathlib import Path
import argparse, hashlib, json, shutil, zipfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, default=ROOT.parent/'deliverables')
args = parser.parse_args()
dest = args.output.resolve()
dest.mkdir(parents=True, exist_ok=True)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def write_zip(path, files):
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source, name in sorted(files, key=lambda pair: pair[1]):
            info = zipfile.ZipInfo(name, date_time=(2026,10,13,12,0,0))
            info.create_system = 3
            mode = 0o755 if name.endswith('/tools/capture-mail.py') else 0o644
            info.external_attr = (0o100000 | mode) << 16
            archive.writestr(info, source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None
        assert len(archive.namelist()) == len(files)
        for source, name in files:
            assert archive.read(name) == source.read_bytes(), name

public_files = [(p,p.relative_to(ROOT/'public').as_posix()) for p in (ROOT/'public').rglob('*') if p.is_file()]
names = {name for _,name in public_files}
assert {'index.html','.htaccess','api/.htaccess','assets/js/ai-agent.js','api/chat.php','robots.txt','sitemap.xml'} <= names
assert 'api/gemini-secret.php' not in names
assert all(not name.startswith(('docs/','tools/','qa/','rollback/','.git/')) for name in names)
assert all(not name.endswith(('.zip','.log','.md','.bak')) for name in names)
deploy = dest/'19logiX_PREMIUM_AI_WEBSITE_FINAL.zip'
write_zip(deploy, public_files)

source_files = []
for folder in ['public','docs']:
    source_files.extend((p,'19logiX-source/'+p.relative_to(ROOT).as_posix()) for p in (ROOT/folder).rglob('*') if p.is_file())
for name in ['README.md','package.json','.gitignore']:
    source_files.append((ROOT/name,'19logiX-source/'+name))
for p in (ROOT/'tools').iterdir():
    if p.is_file() and p.suffix in ['.py','.cjs','.php'] and p.name!='visual-review.cjs':
        source_files.append((p,'19logiX-source/tools/'+p.name))
for p in (ROOT/'qa').iterdir():
    if p.is_file() and (p.suffix=='.json' or (p.suffix=='.png' and not p.name.startswith('home-'))):
        source_files.append((p,'19logiX-source/qa/'+p.name))
source = dest/'19logiX_SOURCE_AND_GUIDES.zip'
write_zip(source, source_files)

for name in ['DEPLOYMENT.md','QA_REPORT.md','CONTENT_VERIFICATION.md','ROLLBACK.md','CHANGELOG.md']:
    shutil.copyfile(ROOT/'docs'/name,dest/name)
report = {
    'deployment_files':len(public_files), 'html_pages':sum(name.endswith('.html') for name in names),
    'deployment_root':'index.html, assets/, api/, .htaccess directly at ZIP root',
    'zip_crc':'both archives passed', 'source_byte_equality':'all archived files match source',
    'public_exclusions':'no private key, source tools, test evidence, backups or internal reports',
    'artifacts':[{'name':p.name,'bytes':p.stat().st_size,'sha256':sha(p)} for p in [deploy,source]],
}
(dest/'package-verification.json').write_text(json.dumps(report,indent=2)+'\n')
(dest/'SHA256SUMS.txt').write_text(''.join(sha(p)+'  '+p.name+'\n' for p in [deploy,source]))
print(json.dumps(report,indent=2))
