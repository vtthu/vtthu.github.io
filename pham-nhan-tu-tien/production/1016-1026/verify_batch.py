from pathlib import Path
import json, hashlib, subprocess, re, zipfile
from PIL import Image

repo = Path('/workspace/truyen-repo')
root = repo / 'pham-nhan-tu-tien'
prod = root / 'production/1016-1026'
baseline = '947a76158afd9d31c7d77f3ff21f992c0784d11c'
def git(*args):
    return subprocess.check_output(['git', '-C', str(repo), *args], text=True).strip()
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

done = [n for n in range(1016, 1027) if (root / f'chapters/{n}/chuong-{n}.pdf').exists()]
result = {'status': 'complete' if len(done) == 11 else 'partial', 'expected_chapters': 11,
          'completed_chapters': done, 'chapters': [], 'total_png': 0, 'total_pdf': len(done),
          'panel_target_minimum': 16, 'source_text_is_story_data': True}
for n in done:
    d = root / 'chapters' / str(n)
    pages = sorted(d.glob('trang-*.png'))
    meta = json.loads((prod / f'{n}.json').read_text())
    assert len(pages) == meta['pages'] and len(pages) in (4, 5)
    info = subprocess.check_output(['pdfinfo', str(d / f'chuong-{n}.pdf')], text=True)
    assert int(re.search(r'Pages:\s+(\d+)', info).group(1)) == len(pages) and '(A4)' in info
    for page in pages:
        with Image.open(page) as im:
            im.load()
            w, h = im.size
            assert h > w and abs(w / h - 1 / 2**.5) < .025
    source = next(Path('/workspace/attachments').rglob(f'CHUONG_{n}.txt'),
                  prod / f'pending-{n}/SOURCE.txt')
    assert source.read_bytes() == (d / 'SOURCE.txt').read_bytes()
    manifest = json.loads((d / 'MANIFEST.json').read_text())
    for entry in manifest['files']:
        assert sha(root / entry['path']) == entry['sha256'], entry['path']
    with zipfile.ZipFile(f'/workspace/exports/chuong-{n}.zip') as z:
        assert z.testzip() is None
    for link in re.findall(r'\]\(([^)]+)\)', (d / 'README.md').read_text()):
        if not link.startswith(('http', '#')):
            assert (d / link).exists(), link
    result['chapters'].append({'chapter': n, 'png_pages': len(pages), 'pdf_pages': len(pages),
                              'pdf_format': 'A4 portrait', 'source_sha256': sha(source),
                              'source_preserved': True, 'png_decodes': True,
                              'manifest_hashes_match': True, 'zip_valid': True})
    result['total_png'] += len(pages)

pending = [n for n in range(1016, 1027) if n not in done]
result['pending_chapters'] = pending
for n in pending:
    d = root / 'chapters' / str(n)
    assert not list(d.glob('trang-*.png')) and not (d / f'chuong-{n}.pdf').exists()
    source = next(Path('/workspace/attachments').rglob(f'CHUONG_{n}.txt'))
    backup = prod / f'pending-{n}/SOURCE.txt'
    assert backup.read_bytes() == source.read_bytes()
    result.setdefault('pending_sources', []).append({'chapter': n, 'sha256': sha(backup),
                                                    'source_preserved': True, 'png_pages': 0})

modeldiff = git('diff', '--name-status', baseline, '--', 'pham-nhan-tu-tien/models').splitlines()
assert modeldiff and all(line.startswith('A\t') for line in modeldiff)
newmodels = [line.split('\t')[1] for line in modeldiff]
for path in newmodels:
    for memory in ['PROJECT_MEMORY.md', 'CHARACTER_MEMORY.md']:
        assert Path(path).name in (root / memory).read_text()
    with Image.open(repo / path) as im:
        im.load()
assert git('diff', '--diff-filter=D', '--name-only', baseline) == ''
assert all(p.startswith('pham-nhan-tu-tien/') for p in git('diff', '--name-only', baseline).splitlines())
for path in git('diff', '--name-only', baseline, '--', 'pham-nhan-tu-tien/chapters').splitlines():
    assert int(Path(path).parts[2]) in range(1016, 1027), path

archive = root / 'ARCHIVE_MANIFEST.json'
a = json.loads(archive.read_text())
known = {entry['path']: entry for entry in a['files']}
old = json.loads(git('show', baseline + ':pham-nhan-tu-tien/ARCHIVE_MANIFEST.json'))
for entry in old['files']:
    if entry['path'] not in ['README.md', 'PROJECT_MEMORY.md', 'CHARACTER_MEMORY.md']:
        assert known[entry['path']] == entry, entry['path']
assert all(any(c['chapter'] == n for c in a['chapters']) for n in done)
assert not any(c['chapter'] in pending for c in a['chapters'])
result.update({'new_model_sheets': len(newmodels), 'existing_model_files_unchanged': True,
               'existing_chapter_files_unchanged': True, 'existing_archive_files_preserved': True,
               'original_website_unchanged': True, 'baseline_commit': baseline,
               'chapter_delivery_head': git('rev-parse', 'HEAD'),
               'manual_visual_review': 'Final pages inspected and corrected where found. At least 16 main panels per page. Not an OCR assertion of verbatim dialogue.'})
(prod / 'VERIFICATION.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
targets = [root / n for n in ['README.md', 'PROJECT_MEMORY.md', 'CHARACTER_MEMORY.md']]
targets += [repo / p for p in newmodels]
targets += [p for n in done for p in (root / f'chapters/{n}').iterdir() if p.is_file()]
targets += [p for p in prod.rglob('*') if p.is_file()]
for path in targets:
    known[str(path.relative_to(root))] = {'path': str(path.relative_to(root)),
                                        'bytes': path.stat().st_size, 'sha256': sha(path)}
a['files'] = sorted(known.values(), key=lambda entry: entry['path'])
archive.write_text(json.dumps(a, ensure_ascii=False, indent=2) + '\n')
for path in targets:
    assert known[str(path.relative_to(root))]['sha256'] == sha(path)
print(json.dumps({k: result[k] for k in ['status', 'total_png', 'total_pdf', 'pending_chapters', 'new_model_sheets']}))
