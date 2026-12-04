"""Créer un ZIP Deflate, vérifier ses chemins et comparer toute l'extraction au dossier publié."""
import hashlib
from pathlib import Path, PureWindowsPath
import sys
import zipfile

source, archive, extraction = map(Path, sys.argv[1:])
files = sorted(p for p in source.rglob('*') if p.is_file())
names = [p.relative_to(source).as_posix() for p in files]

def verify_names(entries):
    assert len(entries) == len({name.casefold() for name in entries})
    for name in entries:
        assert not PureWindowsPath(name).drive and not name.startswith('/')
        assert '\\' not in name and ':' not in name
        assert all(part not in ('', '.', '..') and part == part.rstrip(' .') for part in name.split('/'))
    assert ('Chrime.Atelier.exe' in entries) != ('Chrime-Setup.exe' in entries)

verify_names(names)
with zipfile.ZipFile(archive, 'x', zipfile.ZIP_DEFLATED, allowZip64=False) as z:
    for file, name in zip(files, names):
        z.write(file, name)
extraction.mkdir(exist_ok=False)
with zipfile.ZipFile(archive) as z:
    verify_names(z.namelist())
    assert z.namelist() == names and z.testzip() is None
    assert all(i.compress_type == zipfile.ZIP_DEFLATED and not i.extra and not i.flag_bits & 1 for i in z.infolist())
    z.extractall(extraction)
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
manifest = []
for file, name in zip(files, names):
    checksum = digest(file)
    assert checksum == digest(extraction / name)
    manifest.append(f'{checksum}  {name}')
archive.with_name('ARBRE-SHA256.txt').write_text('\n'.join(manifest)+'\n',encoding='utf-8')
archive.with_name('SHA256.txt').write_text(f'{digest(archive)}  {archive.name}\n',encoding='ascii')
print(len(names), 'fichiers extraits et comparés', digest(archive))
