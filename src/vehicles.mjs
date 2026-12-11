import mysql from 'mysql2/promise';

let pool;

function database() {
  if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) return null;
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      // MySQL 8 caching_sha2_password on localhost needs this; the connection is not TLS.
      allowPublicKeyRetrieval: true
    });
  }
  return pool;
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function vehicleOptions(query) {
  const db = database();
  if (!db) return [];
  const part = clean(query.part, 40);
  const make = clean(query.make, 80);
  const model = clean(query.model, 120);
  const year = clean(query.year, 4);
  let sql;
  let params;
  let addNotSure = false;
  if (!part) {
    sql = 'SELECT DISTINCT `part` AS value FROM `fx_year_make_models` WHERE `part` <> "" ORDER BY `part`';
    params = [];
  } else if (!make) {
    sql = 'SELECT DISTINCT `make` AS value FROM `fx_year_make_models` WHERE `part` = ? AND `make` <> "" ORDER BY `make`';
    params = [part];
  } else if (!model) {
    sql = 'SELECT DISTINCT `model` AS value FROM `fx_year_make_models` WHERE `part` = ? AND `make` = ? AND `model` <> "" ORDER BY `model`';
    params = [part, make];
  } else if (!year) {
    sql = 'SELECT DISTINCT `year` AS value FROM `fx_year_make_models` WHERE `part` = ? AND `make` = ? AND `model` = ? AND `year` <> "" ORDER BY `year` DESC';
    params = [part, make, model];
  } else {
    sql = 'SELECT DISTINCT `variant` AS value FROM `fx_year_make_models` WHERE `part` = ? AND `make` = ? AND `model` = ? AND `year` = ? AND `variant` <> "" ORDER BY `variant`';
    params = [part, make, model, year];
    addNotSure = true;
  }
  const [rows] = await db.query(sql, params);
  const values = rows.map(row => String(row.value)).filter(Boolean);
  if (addNotSure && values.length) values.push('notSure');
  return values;
}

export async function vehicleExists(lead) {
  const db = database();
  if (!db) return true;
  const params = [lead.part, lead.make, lead.model, lead.year];
  let sql = 'SELECT 1 FROM `fx_year_make_models` WHERE `part` = ? AND `make` = ? AND `model` = ? AND `year` = ?';
  if (lead.variant && lead.variant !== 'notSure') {
    sql += ' AND `variant` = ?';
    params.push(lead.variant);
  }
  sql += ' LIMIT 1';
  const [rows] = await db.query(sql, params);
  return rows.length > 0;
}
