const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'shop.db');
const SCHEMA_PATH = path.join(__dirname, '../database/init.sql');

let db;

// Persist DB to disk after each write
function save() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Wrap sql.js to expose a synchronous-style API similar to better-sqlite3
function prepare(sql) {
  return {
    all: (...params) => {
      const stmt = db.prepare(sql);
      stmt.bind(params.flat());
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    },
    get: (...params) => {
      const stmt = db.prepare(sql);
      stmt.bind(params.flat());
      const row = stmt.step() ? stmt.getAsObject() : undefined;
      stmt.free();
      return row;
    },
    run: (...params) => {
      db.run(sql, params.flat());
      save();
      return { changes: db.getRowsModified() };
    }
  };
}

async function init() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
    console.log('Loaded existing database.');
  } else {
    db = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.run(schema);
    save();
    console.log('Database initialized with schema and seed data.');
  }
}

module.exports = { init, prepare: (...args) => prepare(...args) };
