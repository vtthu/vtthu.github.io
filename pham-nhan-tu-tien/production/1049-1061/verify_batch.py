from pathlib import Path
import json,hashlib,subprocess,re,zipfile
from PIL import Image
r=Path('/workspace/truyen-repo/pham-nhan-tu-tien');repo=r.parent;p=r/'production/1049-1061'
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def git(*a):return subprocess.check_output(['git',*a],cwd=repo,text=True)
baseline=(p/'BASELINE.txt').read_text().strip();sources=json.loads((p/'SOURCES.json').read_text());out=[]
for s in sources:
 n=s['chapter'];f=p/'sources'/str(n)/'SOURCE.txt';assert sha(f)==s['sha256'] and f.stat().st_size==s['bytes']
 attachment=Path(s['attachment']);assert attachment.exists() and f.read_bytes()==attachment.read_bytes()
 d=r/'chapters'/str(n)
 if not (d/'MANIFEST.json').exists():continue
 m=json.loads((d/'MANIFEST.json').read_text());images=sorted(d.glob('trang-*.png'));assert len(images)==m['pages'] and 4<=len(images)<=5
 for im in images:
  with Image.open(im) as a:a.load();w,h=a.size;assert h>w and abs(w/h-2**-.5)<.025
 for q in m['files']:assert sha(r/q['path'])==q['sha256']
 assert (d/'SOURCE.txt').read_bytes()==f.read_bytes()
 info=subprocess.check_output(['pdfinfo',str(d/f'chuong-{n}.pdf')],text=True);assert int(re.search(r'Pages:\s+(\d+)',info).group(1))==len(images) and '(A4)' in info
 for i in range(1,len(images)+1):assert f'trang-{i:02}.png' in (d/'README.md').read_text()
 z=Path('/workspace/exports')/f'chuong-{n}.zip'
 with zipfile.ZipFile(z) as a:
  assert a.testzip() is None
  for f2 in d.iterdir():assert a.read(f2.name)==f2.read_bytes()
 out.append(dict(chapter=n,pages=len(images),pdf_A4=True,source_attachment_byte_match=True,manifest_hashes_match=True,zip_sha256=sha(z)))
changes=git('diff','--name-status',baseline).splitlines()
for line in changes:
 status,path=line.split('\t',1)
 assert path.startswith('pham-nhan-tu-tien/'),('outside_project_change',line)
 rel=path[len('pham-nhan-tu-tien/'):]
 if status!='A':assert rel in ['README.md','PROJECT_MEMORY.md','CHARACTER_MEMORY.md','ARCHIVE_MANIFEST.json'] or rel.startswith('production/1049-1061/'),('old_asset_modified',line)
old=json.loads(git('show',baseline+':pham-nhan-tu-tien/ARCHIVE_MANIFEST.json'));a=json.loads((r/'ARCHIVE_MANIFEST.json').read_text());now={f['path']:f for f in a['files']}
for f in old['files']:
 if f['path'] not in ['README.md','PROJECT_MEMORY.md','CHARACTER_MEMORY.md']:assert now[f['path']]==f,('old_archive_entry_changed',f['path'])
old_ch={x['chapter']:x for x in old['chapters']};current_ch={x['chapter']:x for x in a['chapters']}
for n,v in old_ch.items():assert current_ch[n]==v
state='complete' if len(out)==13 else 'partial'
checkpoint=p/'CHECKPOINT.json'
if checkpoint.exists() and len(out)<13:state=json.loads(checkpoint.read_text())['status']
result=dict(status=state,baseline=baseline,completed_chapters=[x['chapter'] for x in out],png_count=sum(x['pages'] for x in out),pdf_count=len(out),pending_chapters=[i for i in range(1049,1062) if i not in [x['chapter'] for x in out]],sources_verified=13,source_hashes={str(s['chapter']):s['sha256'] for s in sources},sources_all_attachment_byte_match=True,old_chapters_models_site_unchanged=True,old_archive_entries_preserved=True,chapters=out)
(p/'VERIFICATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
for f in [r/'README.md',r/'PROJECT_MEMORY.md',r/'CHARACTER_MEMORY.md',*p.rglob('*'),*r.glob('models/*10[456][0-9]*.png')]:
 if f.is_file():now[str(f.relative_to(r))]=dict(path=str(f.relative_to(r)),bytes=f.stat().st_size,sha256=sha(f))
a['files']=sorted(now.values(),key=lambda x:x['path']);(r/'ARCHIVE_MANIFEST.json').write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k not in ['chapters','source_hashes']},ensure_ascii=False))
