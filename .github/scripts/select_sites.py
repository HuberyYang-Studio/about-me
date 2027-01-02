"""只允许已接入的站点进入独立发布环境。"""
import json
import sys
from pathlib import Path

from classify_changes import DISPLAY, classify_push, git

SITES = ('html',)
FIRST = 'html'
PARENT = '2f047ab7355447e4b01b7c6452f2e34fea5b7d36'


def select(kind, before, paths):
    if kind == 'docs':
        return []
    if before == PARENT:
        return [FIRST]
    if kind != 'app':
        return []
    changed = set()
    for path in paths:
        if path in DISPLAY:
            continue
        if path.startswith(b'packages/'):
            return list(SITES)
        if path.startswith(b'apps/'):
            changed.add(path.split(b'/')[1].decode('ascii'))
    return [site for site in SITES if site in changed]


def main(before, after):
    repo = Path.cwd()
    kind = classify_push(before, after, repo)
    paths = []
    if kind == 'app':
        raw = git(repo, 'diff', '--no-renames', '--name-only', '-z', before, after, '--')
        paths = raw.rstrip(b'\0').split(b'\0')
    print(json.dumps(select(kind, before, paths), separators=(',', ':')))


if __name__ == '__main__':
    main(*sys.argv[1:])
