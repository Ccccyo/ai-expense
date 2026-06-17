async function req(url, opts = {}) {
  const resp = await fetch(url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  const d = await resp.json()
  if (!resp.ok) throw new Error(d.error || resp.statusText)
  return d
}

export const getExpenses    = ()          => req('/api/expenses')
export const createExpense  = data        => req('/api/expenses', { method: 'POST', body: data })
export const updateStatus   = (id, status)=> req(`/api/expenses/${id}`, { method: 'PATCH', body: { status } })
export const deleteExpense  = id          => req(`/api/expenses/${id}`, { method: 'DELETE' })
