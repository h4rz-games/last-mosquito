from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,sys
os.chdir(Path(__file__).parent/'public')
class Game(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
ThreadingHTTPServer((sys.argv[1] if len(sys.argv)>1 else '127.0.0.1',18766),Game).serve_forever()
