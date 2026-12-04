"""Operate only the named common dialog belonging to the workshop process."""
import ctypes as c
from ctypes import wintypes as w
from pathlib import Path
import sys
import time

pid, title, button, *fixture = sys.argv[1:]
u = c.WinDLL("user32", use_last_error=True)
callback = c.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
u.SendMessageW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM]
u.PostMessageW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM]

def windows(parent=None):
    result = []
    @callback
    def collect(h, _):
        result.append(h)
        return True
    if parent:
        u.EnumChildWindows(parent, collect, 0)
    else:
        u.EnumWindows(collect, 0)
    return result

def info(h, fn):
    buf = c.create_unicode_buffer(512)
    fn(h, buf, len(buf))
    return buf.value

def owned(h):
    owner = w.DWORD()
    u.GetWindowThreadProcessId(h, c.byref(owner))
    return owner.value == int(pid)

def wait(find):
    for _ in range(150):
        found = find()
        if found: return found
        time.sleep(.08)
    raise RuntimeError("Contrôle de recette introuvable : " + title)

dlg = wait(lambda: next((h for h in windows() if owned(h) and info(h,u.GetWindowTextW)==title and info(h,u.GetClassNameW)=="#32770"), None))
if fixture:
    value = c.create_unicode_buffer(str(Path(fixture[0]).resolve(strict=not title.startswith('Sauvegarder la bibliothèque'))))
    def filename():
        for h in windows(dlg):
            if info(h,u.GetClassNameW)=="Edit" and u.IsWindowVisible(h):
                parent = u.GetParent(h)
                if info(parent,u.GetClassNameW)=="ComboBox": return h
        return None
    edit = wait(filename)
    u.SendMessageW(edit, 12, 0, c.addressof(value))
if button=="Escape":
    u.PostMessageW(dlg, 256, 27, 0)
    u.PostMessageW(dlg, 257, 27, 0)
else:
    ctrl=wait(lambda: next((h for h in windows(dlg) if u.GetDlgCtrlID(h)==int(button) and info(h,u.GetClassNameW)=="Button"),None))
    u.PostMessageW(ctrl, 245, 0, 0)
