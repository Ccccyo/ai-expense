const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'expenses.db'))

db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    merchant   TEXT    NOT NULL,
    category   TEXT    NOT NULL,
    amount     REAL    NOT NULL,
    date       TEXT    NOT NULL,
    status     TEXT    NOT NULL DEFAULT 'pending',
    remark     TEXT,
    created_at TEXT    NOT NULL,
    ai_remark  TEXT
  )
`)

const count = db.prepare('SELECT COUNT(*) as n FROM expenses').get().n
if (count === 0) {
  const ins = db.prepare(
    'INSERT INTO expenses (merchant,category,amount,date,status,remark,created_at,ai_remark) VALUES (?,?,?,?,?,?,?,?)'
  )
  const demo = [
    ['滴滴出行',  '交通出行', 89,  '2026-06-10', 'approved', '客户拜访打车',   '2026-06-10 09:30', null],
    ['西贝莜面村', '餐饮招待', 368, '2026-06-12', 'approved', '客户招待午餐',   '2026-06-12 14:20', null],
    ['如家酒店',  '住宿酒店', 328, '2026-06-13', 'pending',  '上海出差住宿',   '2026-06-13 20:10', null],
    ['高铁票',    '交通出行', 553, '2026-06-14', 'pending',  '北京-上海出差', '2026-06-14 08:00', null],
    ['京东商城',  '办公用品', 245, '2026-06-15', 'rejected', '购买打印纸',     '2026-06-15 11:30', '请提供正规发票'],
  ]
  for (const row of demo) ins.run(...row)
}

module.exports = db
