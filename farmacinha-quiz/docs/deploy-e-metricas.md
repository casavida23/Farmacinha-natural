# Deploy e métricas

## 1. Supabase

1. Crie um projeto no Supabase.
2. Abra o SQL Editor.
3. Rode o arquivo `docs/supabase-schema.sql`.
4. Copie:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

Use a `service_role_key` somente no Netlify. Nunca coloque essa chave no navegador.

## 2. Netlify

Suba a pasta:

`outputs/farmacinha-quiz`

Configuração:

- Build command: vazio
- Publish directory: `.`
- Functions directory: `netlify/functions`

Se subir via Git, mantenha o `netlify.toml` junto da pasta publicada.

## 3. Variáveis de ambiente no Netlify

No Netlify, vá em Site configuration > Environment variables e adicione:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD`

Depois faça um novo deploy.

## 4. Painel privado

Depois do deploy, acesse:

`https://seu-dominio.com/admin/`

Digite a senha configurada em `ADMIN_PASSWORD`.

O painel mostra:

- sessões
- visitantes
- visualizações da oferta
- cliques nos CTAs
- conversão por etapa
- respostas por pergunta
- UTMs e campanhas
- eventos recentes

## 5. UTMFY

Cole o script oficial do Pixel UTMFY em `index.html`, no comentário:

`Cole aqui o script oficial do Pixel UTMFY`

O quiz já dispara eventos internos. Se a UTMFY expuser `window.utmfy.track(...)` ou `window.UTMFY.track(...)`, os eventos também serão enviados para ela.

Eventos enviados:

- `quiz_start`
- `step_view`
- `answer_click`
- `next_click`
- `result_view`
- `offer_view`
- `cta_click`

## 6. UTMs

Use links assim:

`https://seu-dominio.com/?utm_source=facebook&utm_medium=cpc&utm_campaign=campanha1&utm_content=criativo1`

As UTMs são salvas na primeira visita e acompanham todos os eventos da sessão.
