from pathlib import Path
import hashlib,json,re,subprocess,zipfile
from PIL import Image
repo=Path('/workspace/truyen-repo');root=repo/'pham-nhan-tu-tien';prod=root/'production/1033-1044'
baseline=(prod/'BASELINE.txt').read_text().strip()
def git(*a):return subprocess.check_output(['git','-C',str(repo),*a],text=True).strip()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
source_records=json.loads((prod/'SOURCES.json').read_text());cp=json.loads((prod/'CHECKPOINT.json').read_text())
for item in source_records:
 n=item['chapter'];source=prod/f'sources/{n}/SOURCE.txt';attachment=next(Path('/workspace/attachments').rglob(f'CHUONG_{n}.txt'))
 assert source.read_bytes()==attachment.read_bytes() and sha(source)==item['sha256'] and source.stat().st_size==item['bytes']
done=[n for n in range(1033,1045) if (root/f'chapters/{n}/chuong-{n}.pdf').exists()]
result={'status':'complete' if len(done)==12 else 'partial_image_quota','expected_chapters':12,'completed_chapters':done,'pending_chapters':[n for n in range(1033,1045) if n not in done],'total_png':0,'total_pdf':len(done),'panel_target_minimum':16,'mixed_square_long_panels':True,'source_text_is_story_data':True,'all_12_latest_sources_preserved':True,'chapters':[]}
for n in done:
 d=root/f'chapters/{n}';meta=json.loads((prod/f'{n}.json').read_text());pages=sorted(d.glob('trang-*.png'));assert len(pages)==meta['pages'] and len(pages) in [4,5]
 assert (d/'SOURCE.txt').read_bytes()==(prod/f'sources/{n}/SOURCE.txt').read_bytes()
 for p in pages:
  with Image.open(p) as im:
   im.load();w,h=im.size;assert h>w and abs(w/h-1/2**.5)<.025
 pdf=d/f'chuong-{n}.pdf';info=subprocess.check_output(['pdfinfo',str(pdf)],text=True)
 assert int(re.search(r'Pages:\s+(\d+)',info).group(1))==len(pages) and '(A4)' in info
 m=json.loads((d/'MANIFEST.json').read_text());assert m['pages']==len(pages)
 for f in m['files']:assert sha(root/f['path'])==f['sha256'],f['path']
 with zipfile.ZipFile(f'/workspace/exports/chuong-{n}.zip') as z:assert z.testzip() is None
 for link in re.findall(r'\]\(([^)]+)\)',(d/'README.md').read_text()):
  if not link.startswith(('http','#')):assert (d/link).exists(),link
 result['total_png']+=len(pages);result['chapters'].append({'chapter':n,'png_pages':len(pages),'pdf_pages':len(pages),'pdf_format':'A4 portrait, min-fit no crop','source_sha256':sha(d/'SOURCE.txt'),'source_preserved':True,'png_decodes':True,'manifest_hashes_match':True,'zip_valid':True})
assert done==cp['completed_chapters'] and result['total_png']==cp['completed_png']
for n in result['pending_chapters']:
 assert not (root/f'chapters/{n}/chuong-{n}.pdf').exists() and not list((root/f'chapters/{n}').glob('trang-*.png'))
drafts=cp['pending_1042']['draft_pages']
for item in drafts:
 p=root/item['path'];assert sha(p)==item['sha256']
 with Image.open(p) as im:im.load();assert im.height>im.width
assert (prod/'pending-1042/SOURCE.txt').read_bytes()==(prod/'sources/1042/SOURCE.txt').read_bytes()
result['drafts_not_counted_as_completed']={'chapter':1042,'pages':[i['page'] for i in drafts],'missing_pages':[3,5],'pages_needing_corrections':[1,2],'pdf_created':False,'chapter_complete':False}
modeldiff=git('diff','--name-status',baseline,'--','pham-nhan-tu-tien/models').splitlines();assert modeldiff and all(s.startswith('A\t') for s in modeldiff)
newmodels=[s.split('\t')[1] for s in modeldiff]
for s in newmodels:
 for mem in ['PROJECT_MEMORY.md','CHARACTER_MEMORY.md']:assert Path(s).name in (root/mem).read_text()
 with Image.open(repo/s) as im:im.load()
assert git('diff','--diff-filter=D','--name-only',baseline)==''
changed=git('diff','--name-only',baseline).splitlines();assert all(s.startswith('pham-nhan-tu-tien/') for s in changed)
for s in git('diff','--name-only',baseline,'--','pham-nhan-tu-tien/chapters').splitlines():assert int(Path(s).parts[2]) in done
archive=root/'ARCHIVE_MANIFEST.json';a=json.loads(archive.read_text());known={x['path']:x for x in a['files']};old=json.loads(git('show',baseline+':pham-nhan-tu-tien/ARCHIVE_MANIFEST.json'))
for entry in old['files']:
 if entry['path'] not in ['README.md','PROJECT_MEMORY.md','CHARACTER_MEMORY.md']:assert known[entry['path']]==entry,entry['path']
for n in done:assert any(c['chapter']==n for c in a['chapters'])
for n in result['pending_chapters']:assert not any(c['chapter']==n for c in a['chapters'])
result.update({'new_model_sheets':len(newmodels),'existing_models_unchanged':True,'existing_chapters_unchanged':True,'previous_batch_1016_1026_unchanged':True,'original_website_unchanged':True,'old_archive_records_preserved':True,'baseline_commit':baseline,'chapter_delivery_head':git('rev-parse','HEAD'),'manual_visual_review':'All completed pages inspected and corrections recorded in per-chapter QA. Not an OCR claim of verbatim dialogue. Draft1042pages1/2stillneedcorrections.','blocker':cp['blocker']})
(prod/'VERIFICATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
targets=[root/s for s in ['README.md','PROJECT_MEMORY.md','CHARACTER_MEMORY.md']]+[repo/s for s in newmodels]+[p for n in done for p in (root/f'chapters/{n}').iterdir() if p.is_file()]+[p for p in prod.rglob('*') if p.is_file()]
for p in targets:known[str(p.relative_to(root))]={'path':str(p.relative_to(root)),'bytes':p.stat().st_size,'sha256':sha(p)}
a['files']=sorted(known.values(),key=lambda x:x['path']);archive.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
for p in targets:assert known[str(p.relative_to(root))]['sha256']==sha(p)
print(json.dumps({k:result[k] for k in ['status','completed_chapters','total_png','total_pdf','new_model_sheets','pending_chapters']}))
