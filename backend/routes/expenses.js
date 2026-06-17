const express = require('express')
const db = require('../db')

const router = express.Router()

const fmt = row => ({
  id:        row.id,
  merchant:  row.merchant,
  category:  row.category,
  amount:    row.amount,
  date:      row.date,
  status:    row.status,
  remark:    row.remark || '',
  createdAt: row.created_at,
  aiRemark:  row.ai_remark || null,
})

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM expenses ORDER BY id ASC').all().map(fmt))
})

router.post('/', (req, res) => {
  const { merchant, category, amount, date, remark, aiRemark } = req.body
  if (!merchant || amount == null) return res.status(400).json({ error: '商家名称和金额必填' })
  const createdAt = new Date().toLocaleString('zh-CN')
  const result = db.prepare(
    `INSERT INTO expenses (merchant, category, amount, date, status, remark, created_at, ai_remark)
     VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)`
  ).run(merchant, category || '其他', Number(amount), date, remark || '', createdAt, aiRemark || null)
  res.status(201).json(fmt(db.prepare('SELECT * FROM expenses WHERE id=?').get(result.lastInsertRowid)))
})

router.patch('/:id', (req, res) => {
  const { status } = req.body
  if (!['pending', 'approved', 'rejected'].includes(status)) return res.status(400).json({ error: '无效状态' })
  const changes = db.prepare('UPDATE expenses SET status=? WHERE id=?').run(status, req.params.id).changes
  if (!changes) return res.status(404).json({ error: '未找到' })
  res.json(fmt(db.prepare('SELECT * FROM expenses WHERE id=?').get(req.params.id)))
})

router.delete('/:id', (req, res) => {
  const changes = db.prepare('DELETE FROM expenses WHERE id=?').run(req.params.id).changes
  if (!changes) return res.status(404).json({ error: '未找到' })
  res.json({ ok: true })
})

module.exports = router
