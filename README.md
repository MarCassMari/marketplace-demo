# Marketplace Demo — Cliente do Gateway Financeiro

Aplicação demonstrativa planejada em Vue 3, Quasar e Vite para simular a integração de um marketplace com uma API de gateway financeiro.

## Objetivo

Permitir a visualização de uma prévia da divisão de uma cobrança entre vendedor e marketplace. A aplicação enviará o valor da cobrança e o percentual do vendedor para o gateway e apresentará a resposta. As regras e os cálculos financeiros permanecerão no backend; o frontend será responsável pela interação e apresentação dos resultados.

## Funcionalidades planejadas

- Informar o valor em centavos e o percentual do vendedor em basis points.
- Consultar a prévia de split na API.
- Exibir o valor total e as partes do vendedor e do marketplace.
- Apresentar estados de carregamento, erros de validação e falhas de conexão.

## Escopo

Projeto público de estudo e demonstração. Nesta etapa, não realiza pagamentos reais, não armazena dados de cartão e não se conecta diretamente a um provedor de pagamentos. O sistema poderá evoluir conforme novas funcionalidades forem adicionadas ao gateway.

Este repositório contém inicialmente apenas o planejamento; a aplicação ainda não foi implementada.