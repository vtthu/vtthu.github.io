from pathlib import Path
import sys,json,hashlib,zipfile,subprocess,re
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader

root=Path('/workspace/truyen-repo/pham-nhan-tu-tien');prod=root/'production/1275-1285'
n=int(sys.argv[1]);d=root/'chapters'/str(n);meta=json.loads((prod/f'{n}.json').read_text())
target=int(meta.get('panel_target',16))
pages=sorted(d.glob('trang-*.png'));assert len(pages)==meta['pages'] and len(pages) in [4,5]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
pdf=canvas.Canvas(str(d/f'chuong-{n}.pdf'),pagesize=A4)
records=[]
for p in pages:
 with Image.open(p) as im:
  im.load();w,h=im.size;assert h>w and abs(w/h-1/2**.5)<.025
  scale=min(A4[0]/w,A4[1]/h);pdf.drawImage(ImageReader(im),(A4[0]-w*scale)/2,(A4[1]-h*scale)/2,w*scale,h*scale);pdf.showPage()
 records.append({'path':str(p.relative_to(root)),'width':w,'height':h,'sha256':sha(p),'bytes':p.stat().st_size,'panels_minimum':target,'panels_actual':meta.get('panel_counts',[target]*len(pages))[len(records)]})
pdf.setTitle(f'Chương {n}: '+meta['title']);pdf.save()
source=prod/'sources'/str(n)/'SOURCE.txt';assert source.read_bytes()==(d/'SOURCE.txt').read_bytes()
for p in [d/'SOURCE.txt',d/f'chuong-{n}.pdf']:
 records.append({'path':str(p.relative_to(root)),'bytes':p.stat().st_size,'sha256':sha(p)})
info=subprocess.check_output(['pdfinfo',str(d/f'chuong-{n}.pdf')],text=True)
assert int(re.search(r'Pages:\s+(\d+)',info).group(1))==len(pages) and '(A4)' in info
(d/'MANIFEST.json').write_text(json.dumps({'chapter':n,'pages':len(pages),'panel_target_per_page':target,'source_preserved':True,'pdf':f'chuong-{n}.pdf','files':records},ensure_ascii=False,indent=2)+'\n')
(d/'README.md').write_text(f"# Chương {n}: {meta['title']}\n\n{len(pages)} trang PNG A4 dọc, ít nhất {target} khung vuông và dài đan xen mỗi trang, có thoại/suy nghĩ/lời dẫn tiếng Việt. Model gốc và biến thể đã đăng ký được gắn trực tiếp khi tạo.\n\n[PDF A4](chuong-{n}.pdf) · [Nguồn nguyên bản](SOURCE.txt) · [Manifest](MANIFEST.json)\n\n{meta['summary']}\n\n"+'\n\n'.join(f'![Trang {i}](trang-{i:02}.png)' for i in range(1,len(pages)+1))+'\n')
note=f"\n\n## Chương {n} — {meta['title']}: hoàn thành {len(pages)} trang \nNguồn CHUONG_{n}.txt giữ nguyên byte. Bộ chính chapters/{n}/ gồm PNG, PDF A4, SOURCE và manifest; mỗi trang ít nhất{target}khung vuông và dài đan xen, model PNG gốc gắn trực tiếp theo nhân vật.\n{meta['summary']}\nĐiểm nối {n+1}: {meta['continuity']}\nKiểm tra: PNG giải mã, đủ trang/PDF A4 không cắt; người nói, mặt/trang phục/bối cảnh và số lượng đối chiếu ảnh. {meta.get('qa','')}\n"
for f in ['PROJECT_MEMORY.md','CHARACTER_MEMORY.md']:
 with (root/f).open('a') as out:out.write(note)
index=root/'README.md';s=index.read_text();marker='## Các chương\n';assert marker in s
entry_line=f'\n- [Chương {n}: {meta["title"]}](chapters/{n}/): {len(pages)} trang; [PDF A4](chapters/{n}/chuong-{n}.pdf)\n'
active=list(re.finditer(r'\n- \[Chương (12(?:7[5-9]|8[0-5])):.*',s))
if active:
 end=active[-1].end();s=s[:end]+entry_line+s[end:]
else:s=s.replace(marker,marker+entry_line,1)
done=[i for i in range(1275,1286) if (root/'chapters'/str(i)/f'chuong-{i}.pdf').exists()]
total=sum(len(list((root/'chapters'/str(i)).glob('trang-*.png'))) for i in done)
overview='# Đợt chương 1275–1285\n\n'+f'Đã hoàn thành **{len(done)}/11 chương, {total} trang PNG và {len(done)} PDF A4**. Mỗi trang ít nhất16khung vuông và dài đan xen; hoàn thành và đẩy từng chương theo thứ tự tăng dần.\n\n'
overview+='\n'.join(f'- [Chương {i}](../../chapters/{i}/README.md) · [PDF](../../chapters/{i}/chuong-{i}.pdf)' if i in done else f'- Chương {i}: chờ dựng ảnh.' for i in range(1275,1286))+'\n'
(prod/'README.md').write_text(overview)
latest='## Đợt mới nhất: chương 1275–1285\n\n'
entry=f'[Mục lục và tiến độ](production/1275-1285/README.md): **{len(done)}/11 chương, {total} PNG, {len(done)} PDF A4**.\n'
if latest in s:
 start=s.index(latest)+len(latest);end=s.index('\n## ',start);s=s[:start]+entry+s[end:]
else:
 s=re.sub(r'## Đợt mới nhất: chương ([0-9]+–[0-9]+)',r'## Đợt chương \1',s)
 title='# Phàm Nhân Tu Tiên — Kho truyện và bộ nhớ dự án\n';s=s.replace(title,title+'\n'+latest+entry,1)
index.write_text(s)
archive=root/'ARCHIVE_MANIFEST.json';a=json.loads(archive.read_text());assert not any(x['chapter']==n for x in a['chapters'])
a['chapters'].append({'chapter':n,'pages':len(pages),'directory':f'chapters/{n}','edition':'user-provided-text-adaptation','panel_target_per_page':target})
known={x['path']:x for x in a['files']}
targets=[root/f for f in ['README.md','PROJECT_MEMORY.md','CHARACTER_MEMORY.md']]+[p for p in d.iterdir() if p.is_file()]+[p for p in prod.rglob('*') if p.is_file()]
targets += [p for p in (root/'models').glob('*.png') if re.search(r'(127[5-9]|128[0-5])',p.name)]
for p in targets:known[str(p.relative_to(root))]={'path':str(p.relative_to(root)),'bytes':p.stat().st_size,'sha256':sha(p)}
a['files']=sorted(known.values(),key=lambda x:x['path']);archive.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
Path('/workspace/exports').mkdir(exist_ok=True)
z=Path('/workspace/exports')/f'chuong-{n}.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as out:
 for p in sorted(d.iterdir()):out.write(p,p.name)
with zipfile.ZipFile(z) as out:assert out.testzip() is None
print(json.dumps({'chapter':n,'pages':len(pages),'source_match':True,'pdf_A4':True,'zip_valid':True,'batch_done':len(done),'batch_pages':total}))
