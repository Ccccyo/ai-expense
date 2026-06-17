require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const path    = require('path')

const expensesRouter = require('./routes/expenses')
const aiRouter       = require('./routes/ai')

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '20mb' }))

app.use('/api/expenses', expensesRouter)
app.use('/api/ai',       aiRouter)
app.get('/api/health', (_, res) => res.json({ ok: true }))

// 生产环境托管前端静态文件
const dist = path.join(__dirname, '../dist')
app.use(express.static(dist))
app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')))

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
