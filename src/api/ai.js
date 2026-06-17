export const PROVIDERS = [
  { id: 'anthropic', label: 'Claude',   placeholder: 'sk-ant-...', hint: 'console.anthropic.com 获取 Key' },
  { id: 'deepseek',  label: 'DeepSeek', placeholder: 'sk-...',     hint: 'platform.deepseek.com 获取 Key（不支持图片识别）' },
  { id: 'openai',    label: 'OpenAI',   placeholder: 'sk-...',     hint: 'platform.openai.com 获取 Key' },
]

const OFFICIAL_ENDPOINT = 'https://api.anthropic.com/v1/messages'

export async function callAI(messages, system = '', { apiKey, provider, endpoint }) {
  if (provider === 'anthropic') {
    const url = (endpoint || OFFICIAL_ENDPOINT).trim()
    const body = { model: 'claude-sonnet-4-6', max_tokens: 800, messages }
    if (system) body.system = system
    const headers = {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    }
    // 只有直连官方地址才需要此 header，走代理不需要
    if (url === OFFICIAL_ENDPOINT) {
      headers['anthropic-dangerous-direct-browser-access'] = 'true'
    }
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
    const d = await resp.json()
    if (d.error) throw new Error(d.error.message)
    return d.content?.[0]?.text || ''
  }

  const model = provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o'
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

export function buildVisionMessages(provider, base64, prompt) {
  if (provider === 'anthropic') {
    return [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
      { type: 'text', text: prompt },
    ]}]
  }
  return [{ role: 'user', content: [
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
    { type: 'text', text: prompt },
  ]}]
}

export function parseJSON(text) {
  const match = text.match(/\{[\s\S]*?\}/)
  if (!match) return {}
  try { return JSON.parse(match[0]) } catch { return {} }
}

export function checkCompliance(form) {
  const amount = Number(form.amount)
  if (form.category === '餐饮招待' && amount > 500) return '餐饮费用超出常规标准（建议≤500元），请附上说明。'
  if (form.category === '住宿酒店' && amount > 800) return '住宿费用较高，请确认符合差旅标准。'
  if (form.category === '交通出行' && amount > 2000) return '交通费用较大，请确认已选择合理出行方式。'
  return null
}
