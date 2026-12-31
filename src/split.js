export function parseInteger(value, { min, max }) {
  const text = String(value).trim()
  if (!/^\d+$/.test(text)) return null
  const number = Number(text)
  return Number.isSafeInteger(number) && number >= min && number <= max ? number : null
}

export async function fetchSplitPreview({ amountCents, sellerBps, signal }) {
  let response
  try {
    response = await fetch('/api/v1/charges/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ amount_cents: amountCents, seller_percentage_bps: sellerBps }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Não foi possível conectar ao gateway. Verifique a conexão e a configuração da API.')
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 422) {
      throw new Error('O gateway não aceitou os dados informados. Confira os valores e tente novamente.')
    }
    if ([502, 503, 504].includes(response.status)) {
      throw new Error('Não foi possível conectar ao gateway. Verifique a conexão e se o Laravel está em execução.')
    }
    throw new Error('O gateway não conseguiu processar a consulta. Tente novamente mais tarde.')
  }

  let payload
  try {
    payload = await response.json()
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('O gateway retornou uma resposta inválida.')
  }
  const data = payload?.data
  const fields = ['amount_cents', 'seller_amount_cents', 'marketplace_amount_cents']
  if (!data || typeof data !== 'object' || fields.some((field) => !Number.isSafeInteger(data[field]) || data[field] < 0)) {
    throw new Error('A resposta do gateway não corresponde ao formato esperado.')
  }
  return data
}