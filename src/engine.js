/* ===== Mesin SQL: SQLite (sql.js) + lapisan kompatibilitas MySQL ===== */
const DB_NAME = 'toko_db';

/* ---------- Fungsi gaya MySQL ---------- */
function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
function parseD(s) {
  if (s == null) return null;
  if (typeof s === 'number') { const t = String(s); if (/^\d{8}$/.test(t)) s = t.slice(0, 4) + '-' + t.slice(4, 6) + '-' + t.slice(6); else return null; }
  const m = String(s).match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
}
function hasTime(s) { return /\d{1,2}:\d{2}/.test(String(s)); }
function fmtDate(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
function fmtDT(d) { return fmtDate(d) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()); }
function nowLocal() { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours(), n.getMinutes(), n.getSeconds())); }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function addInterval(d, n, unit) {
  d = new Date(d.getTime()); n = Number(n); unit = String(unit).toUpperCase();
  if (unit === 'DAY') d.setUTCDate(d.getUTCDate() + n);
  else if (unit === 'WEEK') d.setUTCDate(d.getUTCDate() + 7 * n);
  else if (unit === 'MONTH' || unit === 'QUARTER' || unit === 'YEAR') {
    const months = unit === 'MONTH' ? n : unit === 'QUARTER' ? 3 * n : 12 * n;
    const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + months);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
  } else if (unit === 'HOUR') d.setUTCHours(d.getUTCHours() + n);
  else if (unit === 'MINUTE') d.setUTCMinutes(d.getUTCMinutes() + n);
  else if (unit === 'SECOND') d.setUTCSeconds(d.getUTCSeconds() + n);
  return d;
}
function dateMath(s, iv, sign) {
  const d = parseD(s); if (!d || iv == null) return null;
  let n = iv, unit = 'DAY';
  const m = String(iv).match(/^§(-?[\d.]+)§(\w+)$/);
  if (m) { n = +m[1]; unit = m[2]; }
  const r = addInterval(d, sign * n, unit);
  return (hasTime(s) || /HOUR|MINUTE|SECOND/.test(unit)) ? fmtDT(r) : fmtDate(r);
}
function dateFormat(s, f) {
  const d = parseD(s); if (!d || f == null) return null;
  const map = {
    Y: () => d.getUTCFullYear(), y: () => pad(d.getUTCFullYear() % 100), m: () => pad(d.getUTCMonth() + 1), c: () => d.getUTCMonth() + 1,
    d: () => pad(d.getUTCDate()), e: () => d.getUTCDate(), H: () => pad(d.getUTCHours()), h: () => pad((d.getUTCHours() % 12) || 12),
    i: () => pad(d.getUTCMinutes()), s: () => pad(d.getUTCSeconds()), S: () => pad(d.getUTCSeconds()), p: () => d.getUTCHours() < 12 ? 'AM' : 'PM',
    M: () => MONTHS[d.getUTCMonth()], b: () => MONTHS[d.getUTCMonth()].slice(0, 3), W: () => DAYS[d.getUTCDay()], a: () => DAYS[d.getUTCDay()].slice(0, 3),
    j: () => pad(Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1, 3), '%': () => '%'
  };
  return String(f).replace(/%(.)/g, (a, k) => map[k] ? map[k]() : k);
}
const isNull = v => v === null || v === undefined;
const N = v => isNull(v) ? null : Number(v);
const S = v => isNull(v) ? null : String(v);

const MYSQL_FUNCS = {
  CONCAT: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (...a) => a.some(isNull) ? null : a.map(String).join('')],
  CONCAT_WS: [[2, 3, 4, 5, 6, 7, 8, 9, 10], (sep, ...a) => isNull(sep) ? null : a.filter(x => !isNull(x)).map(String).join(sep)],
  LCASE: [[1], s => isNull(s) ? null : String(s).toLowerCase()],
  UCASE: [[1], s => isNull(s) ? null : String(s).toUpperCase()],
  LEFT: [[2], (s, n) => isNull(s) || isNull(n) ? null : String(s).slice(0, Math.max(0, n))],
  RIGHT: [[2], (s, n) => isNull(s) || isNull(n) ? null : (n <= 0 ? '' : String(s).slice(-n))],
  MID: [[2, 3], (s, p, l) => isNull(s) ? null : String(s).substr(p - 1, l === undefined ? undefined : l)],
  CHAR_LENGTH: [[1], s => isNull(s) ? null : [...String(s)].length],
  CHARACTER_LENGTH: [[1], s => isNull(s) ? null : [...String(s)].length],
  LOCATE: [[2, 3], (sub, s, p) => isNull(sub) || isNull(s) ? null : String(s).indexOf(String(sub), (p || 1) - 1) + 1],
  LPAD: [[3], (s, n, p) => isNull(s) ? null : (String(s).length >= n ? String(s).slice(0, n) : String(s).padStart(n, p))],
  RPAD: [[3], (s, n, p) => isNull(s) ? null : (String(s).length >= n ? String(s).slice(0, n) : String(s).padEnd(n, p))],
  REPEAT: [[2], (s, n) => isNull(s) ? null : String(s).repeat(Math.max(0, n))],
  REVERSE: [[1], s => isNull(s) ? null : [...String(s)].reverse().join('')],
  SPACE: [[1], n => ' '.repeat(Math.max(0, n))],
  SUBSTRING_INDEX: [[3], (s, d, c) => { if (isNull(s)) return null; const p = String(s).split(String(d)); return c >= 0 ? p.slice(0, c).join(d) : p.slice(c).join(d); }],
  FORMAT: [[2], (n, d) => isNull(n) ? null : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })],
  CEIL: [[1], x => isNull(x) ? null : Math.ceil(x)],
  CEILING: [[1], x => isNull(x) ? null : Math.ceil(x)],
  FLOOR: [[1], x => isNull(x) ? null : Math.floor(x)],
  POW: [[2], (a, b) => isNull(a) || isNull(b) ? null : Math.pow(a, b)],
  POWER: [[2], (a, b) => isNull(a) || isNull(b) ? null : Math.pow(a, b)],
  SQRT: [[1], x => isNull(x) || x < 0 ? null : Math.sqrt(x)],
  MOD: [[2], (a, b) => isNull(a) || isNull(b) || +b === 0 ? null : a % b],
  TRUNCATE: [[2], (x, d) => isNull(x) ? null : Math.trunc(x * Math.pow(10, d)) / Math.pow(10, d)],
  PI: [[0], () => Math.PI],
  RAND: [[0, 1], () => Math.random()],
  GREATEST: [[2, 3, 4, 5, 6], (...a) => a.some(isNull) ? null : a.reduce((x, y) => (y > x ? y : x))],
  LEAST: [[2, 3, 4, 5, 6], (...a) => a.some(isNull) ? null : a.reduce((x, y) => (y < x ? y : x))],
  ISNULL: [[1], x => isNull(x) ? 1 : 0],
  DATABASE: [[0], () => DB_NAME],
  SCHEMA: [[0], () => DB_NAME],
  VERSION: [[0], () => '8.0-sandbox'],
  USER: [[0], () => 'mahasiswa@localhost'],
  CURRENT_USER: [[0], () => 'mahasiswa@localhost'],
  NOW: [[0], () => fmtDT(nowLocal())],
  SYSDATE: [[0], () => fmtDT(nowLocal())],
  CURDATE: [[0], () => fmtDate(nowLocal())],
  CURTIME: [[0], () => fmtDT(nowLocal()).slice(11)],
  YEAR: [[1], s => { const d = parseD(s); return d ? d.getUTCFullYear() : null; }],
  MONTH: [[1], s => { const d = parseD(s); return d ? d.getUTCMonth() + 1 : null; }],
  DAY: [[1], s => { const d = parseD(s); return d ? d.getUTCDate() : null; }],
  DAYOFMONTH: [[1], s => { const d = parseD(s); return d ? d.getUTCDate() : null; }],
  HOUR: [[1], s => { const d = parseD(s); return d ? d.getUTCHours() : null; }],
  MINUTE: [[1], s => { const d = parseD(s); return d ? d.getUTCMinutes() : null; }],
  SECOND: [[1], s => { const d = parseD(s); return d ? d.getUTCSeconds() : null; }],
  QUARTER: [[1], s => { const d = parseD(s); return d ? Math.floor(d.getUTCMonth() / 3) + 1 : null; }],
  DAYOFWEEK: [[1], s => { const d = parseD(s); return d ? d.getUTCDay() + 1 : null; }],
  WEEKDAY: [[1], s => { const d = parseD(s); return d ? (d.getUTCDay() + 6) % 7 : null; }],
  DAYOFYEAR: [[1], s => { const d = parseD(s); return d ? Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1 : null; }],
  DAYNAME: [[1], s => { const d = parseD(s); return d ? DAYS[d.getUTCDay()] : null; }],
  MONTHNAME: [[1], s => { const d = parseD(s); return d ? MONTHS[d.getUTCMonth()] : null; }],
  LAST_DAY: [[1], s => { const d = parseD(s); return d ? fmtDate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))) : null; }],
  DATEDIFF: [[2], (a, b) => { const x = parseD(a), y = parseD(b); if (!x || !y) return null; return Math.round((Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()) - Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate())) / 864e5); }],
  TIMESTAMPDIFF: [[3], (u, a, b) => {
    const x = parseD(a), y = parseD(b); if (!x || !y) return null; u = String(u).toUpperCase();
    const ms = y - x;
    if (u === 'SECOND') return Math.trunc(ms / 1e3); if (u === 'MINUTE') return Math.trunc(ms / 6e4); if (u === 'HOUR') return Math.trunc(ms / 36e5);
    if (u === 'DAY') return Math.trunc(ms / 864e5); if (u === 'WEEK') return Math.trunc(ms / 6048e5);
    let mo = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + (y.getUTCMonth() - x.getUTCMonth());
    if (mo > 0 && addInterval(x, mo, 'MONTH') > y) mo--; else if (mo < 0 && addInterval(x, mo, 'MONTH') < y) mo++;
    if (u === 'MONTH') return mo; if (u === 'QUARTER') return Math.trunc(mo / 3); if (u === 'YEAR') return Math.trunc(mo / 12); return null;
  }],
  EXTRACT_: [[2], (u, s) => { const d = parseD(s); if (!d) return null; u = String(u).toUpperCase(); return { YEAR: d.getUTCFullYear(), MONTH: d.getUTCMonth() + 1, DAY: d.getUTCDate(), HOUR: d.getUTCHours(), MINUTE: d.getUTCMinutes(), SECOND: d.getUTCSeconds(), QUARTER: Math.floor(d.getUTCMonth() / 3) + 1 }[u] ?? null; }],
  INTERVAL_: [[2], (n, u) => isNull(n) ? null : '§' + n + '§' + String(u).toUpperCase()],
  DATE_ADD: [[2], (s, iv) => dateMath(s, iv, 1)],
  ADDDATE: [[2], (s, iv) => dateMath(s, iv, 1)],
  DATE_SUB: [[2], (s, iv) => dateMath(s, iv, -1)],
  SUBDATE: [[2], (s, iv) => dateMath(s, iv, -1)],
  DATE_FORMAT: [[2], dateFormat],
  STR_TO_DATE: [[2], (s) => { const d = parseD(s); return d ? fmtDate(d) : null; }],
  REGEXP: [[2], (re, s) => { if (isNull(re) || isNull(s)) return null; try { return new RegExp(String(re), 'i').test(String(s)) ? 1 : 0; } catch (e) { return 0; } }]
};

const FN_NAMES = Object.keys(MYSQL_FUNCS).filter(n => n !== 'REGEXP');
const FN_RE = new RegExp('\\b(' + FN_NAMES.join('|') + ')\\s*\\(\\s*(\\))?', 'gi');
function dispatch(name, ...args) {
  const key = String(name).toUpperCase(); const f = MYSQL_FUNCS[key];
  if (!f) throw new Error('no such function: ' + name);
  if (!f[0].includes(args.length)) throw new Error('wrong number of arguments to function ' + key + '()');
  return f[1](...args);
}
function registerAll(driver) {
  driver.define('__my', -1, dispatch);
  driver.define('regexp', 2, MYSQL_FUNCS.REGEXP[1]);
}

/* ---------- Pemisah pernyataan (paham DELIMITER, string, komentar, BEGIN...END) ---------- */
function splitStatements(text) {
  const out = []; let buf = ''; let delim = ';'; let i = 0; const n = text.length; let depth = 0; let word = '';
  const isTrig = () => /^\s*CREATE\s+(?:DEFINER\s*=\s*\S+\s+)?TRIGGER\b/i.test(buf);
  const endWord = () => {
    if (!word) return; const w = word.toUpperCase(); word = '';
    if (!isTrig()) return;
    if (w === 'BEGIN' || w === 'CASE') depth++; else if (w === 'END' && depth > 0) depth--;
  };
  const push = () => { endWord(); const t = buf.trim(); if (t) out.push(t); buf = ''; depth = 0; };
  while (i < n) {
    if (!buf.trim()) {
      const m = text.slice(i).match(/^\s*DELIMITER[ \t]+(\S+)[^\n]*(\n|$)/i);
      if (m) { delim = m[1]; i += m[0].length; buf = ''; continue; }
    }
    const c = text[i], c2 = text.substr(i, 2);
    if (c === "'" || c === '"' || c === '`') {
      endWord(); let j = i + 1;
      while (j < n) {
        if (text[j] === '\\' && c !== '`') { j += 2; continue; }
        if (text[j] === c) { if (text[j + 1] === c) { j += 2; continue; } break; }
        j++;
      }
      buf += text.slice(i, j + 1); i = j + 1; continue;
    }
    if (c2 === '--' && (/\s/.test(text[i + 2] || '\n') || i + 2 >= n) || c === '#') {
      endWord(); const j = text.indexOf('\n', i); buf += ' '; i = j < 0 ? n : j; continue;
    }
    if (c2 === '/*') { endWord(); const j = text.indexOf('*/', i + 2); buf += ' '; i = j < 0 ? n : j + 2; continue; }
    if (text.startsWith(delim, i)) { endWord(); if (delim !== ';' || depth === 0) { push(); i += delim.length; continue; } }
    if (/[A-Za-z_]/.test(c)) word += c; else endWord();
    buf += c; i++;
  }
  push();
  return out;
}

/* ---------- Pelindung string: tokenisasi literal ---------- */
function protect(stmt) {
  const lits = []; let code = ''; let i = 0; const n = stmt.length;
  while (i < n) {
    const c = stmt[i];
    if (c === "'" || c === '"') {
      let j = i + 1, val = '';
      while (j < n) {
        const ch = stmt[j];
        if (ch === '\\' && j + 1 < n) {
          const e = stmt[j + 1]; val += ({ n: '\n', t: '\t', r: '\r', 0: '\0', '%': '\\%', _: '\\_' })[e] ?? e; j += 2; continue;
        }
        if (ch === c) { if (stmt[j + 1] === c) { val += c; j += 2; continue; } break; }
        val += ch; j++;
      }
      lits.push("'" + val.replace(/'/g, "''") + "'"); code += '\u0001' + (lits.length - 1) + '\u0001'; i = j + 1; continue;
    }
    if (c === '`') {
      const j = stmt.indexOf('`', i + 1); const end = j < 0 ? n : j;
      lits.push('"' + stmt.slice(i + 1, end).replace(/"/g, '""') + '"'); code += '\u0002' + (lits.length - 1) + '\u0002'; i = end + 1; continue;
    }
    code += c; i++;
  }
  return { code, lits };
}
function restore(code, lits) { return code.replace(/[\u0001\u0002](\d+)[\u0001\u0002]/g, (m, k) => lits[+k]); }
function identName(tok, lits) {
  const m = tok.match(/^\u0002(\d+)\u0002$/); if (m) return lits[+m[1]].slice(1, -1).replace(/""/g, '"');
  return tok.replace(/^.*\./, '');
}
const ID = '(?:\\u0002\\d+\\u0002|[A-Za-z_][\\w$]*)';

/* ---------- Nama kolom & DDL ditampilkan kembali dalam gaya MySQL ---------- */
function prettyCol(c) {
  return String(c).replace(/__my\('(\w+)'\)/g, '$1()').replace(/__my\('(\w+)',\s*/g, '$1(').replace(/\*1\.0\//g, '/').replace(/INTERVAL_\(([^,]+),\s*'(\w+)'\)/g, 'INTERVAL $1 $2').replace(/\bIIF\(/g, 'IF(')
    .replace(/EXTRACT_\('(\w+)',\s*/g, 'EXTRACT($1 FROM ').replace(/TIMESTAMPDIFF\('(\w+)',/g, 'TIMESTAMPDIFF($1,').replace(/last_insert_rowid\(\)/g, 'LAST_INSERT_ID()');
}
function prettyDDL(sql) {
  return String(sql || '').replace(/__my\('(\w+)'\)/g, '$1()').replace(/__my\('(\w+)',\s*/g, '$1(').replace(/\s+COLLATE\s+NOCASE/gi, '').replace(/INTEGER PRIMARY KEY AUTOINCREMENT/gi, 'INT NOT NULL AUTO_INCREMENT PRIMARY KEY').replace(/\*1\.0\//g, '/')
    .replace(/INTERVAL_\(([^,]+),\s*'(\w+)'\)/g, 'INTERVAL $1 $2').replace(/\bIIF\(/g, 'IF(').replace(/^(CREATE TABLE[\s\S]*\))\s*$/, '$1 ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
}

/* ---------- Pesan error bergaya MySQL + petunjuk Bahasa Indonesia ---------- */
function mysqlError(msg) {
  msg = String(msg && msg.message || msg).replace(/^Error:\s*/, '');
  let m;
  const R = (code, state, text, hint) => ({ code, text: `ERROR ${code} (${state}): ${text}`, hint, raw: msg });
  if ((m = msg.match(/no such table: (?:main\.)?(\S+)/))) return R(1146, '42S02', `Table '${DB_NAME}.${m[1]}' doesn't exist`, `Tabel "${m[1]}" tidak ada. Cek ejaannya, atau jalankan SHOW TABLES; untuk melihat daftar tabel.`);
  if ((m = msg.match(/no such column: (\S+)/))) return R(1054, '42S22', `Unknown column '${m[1]}' in 'field list'`, `Kolom "${m[1]}" tidak ditemukan. Jalankan DESCRIBE nama_tabel; untuk melihat kolom yang ada. Ingat: teks harus diapit tanda kutip, misalnya 'Jakarta'.`);
  if ((m = msg.match(/ambiguous column name: (\S+)/))) return R(1052, '23000', `Column '${m[1]}' in field list is ambiguous`, `Kolom "${m[1]}" ada di lebih dari satu tabel. Tulis lengkap dengan nama/alias tabel, misalnya p.${m[1].replace(/^.*\./, '')}.`);
  if ((m = msg.match(/near "([^"]*)": syntax error/))) return R(1064, '42000', `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${m[1]}'`, `Ada salah ketik di dekat "${m[1]}". Periksa koma, tanda kurung, tanda kutip, dan urutan klausa (SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT).`);
  if (/incomplete input/.test(msg)) return R(1064, '42000', `You have an error in your SQL syntax; query is incomplete`, 'Perintah belum lengkap. Mungkin ada tanda kurung atau tanda kutip yang belum ditutup.');
  if ((m = msg.match(/UNIQUE constraint failed: (\S+)/))) return R(1062, '23000', `Duplicate entry for key '${m[1]}'`, `Nilai untuk ${m[1]} sudah dipakai baris lain, padahal kolom ini harus unik (PRIMARY KEY/UNIQUE).`);
  if ((m = msg.match(/NOT NULL constraint failed: (\S+)/))) return R(1048, '23000', `Column '${m[1].replace(/^.*\./, '')}' cannot be null`, `Kolom ${m[1]} wajib diisi (NOT NULL).`);
  if (/FOREIGN KEY constraint failed/.test(msg)) return R(1452, '23000', 'Cannot add, update or delete a row: a foreign key constraint fails', 'Aksi ini melanggar relasi antartabel (FOREIGN KEY): id yang dirujuk tidak ada, atau baris ini masih dirujuk tabel lain.');
  if ((m = msg.match(/CHECK constraint failed: (.*)/))) return R(3819, 'HY000', `Check constraint '${m[1]}' is violated.`, 'Nilai yang dimasukkan tidak memenuhi aturan CHECK pada tabel.');
  if ((m = msg.match(/(?:table|view) "?([^"\s]+)"? already exists/))) return R(1050, '42S01', `Table '${m[1]}' already exists`, `Tabel/view "${m[1]}" sudah ada. Pakai CREATE TABLE IF NOT EXISTS, atau DROP dulu.`);
  if ((m = msg.match(/index (\S+) already exists/))) return R(1061, '42000', `Duplicate key name '${m[1]}'`, `Index "${m[1]}" sudah ada.`);
  if ((m = msg.match(/no such function: (\S+)/))) return R(1305, '42000', `FUNCTION ${DB_NAME}.${m[1]} does not exist`, `Fungsi ${m[1]}() tidak dikenal. Cek ejaannya, atau lihat daftar fungsi di materi "Fungsi bawaan".`);
  if ((m = msg.match(/wrong number of arguments to function (\S+)/))) return R(1582, '42000', `Incorrect parameter count in the call to native function '${m[1].replace(/\(\)$/, '')}'`, 'Jumlah argumen fungsi tidak sesuai.');
  if ((m = msg.match(/misuse of aggregate(?: function)?:? ?(\S*)/))) return R(1111, 'HY000', 'Invalid use of group function', 'Fungsi agregat (COUNT, SUM, AVG, ...) tidak boleh dipakai di WHERE. Gunakan HAVING setelah GROUP BY.');
  if (/no such savepoint/.test(msg)) return R(1305, '42000', 'SAVEPOINT does not exist', 'Savepoint dengan nama itu belum dibuat.');
  if (/has no column named (\S+)/.test(msg)) { m = msg.match(/table (\S+) has no column named (\S+)/); return R(1054, '42S22', `Unknown column '${m ? m[2] : ''}' in 'field list'`, 'Kolom yang disebut di INSERT tidak ada di tabel.'); }
  if ((m = msg.match(/Cannot add a (UNIQUE|PRIMARY KEY) column/))) return { code: 1235, text: `ERROR 1235 (42000): Adding a ${m[1]} column with ALTER TABLE is not supported in the sandbox`, hint: `Sandbox belum bisa menambah kolom ${m[1]} lewat ALTER TABLE. Tambahkan kolom biasa dulu, lalu buat index unik: CREATE UNIQUE INDEX nama_index ON tabel (kolom);` };
  if (/Cannot add a column with non-constant default/.test(msg)) return { code: 1235, text: 'ERROR 1235 (42000): Adding a column with a non-constant DEFAULT is not supported in the sandbox', hint: 'Di sandbox, kolom baru lewat ALTER TABLE hanya boleh punya DEFAULT berupa nilai tetap (bukan CURRENT_TIMESTAMP).' };
  if ((m = msg.match(/(\d+) values for (\d+) columns/))) return R(1136, '21S01', "Column count doesn't match value count at row 1", `Jumlah nilai (${m[1]}) tidak sama dengan jumlah kolom (${m[2]}).`);
  if (/SELECTs to the left and right of UNION do not have the same number/.test(msg)) return R(1222, '21000', 'The used SELECT statements have a different number of columns', 'Kedua SELECT dalam UNION harus punya jumlah kolom yang sama.');
  if (/sub-select returns \d+ columns/.test(msg) || /row value misused/.test(msg)) return R(1241, '21000', 'Operand should contain 1 column(s)', 'Subquery di sini harus mengembalikan tepat satu kolom.');
  if (/circular reference|recursive reference/.test(msg)) return R(3577, 'HY000', 'In recursive query block of Recursive Common Table Expression, the recursive table must be referenced only once', 'Periksa bagian rekursif CTE.');
  return R(1105, 'HY000', msg, null);
}
class SandboxError extends Error { constructor(m, code) { super(m); this.sandbox = { code: code || 1235, text: `ERROR ${code || 1235} (42000): This version of MySQL doesn't yet support this statement in the sandbox`, hint: m }; } }

/* ---------- Mesin ---------- */
class SqlEngine {
  constructor(driver) {
    this.d = driver; this.vars = {}; this.inTx = false; this.maxRows = 2000;
    registerAll(driver);
    driver.query('PRAGMA foreign_keys = ON');
  }
  q(sql) { return this.d.query(sql, this.maxRows); }
  reinit() { registerAll(this.d); this.d.query('PRAGMA foreign_keys = ON'); }
  tables(includeViews) {
    return this.q(`SELECT name, type FROM sqlite_master WHERE type IN ('table'${includeViews ? ",'view'" : ''}) AND name NOT LIKE 'sqlite_%' ORDER BY name`).rows;
  }
  describe(t) {
    const exists = this.q(`SELECT sql, type FROM sqlite_master WHERE name = '${t.replace(/'/g, "''")}' AND type IN ('table','view')`).rows[0];
    if (!exists) throw new Error('no such table: ' + t);
    const info = this.q(`PRAGMA table_info("${t.replace(/"/g, '""')}")`).rows;
    const fks = this.q(`PRAGMA foreign_key_list("${t.replace(/"/g, '""')}")`).rows.map(r => r[3]);
    const uniq = new Set(), mul = new Set();
    for (const ix of this.q(`PRAGMA index_list("${t.replace(/"/g, '""')}")`).rows) {
      const cols = this.q(`PRAGMA index_info("${String(ix[1]).replace(/"/g, '""')}")`).rows.map(r => r[2]);
      if (ix[2] && cols.length === 1 && ix[3] !== 'pk') uniq.add(cols[0]); else if (cols[0]) mul.add(cols[0]);
    }
    const auto = /AUTOINCREMENT/i.test(exists[0] || '');
    const rows = info.map(r => {
      const [, name, type, notnull, dflt, pk] = r;
      let ty = String(type || '').replace(/\s*COLLATE\s+\w+/i, '').toLowerCase();
      if (ty === 'integer') ty = 'int';
      const key = pk ? 'PRI' : uniq.has(name) ? 'UNI' : (fks.includes(name) || mul.has(name)) ? 'MUL' : '';
      const extra = pk && auto && /int/.test(ty) ? 'auto_increment' : (dflt && /CURRENT_TIMESTAMP/i.test(dflt) ? 'DEFAULT_GENERATED' : '');
      let d = dflt; if (typeof d === 'string') d = d.replace(/^'(.*)'$/, '$1');
      return [name, ty, (notnull || pk) ? 'NO' : 'YES', key, d === undefined ? null : d, extra];
    });
    return { columns: ['Field', 'Type', 'Null', 'Key', 'Default', 'Extra'], rows };
  }
  literal(v) { return v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"; }

  /* Ubah satu pernyataan MySQL → daftar aksi */
  translate(stmt) {
    let { code, lits } = protect(stmt);
    code = code.replace(/\s+/g, ' ').trim();
    const L = (s) => restore(s, lits);
    const nameOf = (tok) => identName(tok, lits);
    let m;
    // variabel sistem & pengguna
    code = code.replace(/@@(?:session\.|global\.)?(\w+)/gi, (a, v) => { const k = v.toLowerCase(); return k === 'version' ? "'8.0-sandbox'" : k === 'autocommit' ? (this.inTx ? '0' : '1') : 'NULL'; });
    if ((m = code.match(/^SET\s+(@[\s\S]*)$/i))) return [{ kind: 'setvar', assigns: m[1], lits }];
    code = code.replace(/@(\w+)/g, (a, v) => this.literal(this.vars[v.toLowerCase()]));

    // perintah khusus
    if (/^USE\s+/i.test(code)) { const db = nameOf(code.split(/\s+/)[1]); return [{ kind: 'info', msg: db.toLowerCase() === DB_NAME ? 'Database changed' : `Sandbox ini hanya punya satu database (${DB_NAME}); tetap memakai ${DB_NAME}.` }]; }
    if (/^CREATE\s+(DATABASE|SCHEMA)\b/i.test(code)) return [{ kind: 'info', msg: `Query OK, 1 row affected — (sandbox) semua tabel disimpan di ${DB_NAME}, jadi perintah ini disimulasikan saja.` }];
    if (/^DROP\s+(DATABASE|SCHEMA)\b/i.test(code)) return [{ kind: 'info', msg: 'Disimulasikan saja — di sandbox database tidak bisa dihapus. Pakai tombol "Reset database" untuk kembali ke data awal.' }];
    if (/^SHOW\s+(DATABASES|SCHEMAS)/i.test(code)) return [{ kind: 'rows', columns: ['Database'], rows: [['information_schema'], [DB_NAME]] }];
    if ((m = code.match(/^SHOW\s+(FULL\s+)?TABLES\b(?:\s+(?:FROM|IN)\s+\S+)?(?:\s+LIKE\s+(\u0001\d+\u0001))?$/i))) {
      let rows = this.tables(true);
      if (m[2]) { const pat = L(m[2]).slice(1, -1).replace(/''/g, "'"); const re = new RegExp('^' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i'); rows = rows.filter(r => re.test(r[0])); }
      return [{ kind: 'rows', columns: m[1] ? ['Tables_in_' + DB_NAME, 'Table_type'] : ['Tables_in_' + DB_NAME], rows: rows.map(r => m[1] ? [r[0], r[1] === 'view' ? 'VIEW' : 'BASE TABLE'] : [r[0]]) }];
    }
    if ((m = code.match(new RegExp('^(?:DESCRIBE|DESC|EXPLAIN)\\s+(' + ID + '(?:\\.' + ID + ')?)$', 'i'))) || (m = code.match(new RegExp('^SHOW\\s+(?:FULL\\s+)?(?:COLUMNS|FIELDS)\\s+(?:FROM|IN)\\s+(' + ID + ')(?:\\s+(?:FROM|IN)\\s+\\S+)?$', 'i'))))
      return [{ kind: 'rows', ...this.describe(nameOf(m[1].replace(/^[^.]*\.(?=.)/, ''))) }];
    if ((m = code.match(new RegExp('^SHOW\\s+CREATE\\s+(TABLE|VIEW)\\s+(' + ID + ')$', 'i')))) {
      const t = nameOf(m[2]); const r = this.q(`SELECT sql FROM sqlite_master WHERE name='${t.replace(/'/g, "''")}'`).rows[0];
      if (!r) throw new Error('no such table: ' + t);
      return [{ kind: 'rows', columns: [m[1].toUpperCase() === 'VIEW' ? 'View' : 'Table', 'Create ' + (m[1].toUpperCase() === 'VIEW' ? 'View' : 'Table')], rows: [[t, prettyDDL(r[0])]] }];
    }
    if ((m = code.match(new RegExp('^SHOW\\s+(?:INDEX|INDEXES|KEYS)\\s+(?:FROM|IN)\\s+(' + ID + ')$', 'i')))) {
      const t = nameOf(m[1]); this.describe(t); const rows = [];
      const pk = this.q(`PRAGMA table_info("${t}")`).rows.filter(r => r[5]).map(r => r[1]);
      pk.forEach((c, i) => rows.push([t, 0, 'PRIMARY', i + 1, c]));
      for (const ix of this.q(`PRAGMA index_list("${t}")`).rows) {
        if (ix[3] === 'pk') continue;
        const name = String(ix[1]).startsWith('sqlite_autoindex') ? (this.q(`PRAGMA index_info("${ix[1]}")`).rows[0] || [])[2] : ix[1];
        this.q(`PRAGMA index_info("${ix[1]}")`).rows.forEach(c => rows.push([t, ix[2] ? 0 : 1, name, c[0] + 1, c[2]]));
      }
      return [{ kind: 'rows', columns: ['Table', 'Non_unique', 'Key_name', 'Seq_in_index', 'Column_name'], rows }];
    }
    if (/^SHOW\s+TRIGGERS/i.test(code)) {
      const r = this.q(`SELECT name, tbl_name, sql FROM sqlite_master WHERE type='trigger' ORDER BY name`).rows;
      return [{ kind: 'rows', columns: ['Trigger', 'Table', 'Statement'], rows: r.map(x => [x[0], x[1], prettyDDL(x[2])]) }];
    }
    if (/^SHOW\s+(FULL\s+)?PROCESSLIST|^SHOW\s+(GLOBAL\s+|SESSION\s+)?(VARIABLES|STATUS)|^SHOW\s+WARNINGS|^SHOW\s+ENGINES|^SHOW\s+GRANTS/i.test(code))
      return [{ kind: 'info', msg: 'Perintah administrasi server ini tidak tersedia di sandbox (tidak ada server MySQL sungguhan).' }];
    if (/^(GRANT|REVOKE|CREATE\s+USER|DROP\s+USER|ALTER\s+USER|FLUSH)\b/i.test(code))
      throw new SandboxError('Manajemen user & hak akses (GRANT/REVOKE/CREATE USER) butuh server MySQL sungguhan. Sintaksnya ada di materi "Keamanan & hak akses" untuk dipelajari.');
    if (/^CREATE\s+(DEFINER\s*=\s*\S+\s+)?(PROCEDURE|FUNCTION)\b|^CALL\s|^DROP\s+(PROCEDURE|FUNCTION)\b/i.test(code))
      throw new SandboxError('Stored procedure & function belum bisa dijalankan di sandbox ini (mesinnya berbasis SQLite). Sintaksnya dijelaskan di materi "Stored procedure" untuk dicoba di MySQL sungguhan.');
    if (/^(LOCK|UNLOCK)\s+TABLES?/i.test(code)) return [{ kind: 'info', msg: 'Query OK — (sandbox) hanya ada satu pengguna, jadi penguncian tabel tidak diperlukan.' }];
    if ((m = code.match(/^SET\s+(?:SESSION\s+|GLOBAL\s+)?FOREIGN_KEY_CHECKS\s*=\s*(\d)/i))) return [{ kind: 'exec', sql: 'PRAGMA foreign_keys = ' + (m[1] === '0' ? 'OFF' : 'ON'), label: 'Query OK, 0 rows affected' }];
    if ((m = code.match(/^SET\s+(?:SESSION\s+)?AUTOCOMMIT\s*=\s*(\d|ON|OFF)/i))) return /^(0|OFF)$/i.test(m[1]) ? [{ kind: 'begin' }] : [{ kind: 'commit' }];
    if (/^SET\s+(NAMES|CHARACTER|SESSION|GLOBAL|SQL_MODE|TIME_ZONE|TRANSACTION)\b/i.test(code)) return [{ kind: 'info', msg: 'Query OK, 0 rows affected (pengaturan sesi diabaikan di sandbox)' }];
    if (/^(START\s+TRANSACTION|BEGIN(\s+WORK)?)(\s+READ\s+(ONLY|WRITE))?$/i.test(code)) return [{ kind: 'begin' }];
    if (/^COMMIT(\s+WORK)?$/i.test(code)) return [{ kind: 'commit' }];
    if (/^ROLLBACK(\s+WORK)?$/i.test(code)) return [{ kind: 'rollback' }];
    if ((m = code.match(new RegExp('^TRUNCATE\\s+(?:TABLE\\s+)?(' + ID + ')$', 'i')))) {
      const t = L(m[1]); return [{ kind: 'exec', sql: `DELETE FROM ${t}`, label: 'Query OK, 0 rows affected' }, { kind: 'exec', sql: `DELETE FROM sqlite_sequence WHERE name = '${nameOf(m[1]).replace(/'/g, "''")}'`, silent: true, optional: true }];
    }
    if ((m = code.match(new RegExp('^ALTER\\s+TABLE\\s+(' + ID + ')\\s+(MODIFY|CHANGE)\\b', 'i'))))
      throw new SandboxError(`ALTER TABLE ... ${m[2].toUpperCase()} belum didukung di sandbox. Alternatif: ALTER TABLE ... RENAME COLUMN lama TO baru; atau ADD COLUMN / DROP COLUMN.`);
    if ((m = code.match(new RegExp('^ALTER\\s+TABLE\\s+(' + ID + ')\\s+ADD\\s+(UNIQUE\\s+)?(?:INDEX|KEY)\\s+(' + ID + ')\\s*(\\([^)]*\\))$', 'i'))))
      return [{ kind: 'exec', sql: `CREATE ${m[2] ? 'UNIQUE ' : ''}INDEX ${L(m[3])} ON ${L(m[1])} ${L(m[4])}`, label: 'Query OK, 0 rows affected' }];
    if ((m = code.match(new RegExp('^DROP\\s+INDEX\\s+(' + ID + ')\\s+ON\\s+' + ID + '$', 'i')))) code = 'DROP INDEX ' + m[1];
    if ((m = code.match(new RegExp('^ALTER\\s+TABLE\\s+(' + ID + ')\\s+DROP\\s+(?:INDEX|KEY)\\s+(' + ID + ')$', 'i')))) code = 'DROP INDEX ' + m[2];
    if ((m = code.match(new RegExp('^ALTER\\s+TABLE\\s+(' + ID + ')\\s+ADD\\s+(?:CONSTRAINT|FOREIGN\\s+KEY|PRIMARY\\s+KEY)', 'i'))))
      throw new SandboxError('Menambah constraint lewat ALTER TABLE belum didukung di sandbox. Tulis constraint langsung saat CREATE TABLE.');
    if ((m = code.match(new RegExp('^ALTER\\s+TABLE\\s+(' + ID + ')\\s+RENAME\\s+(?:TO|AS)\\s+', 'i')))) { /* didukung */ }
    if ((m = code.match(new RegExp('^RENAME\\s+TABLE\\s+(' + ID + ')\\s+TO\\s+(' + ID + ')$', 'i')))) code = `ALTER TABLE ${m[1]} RENAME TO ${m[2]}`;

    let pre = [], post = [];
    if ((m = code.match(new RegExp('^(?:CREATE\\s+OR\\s+REPLACE|ALTER)\\s+(?:ALGORITHM\\s*=\\s*\\w+\\s+)?(?:DEFINER\\s*=\\s*\\S+\\s+)?(?:SQL\\s+SECURITY\\s+\\w+\\s+)?VIEW\\s+(' + ID + ')', 'i')))) {
      pre.push({ kind: 'exec', sql: 'DROP VIEW IF EXISTS ' + L(m[1]), silent: true });
      code = code.replace(/^(?:CREATE\s+OR\s+REPLACE|ALTER)\s+(?:ALGORITHM\s*=\s*\w+\s+)?(?:DEFINER\s*=\s*\S+\s+)?(?:SQL\s+SECURITY\s+\w+\s+)?VIEW/i, 'CREATE VIEW');
    }
    code = code.replace(/^CREATE\s+(?:ALGORITHM\s*=\s*\w+\s+)?(?:DEFINER\s*=\s*\S+\s+)?(?:SQL\s+SECURITY\s+\w+\s+)?VIEW/i, 'CREATE VIEW');
    code = code.replace(/^CREATE\s+DEFINER\s*=\s*\S+\s+TRIGGER/i, 'CREATE TRIGGER');
    if (/^CREATE\s+TRIGGER/i.test(code) && /\bSET\s+NEW\./i.test(code))
      throw new SandboxError('Mengubah NEW.kolom dengan SET di dalam trigger belum didukung di sandbox. Gunakan trigger AFTER yang menjalankan UPDATE/INSERT ke tabel lain (lihat contoh di materi Trigger).');
    // CREATE TABLE: tipe & opsi MySQL
    const isCreate = (m = code.match(new RegExp('^CREATE\\s+(?:TEMPORARY\\s+)?TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(' + ID + ')', 'i')));
    const isAddCol = /^ALTER\s+TABLE\s+\S+\s+ADD\s+(?!INDEX|KEY|UNIQUE|CONSTRAINT|PRIMARY|FOREIGN)/i.test(code);
    if (isCreate || isAddCol) {
      const table = isCreate ? m[1] : null;
      code = code.replace(/\)\s*((?:DEFAULT\s+)?(?:ENGINE|CHARSET|CHARACTER\s+SET|COLLATE|AUTO_INCREMENT|COMMENT|ROW_FORMAT)\s*=?\s*[^\s,;]+\s*,?\s*)+$/i, ')');
      code = code.replace(/\s+(?:CHARACTER\s+SET|CHARSET)\s+\w+/gi, '').replace(/\s+COLLATE\s+(?!NOCASE\b)\w+/gi, '').replace(/\s+COMMENT\s+\u0001\d+\u0001/gi, '')
        .replace(/\s+(UNSIGNED|ZEROFILL)\b/gi, '').replace(/\s+ON\s+UPDATE\s+CURRENT_TIMESTAMP(\s*\(\s*\))?/gi, '')
        .replace(/\bENUM\s*\([^)]*\)/gi, 'VARCHAR(50)').replace(/\bSET\s*\((\s*\u0001\d+\u0001\s*,?)+\)/gi, 'VARCHAR(255)')
        .replace(/\bDEFAULT\s+(CURRENT_TIMESTAMP|NOW)\s*\(\s*\)/gi, 'DEFAULT CURRENT_TIMESTAMP')
        .replace(/\bSERIAL\b/gi, 'BIGINT AUTO_INCREMENT');
      code = code.replace(/\b(TINYINT|SMALLINT|MEDIUMINT|INT|INTEGER|BIGINT)(\s*\(\s*\d+\s*\))?((?:\s+(?:NOT\s+NULL|NULL|SIGNED))*)\s+AUTO_INCREMENT((?:\s+(?:PRIMARY\s+KEY|NOT\s+NULL|UNIQUE(?:\s+KEY)?))*)/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
      code = code.replace(/(INTEGER PRIMARY KEY AUTOINCREMENT)((?:\s+(?:NOT\s+NULL|NULL))+)/gi, '$1');
      if (/AUTOINCREMENT/i.test(code)) code = code.replace(/,\s*(?:CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY\s*\(\s*[^,()]+\s*\)/i, '');
      code = code.replace(/\b(VARCHAR|CHAR|NVARCHAR|NCHAR|TINYTEXT|TEXT|MEDIUMTEXT|LONGTEXT)\b(\s*\(\s*\d+\s*\))?(?!\s*COLLATE)/gi, '$1$2 COLLATE NOCASE');
      code = code.replace(/\bBOOL(EAN)?\b/gi, 'TINYINT(1)');
      if (isCreate) {
        code = code.replace(new RegExp(',\\s*(UNIQUE\\s+|FULLTEXT\\s+)?(?:KEY|INDEX)\\s+(' + ID + ')?\\s*(\\([^)]*\\))', 'gi'), (a, u, nm, cols) => {
          if (u && /FULLTEXT/i.test(u)) return '';
          const tname = nameOf(table); const idx = nm ? L(nm) : `"idx_${tname}_${post.length + 1}"`;
          post.push({ kind: 'exec', sql: `CREATE ${u ? 'UNIQUE ' : ''}INDEX ${idx} ON ${L(table)} ${L(cols)}`, silent: true });
          return '';
        });
        code = code.replace(new RegExp(',\\s*UNIQUE\\s+KEY\\s+(?:' + ID + '\\s*)?\\(', 'gi'), ', UNIQUE (');
      }
    }
    // operator & fungsi
    code = code.replace(/\bINSERT\s+IGNORE\b/gi, 'INSERT OR IGNORE').replace(/\bREPLACE\s+INTO\b/gi, 'REPLACE INTO')
      .replace(/<=>/g, ' IS ').replace(/\bRLIKE\b/gi, 'REGEXP').replace(/\bNOT\s+REGEXP\b/gi, 'NOT REGEXP')
      .replace(/\bIF\s*\(/gi, 'IIF(')
      .replace(/\bGROUP_CONCAT\s*\(\s*DISTINCT\s+([^()]*?)\s+SEPARATOR\s+(\u0001\d+\u0001)\s*\)/gi, 'REPLACE(GROUP_CONCAT(DISTINCT $1), \',\', $2)')
      .replace(/\bGROUP_CONCAT\s*\(([^()]*?)\s+ORDER\s+BY\s+([^()]*?)\s+SEPARATOR\s+(\u0001\d+\u0001)\s*\)/gi, 'GROUP_CONCAT($1, $3 ORDER BY $2)')
      .replace(/\s+SEPARATOR\b/gi, ',')
      .replace(/\bLAST_INSERT_ID\s*\(\s*\)/gi, 'last_insert_rowid()')
      .replace(/\bCURRENT_DATE\s*\(\s*\)/gi, 'CURDATE()').replace(/\bCURRENT_TIME\s*\(\s*\)/gi, 'CURTIME()').replace(/\b(?:CURRENT_TIMESTAMP|LOCALTIME|LOCALTIMESTAMP)\s*\(\s*\)/gi, 'NOW()')
      .replace(/\bUTC_DATE\s*\(\s*\)/gi, 'CURDATE()')
      .replace(/\bCAST\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\s+AS\s+(SIGNED|UNSIGNED)(\s+INTEGER|\s+INT)?\s*\)/gi, 'CAST($1 AS INTEGER)')
      .replace(/\bAS\s+(?:CHAR|NCHAR)(\s*\(\s*\d+\s*\))?\s*\)/gi, 'AS TEXT)')
      .replace(/\bTIMESTAMPDIFF\s*\(\s*(\w+)\s*,/gi, "TIMESTAMPDIFF('$1',")
      .replace(/\bEXTRACT\s*\(\s*(\w+)\s+FROM\s+/gi, "EXTRACT_('$1', ")
      .replace(/\bINTERVAL\s+(-?\d+(?:\.\d+)?|\u0001\d+\u0001|\([^()]*\)|[A-Za-z_][\w.]*)\s+(DAY|WEEK|MONTH|QUARTER|YEAR|HOUR|MINUTE|SECOND)S?\b/gi, "INTERVAL_($1, '$2')");
    if ((m = code.match(/\bON\s+DUPLICATE\s+KEY\s+UPDATE\b/i))) {
      const head = code.slice(0, m.index), tail = code.slice(m.index + m[0].length);
      code = head + 'ON CONFLICT DO UPDATE SET' + tail.replace(/\bVALUES\s*\(\s*(\w+)\s*\)/gi, 'excluded.$1');
    }
    code = code.replace(FN_RE, (a, nm, empty) => empty ? `__my('${nm.toUpperCase()}')` : `__my('${nm.toUpperCase()}', `);
    // pembagian ala MySQL (5/2 = 2.5) dan DIV (bulat)
    if (!/^CREATE\s+(TABLE|INDEX)/i.test(code)) code = code.replace(/\//g, '*1.0/').replace(/\bDIV\b/gi, '/');
    if ((m = code.match(/^EXPLAIN\s+(?:ANALYZE\s+|FORMAT\s*=\s*\w+\s+)?((?:SELECT|WITH|UPDATE|DELETE|INSERT)\b[\s\S]*)$/i)))
      return [{ kind: 'plan', sql: L('EXPLAIN QUERY PLAN ' + m[1]) }];

    const sql = L(code);
    const verb = (code.match(/^\s*(\w+)/) || [, ''])[1].toUpperCase();
    return [...pre, { kind: 'stmt', sql, verb }, ...post];
  }

  /* Jalankan teks berisi satu/lebih pernyataan. Berhenti di error pertama. */
  execute(text) {
    const results = [];
    const stmts = splitStatements(text);
    for (const original of stmts) {
      const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const res = { sql: original };
      try {
        const actions = this.translate(original);
        for (const a of actions) this.runAction(a, res);
      } catch (e) {
        res.error = e.sandbox || mysqlError(e);
        res.ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
        results.push(res); break;
      }
      res.ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
      results.push(res);
    }
    return results;
  }
  runAction(a, res) {
    if (a.kind === 'info') { res.info = a.msg; return; }
    if (a.kind === 'rows') { res.columns = a.columns; res.rows = a.rows; return; }
    if (a.kind === 'begin') { if (this.inTx) { this.q('COMMIT'); } this.q('BEGIN'); this.inTx = true; res.info = 'Query OK, 0 rows affected — transaksi dimulai'; return; }
    if (a.kind === 'commit') { if (this.inTx) this.q('COMMIT'); this.inTx = false; res.info = 'Query OK, 0 rows affected — perubahan disimpan permanen (COMMIT)'; return; }
    if (a.kind === 'rollback') { if (this.inTx) this.q('ROLLBACK'); const was = this.inTx; this.inTx = false; res.info = was ? 'Query OK, 0 rows affected — semua perubahan sejak START TRANSACTION dibatalkan' : 'Query OK, 0 rows affected (tidak ada transaksi aktif, tidak ada yang dibatalkan)'; return; }
    if (a.kind === 'setvar') {
      const parts = []; let depth = 0, cur = '';
      for (const ch of a.assigns) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch; }
      parts.push(cur);
      for (const p of parts) {
        const m = p.match(/^\s*@(\w+)\s*:?=\s*([\s\S]+)$/); if (!m) throw new Error('near "' + p.trim().slice(0, 20) + '": syntax error');
        const expr = restore(m[2].replace(/@(\w+)/g, (x, v) => this.literal(this.vars[v.toLowerCase()])), a.lits);
        const r = this.q(this.translate('SELECT ' + expr).pop().sql);
        this.vars[m[1].toLowerCase()] = r.rows[0] ? r.rows[0][0] : null;
      }
      res.info = 'Query OK, 0 rows affected'; return;
    }
    if (a.kind === 'plan') { const r = this.q(a.sql); res.columns = ['id', 'parent', 'detail']; res.rows = r.rows.map(x => [x[0], x[1], x[3]]); return; }
    if (a.kind === 'exec') {
      try { this.q(a.sql); } catch (e) { if (a.optional) return; throw e; }
      if (!a.silent) res.info = a.label || 'Query OK'; return;
    }
    // stmt biasa
    const r = this.q(a.sql);
    if (/^(BEGIN|COMMIT|END|ROLLBACK)$/.test(a.verb)) { this.inTx = a.verb === 'BEGIN'; }
    if (r.columns.length) { res.columns = r.columns.map(prettyCol); res.rows = r.rows; res.truncated = r.truncated; return; }
    if (/^(INSERT|UPDATE|DELETE|REPLACE)$/.test(a.verb)) { const c = this.d.changes(); res.info = `Query OK, ${c} row${c === 1 ? '' : 's'} affected`; res.affected = c; return; }
    res.info = 'Query OK, 0 rows affected';
  }
}

/* Driver untuk sql.js (browser) */
function sqljsDriver(db) {
  return {
    raw: db,
    query(sql, max) {
      const st = db.prepare(sql);
      try {
        const columns = st.getColumnNames(); const rows = []; let truncated = false;
        while (st.step()) { if (max && rows.length >= max) { truncated = true; break; } rows.push(st.get()); }
        return { columns, rows, truncated };
      } finally { st.free(); }
    },
    changes() { return db.getRowsModified(); },
    define(name, nArg, fn) {
      const f = function (...a) { return fn(...a); }; Object.defineProperty(f, 'length', { value: nArg }); db.create_function(name, f);
    }
  };
}
if (typeof module !== 'undefined') module.exports = { MYSQL_FUNCS, dispatch, prettyDDL, SqlEngine, splitStatements, sqljsDriver, mysqlError, protect };
