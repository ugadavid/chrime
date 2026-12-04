"""Écrit un export Netscape fictif à quatre niveaux pour CHR-009."""
from pathlib import Path
import sys

lines = ['<!DOCTYPE NETSCAPE-Bookmark-file-1>', '<TITLE>Référence fictive</TITLE>', '<H1>Référence</H1>', '<DL><p>']
def branch(name, depth):
    lines.extend([f'<DT><H3>{name}</H3>', '<DL><p>'])
    for i in range(2):
        n = len(lines)
        lines.append(f'<DT><A HREF="https://example.org/{n}">Ressource {n} — documentation de classement au titre très long pour vérifier la lecture complète</A>')
    for i in range({0:24,1:4,2:3}.get(depth,0)):
        branch(f'{name}-{i+1:02}',depth+1)
    lines.append('</DL><p>')
branch('Parent',0)
lines.append('</DL><p>')
Path(sys.argv[1]).write_text('\n'.join(lines),encoding='utf-8')
