require('dotenv').config()
const express = require('express')
const cors    = require('cors')

const expensesRouter = require('./routes/expenses')
const aiRouter       = require('./routes/ai')

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '20mb' }))

app.use('/api/expenses', expensesRouter)
app.use('/api/ai',       aiRouter)

app.get('/api/health', (_, res) => res.json({ ok: true }))

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`))
