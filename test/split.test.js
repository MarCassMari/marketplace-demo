import test from 'node:test'
import assert from 'node:assert/strict'
import { fetchSplitPreview, parseInteger } from '../src/split.js'

const amountRange = { min: 1, max: Number.MAX_SAFE_INTEGER }
const bpsRange = { min: 0, max: 10000 }

test('valida valores inteiros e limites sem converter números inválidos', () => {
  assert.equal(parseInteger('12345', amountRange), 12345)
  assert.equal(parseInteger('0', amountRange), null)
  assert.equal(parseInteger('0', bpsRange), 0)
  assert.equal(parseInteger('10000', bpsRange), 10000)
  for (const value of ['', '-1', '1.5', '1e3', '10001', '9007199254740992']) {
    assert.equal(parseInteger(value, bpsRange), null)
  }
})

test('envia o contrato informado e usa a resposta da API sem recalcular', async (t) => {
  const expected = { amount_cents: 12345, seller_amount_cents: 1666, marketplace_amount_cents: 10679 }
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ data: expected }) }))
  const result = await fetchSplitPreview({ amountCents: 12345, sellerBps: 1350 })
  assert.deepEqual(result, expected)
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/v1/charges/preview')
  assert.equal(options.method, 'POST')
  assert.deepEqual(JSON.parse(options.body), { amount_cents: 12345, seller_percentage_bps: 1350 })
})

for (const [bps, seller, marketplace] of [[0, 0, 12345], [10000, 12345, 0]]) {
  test(`aceita a resposta da API para ${bps} basis points`, async (t) => {
    const data = { amount_cents: 12345, seller_amount_cents: seller, marketplace_amount_cents: marketplace }
    t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ data }) }))
    assert.deepEqual(await fetchSplitPreview({ amountCents: 12345, sellerBps: bps }), data)
  })
}

test('apresenta erro para validação rejeitada pela API', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 422 }))
  await assert.rejects(fetchSplitPreview({ amountCents: 0, sellerBps: 10001 }), /não aceitou os dados/)
})

test('apresenta falha de conexão quando o gateway está indisponível', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(fetchSplitPreview({ amountCents: 1, sellerBps: 0 }), /Não foi possível conectar/)
})

test('apresenta falha de conexão quando o proxy retorna 502', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 502 }))
  await assert.rejects(fetchSplitPreview({ amountCents: 1, sellerBps: 0 }), /Não foi possível conectar/)
})

test('rejeita respostas inválidas e preserva cancelamentos', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ data: { amount_cents: 1 } }) }))
  await assert.rejects(fetchSplitPreview({ amountCents: 1, sellerBps: 0 }), /formato esperado/)
  fetchMock.mock.mockImplementation(async () => ({ ok: true, json: async () => ({ amount_cents: 1, seller_amount_cents: 1, marketplace_amount_cents: 0 }) }))
  await assert.rejects(fetchSplitPreview({ amountCents: 1, sellerBps: 0 }), /formato esperado/)
  fetchMock.mock.mockImplementation(async () => { throw new DOMException('Cancelada', 'AbortError') })
  await assert.rejects(fetchSplitPreview({ amountCents: 1, sellerBps: 0 }), { name: 'AbortError' })
})