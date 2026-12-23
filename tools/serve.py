# Local test server that never lets the browser keep old files. Used by the "axis-app" preview.
import http.server, functools, pathlib
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
root = str(pathlib.Path(__file__).resolve().parent.parent)
http.server.ThreadingHTTPServer(('127.0.0.1', 8797), functools.partial(H, directory=root)).serve_forever()
