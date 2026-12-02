/* ============================================================
   Check the PostgreSQL / Neon connection used by server.js.

   Reads DATABASE_URL (or NEON_DATABASE_URL / POSTGRES_URL) from
   the environment, .env.local or .env, connects with the same SSL
   rules as the server, and verifies the three tables the site uses.

   Run with: npm run db:check
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const REQUIRED_TABLES = ["wellbeing_users", "wellbeing_scores", "wellbeing_meta"];

// Same tiny loader as server.js: real environment variables win over files.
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

loadEnvFile(path.join(ROOT, ".env.local"));
loadEnvFile(path.join(ROOT, ".env"));

const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.NEON_DATABASE_URL ||
  process.env.POSTGRES_URL ||
  "";

// Mirrors databaseSsl() in server.js so this check fails for the same reasons.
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
  return { rejectUnauthorized: true };
}

function displayHost(url) {
  try {
    const parsed = new URL(url);
    return parsed.host || "DATABASE_URL";
  } catch (error) {
    return "DATABASE_URL";
  }
}

async function main() {
  if (!DATABASE_URL) {
    console.error("Neon/PostgreSQL is NOT connected.");
    console.error("");
    console.error("No DATABASE_URL, NEON_DATABASE_URL or POSTGRES_URL was found.");
    console.error("Add your Neon pooled connection string to .env or .env.local, then run:");
    console.error("  npm run db:check");
    process.exitCode = 1;
    return;
  }

  let pg;
  try {
    pg = require("pg");
  } catch (error) {
    console.error("The 'pg' package is missing. Run: npm install");
    process.exitCode = 1;
    return;
  }

  let pool = null;
  try {
    pool = new pg.Pool({
      connectionString: DATABASE_URL,
      ssl: databaseSsl(DATABASE_URL),
      max: 1,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      application_name: "wellbeing-hub-check"
    });
    pool.on("error", function (error) {
      // Handled below; keep the process from crashing on an idle-client error.
      console.error("PostgreSQL pool error:", error.message);
    });

    const info = await pool.query(
      "SELECT current_database() AS database, current_user AS username, version() AS version"
    );
    const row = info.rows[0];
    console.log("Connected to " + displayHost(DATABASE_URL) + " (database: " + row.database + ")");
    console.log("User: " + row.username);
    console.log("");

    const found = await pool.query(
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = current_schema()
         AND table_name = ANY($1::text[])
       ORDER BY table_name`,
      [REQUIRED_TABLES]
    );
    const names = new Set(found.rows.map(function (item) { return item.table_name; }));

    let allPresent = true;
    REQUIRED_TABLES.forEach(function (table) {
      if (names.has(table)) {
        console.log("  ✓ " + table);
      } else {
        console.log("  ✗ " + table + " (missing)");
        allPresent = false;
      }
    });

    if (!allPresent) {
      console.error("");
      console.error("Neon is reachable, but the tables are missing.");
      console.error("Start the site once with `npm start`; server.js creates them automatically.");
      process.exitCode = 1;
      return;
    }

    console.log("");
    console.log("Neon/PostgreSQL connection: OK");
  } catch (error) {
    console.error("Connection failed: " + (error.message || error));
    if (/certificate|self-signed|unable to verify/i.test(String(error.message || ""))) {
      console.error("If this is a certificate-chain error, run with PGSSL=no-verify (TLS stays on).");
    } else if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT/i.test(String(error.code || error.message || ""))) {
      console.error("Check the host in your Neon connection string and your network connection.");
    }
    process.exitCode = 1;
  } finally {
    if (pool) {
      try {
        await pool.end();
      } catch (error) {
        // Nothing useful to do at this point.
      }
    }
  }
}

main();
