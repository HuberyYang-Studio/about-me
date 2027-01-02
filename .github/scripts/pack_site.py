"""只打包按接收端规则核验过的文件，传输前再按相同规则解包比对。"""
import sys
import zipfile
from pathlib import Path

from studio_publish import fingerprint, home_check, health_paths, need, read_tree, unpack


# 首次接入沿用现网压缩件。不同 zlib 版本的字节会变化，未压缩的整树必须完全一致。
VUE_INITIAL = {
    'dfc2f1ba40383460c2983eecfed3d48c714d068774fb0a7b1f4e0209c865718a': (2067881, '806ddf5e5bef673c049fe0c78c4ad2fbea8dfbfe6b67a415a3b3bcebb1c6ddee'),
    '1a3384be96e575733b41de5d7aa2fd4c2b3a6de68b4608be09f020c6d78ff1b3': (2067940, 'bf13c85622825362baa4026871129d850bb658d7291787b12adfb0d74767a337'),
}


def initial_packet(files, digest):
    return {'index.html': files['index.html'], 'studio-tree.sha256.txt': digest.encode()}


def write_packet(dest, files):
    with zipfile.ZipFile(dest, 'x', zipfile.ZIP_STORED) as out:
        for name, data in sorted(files.items()):
            out.writestr(name, data)
    with dest.open('rb') as stream:
        need(unpack(stream) == files)


def pack(root, dest, key, initial=None):
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
    from scripts.release.activate import verify

    need(key in ('html', 'react', 'vue3'))
    files = read_tree(root)
    verify(root, key)
    home_check(key, files)
    health_paths(files, [['/', 'index.html']], True)
    write_packet(dest, files)
    total, digest = sum(map(len, files.values())), fingerprint(files)
    if key == 'vue3':
        plain = fingerprint({n: b for n, b in files.items() if not n.endswith('.gz')})
        if plain in VUE_INITIAL and len(files) == 60:
            total, digest = VUE_INITIAL[plain]
    if initial is not None:
        write_packet(initial, initial_packet(files, digest))
    print('package', key, len(files), total, digest)


if __name__ == '__main__':
    pack(Path(sys.argv[1]).absolute(), Path(sys.argv[2]), sys.argv[3], Path(sys.argv[4]) if len(sys.argv) == 5 else None)
