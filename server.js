/* ============================================================
   Wellbeing Hub — tiny Node server

   Serves the static site, real accounts and a global leaderboard.
   Only signed-in accounts are on the board. There are no demo
   players, bots or sample rows anywhere.

   Storage:
   - Set DATABASE_URL to a PostgreSQL / Neon connection string to
     store accounts, sessions and scores in Postgres.
   - With no DATABASE_URL, everything stays in local JSON files
     under DATA_DIR (the original zero-dependency mode).

   Run with: node server.js   (or: npm start)
   ============================================================ */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Tiny .env loader so `npm start` can read a local DATABASE_URL without
// extra packages. Real environment variables always win. On Render/Neon/
// Docker, set DATABASE_URL in the dashboard or command instead.
function loadEnvFile(file) {
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (error) {
    return;
  }
  text.split(/\r?\n/).forEach(function (line) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || process.env[match[1]] !== undefined) return;
    let value = match[2];
    if (
      (value.charAt(0) === "\"" && value.charAt(value.length - 1) === "\"") ||
      (value.charAt(0) === "'" && value.charAt(value.length - 1) === "'")
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    process.env[match[1]] = value;
  });
}

// .env.local is loaded first so it can override .env for local/development
// setups. Real environment variables always take precedence over both.
loadEnvFile(path.join(__dirname, ".env.local"));
loadEnvFile(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;
// DATABASE_URL is the documented name, but hosting integrations (Vercel's
// Neon integration, for example) sometimes expose the same value as
// NEON_DATABASE_URL or POSTGRES_URL. Accept those instead of silently
// falling back to JSON storage.
const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.NEON_DATABASE_URL ||
  process.env.POSTGRES_URL ||
  "";
const USE_DATABASE = Boolean(DATABASE_URL);
// Render / VPS with no database: mount a persistent disk and set DATA_DIR=/data
// so accounts and scores survive restarts and new deployments. Defaults to ./data.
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
  "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude",
  "strengths", "hobbies"
]);

// Completing a survey is one activity worth a fixed number of points.
const SURVEY_ACTIVITIES = new Set(["strengths", "hobbies"]);
const SURVEY_POINTS = 10;

// Only Reaction Rush is "lower is better"; every other activity is higher.
const BETTER_HIGH = new Set([
  "iq", "maths", "emoji", "scramble", "memory", "wyr",
  "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude",
  "strengths", "hobbies"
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

const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS wellbeing_users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    username_lower TEXT NOT NULL UNIQUE,
    salt TEXT NOT NULL,
    hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    joined_leaderboard_at TIMESTAMPTZ,
    on_leaderboard BOOLEAN NOT NULL DEFAULT TRUE
  )`,
  // Existing databases from before the sign-out flag keep working: accounts
  // that were already there stay on the board until they choose to sign out.
  `ALTER TABLE wellbeing_users
     ADD COLUMN IF NOT EXISTS on_leaderboard BOOLEAN NOT NULL DEFAULT TRUE`,
  `CREATE TABLE IF NOT EXISTS wellbeing_scores (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES wellbeing_users(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    activity TEXT NOT NULL,
    score DOUBLE PRECISION NOT NULL,
    points INTEGER NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, activity)
  )`,
  `CREATE INDEX IF NOT EXISTS wellbeing_scores_user_activity_idx
    ON wellbeing_scores (user_id, activity)`,
  `CREATE TABLE IF NOT EXISTS wellbeing_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`
];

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

  // Never serve dotfiles (.env, .git, .gitignore...), stored data, dependencies
  // or server code.
  const blocked = ["data", "node_modules", "server.js", "package.json", "package-lock.json"];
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

/* ---------- Local JSON storage (used when DATABASE_URL is not set) ---------- */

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

/* ---------- PostgreSQL / Neon storage ---------- */

let pool = null;

function databaseSsl(url) {
  if (process.env.PGSSL === "disable" || /[?&]sslmode=disable/.test(url)) return false;
  let hostname = "";
  try {
    hostname = new URL(url).hostname;
  } catch (error) {
    // Fall through to the secure default.
  }
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") return false;
  if (process.env.PGSSL === "no-verify") return { rejectUnauthorized: false };
  // Neon requires TLS. Verify the provider certificate by default; hosts with
  // a CA chain that Node does not trust can set PGSSL=no-verify (still encrypted).
  return { rejectUnauthorized: true };
}

function getPool() {
  if (pool) return pool;
  let pg;
  try {
    pg = require("pg");
  } catch (error) {
    throw new Error(
      "DATABASE_URL is set but the 'pg' package is missing. Run: npm install"
    );
  }
  pool = new pg.Pool({
    connectionString: DATABASE_URL,
    ssl: databaseSsl(DATABASE_URL),
    max: Number(process.env.PG_POOL_MAX || 5),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    application_name: "wellbeing-hub"
  });
  // Idle clients can be dropped by the database or network; log instead of
  // letting an unhandled 'error' event crash the process.
  if (typeof pool.on === "function") {
    pool.on("error", function (error) {
      console.error("PostgreSQL pool error:", error.message);
    });
  }
  return pool;
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    salt: row.salt,
    hash: row.hash,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    joinedLeaderboardAt: row.joined_leaderboard_at
      ? (row.joined_leaderboard_at instanceof Date
        ? row.joined_leaderboard_at.toISOString()
        : row.joined_leaderboard_at)
      : null,
    onLeaderboard: row.on_leaderboard !== false
  };
}

function mapScore(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    username: row.username,
    activity: row.activity,
    score: Number(row.score),
    points: Number(row.points),
    at: row.at instanceof Date ? row.at.toISOString() : row.at
  };
}

async function findUser(username) {
  const wanted = String(username || "").toLowerCase();
  if (!USE_DATABASE) {
    return readUsers().find(function (user) {
      return typeof user.username === "string" && user.username.toLowerCase() === wanted;
    }) || null;
  }
  const result = await getPool().query(
    "SELECT * FROM wellbeing_users WHERE username_lower = $1",
    [wanted]
  );
  return mapUser(result.rows[0]);
}

async function getUserById(id) {
  if (!USE_DATABASE) {
    return readUsers().find(function (user) { return user.id === id; }) || null;
  }
  const result = await getPool().query(
    "SELECT * FROM wellbeing_users WHERE id = $1",
    [id]
  );
  return mapUser(result.rows[0]);
}

async function createUser(user) {
  if (!USE_DATABASE) {
    const users = readUsers();
    users.push(user);
    writeUsers(users);
    return user;
  }
  const result = await getPool().query(
    `INSERT INTO wellbeing_users
       (id, username, username_lower, salt, hash, created_at, joined_leaderboard_at, on_leaderboard)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      user.id,
      user.username,
      user.username.toLowerCase(),
      user.salt,
      user.hash,
      user.createdAt,
      user.joinedLeaderboardAt,
      user.onLeaderboard !== false
    ]
  );
  return mapUser(result.rows[0]);
}

// Signing in puts the account back on the board. Progress is never deleted, so
// a returning player keeps exactly the points they had when they left.
async function markJoined(user) {
  const joinedAt = new Date().toISOString();
  if (!USE_DATABASE) {
    user.joinedLeaderboardAt = user.joinedLeaderboardAt || joinedAt;
    user.onLeaderboard = true;
    const users = readUsers();
    const index = users.findIndex(function (item) { return item.id === user.id; });
    if (index !== -1) {
      users[index] = user;
      writeUsers(users);
    }
    return user;
  }
  const result = await getPool().query(
    `UPDATE wellbeing_users
     SET joined_leaderboard_at = COALESCE(joined_leaderboard_at, $2),
         on_leaderboard = TRUE
     WHERE id = $1
     RETURNING *`,
    [user.id, joinedAt]
  );
  return mapUser(result.rows[0]) || user;
}

// Signing out hides the account from the board without touching its scores.
async function leaveLeaderboard(user) {
  if (!user) return;
  if (!USE_DATABASE) {
    const users = readUsers();
    const index = users.findIndex(function (item) { return item.id === user.id; });
    if (index !== -1) {
      users[index].onLeaderboard = false;
      writeUsers(users);
    }
    return;
  }
  await getPool().query(
    "UPDATE wellbeing_users SET on_leaderboard = FALSE WHERE id = $1",
    [user.id]
  );
}

// Only accounts that are currently signed in appear on the board. Registration
// and sign-in mark an account as joined; signing out removes it until next time.
async function listAllUsers() {
  function isRealAccount(item) {
    return !!(
      item &&
      typeof item.id === "string" &&
      typeof item.username === "string" &&
      item.onLeaderboard !== false &&
      !OLD_DEMO_NAMES.has(item.username.toLowerCase())
    );
  }

  if (!USE_DATABASE) {
    return readUsers().filter(isRealAccount);
  }
  const result = await getPool().query(
    `SELECT * FROM wellbeing_users
     WHERE on_leaderboard = TRUE
     ORDER BY username_lower`
  );
  return result.rows.map(mapUser).filter(isRealAccount);
}

async function listScores() {
  if (!USE_DATABASE) return readRows();
  const result = await getPool().query(
    "SELECT * FROM wellbeing_scores ORDER BY at ASC"
  );
  return result.rows.map(mapScore);
}

async function getScore(userId, activity) {
  if (!USE_DATABASE) {
    return readRows().find(function (row) {
      return row && row.userId === userId && row.activity === activity;
    }) || null;
  }
  const result = await getPool().query(
    "SELECT * FROM wellbeing_scores WHERE user_id = $1 AND activity = $2",
    [userId, activity]
  );
  return mapScore(result.rows[0]);
}

async function saveScore(row, betterHigh) {
  if (!USE_DATABASE) {
    const rows = readRows();
    const existing = rows.find(function (old) {
      return old && old.userId === row.userId && old.activity === row.activity;
    });
    if (existing && !isBetter(row.activity, row.score, existing.score)) {
      return { row: existing, updated: false };
    }
    const updatedRows = rows.filter(function (old) {
      return !(old && old.userId === row.userId && old.activity === row.activity);
    });
    updatedRows.push(row);
    writeRows(updatedRows);
    return { row: row, updated: true };
  }

  // One statement keeps "only keep the best" correct even if two requests
  // arrive at the same time.
  const result = await getPool().query(
    `INSERT INTO wellbeing_scores
       (id, user_id, username, activity, score, points, at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id, activity) DO UPDATE
       SET id = EXCLUDED.id,
           username = EXCLUDED.username,
           score = EXCLUDED.score,
           points = EXCLUDED.points,
           at = EXCLUDED.at
       WHERE ($8::boolean AND EXCLUDED.score > wellbeing_scores.score)
          OR (NOT $8::boolean AND EXCLUDED.score < wellbeing_scores.score)
     RETURNING *`,
    [
      row.id,
      row.userId,
      row.username,
      row.activity,
      row.score,
      row.points,
      row.at,
      betterHigh
    ]
  );
  const returned = mapScore(result.rows[0]);
  // A successful insert/update returns the row we just sent. If the WHERE
  // clause skipped the update, PostgreSQL returns nothing.
  if (returned && returned.id === row.id) {
    return { row: returned, updated: true };
  }
  const existing = returned || await getScore(row.userId, row.activity);
  return { row: existing, updated: false };
}

/* ---------- Accounts, passwords and sessions ---------- */

let cachedSecret = null;

async function sessionSecret() {
  if (cachedSecret) return cachedSecret;

  if (process.env.SESSION_SECRET) {
    // Any configured value works; hash it to a fixed 32-byte signing key.
    cachedSecret = crypto.createHash("sha256").update(process.env.SESSION_SECRET).digest("hex");
    return cachedSecret;
  }

  if (!USE_DATABASE) {
    const saved = readJSON(SECRET_FILE, null);
    if (saved && typeof saved.value === "string" && saved.value.length >= 32) {
      cachedSecret = saved.value;
      return cachedSecret;
    }
    cachedSecret = crypto.randomBytes(32).toString("hex");
    writeJSON(SECRET_FILE, { value: cachedSecret });
    return cachedSecret;
  }

  const found = await getPool().query(
    "SELECT value FROM wellbeing_meta WHERE key = $1",
    ["session_secret"]
  );
  if (found.rows.length && String(found.rows[0].value).length >= 32) {
    cachedSecret = found.rows[0].value;
    return cachedSecret;
  }

  const generated = crypto.randomBytes(32).toString("hex");
  await getPool().query(
    `INSERT INTO wellbeing_meta (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO NOTHING`,
    ["session_secret", generated]
  );
  const again = await getPool().query(
    "SELECT value FROM wellbeing_meta WHERE key = $1",
    ["session_secret"]
  );
  cachedSecret = again.rows[0].value;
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

// Sessions live in an HttpOnly cookie by default. The browser client also
// keeps a copy of the token in local storage so a signed-in user stays signed
// in even when third-party or cross-site cookies are blocked.
function readSessionTokens(req) {
  const tokens = [];
  const header = String(req.headers.authorization || "");
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (match) tokens.push(match[1].trim());
  const cookie = readCookies(req.headers.cookie)[COOKIE_NAME];
  if (cookie && tokens.indexOf(cookie) === -1) tokens.push(cookie);
  return tokens;
}

async function createSession(user) {
  const payload = Buffer.from(JSON.stringify({
    uid: user.id,
    exp: Date.now() + SESSION_MAX_AGE
  })).toString("base64url");
  const signature = crypto
    .createHmac("sha256", await sessionSecret())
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

async function userFromSessionToken(token) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const expected = crypto
    .createHmac("sha256", await sessionSecret())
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
  return getUserById(payload.uid);
}

async function currentUser(req) {
  for (const token of readSessionTokens(req)) {
    const user = await userFromSessionToken(token);
    if (user) return user;
  }
  return null;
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

function readJSONBody(req) {
  return new Promise(function (resolve, reject) {
    readBody(req, function (error, body) {
      if (error) reject(error);
      else resolve(body);
    });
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
  if (SURVEY_ACTIVITIES.has(activity)) return SURVEY_POINTS;
  if (activity === "reaction") {
    return Math.max(0, Math.min(100, Math.round(100 - score / 10)));
  }
  return Math.max(0, Math.min(1000, Math.round(score)));
}

/* ---------- Score API ---------- */

async function handleScores(req, res, user) {
  if (req.method === "GET") {
    sendJSON(res, 200, { rows: await listScores() });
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

  let body;
  try {
    body = await readJSONBody(req);
  } catch (error) {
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

  try {
    const result = await saveScore(row, BETTER_HIGH.has(activity));
    sendJSON(res, 200, { ok: true, row: result.row, updated: result.updated });
  } catch (storageError) {
    console.error("Could not save score:", storageError.message);
    sendJSON(res, 500, { error: "Could not save score" });
  }
}

/* ---------- Account + leaderboard API ---------- */

async function handleLeaderboard(req, res, user) {
  if (req.method !== "GET") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  try {
    // Every real account appears, including new players with zero points.
    // Scores without a userId are ignored, so old alias-based rows and demo
    // data can never show up on the board.
    const users = await listAllUsers();
    const bests = new Map();
    (await listScores()).forEach(function (row) {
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
    console.error("Could not load leaderboard:", error.message);
    sendJSON(res, 500, { error: "Could not load leaderboard" });
  }
}

async function handleAuth(req, res, pathname) {
  const user = await currentUser(req);

  if (pathname === "/api/me") {
    if (req.method !== "GET") {
      sendJSON(res, 405, { error: "Method not allowed" });
      return;
    }
    // Refresh the session on every visit so active users stay signed in
    // without having to enter their details again.
    let token = null;
    if (user) {
      token = await createSession(user);
      sendSession(res, token, isCrossSite(req));
    }
    sendJSON(res, 200, { user: user ? publicUser(user) : null, token: token });
    return;
  }

  if (pathname === "/api/leaderboard") {
    await handleLeaderboard(req, res, user);
    return;
  }

  if (req.method !== "POST") {
    sendJSON(res, 405, { error: "Method not allowed" });
    return;
  }

  if (pathname === "/api/logout") {
    // Remove the player from the global board but keep every score, so
    // signing back in restores them exactly where they left off.
    try {
      await leaveLeaderboard(user);
    } catch (storageError) {
      console.error("Could not update leaderboard visibility:", storageError.message);
    }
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

  let body;
  try {
    body = await readJSONBody(req);
  } catch (error) {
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
      const existing = await findUser(username);
      if (existing) {
        // If they already have an account and the password matches, sign them in
        // instead of blocking them. This fixes the common case where someone
        // signs out and then tries to "join" again with their own account.
        if (safeEqualStrings(existing.hash, hashPassword(password, existing.salt))) {
          const joined = await markJoined(existing);
          const token = await createSession(joined);
          sendSession(res, token, isCrossSite(req));
          sendJSON(res, 200, { ok: true, user: publicUser(joined), token: token, returned: true });
          return;
        }
        sendJSON(res, 409, { error: "That username is already taken. If this is your account, press Sign in instead." });
        return;
      }
      const salt = crypto.randomBytes(16).toString("hex");
      const created = {
        id: crypto.randomBytes(9).toString("hex"),
        username: username,
        salt: salt,
        hash: hashPassword(password, salt),
        createdAt: new Date().toISOString(),
        joinedLeaderboardAt: new Date().toISOString(),
        onLeaderboard: true
      };
      try {
        await createUser(created);
      } catch (error) {
        // Unique violation from a simultaneous sign-up with the same name.
        if (error && error.code === "23505") {
          const raced = await findUser(username);
          if (raced && safeEqualStrings(raced.hash, hashPassword(password, raced.salt))) {
            const joined = await markJoined(raced);
            const token = await createSession(joined);
            sendSession(res, token, isCrossSite(req));
            sendJSON(res, 200, { ok: true, user: publicUser(joined), token: token, returned: true });
            return;
          }
          sendJSON(res, 409, { error: "That username is already taken. If this is your account, press Sign in instead." });
          return;
        }
        throw error;
      }
      const token = await createSession(created);
      sendSession(res, token, isCrossSite(req));
      sendJSON(res, 200, { ok: true, user: publicUser(created), token: token });
      return;
    }

    const found = await findUser(username);
    if (!found || !safeEqualStrings(found.hash, hashPassword(password, found.salt))) {
      sendJSON(res, 401, { error: "Wrong username or password." });
      return;
    }
    const joined = await markJoined(found);
    const token = await createSession(joined);
    sendSession(res, token, isCrossSite(req));
    sendJSON(res, 200, { ok: true, user: publicUser(joined), token: token });
  } catch (storageError) {
    console.error("Could not save account:", storageError.message);
    sendJSON(res, 500, { error: "Could not save account" });
  }
}

/* ---------- Server ---------- */

async function initStorage() {
  if (!USE_DATABASE) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log("Storage: local JSON files in " + DATA_DIR);
    console.log("         Neon/PostgreSQL NOT connected: set DATABASE_URL (or NEON_DATABASE_URL / POSTGRES_URL) to use it.");
    return;
  }
  const host = (function () {
    try {
      return new URL(DATABASE_URL).host;
    } catch (error) {
      return "DATABASE_URL";
    }
  })();
  console.log("Storage: PostgreSQL via " + host);
  for (const statement of SCHEMA_SQL) {
    await getPool().query(statement);
  }
  console.log("Storage: tables ready (wellbeing_users, wellbeing_scores, wellbeing_meta)");
}

const server = http.createServer(async function (req, res) {
  // Echo the browser's origin so sign-in works if the API is hosted
  // separately. Same-origin hosting is the normal setup.
  const origin = req.headers.origin;
  res.setHeader("Access-Control-Allow-Origin", origin || "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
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

  try {
    if (pathname === "/api/scores") {
      await handleScores(req, res, await currentUser(req));
      return;
    }
    if (
      pathname === "/api/me" ||
      pathname === "/api/leaderboard" ||
      pathname === "/api/register" ||
      pathname === "/api/login" ||
      pathname === "/api/logout"
    ) {
      await handleAuth(req, res, pathname);
      return;
    }
    if (pathname === "/api/health" && req.method === "GET") {
      let database = "not-configured";
      if (USE_DATABASE) {
        try {
          const result = await getPool().query(
            `SELECT table_name FROM information_schema.tables
             WHERE table_schema = current_schema()
               AND table_name IN ('wellbeing_users', 'wellbeing_scores', 'wellbeing_meta')`
          );
          database = result.rows.length === 3 ? "ok" : "missing-tables";
        } catch (error) {
          database = "unavailable";
        }
      }
      const healthy = !USE_DATABASE || database === "ok";
      sendJSON(res, healthy ? 200 : 503, {
        ok: healthy,
        storage: USE_DATABASE ? "postgres" : "json",
        database: database
      });
      return;
    }
    if (pathname.startsWith("/api/")) {
      sendJSON(res, 404, { error: "Not found" });
      return;
    }

    serveStatic(req, res, pathname);
  } catch (error) {
    console.error("Request failed:", error.stack || error.message);
    if (!res.headersSent) sendJSON(res, 500, { error: "Something went wrong" });
    else res.end();
  }
});

function start() {
  return initStorage().then(function () {
    server.listen(PORT, HOST, function () {
      console.log("Wellbeing Hub is running at http://localhost:" + PORT);
      console.log("Accounts + global leaderboard API: /api/me · /api/leaderboard · /api/scores");
    });
  });
}

function shutdown(signal) {
  console.log("\n" + signal + " received — shutting down.");
  server.close(function () {
    if (!pool) {
      process.exit(0);
      return;
    }
    pool.end().then(function () { process.exit(0); }, function () { process.exit(0); });
  });
}

process.on("SIGTERM", function () { shutdown("SIGTERM"); });
process.on("SIGINT", function () { shutdown("SIGINT"); });

start().catch(function (error) {
  console.error("Could not start Wellbeing Hub:", error.message);
  console.error("Check DATABASE_URL and that the database is reachable.");
  process.exit(1);
});
