"""Peuple uniquement une bibliothèque d'essai vide créée par atelier.22."""
import json
import sqlite3
import sys
import tempfile
import uuid
from pathlib import Path

root = Path(tempfile.gettempdir()) / 'Chrime-Atelier-012' / str(uuid.UUID(sys.argv[1]))
with sqlite3.connect((root / 'bibliotheque.sqlite').as_uri() + '?mode=rw', uri=True) as db:
    assert db.execute('pragma user_version').fetchone() == (7,)
    assert db.execute('select count(*) from resource').fetchone() == (0,)
    db.execute("insert into source values(1,'Source fictive',null,'essai','2026-01-01')")
    for i in range(1, 351):
        db.execute("insert into folder values(?,null,?,'📁','#318986','','','2026-01-01','2026-01-01',?)",
                   (i, f'Dossier {i:03}', i))
        url = f'https://example.org/chr014/{i}'
        db.execute('insert into resource values(?,?)', (i, url))
        db.execute("insert into personal values(?,?,'','[]',null,'2026-01-01','2026-01-01')", (i, f'Lien {i:03}'))
        db.execute('insert into association values(1,?,?)', (i, i))
        db.execute('insert into occurrence values(1,?,null,?,?,null,null)', (i, f'Import {i:03}', i))
    db.execute("insert into association values(2,346,0)")
    db.executemany("insert into resource_chrome values(?,?,1)", [(346,'Default'), (347,'Profile 1'), (349,'Default'), (350,'Profile 1'), (345,'Default')])
profiles = {'Default': {'name':'Fictif'}, 'Profile 1': {'name':'Fictif'}}
for key in profiles:
    d = root / 'Chrome' / key
    d.mkdir(parents=True)
    (d / 'Preferences').write_text('{}')
(root / 'Chrome' / 'Local State').write_text(json.dumps({'profile':{'info_cache':profiles}}))
