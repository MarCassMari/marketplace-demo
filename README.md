# Marketplace Demo — Cliente do Gateway Financeiro

Aplicação demonstrativa em Vue 3, Quasar e Vite para simular a integração de um marketplace com uma API de gateway financeiro.

## Objetivo

Permitir a visualização de uma prévia da divisão de uma cobrança entre vendedor e marketplace. A aplicação envia o valor da cobrança e o percentual do vendedor para o gateway e apresenta a resposta. As regras e os cálculos financeiros permanecem no backend; o frontend é responsável pela interação e apresentação dos resultados.

## Funcionalidades

- Informar o valor em centavos e o percentual do vendedor em basis points.
- Consultar a prévia de split na API.
- Exibir o valor total e as partes do vendedor e do marketplace.
- Apresentar estados de carregamento, erros de validação e falhas de conexão.

## Escopo

Projeto público de estudo e demonstração. Não realiza pagamentos reais, cadastro de vendedor ou movimentação de dinheiro; não armazena dados de cartão e não se conecta diretamente a um provedor de pagamentos. A demonstração não substitui os testes automatizados do gateway nem comprova que ele esteja pronto para processar pagamentos.

## Desenvolvimento local

Requisitos: Node.js 20.19+ ou 22.12+ e o gateway Laravel em execução separadamente. A aplicação presume que a rota do gateway seja pública e simulada. Não use credenciais nem dados reais de cartão.

1. Instale as dependências com `npm install`.
2. Inicie o Laravel em `http://127.0.0.1:8000`. Se estiver em outro endereço, copie `.env.example` para `.env` e ajuste `API_PROXY_TARGET`.
3. Execute `npm run dev` e acesse a URL informada pelo Vite.
4. Execute `npm test` para os testes do cliente e `npm run build` para verificar a compilação.

O proxy de desenvolvimento encaminha `/api` ao Laravel, preservando o caminho. A configuração vale somente para `npm run dev`; em produção ou com `npm run preview`, configure o servidor para encaminhar `/api` ao gateway. Variáveis incluídas no frontend são públicas: nunca coloque segredos nelas.

## Cenário para experimentar

Informe `12345` centavos e `1350` basis points na tela. O gateway deve retornar `1666` centavos para o vendedor e `10679` centavos para o marketplace.

A comunicação real pelo proxy do frontend foi confirmada: a API pública da prévia retorna a divisão esperada e rejeita valores inválidos. Com o frontend e o gateway em execução, a tela pode ser testada no mesmo ambiente local.

## Limite atual

O frontend ainda não cadastra vendedores nem usa uma prévia vinculada a um vendedor. Essas operações são protegidas e dependem de autorização, além das migrations correspondentes no banco local. Não coloque token administrativo, credenciais ou dados reais no frontend ou em arquivos versionados.

## Contrato de integração

O cliente envia `POST /api/v1/charges/preview` com JSON, por exemplo:

```json
{
	"amount_cents": 12345,
	"seller_percentage_bps": 1350
}
```

Na branch `feat/split-preview-api` do gateway, a resposta contém os valores dentro de `data`:

```json
{
	"data": {
		"currency": "BRL",
		"amount_cents": 12345,
		"seller_percentage_bps": 1350,
		"seller_amount_cents": 1666,
		"marketplace_percentage_bps": 8650,
		"marketplace_amount_cents": 10679
	}
}
```

O cliente valida os três campos de valores usados pela tela como inteiros não negativos e os apresenta em centavos, sem calcular a divisão. Consulte a versão do gateway utilizada caso o contrato mude.

Os testes automatizados usam respostas simuladas e cobrem, entre outros casos, a prévia de 12.345 centavos com 1.350 basis points (1.666 para o vendedor e 10.679 para o marketplace), os limites de 0 e 10.000 basis points, validação e falha de conexão. Esses testes não verificam a integração real: com o Laravel ligado, confira os mesmos cenários na tela e verifique a mensagem de indisponibilidade com o Laravel desligado. O frontend bloqueia valores inválidos para orientar o usuário; a validação definitiva continua no gateway.