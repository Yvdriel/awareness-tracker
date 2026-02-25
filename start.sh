#!/bin/sh
# Create the Entry table if it doesn't exist using better-sqlite3 directly
node -e "
const Database = require('better-sqlite3');
const db = new Database('/data/tracker.db');
db.exec(\`
  CREATE TABLE IF NOT EXISTS Entry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    occurredAt DATETIME NOT NULL,
    durationMinutes INTEGER NOT NULL,
    isCompulsive BOOLEAN NOT NULL DEFAULT 0,
    createdAt DATETIME NOT NULL DEFAULT (datetime('now'))
  )
\`);
db.close();
console.log('Database ready');
"

# Start the Next.js server, bind to all interfaces
export HOSTNAME="0.0.0.0"
export PORT="${PORT:-3000}"
exec node server.js
