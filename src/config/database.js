const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "../../database/certitrust.db");

const db = new Database(dbPath);

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Certificates table
db.exec(`
    CREATE TABLE IF NOT EXISTS certificates (
        certificate_id TEXT PRIMARY KEY,
        recipient_name TEXT NOT NULL,
        achievement TEXT NOT NULL,
        issue_date TEXT NOT NULL,
        signature TEXT NOT NULL,
        status TEXT DEFAULT 'ACTIVE'
    );

    CREATE TABLE IF NOT EXISTS certificate_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        certificate_id TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (certificate_id)
            REFERENCES certificates(certificate_id)
    );
`);

console.log("CertiTrust database connected!");

module.exports = db;
