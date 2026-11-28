// Tiny static server for the mock chat page. Serves only this folder (and ext -> ../extension/src).
// Run: node mock/server.js   then open http://127.0.0.1:4173/chat.html
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "..", "extension", "src");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const rel = url === "/" ? "/chat.html" : url;
    // /ext/* maps to the extension's source folder; everything else stays inside mock/.
    const base = rel.startsWith("/ext/") ? SRC : ROOT;
    const file = path.join(base, rel.startsWith("/ext/") ? rel.slice(5) : rel);
    if (!file.startsWith(base + path.sep)) {
      res.writeHead(403).end("forbidden");
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    });
  })
  .listen(Number(process.env.PORT) || 4173, "127.0.0.1", function () { console.log("mock chat on http://127.0.0.1:" + this.address().port + "/chat.html"); });
