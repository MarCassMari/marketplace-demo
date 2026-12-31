<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { fetchSplitPreview, parseInteger } from './split'

const amount = ref('')
const sellerBps = ref('')
const loading = ref(false)
const result = ref(null)
const errorMessage = ref('')
const form = ref(null)
let controller

const amountRule = (value) => parseInteger(value, { min: 1, max: Number.MAX_SAFE_INTEGER }) !== null || 'Informe um valor inteiro em centavos, maior que zero.'
const bpsRule = (value) => parseInteger(value, { min: 0, max: 10000 }) !== null || 'Informe um número inteiro entre 0 e 10.000.'

watch([amount, sellerBps], () => {
  result.value = null
  errorMessage.value = ''
})

async function submit() {
  if (loading.value || !(await form.value.validate())) return
  loading.value = true
  result.value = null
  errorMessage.value = ''
  controller = new AbortController()
  try {
    result.value = await fetchSplitPreview({
      amountCents: parseInteger(amount.value, { min: 1, max: Number.MAX_SAFE_INTEGER }),
      sellerBps: parseInteger(sellerBps.value, { min: 0, max: 10000 }),
      signal: controller.signal,
    })
  } catch (error) {
    if (error.name !== 'AbortError') errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#inicio" aria-label="Marketplace Demo, início">
        <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
        <span>marketplace<span class="brand-light">.demo</span></span>
      </a>
      <span class="header-tag"><span></span> AMBIENTE DEMONSTRATIVO</span>
    </header>

    <main id="inicio" class="page-content">
      <div class="intro">
        <div class="eyebrow"><span class="eyebrow-line"></span> FERRAMENTAS DO MARKETPLACE</div>
        <h1>Clareza em cada<br /><em>divisão.</em></h1>
        <p>Simule a divisão de uma cobrança e visualize quanto vai para cada parte, antes de qualquer transação.</p>
      </div>

      <div class="workspace">
        <section class="panel form-panel" aria-labelledby="form-title">
          <div class="panel-topline"><span class="step">01</span><span>CONFIGURAÇÃO</span></div>
          <h2 id="form-title">Dados da cobrança</h2>
          <p class="panel-description">Preencha os campos para consultar a prévia no gateway.</p>

          <q-form ref="form" class="split-form" @submit.prevent="submit" novalidate>
            <label for="amount">Valor da cobrança <span>em centavos</span></label>
            <q-input id="amount" v-model="amount" outlined inputmode="numeric" placeholder="Ex.: 12345" :disable="loading" :rules="[amountRule]" lazy-rules hide-bottom-space />
            <p class="field-hint">Exemplo: 12.345 centavos, que retornam R$ 123,45 na cobrança.</p>

            <label for="seller-bps">Parte do vendedor <span>em basis points</span></label>
            <q-input id="seller-bps" v-model="sellerBps" outlined inputmode="numeric" placeholder="Ex.: 1350" :disable="loading" :rules="[bpsRule]" lazy-rules hide-bottom-space />
            <p class="field-hint">Exemplo: 1.350 basis points equivalem a 13,50%; o resultado esperado é 1.666 centavos para o vendedor e 10.679 para o marketplace.</p>

            <q-btn class="submit-button" type="submit" unelevated no-caps :loading="loading" aria-label="Simular divisão">
              Simular divisão <span class="button-arrow" aria-hidden="true">↗</span>
              <template #loading>Consultando...</template>
            </q-btn>
            <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
          </q-form>
        </section>

        <section class="panel result-panel" aria-labelledby="result-title" aria-live="polite" :aria-busy="loading">
          <div class="panel-topline"><span class="step">02</span><span>RESULTADO</span></div>
          <h2 id="result-title">Prévia da divisão</h2>
          <p class="panel-description">Os valores são calculados e retornados pelo gateway.</p>

          <div v-if="loading" class="empty-state">
            <q-spinner color="primary" size="32px" />
            <h3>Consultando o gateway</h3>
            <p>Aguarde um instante.</p>
          </div>
          <div v-else-if="!result" class="empty-state">
            <div class="empty-icon" aria-hidden="true"><span>↗</span><span>↙</span></div>
            <h3>Sua prévia aparece aqui</h3>
            <p>Informe os dados ao lado para visualizar a divisão da cobrança.</p>
          </div>
          <div v-else class="result-content">
            <div class="total-card"><span>VALOR TOTAL DA COBRANÇA</span><strong>{{ result.amount_cents }} <small>centavos</small></strong></div>
            <div class="split-heading">DIVISÃO DO VALOR <span>RETORNO DA API</span></div>
            <div class="result-row"><div><i class="dot seller-dot"></i><span>Vendedor</span></div><strong>{{ result.seller_amount_cents }} centavos</strong></div>
            <div class="result-row"><div><i class="dot marketplace-dot"></i><span>Marketplace</span></div><strong>{{ result.marketplace_amount_cents }} centavos</strong></div>
          </div>
          <div class="panel-note"><span aria-hidden="true">ⓘ</span> Esta é apenas uma simulação. Nenhuma cobrança será realizada.</div>
        </section>
      </div>

      <div class="bottom-note"><span class="note-icon" aria-hidden="true">✳</span><p><strong>Feito para explorar com segurança.</strong><br />Sem pagamentos reais ou dados de cartão. Apenas uma demonstração de integração.</p></div>
    </main>
    <footer><span>© Marketplace Demo</span><span>UMA DEMONSTRAÇÃO DE INTEGRAÇÃO FINANCEIRA</span></footer>
  </div>
</template>