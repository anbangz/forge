#!/usr/bin/env python3
"""forge visual companion: serves the newest mockup in <dir>/screens and records clicks.

Usage: python3 serve.py --dir <session-dir> [--port 0] [--open] [--idle-minutes 120]

Prints one JSON line {"url", "screens", "events"} and writes it to <dir>/server-info.
Screens are .html files; a fragment (no <html>/<!doctype>) is wrapped in frame.html.
Clicks on [data-choice] elements append JSON lines to <dir>/events.jsonl.
Stdlib only, binds 127.0.0.1, and every request needs the session key.
"""
import argparse, http.server, json, pathlib, secrets, threading, time, urllib.parse, webbrowser

HERE = pathlib.Path(__file__).resolve().parent
HELPER = """<script>
(() => {
  const key = new URLSearchParams(location.search).get('key') || '';
  const q = (p) => p + (p.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(key);
  window.toggleSelect = (el) => {
    const group = el.closest('[data-multiselect]');
    if (!group) el.parentElement.querySelectorAll('[data-choice]').forEach(o => o.classList.remove('selected'));
    el.classList.toggle('selected');
    fetch(q('/event'), {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({type: 'click', choice: el.dataset.choice,
        selected: el.classList.contains('selected'), text: el.innerText.trim().slice(0, 120),
        screen: document.body.dataset.screen})});
  };
  let seen = document.body.dataset.screen;
  setInterval(() => fetch(q('/version')).then(r => r.text())
    .then(v => { if (v && v !== seen) location.reload(); }).catch(() => {}), 1500);
})();
</script>"""


def newest(screens):
    files = sorted(screens.glob("*.html"), key=lambda p: p.stat().st_mtime)
    return files[-1] if files else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--open", action="store_true")
    ap.add_argument("--idle-minutes", type=int, default=120)
    a = ap.parse_args()

    root = pathlib.Path(a.dir).resolve()
    screens, events = root / "screens", root / "events.jsonl"
    screens.mkdir(parents=True, exist_ok=True)
    key = secrets.token_urlsafe(16)
    frame = (HERE / "frame.html").read_text()
    last = [time.time()]

    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def authed(self):
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            ok = qs.get("key", [""])[0] == key or f"forge_key={key}" in self.headers.get("Cookie", "")
            if not ok:
                self.send_error(403)
            last[0] = time.time()
            return ok

        def send(self, body, ctype="text/html; charset=utf-8"):
            data = body if isinstance(body, bytes) else body.encode()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Set-Cookie", f"forge_key={key}; HttpOnly; SameSite=Strict; Path=/")
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            if not self.authed():
                return
            path = urllib.parse.urlparse(self.path).path
            cur = newest(screens)
            if path == "/version":
                return self.send(cur.name if cur else "", "text/plain")
            if path.startswith("/files/"):
                f = (screens / path[len("/files/"):]).resolve()
                if f.parent != screens or not f.is_file():
                    return self.send_error(404)
                ctype = {".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
                         ".css": "text/css"}.get(f.suffix, "application/octet-stream")
                return self.send(f.read_bytes(), ctype)
            if cur is None:
                html = frame.replace("{{CONTENT}}", '<p class="subtitle">Waiting for the first screen…</p>')
            else:
                html = cur.read_text()
                if not html.lstrip()[:15].lower().startswith(("<!doctype", "<html")):
                    html = frame.replace("{{CONTENT}}", html)
            html = html.replace("<body", f'<body data-screen="{cur.name if cur else ""}"', 1)
            html = html.replace("</body>", HELPER + "</body>") if "</body>" in html else html + HELPER
            self.send(html)

        def do_POST(self):
            if not self.authed():
                return
            n = min(int(self.headers.get("Content-Length", 0)), 10_000)
            try:
                ev = json.loads(self.rfile.read(n))
            except ValueError:
                return self.send_error(400)
            ev["ts"] = int(time.time())
            with events.open("a") as fh:
                fh.write(json.dumps(ev) + "\n")
            self.send("ok", "text/plain")

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), H)
    info = {"url": f"http://127.0.0.1:{srv.server_port}/?key={key}",
            "screens": str(screens), "events": str(events)}
    (root / "server-info").write_text(json.dumps(info))
    print(json.dumps(info), flush=True)
    if a.open:
        webbrowser.open(info["url"])

    def reaper():
        while time.time() - last[0] < a.idle_minutes * 60:
            time.sleep(30)
        srv.shutdown()
    threading.Thread(target=reaper, daemon=True).start()
    try:
        srv.serve_forever()
    finally:
        (root / "server-info").unlink(missing_ok=True)


if __name__ == "__main__":
    main()
