# Zyviah Dermocosméticos — loja virtual

Arquitetura: React + Vite, Express + tRPC,
Drizzle + PostgreSQL, Asaas, Resend, Cloudflare Images, painel /admin.

## Rodar localmente
1. `cp .env.example .env` e preencha `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
2. `npm install`
3. `npm run db:migrate && npm run seed`
4. `npm run dev` (porta 4000)

## Render (web service + Postgres)
- Build: `npm install --include=dev && npm run db:migrate && npm run build`
- Start: `npm start`
- Variáveis: ver `.env.example`, mais `NODE_ENV=production`
- `VITE_*` entram no build: depois de mudar, faça novo deploy
- Depois do primeiro deploy: `npm run seed` uma vez

## Catálogo e pedidos
- Categorias: Limpeza e Bruma, Séruns, Cremes, Kits (vazia)
- Produto tem ficha (conteúdo, ativos, modo de uso, INCI, advertências, processo Anvisa)
- Séruns GHK-Cu e PDRN + Exossomos à venda por R$ 199,90; os demais sob consulta
- Preço do pedido é calculado no servidor
- Webhook do Asaas exige `ASAAS_WEBHOOK_TOKEN` em produção

## Pendências antes de vender
- Preços dos 4 produtos sob consulta (admin)
- Número de processo/notificação Anvisa, composição, modo de uso e advertências do rótulo
- CNPJ e razão social no rodapé, política de privacidade e de troca/devolução
- WhatsApp, e-mail, Instagram e domínio
- Frete: tabela fixa por região em `server/routers/frete.ts`, origem Balneário Camboriú (confirmar)
