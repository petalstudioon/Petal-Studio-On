# PetalStudioon

Site próprio (fora do Etsy) para vender templates de design editáveis
(Canva, Figma, PowerPoint) na Europa, com pagamento e entrega via Stripe
Checkout.

## Estrutura

```
petalstudioon/
├── public/              → site estático (frontend)
│   ├── index.html
│   ├── success.html     → página pós-pagamento com o link de download
│   ├── css/styles.css
│   └── js/script.js
└── server/               → backend (Node + Express + Stripe)
    ├── server.js
    ├── products.js       → catálogo (preços, arquivos)
    ├── downloads/         → onde ficam os .zip reais dos templates
    ├── package.json
    └── .env.example
```

O site inteiro (frontend + API) roda a partir de `server.js` — não precisa
de dois serviços separados.

## Rodando localmente

1. Instale o [Node.js](https://nodejs.org) (versão 18 ou mais recente).
2. No terminal:
   ```
   cd server
   npm install
   cp .env.example .env
   ```
3. Abra `server/.env` e cole sua chave **de teste** do Stripe
   (`sk_test_...`), disponível em
   https://dashboard.stripe.com/test/apikeys
4. Coloque os arquivos reais dos templates (`.zip`) em `server/downloads/`,
   com o mesmo nome que está em `server/products.js`.
5. Inicie o servidor:
   ```
   npm start
   ```
6. Abra `http://localhost:4242` no navegador.

Para testar uma compra sem gastar dinheiro de verdade, use o cartão de
teste do Stripe: número `4242 4242 4242 4242`, qualquer data futura,
qualquer CVC.

## Editando o catálogo

Todo o catálogo fica em `server/products.js`. Para adicionar um template
novo:
1. Copie um bloco existente e mude `id`, `title`, `desc`, `priceCents`
   (preço em centavos, ex: `550` = €5,50) e `file`.
2. Coloque o `.zip` correspondente em `server/downloads/`.
3. Reinicie o servidor.

O site (grade de produtos) atualiza sozinho — não precisa mexer no HTML.

## Colocando no ar

Como o site tem uma parte de servidor (por causa do Stripe), ele **não
pode** ser hospedado num serviço só de arquivos estáticos (como GitHub
Pages). Serviços simples e com plano gratuito que funcionam bem para isso:

- **Render** (render.com) — bom equilíbrio entre simplicidade e controle
- **Railway** (railway.app)
- **Vercel** ou **Fly.io** — também funcionam, com pequenos ajustes

Em qualquer um deles, o processo é parecido: conectar o repositório,
apontar para a pasta `server/`, definir `npm start` como comando de
início, e colocar `STRIPE_SECRET_KEY` (e opcionalmente `SITE_URL`) nas
variáveis de ambiente do serviço.

Quando estiver pronta para vender de verdade, troque a chave de teste
pela chave **live** do Stripe (`sk_live_...`) nas variáveis de ambiente
de produção.

## Sobre vender templates digitais na Europa

Vender produtos digitais para clientes em outros países da UE
normalmente envolve cobrar o IVA/VAT do país do comprador (regras de
"e-commerce digital" da UE), não do seu. O próprio Stripe tem um recurso
chamado **Stripe Tax** que calcula isso automaticamente durante o
checkout — vale ativar antes de vender oficialmente. Isso não substitui
orientação de um contador, só um ponto de atenção antes de abrir as
vendas.

## Próximos passos sugeridos

- Trocar os emojis dos produtos por fotos/mockups reais dos templates
- Ligar o formulário de newsletter a um provedor de e-mail (Mailchimp,
  Brevo, etc.) — hoje ele só mostra uma mensagem de confirmação
- Ativar o Stripe Tax para o cálculo automático de IVA
- Trocar os links de Etsy/Instagram no rodapé pelos reais
