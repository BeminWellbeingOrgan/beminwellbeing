/* ============================================================
   Wellbeing Hub — tiny zero-dependency server

   Serves the static site and a global, alias-only leaderboard.
   Run with: node server.js   (or: npm start)
   ============================================================ */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const SCORES_FILE = path.join(DATA_DIR, "scores.json");

const MAX_BODY_BYTES = 8192;
const MAX_ROWS = 5000;
const POSTS_PER_MINUTE = 20;

const ACTIVITY_IDS = new Set([
  "iq", "maths", "emoji", "scramble", "memory", "reaction", "wyr",
  "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude"
]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.stat(filePath, function (error, stat) {
    if (error || !stat.isFile()) {
      sendJSON(res, 404, { error: "Not found" });
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": "no-cache"
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function serveStatic(req, res, pathname) {
  let relative;
  try {
    relative = decodeURIComponent(pathname);
  } catch (error) {
    sendJSON(res, 400, { error: "Bad request" });
    return;
  }
  if (relative.endsWith("/")) relative += "index.html";

  // Never serve dotfiles (.git, .gitignore...), stored scores or server code.
  const blocked = ["data", "server.js", "package.json"];
  const segments = relative.split("/").filter(Boolean);
  if (
    segments.some(function (segment) {
      return segment.charAt(0) === "." || blocked.indexOf(segment) !== -1;
    })
  ) {
    sendJSON(res, 403, { error: "Forbidden" });
    return;
  }

  const filePath = path.resolve(ROOT, "." + relative);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    sendJSON(res, 403, { error: "Forbidden" });
    return;
  }
  serveFile(res, filePath);
}

function readRows() {
  try {
    const rows = JSON.parse(fs.readFileSync(SCORES_FILE, "utf8"));
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    return [];
  }
}

function writeRows(rows) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = SCORES_FILE + ".tmp";
  fs.writeFileSync(temporary, JSON.stringify(rows.slice(-MAX_ROWS), null, 2) + "\n", "utf8");
  fs.renameSync(temporary, SCORES_FILE);
}

function cleanAlias(value) {
  if (typeof value !== "string") return null;
  const alias = value
    .replace(/[\u0000-\u001F\u007F<>]/g, "") // no control characters or HTML brackets
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);
  return alias || null;
}

const recentPosts = new Map();

function tooManyPosts(ip) {
  const now = Date.now();
  const times = (recentPosts.get(ip) || []).filter(function (time) {
    return now - time < 60000;
  });
  if (times.length >= POSTS_PER_MINUTE) {
    recentPosts.set(ip, times);
    return true;
  }
  times.push(now);
  recentPosts.set(ip, times);

  // Keep the map from growing forever on a busy public server.
  if (recentPosts.size > 1000) {
    recentPosts.forEach(function (stamps, key) {
      if (!stamps.length || now - stamps[stamps.length - 1] >= 60000) recentPosts.delete(key);
    });
  }
  return false;
}

function readBody(req, callback) {
  let size = 0;
  let tooLarge = false;
  const chunks = [];
  req.on("data", function (chunk) {
    if (tooLarge) return;
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      tooLarge = true;
      chunks.length = 0;
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", function () {
    if (tooLarge) {
      callback(new Error("Body too large"));
      return;
    }
    try {
      callback(null, JSON.parse(Buffer.concat(chunks).toString("utf8")));
    } catch (error) {
      callback(new Error("Invalid JSON"));
    }
  });
  req.on("error", function () {
    callback(new Error("Request failed"));
  });
}

function handleScores(req, res) {
  if (req.method === "GET") {
    sendJSON(res, 200, { rows: readRows() });
    return;
  }

  if (req.method !== "POST") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  const ip = req.socket.remoteAddress || "unknown";
  if (tooManyPosts(ip)) {
    sendJSON(res, 429, { error: "Too many scores — try again in a minute" });
    return;
  }

  readBody(req, function (error, body) {
    if (error) {
      sendJSON(res, error.message === "Body too large" ? 413 : 400, {
        error: "Invalid score"
      });
      return;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      sendJSON(res, 400, { error: "Invalid score" });
      return;
    }

    const alias = cleanAlias(body.alias);
    const activity = body.activity;
    const score = body.score;
    const validDate = typeof body.at === "string" && !isNaN(Date.parse(body.at));
    const clientId =
      typeof body.clientId === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(body.clientId)
        ? body.clientId
        : null;

    if (
      !alias ||
      !ACTIVITY_IDS.has(activity) ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1000000
    ) {
      sendJSON(res, 400, { error: "Invalid score" });
      return;
    }

    const row = {
      id: crypto.randomBytes(9).toString("hex"),
      alias: alias,
      activity: activity,
      score: score,
      at: validDate ? new Date(body.at).toISOString() : new Date().toISOString()
    };
    if (clientId) row.clientId = clientId;

    try {
      const rows = readRows();
      rows.push(row);
      writeRows(rows);
      sendJSON(res, 200, { ok: true, row: row });
    } catch (storageError) {
      sendJSON(res, 500, { error: "Could not save score" });
    }
  });
}

const server = http.createServer(function (req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  let pathname;
  try {
    pathname = new URL(req.url, "http://localhost").pathname;
  } catch (error) {
    sendJSON(res, 400, { error: "Bad request" });
    return;
  }

  if (pathname === "/api/scores") {
    handleScores(req, res);
    return;
  }
  if (pathname === "/api/health" && req.method === "GET") {
    sendJSON(res, 200, { ok: true });
    return;
  }
  if (pathname.startsWith("/api/")) {
    sendJSON(res, 404, { error: "Not found" });
    return;
  }

  serveStatic(req, res, pathname);
});

server.listen(PORT, HOST, function () {
  console.log("Wellbeing Hub is running at http://localhost:" + PORT);
  console.log("Global leaderboard API: /api/scores  ·  scores file: " + SCORES_FILE);
});
