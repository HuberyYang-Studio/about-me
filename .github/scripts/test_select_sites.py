import unittest
from select_sites import FIRST, PARENT, SITES, select


class Selection(unittest.TestCase):
    def test_manual_docs_and_control(self):
        self.assertEqual(select('review', '', []), [])
        self.assertEqual(select('review', 'a' * 40, []), [])
        self.assertEqual(select('docs', PARENT, [b'README.md']), [])
        self.assertEqual(select('review', PARENT, []), [FIRST])

    def test_app(self):
        for s in ('html', 'react', 'vue3'):
            p = b'apps/' + s.encode() + b'/index.html'
            self.assertEqual(select('app', 'a' * 40, [p, p, b'README.md']), [s] if s in SITES else [])
        self.assertEqual(select('app', 'a' * 40, [b'packages/profile/src/a.ts']), list(SITES))
        paths = [b'apps/' + s.encode() + b'/src/a' for s in reversed(SITES)]
        self.assertEqual(select('app', 'a' * 40, paths), list(SITES))

    def test_dispatch_diff(self):
        import io
        import contextlib
        from unittest.mock import patch
        from select_sites import main
        output = io.StringIO()
        with patch('select_sites.classify_push', return_value='app'), \
                patch('select_sites.git', return_value=b'README.md\0apps/html/src/a.js\0'), \
                contextlib.redirect_stdout(output):
            main('b' * 40, 'c' * 40)
        self.assertEqual(output.getvalue().strip(), '["html"]')
