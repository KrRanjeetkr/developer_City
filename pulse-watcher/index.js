#!/usr/bin/env node

/**
 * Git City Pulse Watcher
 * Lightweight standalone Node.js script that watches the current workspace
 * for file edits and streams live coding heartbeats to /api/pulse.
 *
 * Usage:
 *   PULSE_API_KEY=gc_demo_cyber_developer node pulse-watcher/index.js
 */

const fs = require("fs");
const path = require("path");

const API_URL = (process.env.GIT_CITY_URL || "http://localhost:3000").replace(
  /\/$/,
  ""
);
const PULSE_API_KEY = process.env.PULSE_API_KEY || "gc_demo_cyber_developer";
const WATCH_DIR = path.resolve(process.env.WATCH_DIR || process.cwd());
const REPO_NAME = process.env.REPO_NAME || path.basename(WATCH_DIR);
const DEBOUNCE_MS = 3000;
const KEEPALIVE_MS = 60_000;

const EXT_TO_LANGUAGE = {
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".mjs": "JavaScript",
  ".py": "Python",
  ".rs": "Rust",
  ".go": "Go",
  ".java": "Java",
  ".kt": "Kotlin",
  ".cpp": "C++",
  ".cc": "C++",
  ".c": "C",
  ".cs": "C#",
  ".swift": "Swift",
  ".rb": "Ruby",
  ".php": "PHP",
  ".sh": "Shell",
};

const IGNORED_SEGMENTS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "out",
]);

let lastLanguage = "TypeScript";
let debounceTimer = null;
let lastSentAt = 0;

function detectLanguage(filename) {
  if (!filename) return lastLanguage;
  const ext = path.extname(filename).toLowerCase();
  return EXT_TO_LANGUAGE[ext] || lastLanguage;
}

function shouldIgnore(filename) {
  if (!filename) return false;
  const parts = filename.split(/[\\/]/);
  return parts.some((part) => IGNORED_SEGMENTS.has(part));
}

async function sendPulse(language) {
  try {
    const res = await fetch(`${API_URL}/api/pulse`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PULSE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        activeRepo: REPO_NAME,
        activeLanguage: language,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(
        `[pulse-watcher] Server responded ${res.status}:`,
        data.error || res.statusText
      );
      return;
    }

    lastSentAt = Date.now();
    console.log(
      `[pulse-watcher] ${new Date().toLocaleTimeString()} -> @${data.username} live in "${data.activeRepo}" (${data.activeLanguage})`
    );
  } catch (err) {
    console.error("[pulse-watcher] Network error:", err.message);
  }
}

function schedulePulse(filename) {
  if (shouldIgnore(filename)) return;
  lastLanguage = detectLanguage(filename);

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    void sendPulse(lastLanguage);
  }, DEBOUNCE_MS);
}

console.log(`[pulse-watcher] Watching: ${WATCH_DIR}`);
console.log(`[pulse-watcher] Target API: ${API_URL}/api/pulse`);
console.log(`[pulse-watcher] Repo: ${REPO_NAME}`);

// Send an immediate initial heartbeat on startup
void sendPulse(lastLanguage);

try {
  fs.watch(WATCH_DIR, { recursive: true }, (_eventType, filename) => {
    schedulePulse(filename);
  });
} catch (err) {
  console.warn(
    "[pulse-watcher] Recursive watch unsupported, falling back to root directory:",
    err.message
  );
  fs.watch(WATCH_DIR, (_eventType, filename) => {
    schedulePulse(filename);
  });
}

// Keep beacon alive while editor stays open
setInterval(() => {
  if (Date.now() - lastSentAt >= KEEPALIVE_MS) {
    void sendPulse(lastLanguage);
  }
}, KEEPALIVE_MS);
