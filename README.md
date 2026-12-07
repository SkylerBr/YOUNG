# Young — site da guilda

HTML, CSS e JS puros, sem build. Os dados de membros, Pokémons e guild bank são compartilhados por uma função da Vercel (`api/state.js`) que guarda tudo em Redis (Upstash). Skills e teclas dos timers ficam só em cada navegador.

## Publicar na Vercel
1. Suba o conteúdo desta pasta para um repositório no GitHub.
2. Vercel: Add New → Project → importe o repositório. Framework "Other", sem comando de build.
3. Deploy.

## Ligar o banco compartilhado (uma vez)
1. No projeto da Vercel: aba **Storage** → **Create Database** → **Upstash (Redis)** → plano gratuito → conecte ao projeto.
2. Isso cria as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN` sozinho.
3. Faça **Redeploy** (Deployments → ⋯ → Redeploy).
4. Abra o site primeiro no navegador que já tem os dados certos: o primeiro acesso envia esses dados ao banco. Os outros membros passam a ver a mesma coisa.

## Senha da guilda (opcional)
Em Settings → Environment Variables, crie `GUILD_PASSWORD` com a senha e faça Redeploy. Cada membro digita a senha uma vez por navegador.

## Como a sincronização funciona
- Cada alteração é salva no navegador e enviada ao servidor em ~0,4 s.
- Cada página consulta o servidor a cada 30 s (e ao voltar para a aba) e se atualiza sozinha.
- Se duas pessoas alterarem ao mesmo tempo, as alterações são juntadas por registro (aportes novos de ambos ficam).
- Sem o banco configurado, o site funciona só no navegador (selo "Dados só neste navegador").

## Estrutura
- `index.html`, `styles.css`, `app.js`: interface e lógica
- `data.js`: inventário inicial e dados dos bosses (wiki PokeXGames)
- `api/state.js`: leitura e gravação do estado compartilhado
