import http.server
import socketserver
import os
import sys

class SPANoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.path.join(os.path.dirname(__file__), 'dist'), **kwargs)

    def do_GET(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) and not os.path.splitext(self.path)[1]:
            self.path = '/index.html'
        return super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8516
    bind = sys.argv[2] if len(sys.argv) > 2 else '127.0.0.1'

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((bind, port), SPANoCacheHandler) as httpd:
        print(f"Serving CO2 Visualizer on http://{bind}:{port}")
        httpd.serve_forever()
