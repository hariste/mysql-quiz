const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const { SqlEngine } = require('../src/engine.js');
const { LESSONS } = require('../src/lessons.js');
const SEED = fs.readFileSync(require('path').join(__dirname,'../src/seed.sql'), 'utf8');
function nodeDriver(db) {
  return {
    query(sql, max) {
      const st = db.prepare(sql);
      let cols = []; try { cols = st.columns().map(c => c.name); } catch (e) {}
      const objs = st.all();
      if (!cols.length && objs.length) cols = Object.keys(objs[0]);
      const rows = objs.map(o => cols.map(c => o[c]));
      return { columns: cols, rows: max ? rows.slice(0, max) : rows, truncated: max && rows.length > max };
    },
    changes() { return db.prepare('SELECT changes() AS c').get().c; },
    define(name, ar, fn) { db.function(name, { varargs: true, deterministic: false }, fn); }
  };
}
function fresh() { const db = new DatabaseSync(':memory:'); db.exec(SEED); return new SqlEngine(nodeDriver(db)); }
module.exports = { fresh };
if (require.main === module) {
  let bad = 0;
  for (const L of LESSONS) {
    for (const sql of [L.ex]) {
      const r = fresh().execute(sql); const e = r.find(x => x.error);
      if (e) { bad++; console.log('EX FAIL', L.id, e.error.text, '\n  ', e.sql.slice(0, 200)); }
    }
    L.tasks.forEach((t, i) => {
      const eng = fresh(); let r = eng.execute(t.sol);
      if (t.check) r = eng.execute(t.check);
      const e = r.find(x => x.error);
      const last = [...r].reverse().find(x => x.columns);
      if (e || !last) { bad++; console.log('TASK FAIL', L.id, i, e ? e.error.text : 'no rows', e && e.sql.slice(0, 300)); return; }
      console.log(`${L.id}#${i}: ${last.rows.length} rows | ${last.columns.join(',')} | ${JSON.stringify(last.rows.slice(0, 3))}`);
    });
  }
  console.log('bad', bad);
}
