"""runjs.py <jobs: 'pd pd ...'> [noev]: train these pair/direction jobs in one hidden Chrome window, three workers at a time."""
import http.server, os, subprocess, sys, tempfile, threading, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.environ.get('LINKS_WORK', '.'))
jobs = [[int(x[0]), int(x[1])] for x in sys.argv[1].split()]; noev = 'noev' in sys.argv; t0 = time.time()
PAGE = '''<script>const jobs=%s,opt=%s;let left=jobs.length,k=0;const say=m=>fetch('/log',{method:'POST',body:m});
for(let i=0;i<Math.min(3,jobs.length);i++){const w=new Worker('worker.js');const next=()=>{if(k<jobs.length){const[pair,dir]=jobs[k++];w.postMessage({pair,dir,opt})}else w.terminate()};
w.onmessage=async e=>{await say(e.data.msg);if(!--left)fetch('/done',{method:'POST',body:''});else next()};w.onerror=e=>say('ERR '+e.message);next()}</script>''' % (json.dumps(jobs), json.dumps({'noev': noev}))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == '/run.html': b = PAGE.encode(); self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        elif self.path == '/worker.js': b = open(HERE + '/worker.js', 'rb').read(); self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def do_POST(self):
        b = self.rfile.read(int(self.headers.get('Content-Length') or 0)); self.send_response(200); self.send_header('Content-Length', '0'); self.end_headers()
        if self.path.startswith('/out/'): open(os.path.basename(self.path), 'wb').write(b)
        elif self.path == '/log': print(b.decode(), '| at', round(time.time() - t0), 's', flush=True)
        else: threading.Thread(target=srv.shutdown).start()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Timer(560, srv.shutdown).start()
ch = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-timer-throttling',
    f'--user-data-dir={tempfile.mkdtemp(prefix="links.")}', f'http://127.0.0.1:{srv.server_port}/run.html'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
srv.serve_forever(); ch.terminate(); ch.wait(); os._exit(0)
