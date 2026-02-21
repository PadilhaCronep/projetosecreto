const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const host = "127.0.0.1";
const port = Number(process.env.PORT) || 5173;
const baseDir = path.resolve(process.cwd());
const baseDirWithSep = `${baseDir}${path.sep}`;
const isWindows = process.platform === "win32";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

function isPathInsideBase(filePath) {
  if (isWindows) {
    const normalizedFile = filePath.toLowerCase();
    const normalizedBase = baseDir.toLowerCase();
    const normalizedBaseWithSep = baseDirWithSep.toLowerCase();
    return normalizedFile === normalizedBase || normalizedFile.startsWith(normalizedBaseWithSep);
  }

  return filePath === baseDir || filePath.startsWith(baseDirWithSep);
}

function resolvePath(requestUrl) {
  const parsedUrl = url.parse(requestUrl);
  let pathname;

  try {
    pathname = decodeURIComponent(parsedUrl.pathname || "/");
  } catch {
    return null;
  }

  if (pathname === "/") {
    pathname = "/index.html";
  }

  const filePath = path.resolve(baseDir, `.${pathname}`);

  if (!isPathInsideBase(filePath)) {
    return null;
  }

  return filePath;
}

const server = http.createServer((req, res) => {
  const filePath = resolvePath(req.url || "/");

  if (!filePath) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      if (error.code === "ENOENT") {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("File not found");
        return;
      }

      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal server error");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || "application/octet-stream";

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(port, host, () => {
  console.log(`Servidor rodando em http://${host}:${port}`);
});
