const express = require('express')

const router = express.Router()

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'

function getKey(provider, headerKey) {
  if (headerKey) return headerKey
  if (provider === 'anthropic') return process.env.ANTHROPIC_API_KEY
  if (provider === 'deepseek')  return process.env.DEEPSEEK_API_KEY
  if (provider === 'openai')    return process.env.OPENAI_API_KEY
  return null
}

async function callAnthropic(messages, system, apiKey, endpoint) {
  const url = (endpoint || ANTHROPIC_URL).trim()
  const body = { model: 'claude-sonnet-4-6', max_tokens: 800, messages }
  if (system) body.system = system
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  })
  const d = await resp.json()
  if (d.error) throw new Error(d.error.message)
  return d.content?.[0]?.text || ''
}

async function callOpenCompat(messages, system, apiKey, provider) {
  const model   = provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o'
  const baseURL = provider === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1'
  const all = system ? [{ role: 'system', content: system }, ...messages] : messages
  const resp = await fetch(baseURL + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({ model, max_tokens: 800, messages: all }),
  })
  const d = await resp.json()
  if (d.error) throw new Error(d.error.message)
  return d.choices?.[0]?.message?.content || ''
}

async function callProvider(provider, messages, system, apiKey, endpoint) {
  if (provider === 'anthropic') return callAnthropic(messages, system, apiKey, endpoint)
  return callOpenCompat(messages, system, apiKey, provider)
}

router.post('/chat', async (req, res) => {
  try {
    const { messages, system = '', provider = 'anthropic', endpoint } = req.body
    const apiKey = getKey(provider, req.headers['x-api-key'])
    if (!apiKey) return res.status(400).json({ error: 'API Key 未配置，请在前端设置或在后端 .env 中配置' })
    const text = await callProvider(provider, messages, system, apiKey, endpoint)
    res.json({ text })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

router.post('/extract', async (req, res) => {
  try {
    const { base64, prompt, provider = 'anthropic', endpoint } = req.body
    const apiKey = getKey(provider, req.headers['x-api-key'])
    if (!apiKey) return res.status(400).json({ error: 'API Key 未配置' })
    let messages
    if (provider === 'anthropic') {
      messages = [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
        { type: 'text', text: prompt },
      ]}]
    } else {
      messages = [{ role: 'user', content: [
        { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
        { type: 'text', text: prompt },
      ]}]
    }
    const text = await callProvider(provider, messages, '', apiKey, endpoint)
    res.json({ text })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

module.exports = router
