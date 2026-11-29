/* ============================================================
   Wellbeing Hub — tiny zero-dependency server

   Serves the static site, real accounts and a global leaderboard.
   Only signed-in accounts are on the board. There are no demo
   players, bots or sample rows anywhere.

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
// Render / VPS: mount a persistent disk and set DATA_DIR=/data so accounts
// and scores survive restarts and new deployments. Defaults to ./data.
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const SCORES_FILE = path.join(DATA_DIR, "scores.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SECRET_FILE = path.join(DATA_DIR, "session-secret.json");

const COOKIE_NAME = "wellbeing_session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_BODY_BYTES = 8192;
const MAX_ROWS = 5000;
const POSTS_PER_MINUTE = 20;
const AUTH_PER_MINUTE = 10;

const ACTIVITY_IDS = new Set([
  "iq", "maths", "emoji", "scramble", "memory", "reaction", "wyr",
  "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude"
]);

// Only Reaction Rush is "lower is better"; every other activity is higher.
const BETTER_HIGH = new Set([
  "iq", "maths", "emoji", "scramble", "memory", "wyr",
  "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude"
]);

// Old demo-board names are rejected so fake players can never reappear.
const OLD_DEMO_NAMES = new Set([
  "brave otter", "sunny fox", "quiet panda", "pixel turtle", "mint dragon",
  "clever koala", "lucky finch", "kind badger", "bright heron", "calm puffin",
  "wise rabbit", "nova cat"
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

  // Never serve dotfiles (.git, .gitignore...), stored data or server code.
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

/* ---------- Storage ---------- */

function readJSON(file, fallback) {
  try {
    const value = JSON.parse(fs.readFileSync(file, "utf8"));
    return value === null || value === undefined ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(file, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = file + ".tmp";
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n", "utf8");
  fs.renameSync(temporary, file);
}

function readRows() {
  const rows = readJSON(SCORES_FILE, []);
  return Array.isArray(rows) ? rows : [];
}

function writeRows(rows) {
  writeJSON(SCORES_FILE, rows.slice(-MAX_ROWS));
}

function readUsers() {
  const users = readJSON(USERS_FILE, []);
  return Array.isArray(users) ? users : [];
}

function writeUsers(users) {
  writeJSON(USERS_FILE, users);
}

/* ---------- Accounts, passwords and sessions ---------- */

let cachedSecret = null;

function sessionSecret() {
  if (cachedSecret) return cachedSecret;
  const saved = readJSON(SECRET_FILE, null);
  if (saved && typeof saved.value === "string" && saved.value.length >= 32) {
    cachedSecret = saved.value;
    return cachedSecret;
  }
  cachedSecret = crypto.randomBytes(32).toString("hex");
  writeJSON(SECRET_FILE, { value: cachedSecret });
  return cachedSecret;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeEqualStrings(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function cleanUsername(value) {
  if (typeof value !== "string") return null;
  const username = value
    .replace(/[\u0000-\u001F\u007F<>]/g, "") // no control characters or HTML brackets
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);
  if (username.length < 2 || !/^[\p{L}\p{N} _.-]+$/u.test(username)) return null;
  if (OLD_DEMO_NAMES.has(username.toLowerCase())) return null;
  return username;
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    joinedAt: user.joinedLeaderboardAt || null
  };
}

function findUser(username) {
  const wanted = String(username || "").toLowerCase();
  return readUsers().find(function (user) {
    return typeof user.username === "string" && user.username.toLowerCase() === wanted;
  }) || null;
}

function ensureJoined(user) {
  if (user.joinedLeaderboardAt) return user;
  user.joinedLeaderboardAt = new Date().toISOString();
  const users = readUsers();
  const index = users.findIndex(function (item) { return item.id === user.id; });
  if (index !== -1) {
    users[index] = user;
    writeUsers(users);
  }
  return user;
}

function readCookies(header) {
  const cookies = {};
  String(header || "").split(";").forEach(function (part) {
    const separator = part.indexOf("=");
    if (separator === -1) return;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch (error) {
      cookies[key] = value;
    }
  });
  return cookies;
}

function createSession(user) {
  const payload = Buffer.from(JSON.stringify({
    uid: user.id,
    exp: Date.now() + SESSION_MAX_AGE
  })).toString("base64url");
  const signature = crypto
    .createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
  return payload + "." + signature;
}

// GitHub Pages can serve the HTML while the API lives on another domain.
// In that case the cookie must be SameSite=None; Secure to be sent at all.
function isCrossSite(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host.toLowerCase() !== String(req.headers.host || "").toLowerCase();
  } catch (error) {
    return false;
  }
}

function cookieFlags(crossSite) {
  return [
    "Path=/",
    "HttpOnly",
    crossSite ? "SameSite=None" : "SameSite=Lax",
    crossSite ? "Secure" : null,
    "Max-Age=" + Math.floor(SESSION_MAX_AGE / 1000)
  ].filter(Boolean).join("; ");
}

function sendSession(res, token, crossSite) {
  res.setHeader("Set-Cookie", COOKIE_NAME + "=" + token + "; " + cookieFlags(crossSite));
}

function clearSession(res, crossSite) {
  res.setHeader("Set-Cookie", COOKIE_NAME + "=; " + cookieFlags(crossSite).replace(/Max-Age=\d+/, "Max-Age=0"));
}

function currentUser(req) {
  const token = readCookies(req.headers.cookie)[COOKIE_NAME];
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const expected = crypto
    .createHmac("sha256", sessionSecret())
    .update(parts[0])
    .digest("base64url");
  if (!safeEqualStrings(expected, parts[1])) return null;

  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch (error) {
    return null;
  }
  if (
    !payload ||
    typeof payload.uid !== "string" ||
    typeof payload.exp !== "number" ||
    payload.exp < Date.now()
  ) {
    return null;
  }
  return readUsers().find(function (user) { return user.id === payload.uid; }) || null;
}

/* ---------- Rate limiting ---------- */

function rateLimited(store, ip, limit) {
  const now = Date.now();
  const times = (store.get(ip) || []).filter(function (time) {
    return now - time < 60000;
  });
  if (times.length >= limit) {
    store.set(ip, times);
    return true;
  }
  times.push(now);
  store.set(ip, times);

  // Keep the map from growing forever on a busy public server.
  if (store.size > 1000) {
    store.forEach(function (stamps, key) {
      if (!stamps.length || now - stamps[stamps.length - 1] >= 60000) store.delete(key);
    });
  }
  return false;
}

const recentPosts = new Map();
const recentAuth = new Map();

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

function isBetter(activity, score, currentBest) {
  if (typeof currentBest !== "number" || !Number.isFinite(currentBest)) return true;
  return BETTER_HIGH.has(activity) ? score > currentBest : score < currentBest;
}

// Raw scores stay as they are in the games. Points are the comparable
// unit used for the single global total (Reaction Rush rewards fast times).
function pointsFor(activity, score) {
  if (typeof score !== "number" || !Number.isFinite(score)) return 0;
  if (activity === "reaction") {
    return Math.max(0, Math.min(100, Math.round(100 - score / 10)));
  }
  return Math.max(0, Math.min(1000, Math.round(score)));
}

/* ---------- Score API ---------- */

function handleScores(req, res, user) {
  if (req.method === "GET") {
    sendJSON(res, 200, { rows: readRows() });
    return;
  }

  if (req.method !== "POST") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  if (!user) {
    sendJSON(res, 401, { error: "Sign in to publish a score" });
    return;
  }

  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(recentPosts, ip, POSTS_PER_MINUTE)) {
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

    const activity = body.activity;
    const score = body.score;
    if (
      !ACTIVITY_IDS.has(activity) ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1000000
    ) {
      sendJSON(res, 400, { error: "Invalid score" });
      return;
    }

    try {
      const rows = readRows();
      const existing = rows.find(function (row) {
        return row && row.userId === user.id && row.activity === activity;
      });
      if (existing && !isBetter(activity, score, existing.score)) {
        sendJSON(res, 200, { ok: true, row: existing, updated: false });
        return;
      }

      const validDate = typeof body.at === "string" && !isNaN(Date.parse(body.at));
      const row = {
        id: crypto.randomBytes(9).toString("hex"),
        userId: user.id,
        username: user.username,
        activity: activity,
        score: score,
        points: pointsFor(activity, score),
        at: validDate ? new Date(body.at).toISOString() : new Date().toISOString()
      };

      const updatedRows = rows.filter(function (old) {
        return !(old && old.userId === user.id && old.activity === activity);
      });
      updatedRows.push(row);
      writeRows(updatedRows);
      sendJSON(res, 200, { ok: true, row: row, updated: true });
    } catch (storageError) {
      sendJSON(res, 500, { error: "Could not save score" });
    }
  });
}

/* ---------- Account + leaderboard API ---------- */

function handleLeaderboard(req, res, user) {
  if (req.method !== "GET") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  try {
    // Only accounts that joined appear. Scores without a userId are ignored,
    // so old alias-based rows and demo data can never show up on the board.
    const users = readUsers().filter(function (item) {
      return item && typeof item.id === "string" && item.joinedLeaderboardAt;
    });
    const bests = new Map();
    readRows().forEach(function (row) {
      if (
        !row ||
        typeof row.userId !== "string" ||
        !ACTIVITY_IDS.has(row.activity) ||
        typeof row.score !== "number" ||
        !Number.isFinite(row.score) ||
        row.score < 0
      ) {
        return;
      }
      const key = row.userId + "|" + row.activity;
      const current = bests.get(key);
      if (!current || isBetter(row.activity, row.score, current.score)) bests.set(key, row);
    });

    const rows = users.map(function (item) {
      const own = [];
      bests.forEach(function (row) {
        if (row.userId === item.id) own.push(row);
      });
      const best = {};
      let total = 0;
      own.forEach(function (row) {
        best[row.activity] = row.score;
        total += pointsFor(row.activity, row.score);
      });
      return {
        userId: item.id,
        username: item.username,
        total: total,
        activities: own.length,
        best: best
      };
    }).sort(function (a, b) {
      return (
        b.total - a.total ||
        b.activities - a.activities ||
        a.username.localeCompare(b.username)
      );
    });

    sendJSON(res, 200, {
      rows: rows,
      me: user ? user.id : null,
      count: rows.length,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    sendJSON(res, 500, { error: "Could not load leaderboard" });
  }
}

function handleAuth(req, res, pathname) {
  const user = currentUser(req);

  if (pathname === "/api/me") {
    if (req.method !== "GET") {
      sendJSON(res, 405, { error: "Method not allowed" });
      return;
    }
    sendJSON(res, 200, { user: user ? publicUser(user) : null });
    return;
  }

  if (pathname === "/api/leaderboard") {
    handleLeaderboard(req, res, user);
    return;
  }

  if (req.method !== "POST") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  if (pathname === "/api/logout") {
    clearSession(res, isCrossSite(req));
    sendJSON(res, 200, { ok: true });
    return;
  }

  if (pathname !== "/api/register" && pathname !== "/api/login") return false;

  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(recentAuth, ip, AUTH_PER_MINUTE)) {
    sendJSON(res, 429, { error: "Too many attempts — try again in a minute" });
    return true;
  }

  readBody(req, function (error, body) {
    if (error) {
      sendJSON(res, 400, { error: "Invalid details" });
      return;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      sendJSON(res, 400, { error: "Invalid details" });
      return;
    }

    const username = cleanUsername(body.username);
    const password = typeof body.password === "string" ? body.password : "";
    if (!username || password.length < 4 || password.length > 100) {
      sendJSON(res, 400, {
        error: "Use a username (2–20 characters) and a password of at least 4 characters."
      });
      return;
    }

    try {
      if (pathname === "/api/register") {
        if (findUser(username)) {
          sendJSON(res, 409, { error: "That username is taken — try another one." });
          return;
        }
        const salt = crypto.randomBytes(16).toString("hex");
        const created = {
          id: crypto.randomBytes(9).toString("hex"),
          username: username,
          salt: salt,
          hash: hashPassword(password, salt),
          createdAt: new Date().toISOString(),
          joinedLeaderboardAt: new Date().toISOString()
        };
        const users = readUsers();
        users.push(created);
        writeUsers(users);
        sendSession(res, createSession(created), isCrossSite(req));
        sendJSON(res, 200, { ok: true, user: publicUser(created) });
        return;
      }

      const found = findUser(username);
      if (!found || !safeEqualStrings(found.hash, hashPassword(password, found.salt))) {
        sendJSON(res, 401, { error: "Wrong username or password." });
        return;
      }
      const joined = ensureJoined(found);
      sendSession(res, createSession(joined), isCrossSite(req));
      sendJSON(res, 200, { ok: true, user: publicUser(joined) });
    } catch (storageError) {
      sendJSON(res, 500, { error: "Could not save account" });
    }
  });
  return true;
}

/* ---------- Server ---------- */

const server = http.createServer(function (req, res) {
  // Echo the browser's origin so sign-in works if the API is hosted
  // separately. Same-origin hosting is the normal setup.
  const origin = req.headers.origin;
  res.setHeader("Access-Control-Allow-Origin", origin || "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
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
    handleScores(req, res, currentUser(req));
    return;
  }
  if (
    pathname === "/api/me" ||
    pathname === "/api/leaderboard" ||
    pathname === "/api/register" ||
    pathname === "/api/login" ||
    pathname === "/api/logout"
  ) {
    handleAuth(req, res, pathname);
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
  console.log("Accounts + global leaderboard API: /api/me · /api/leaderboard · /api/scores");
});
